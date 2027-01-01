// Scène du moteur : application, caméra HDR, lumière locale du fuseau et origine flottante.
import {
  AppBase, AppOptions, BoundingBox, CameraComponentSystem, CameraFrame, Color, Entity, FILLMODE_NONE, FOG_LINEAR,
  Layer, LightComponentSystem, PRIMITIVE_TRIANGLES, Quat, RenderComponentSystem, RESOLUTION_FIXED, SHADOW_PCF5_32F, SHADOWUPDATE_REALTIME,
  TONEMAP_ACES2, Vec3, Mat4,
} from 'playcanvas';

// Au-delà de cet écart entre la caméra et l'origine du rendu, on déplace l'origine. À 64 m, un flottant
// de 32 bits a encore un pas de 8 micromètres.
const ORIGIN_REACH = 64;
const ORIGIN_STEP = 16;
const NEAR = 0.05;
const FAR = 400000;

const matrix = new Mat4();
const quaternion = new Quat();

const normalize = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export class Stage {
  constructor(canvas, device, { width, height, samples, exposure }) {
    const app = new AppBase(canvas);
    const options = new AppOptions();
    options.graphicsDevice = device;
    options.componentSystems = [CameraComponentSystem, LightComponentSystem, RenderComponentSystem];
    app.init(options);
    app.setCanvasFillMode(FILLMODE_NONE);
    app.setCanvasResolution(RESOLUTION_FIXED, width, height);
    // Le banc conduit la boucle : le moteur ne demande pas ses propres images.
    app.requestAnimationFrame = () => {};
    this.app = app;
    this.device = device;
    this.countDraws();
    this.origin = [0, 0, 0];
    this.eye = [0, 0, 0];
    this.anchored = [];
    this.originListeners = [];

    // Les arbres passent après la couche « Depth » : la prépasse de profondeur, qui sert à l'océan, ne les redessine pas.
    const layers = app.scene.layers;
    this.worldLayer = layers.getLayerByName('World');
    this.vegetationLayer = new Layer({ name: 'Vegetation' });
    const depthIndex = layers.getOpaqueIndex(layers.getLayerByName('Depth'));
    layers.insertOpaque(this.vegetationLayer, depthIndex + 1);

    app.scene.fog.type = FOG_LINEAR;
    app.scene.exposure = exposure;

    this.camera = new Entity('camera');
    this.camera.addComponent('camera', {
      nearClip: NEAR, farClip: FAR, clearColor: new Color(0, 0, 0, 1),
      layers: layers.layerList.map((layer) => layer.id).filter((id, i, all) => all.indexOf(id) === i),
    });
    this.camera.camera.reverseZ = true;
    app.root.addChild(this.camera);

    const frame = new CameraFrame(app, this.camera.camera);
    frame.rendering.samples = samples;
    frame.rendering.toneMapping = TONEMAP_ACES2;
    frame.update();
    this.frame = frame;

    this.scope = { origin: device.scope.resolve('uArkOrigin'), eye: device.scope.resolve('uArkEye'), air: device.scope.resolve('uArkAir') };
    this.thin = [];
    this.height = height;
    this.originValue = new Float32Array(3);
    this.eyeValue = new Float32Array(3);
    this.scope.origin.setValue(this.originValue);
    this.scope.eye.setValue(this.eyeValue);
    device.scope.resolve('uThin').setValue([1, 0, 0]);
  }

  start() { this.app.start(); }

  renderFrame(now = performance.now()) {
    this.drawCalls = this.triangles = 0;
    this.app.tick(now);
  }

  /** La construction de production du moteur retire ses compteurs de triangles : on compte à la source. */
  countDraws() {
    const { device } = this, baseDraw = device.draw.bind(device);
    device.draw = (primitive, indexBuffer, numInstances, ...rest) => {
      this.drawCalls++;
      if (primitive.type === PRIMITIVE_TRIANGLES) this.triangles += primitive.count / 3 * (numInstances ?? 1);
      baseDraw(primitive, indexBuffer, numInstances, ...rest);
    };
  }

  /** Compile tous les programmes et attend qu'ils soient prêts, sans rien dessiner. */
  async precompile() {
    let done = false;
    const finished = this.app.precompile().then(() => { done = true; });
    while (!done) { this.renderFrame(); await new Promise((resolve) => setTimeout(resolve, 4)); }
    await finished;
  }

  /** Demande la carte de profondeur de la scène (prépasse du moteur) et la met d'accord avec la profondeur inversée. */
  enableDepthMap() {
    this.frame.rendering.sceneDepthMap = true;
    this.frame.update();
    // La prépasse du moteur ignore reverseZ : sans cette ligne, son test de profondeur est à l'envers.
    // Elle est recréée quand les réglages changent, d'où le rappel à chaque image.
    this.app.on('framerender', () => {
      const { prePass } = this.frame.renderPassCamera;
      if (prePass) prePass.reverseZ = this.camera.camera.camera.reverseZActive;
    });
  }

  setBloom(intensity, threshold, levels) {
    this.frame.bloom.intensity = intensity;
    this.frame.bloom.threshold = threshold;
    this.frame.bloom.blurLevel = levels;
    this.frame.update();
  }

  /** Lumière du fuseau : une « directionnelle » dont la direction est recalculée au pixel, et sa carte d'ombres de 600 m. */
  addSpindleLight({ shadowSize, shadowDepth, shadowResolution, color }) {
    const light = new Entity('fuseau');
    light.addComponent('light', {
      type: 'directional', color, intensity: 1, castShadows: shadowSize > 0,
      shadowType: SHADOW_PCF5_32F, shadowResolution, shadowUpdateMode: SHADOWUPDATE_REALTIME,
      shadowBias: 0.3, normalOffsetBias: 0.6, layers: [this.worldLayer.id, this.vegetationLayer.id],
    });
    this.app.root.addChild(light);
    this.light = light;
    this.shadowSize = shadowSize;
    // Le moteur n'installe son rendu d'ombres qu'à la première lumière qui en a besoin.
    const install = this.app.on('framerender', () => { if (limitShadowDepth(this.app.renderer, shadowDepth)) install.off(); });
    return light;
  }

  /** Rayon minimal d'un câble à l'écran : valeurs tenues à jour par setPose. */
  thinParameter(radius) {
    const value = new Float32Array([radius, 0.6, 0.001]);
    this.thin.push(value);
    return value;
  }

  setAir(extinction) { this.scope.air.setValue(extinction); }

  /** Place une entité dont la position est donnée en double précision dans le repère de l'arche. */
  anchor(entity, position) {
    this.anchored.push({ entity, position });
    this.place(entity, position);
  }

  place(entity, [x, y, z]) {
    entity.setPosition(x - this.origin[0], y - this.origin[1], z - this.origin[2]);
  }

  /** Pose la caméra (double précision, repère de l'arche) et déplace l'origine du rendu si besoin. */
  setPose({ position, target, up, fov }) {
    const [x, y, z] = position;
    this.eye = [x, y, z];
    const { origin } = this;
    if (Math.max(Math.abs(x - origin[0]), Math.abs(y - origin[1]), Math.abs(z - origin[2])) > ORIGIN_REACH) {
      this.origin = position.map((v) => Math.round(v / ORIGIN_STEP) * ORIGIN_STEP);
      for (const { entity, position: anchor } of this.anchored) this.place(entity, anchor);
      for (const listener of this.originListeners) listener(this.origin);
    }
    const back = normalize([x - target[0], y - target[1], z - target[2]]);
    const right = normalize(cross(up, back));
    const top = cross(back, right);
    matrix.data.set([...right, 0, ...top, 0, ...back, 0, 0, 0, 0, 1]);
    quaternion.setFromMat4(matrix);
    this.camera.setPosition(x - this.origin[0], y - this.origin[1], z - this.origin[2]);
    this.camera.setRotation(quaternion);
    if (this.camera.camera.fov !== fov) this.camera.camera.fov = fov;
    this.right = right; this.top = top; this.back = back;
    for (const value of this.thin) value[2] = 2 * Math.tan(fov * Math.PI / 360) / this.height;
    this.originValue.set(this.origin);
    this.eyeValue.set(this.eye);
    this.scope.origin.setValue(this.originValue);
    this.scope.eye.setValue(this.eyeValue);
  }

  /** Oriente la lumière locale (direction VERS la lumière) et centre la carte d'ombres au point `center` du sol. */
  aimLight(y, center) {
    // Le moteur éclaire selon -Y de l'entité.
    const x = normalize(cross(y, Math.abs(y[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const z = cross(x, y);
    matrix.data.set([...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1]);
    quaternion.setFromMat4(matrix);
    this.light.setRotation(quaternion);
    if (this.shadowSize > 0) {
      // Le moteur ajuste la carte à la projection d'une boîte ; on choisit un cube dont la projection fait la taille voulue.
      const extent = (v) => Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]);
      const half = this.shadowSize / 2 / Math.max(extent(x), extent(z));
      this.light.light.shadowBounds = new BoundingBox(
        new Vec3(center[0] - this.origin[0], center[1] - this.origin[1], center[2] - this.origin[2]),
        new Vec3(half, half, half),
      );
    }
  }
}

/**
 * Le moteur étire la profondeur de la carte d'ombres jusqu'au porteur d'ombre le plus haut vers la lumière. Ici, le monde est
 * un cylindre : les plates-formes d'en face, derrière la source, projetteraient leurs flancs sur notre sol. On borne la profondeur.
 */
function limitShadowDepth(renderer, depth) {
  const directional = renderer._shadowRendererDirectional;
  if (!directional) return false;
  const baseCull = directional.cullBounds.bind(directional);
  directional.cullBounds = (light, composition) => {
    baseCull(light, composition);
    const camera = light.getRenderData(null, 0).shadowCamera, node = camera._node, { center } = light.shadowBounds;
    const forward = node.forward, position = node.getPosition();
    const ahead = (center.x - position.x) * forward.x + (center.y - position.y) * forward.y + (center.z - position.z) * forward.z;
    node.translateLocal(0, 0, depth / 2 - ahead);
    camera.farClip = depth;
  };
  return true;
}

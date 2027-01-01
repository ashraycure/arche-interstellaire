// Essai des trois voies d'écriture des matériaux. Adresse : celle du banc commun, plus
//   voie=noeuds|greffon|complet|temoin    temoin : matériau du prototype P1, dans ce même banc
//   corps=37                              angle du corps autour de son axe, en degrés
//   secteur=-90,-30                       secteur ouvert, longitudes en degrés
//   panne=corps|profil|air|bourrelets    faute volontaire, pour éprouver les contrôles
//   ombre-coupee=1                        le secteur ouvert retire aussi les pièces de la carte d'ombres
//   variante=blanc                        tout en blanc mat, sans ambiante, sans air, sans halo ni courbe de tons
import { Scene } from '@babylonjs/core/scene.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { AbstractEngine } from '@babylonjs/core/Engines/abstractEngine.js';
import { buildScene, createArk, createBench, fitCanvas, poseBasis, readParams } from '../../commun/index.mjs';
import sceneJson from '../../commun/scene.json';
import { createEngine, obtainedBackend } from '../../babylon/src/engine.js';
import { createPipeline } from '../../babylon/src/pipeline.js';
import { createSharedLighting } from '../../babylon/src/lighting.js';
import { createMaterial as createReferenceMaterial, frustumPlanes } from '../../babylon/src/parts.js';
import { ShadowDepthWrapper } from '@babylonjs/core/Materials/shadowDepthWrapper.js';
import { PoseCamera } from '../../babylon/src/camera.js';
import { instrument } from '../../babylon/src/counters.js';
import { FrameList } from '../../babylon/src/lists.js';
import { createShared, describeMaterial } from './shared.js';
import { createThinPart } from './parts.js';
import { createPlate } from './plates.js';

const ROUTES = { noeuds: () => import('./noeuds.js'), greffon: () => import('./greffon.js'), complet: () => import('./complet.js'), temoin: null };

const canvas = document.getElementById('view'), query = new URLSearchParams(location.search);
let world = null;

async function createWorld(params) {
  const routeId = query.get('voie') ?? 'greffon', white = params.variant === 'blanc';
  if (!(routeId in ROUTES)) throw new Error(`voie inconnue : ${routeId}`);
  const engine = await createEngine(canvas, params.backend, params);
  if (!engine.isNDCHalfZRange) throw new Error('profondeur de 0 à 1 indisponible (EXT_clip_control)');
  const counters = instrument(engine), ark = createArk(sceneJson), scene = new Scene(engine);
  scene.useRightHandedSystem = true;
  scene.ambientColor = Color3.White();
  scene.clearColor = new Color4(0, 0, 0, 1);
  scene.autoClear = false;
  scene.detachControl();
  const camera = new PoseCamera('camera', scene);
  camera.minZ = 0.1;
  camera.maxZ = 1e6;

  const fault = query.get('panne'), shared = createShared(ark, fault), root = new TransformNode('corps', scene);
  shared.setBodyAngle(root, Number(query.get('corps') ?? 0));
  const sector = query.get('secteur')?.split(',').map(Number);
  if (sector) shared.setSector(...sector);
  if (white) { shared.air.x = 0; shared.ambientScale = 0; }

  const sun = new DirectionalLight('fuseau', new Vector3(0, -1, 0), scene);
  sun.diffuse = new Color3(...ark.bench('lightColor'));
  sun.intensity = ark.bench('lightIntensity');
  sun.shadowFrustumSize = ark.bench('shadowWidth');
  sun.shadowMinZ = 0;
  sun.shadowMaxZ = ark.bench('shadowDepth');

  let pipeline = null, route, reference = null;
  if (routeId === 'temoin') {
    reference = createSharedLighting(ark);
    route = { createMaterial: (d) => createReferenceMaterial(scene, ark, reference, ark.materials[d.id]) };
    if (params.scene === 'exterieur') {
      const fill = new DirectionalLight('appoint', new Vector3(...ark.bench('spaceLightDirection')).scale(-1).normalize(), scene);
      fill.shadowEnabled = false;
      fill.intensity = ark.bench('spaceLightIntensity');
      fill.includedOnlyMeshes = [];
    }
  } else {
    route = (await ROUTES[routeId]()).createRoute(scene, shared, { sun, getShadowGenerator: () => pipeline.shadowTask.shadowGenerator });
  }

  const startMaterials = performance.now(), materials = new Map(), parts = [];
  const materialFor = (id) => {
    if (!materials.has(id)) {
      const description = describeMaterial(ark, ark.materials[id], { white });
      if (fault === 'bourrelets' && description.ridges) description.ridges = { ...description.ridges, height: description.ridges.height * 0.8 };
      const material = route.createMaterial(description);
      // Sans cette enveloppe, une pièce écartée par le secteur ouvert garderait son ombre.
      if (query.get('ombre-coupee') === '1' && description.cut && description.shadows) {
        material.shadowDepthWrapper = new ShadowDepthWrapper(material, scene, { remappedVariables: route.shadowNames(material) });
      }
      materials.set(id, material);
    }
    return materials.get(id);
  };
  function addPart(part) {
    const thin = createThinPart(scene, root, part, materialFor(part.material), { white }), interior = ark.materials[part.material].lighting === 'interior';
    thin.mesh.receiveShadows = interior;
    if (!interior) { sun.excludedMeshes.push(thin.mesh); scene.lights[1]?.includedOnlyMeshes.push(thin.mesh); }
    parts.push(thin);
    return thin;
  }
  buildScene(ark, params.scene).forEach(addPart);
  const materialsMs = performance.now() - startMaterials;

  const lists = { opaque: new FrameList(), casters: new FrameList() }, spareCaster = parts.find((p) => p.caster).mesh;
  pipeline = await createPipeline(scene, camera, {
    opaque: lists.opaque.meshes, water: null, casters: lists.casters.meshes, light: sun,
    shadow: { mapSize: ark.bench('shadowMapSize'), bias: 0.0006, normalBias: 0.35 },
    bloom: white ? null : { weight: ark.bench('bloomStrength'), threshold: ark.bench('bloomThreshold'), kernel: 96 * params.height / 1080, scale: 0.5 },
    exposure: ark.bench('exposure'),
  });
  if (white) {
    const settings = pipeline.graph.getTaskByName('tons').postProcess.imageProcessingConfiguration;
    settings.toneMappingEnabled = false;
    settings.exposure = 1;
  }

  const shadowWidth = ark.bench('shadowWidth'), texel = shadowWidth / ark.bench('shadowMapSize'), shadowReach = shadowWidth / Math.SQRT2;
  const turn = (v) => Vector3.TransformNormal(new Vector3(...v), root.getWorldMatrix()), toArray = (v) => [v.x, v.y, v.z];

  /** Carte d'ombres placée dans le repère du corps, calée sur ses texels, puis tournée avec lui. */
  function placeShadow(eye) {
    const frame = ark.shadowFrame(eye), toLight = new Vector3(...frame.direction), center = new Vector3(...frame.center);
    const right = Vector3.Cross(new Vector3(...frame.up), toLight).normalize(), up = Vector3.Cross(toLight, right);
    for (const axis of [right, up]) { const s = Vector3.Dot(center, axis); center.addInPlace(axis.scale(Math.round(s / texel) * texel - s)); }
    sun.direction = turn(toArray(toLight)).scale(-1);
    sun.position = turn(toArray(center.add(toLight.scale(frame.depth / 2))));
    return frame.center;
  }

  /** La pose est donnée dans le repère du corps : la caméra tourne avec lui, et l'image ne doit pas dépendre de l'angle. */
  function applyPose(pose, time, all = false) {
    const basis = poseBasis(pose), eye = pose.position;
    const turned = { right: toArray(turn(basis.right)), up: toArray(turn(basis.up)), forward: toArray(turn(basis.forward)) };
    const position = turn(eye);
    camera.setPose({ ...pose, position: toArray(position) }, turned);
    shared.update(position, root);
    if (reference) { reference.eye.splice(0, 3, ...eye); reference.pixelAngle = 0; }
    const planes = frustumPlanes(pose, basis, params.width / params.height), center = placeShadow(eye);
    for (const key in lists) lists[key].begin();
    for (const part of parts) {
      const { visible, casting } = part.select(eye, planes, center, shadowReach, all);
      if (visible) lists.opaque.add(part.mesh);
      if (casting) lists.casters.add(part.mesh);
    }
    if (!lists.casters.count) lists.casters.add(spareCaster);
    for (const key in lists) lists[key].end();
  }

  function render() {
    engine.beginFrame();
    counters.beginFrame();
    scene.render();
    counters.endFrame();
    engine.endFrame();
  }

  const timings = { materialsMs, compileMs: 0 };
  /** Dessine tout jusqu'à ce que chaque programme soit compilé. */
  async function warm(pose) {
    const start = performance.now();
    for (;;) {
      applyPose(pose, 0, true);
      render();
      if (pipeline.graph.isReady()) break;
      if (performance.now() - start > 60000) throw new Error('graphe de rendu non prêt après 60 s');
      await new Promise((resolve) => setTimeout(resolve, 4));
    }
    render();
    return performance.now() - start;
  }
  let warmed = false;
  async function settle() {
    if (warmed) return;
    warmed = true;
    timings.compileMs = await warm({ position: ark.cellPoint(ark.detailCell, 0, 0, 40), target: [0, 0, 0], up: [1, 0, 0], fov: 60 });
  }

  return { engine, scene, counters, ark, shared, root, parts, materials, pipeline, applyPose, render, settle, warm, addPart, timings, routeId };
}

/** Commandes des contrôles (outils/controler.mjs). Positions et poses dans le repère du corps. */
const probe = {
  programs: () => Object.keys(world.engine._compiledEffects).length, // membre interne : pour compter, dans l'essai seulement
  setBodyAngle(degrees) { world.shared.setBodyAngle(world.root, degrees); },
  setSector(from, to) { world.shared.setSector(from, to); },
  setAir(extinction, radius, halfLength) { world.shared.air.x = extinction * (query.get('panne') === 'air' ? 1.1 : 1); if (radius) { world.shared.air.y = radius; world.shared.air.z = halfLength; } },
  async addPlates(plates) {
    for (const p of plates) world.addPart(createPlate(p.id, p.material ?? 'target', p.position, p.normal, p.size));
    await world.warm({ position: plates[0].position.map((v, a) => v + 5 * plates[0].normal[a]), target: plates[0].position, up: [1, 0, 0], fov: 60 });
  },
  /** Dessine une pose et lit des points de l'image (fractions de la largeur et de la hauteur). */
  read(pose, points = [[0.5, 0.5]]) {
    for (let k = 0; k < 2; k++) { world.applyPose(pose, 0); world.render(); }
    const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext('2d', { willReadFrequently: true });
    copy.drawImage(canvas, 0, 0);
    return points.map(([u, v]) => [...copy.getImageData(Math.floor(u * canvas.width), Math.floor(v * canvas.height), 1, 1).data].slice(0, 3));
  },
  compiledText: () => [...world.materials.values()].map((m) => m.compiledShaders).filter(Boolean)[0] ?? null,
};
window.__essai = probe;

const params = readParams();
const bench = createBench(params, {
  applyPose(pose, time) { world.applyPose(pose, time); },
  renderFrame() { world.render(); },
  getCounters: () => world?.counters.last,
  getInfo: () => ({
    engine: 'babylon', version: AbstractEngine.Version, backend: world && obtainedBackend(world.engine), voie: world?.routeId,
    ...world?.timings, programmes: world && probe.programs(),
  }),
  settle: () => world.settle(),
});
try {
  fitCanvas(canvas, params);
  world = await createWorld(params);
  await bench.start(world.ark, canvas);
} catch (error) { bench.fail(error); }

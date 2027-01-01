// Prototype Babylon.js du comparatif : scènes « exterieur » et « interieur », océan et végétation, pilotées par le banc commun.
import { Scene } from '@babylonjs/core/scene.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { AbstractEngine } from '@babylonjs/core/Engines/abstractEngine.js';
import { buildScene, createArk, createBench, fitCanvas, generateDetailTrees, generateTrees, levelCells, poseBasis, readParams } from '../../commun/index.mjs';
import sceneJson from '../../commun/scene.json';
import { createEngine, obtainedBackend } from './engine.js';
import { createPipeline } from './pipeline.js';
import { createSharedLighting } from './lighting.js';
import { createParts, frustumPlanes, sphereVisible } from './parts.js';
import { PoseCamera } from './camera.js';
import { instrument } from './counters.js';
import { FrameList } from './lists.js';
import { Forest } from './forest.js';
import { Ocean } from './ocean.js';

const NEAR = 0.1, FAR = 1e6; // plans fixes : la profondeur inversée en flottants supporte ce rapport de dix millions

const canvas = document.getElementById('view');
let world = null;

async function createWorld(params) {
  const engine = await createEngine(canvas, params.backend, params);
  if (!engine.isNDCHalfZRange) throw new Error('profondeur de 0 à 1 indisponible (EXT_clip_control) : précision insuffisante');
  const counters = instrument(engine), ark = createArk(sceneJson), scene = new Scene(engine);
  scene.useRightHandedSystem = true;
  scene.ambientColor = Color3.White();
  scene.clearColor = new Color4(0, 0, 0, 1);
  scene.autoClear = false;
  scene.detachControl();
  const camera = new PoseCamera('camera', scene);
  camera.minZ = NEAR;
  camera.maxZ = FAR;
  const shared = createSharedLighting(ark);

  const sun = new DirectionalLight('fuseau', new Vector3(0, -1, 0), scene);
  sun.diffuse = new Color3(...ark.bench('lightColor'));
  sun.specular = sun.diffuse;
  sun.intensity = ark.bench('lightIntensity');
  sun.shadowFrustumSize = ark.bench('shadowWidth');
  sun.shadowMinZ = 0;
  sun.shadowMaxZ = ark.bench('shadowDepth');

  const { items } = createParts(scene, ark, shared, buildScene(ark, params.scene));
  if (params.scene === 'exterieur') {
    const fill = new DirectionalLight('appoint', new Vector3(...ark.bench('spaceLightDirection').map((v) => -v)).normalize(), scene);
    fill.shadowEnabled = false; // sinon le graphe de rendu bascule ce drapeau à chaque passe, et tout est à refaire
    fill.intensity = ark.bench('spaceLightIntensity');
    const outside = [...new Set(items.filter((i) => ark.materials[i.part.material].lighting === 'exterior').map((i) => i.node.sourceMesh ?? i.node))];
    fill.includedOnlyMeshes = outside;
    sun.excludedMeshes = outside;
  }

  const cells = params.scene === 'exterieur' ? [] : levelCells(ark, params.vegetation);
  let forest = null;
  if (cells.length || params.scene === 'exterieur') {
    forest = new Forest(scene, ark, shared);
    if (params.scene === 'exterieur') forest.add(generateDetailTrees(ark));
    for (const cell of cells) forest.add(generateTrees(ark, cell));
    forest.build();
  }

  const ocean = params.ocean ? new Ocean(scene, ark, shared, camera) : null;
  if (ocean) for (const item of items) if (item.part.material === 'ocean') { item.water = true; item.plainMaterial = item.node.material; item.node.material = ocean.farMaterial; }

  const lists = { opaque: new FrameList(), water: new FrameList(), casters: new FrameList() };
  const spareCaster = items.find((i) => i.caster).node;
  const pipeline = await createPipeline(scene, camera, {
    opaque: lists.opaque.meshes, water: ocean ? lists.water.meshes : null, casters: lists.casters.meshes, light: sun,
    shadow: { mapSize: ark.bench('shadowMapSize'), bias: 0.0006, normalBias: 0.35 },
    bloom: { weight: ark.bench('bloomStrength'), threshold: ark.bench('bloomThreshold'), kernel: 96 * params.height / 1080, scale: 0.5 },
    exposure: ark.bench('exposure'),
  });
  ocean?.setSceneDepth(pipeline.getSceneDepth());

  const shadowWidth = ark.bench('shadowWidth'), texel = shadowWidth / ark.bench('shadowMapSize'), shadowReach = shadowWidth / Math.SQRT2;

  /** Place la carte d'ombres selon la lumière locale, calée sur ses propres texels pour ne pas trembler. */
  function placeShadow(eye) {
    const frame = ark.shadowFrame(eye), d = frame.direction, toLight = new Vector3(...d), center = new Vector3(...frame.center);
    const right = Vector3.Cross(new Vector3(...frame.up), toLight).normalize(), up = Vector3.Cross(toLight, right);
    for (const axis of [right, up]) { const s = Vector3.Dot(center, axis); center.addInPlace(axis.scale(Math.round(s / texel) * texel - s)); }
    sun.direction = toLight.scale(-1);
    sun.position = center.add(toLight.scale(frame.depth / 2));
    return frame.center;
  }

  function applyPose(pose, time, all = false) {
    const basis = poseBasis(pose), eye = pose.position;
    camera.setPose(pose, basis);
    shared.eye.splice(0, 3, ...eye);
    shared.pixelAngle = 2 * Math.tan(pose.fov * Math.PI / 360) / params.height;
    const planes = frustumPlanes(pose, basis, params.width / params.height), center = placeShadow(eye);
    for (const key in lists) lists[key].begin();
    for (const item of items) {
      if (all || sphereVisible(planes, item.x - eye[0], item.y - eye[1], item.z - eye[2], item.radius)) (item.water ? lists.water : lists.opaque).add(item.node);
      if (item.caster && (all || Math.hypot(item.x - center[0], item.y - center[1], item.z - center[2]) < shadowReach + item.radius)) lists.casters.add(item.node);
    }
    forest?.select(eye, planes, center, lists.opaque, lists.casters, all);
    if (ocean) { ocean.update(eye, time); lists.water.add(ocean.patch); }
    // Une liste vide ferait retirer les ombres des matériaux, et recompiler au retour.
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

  let warmed = false;
  /** Dessine une fois avec tout dans les listes : chaque matériau est compilé avant « ready », pas à son entrée dans le champ. */
  async function settle() {
    if (warmed) return;
    warmed = true;
    const pose = { position: ark.cellPoint(ark.detailCell, 0, 0, 40), target: [0, 0, 0], up: [1, 0, 0], fov: 60 };
    const prepare = async () => {
      const deadline = performance.now() + 60000;
      for (;;) {
        applyPose(pose, 0, true);
        render();
        if (pipeline.graph.isReady()) break;
        if (performance.now() > deadline) throw new Error('graphe de rendu non prêt après 60 s');
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
      render();
    };
    await prepare();
    if (ocean) {
      const meshes = items.filter((i) => !['spindle', 'column-air'].includes(i.part.material)).map((i) => i.node);
      const target = ocean.probe.cubeTexture, deadline = performance.now() + 60000;
      target.renderList = meshes;
      // L'océan y figure avec son matériau simple : il ne peut pas se refléter lui-même.
      const waters = items.filter((i) => i.water);
      for (const item of waters) item.node.material = item.plainMaterial;
      while (!target.isReadyForRendering()) {
        if (performance.now() > deadline) throw new Error('carte d\'environnement non prête après 60 s');
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
      engine.beginFrame();
      scene.activeCamera = camera; // la sonde ne règle sa projection que s'il y en a une, et le dit nulle part
      ocean.captureEnvironment(meshes);
      engine.endFrame();
      for (const item of waters) item.node.material = ocean.farMaterial;
    }
  }

  return { engine, scene, counters, ark, forest, ocean, pipeline, lists, applyPose, render, settle };
}

const params = readParams();
const bench = createBench(params, {
  applyPose(pose, time) { world.applyPose(pose, time); },
  renderFrame() { world.render(); },
  getCounters: () => world?.counters.last,
  getInfo: () => ({ engine: 'babylon', version: AbstractEngine.Version, backend: world && obtainedBackend(world.engine), halfDepthRange: world?.engine.isNDCHalfZRange, trees: world?.forest?.treeCount ?? 0 }),
  settle: () => world.settle(),
});
try {
  fitCanvas(canvas, params);
  world = await createWorld(params);
  await bench.start(world.ark, canvas);
} catch (error) { bench.fail(error); }

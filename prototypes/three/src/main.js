import * as THREE from 'three/webgpu';
import { fog, vec3 } from 'three/tsl';
import sceneJson from '../../commun/scene.json';
import { buildScene, createArk, createBench, fitCanvas, poseBasis, readParams } from '../../commun/index.mjs';
import { Chrono } from './chrono.js';
import { cameraArk, createEngine, createPipeline } from './engine.js';
import { DiffuseAmbientLight, SpindleLight, airVeilFactor } from './lighting.js';
import { createMaterials } from './materials.js';
import { Ocean } from './ocean.js';
import { Vegetation } from './vegetation.js';
import { FloatingWorld } from './world.js';

// Profondeur inversée en flottants : le plan proche peut rester tout près partout, sans plans mobiles.
const NEAR = 0.05;
const FAR = 200000;

// Étalonnage commun aux trois moteurs : un blanc diffus en pleine lumière (radiance 1) sort à 0,80 de la courbe ACES, soit 231/255.
const EXPOSURE_CALIBRATION = 1.31;

const params = readParams();
const canvas = document.getElementById('canvas');
const state = { renderer: null, backend: null, counters: null };
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, params.width / params.height, NEAR, FAR);
const basis = new THREE.Matrix4();
const frustum = new THREE.Frustum(), projection = new THREE.Matrix4();
const world = new FloatingWorld(scene);
let ark, pipeline, light, ocean = null, vegetation = null, chrono = null;

function placeWorld(position, time) {
  const shadow = light.follow(ark, position);
  cameraArk.value.set(...position);
  ocean?.update(position, time);
  vegetation?.update(position, frustum, shadow.center);
  world.follow(position);
}

const bench = createBench(params, {
  applyPose(pose, time) {
    chrono?.start();
    const { right, up, forward } = poseBasis(pose);
    basis.makeBasis(new THREE.Vector3(...right), new THREE.Vector3(...up), new THREE.Vector3(...forward).negate());
    camera.position.set(0, 0, 0);
    camera.quaternion.setFromRotationMatrix(basis);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    placeWorld(pose.position, time);
  },
  renderFrame() {
    const { renderer } = state;
    renderer.info.reset();
    if (chrono) chrono.measure(() => pipeline.render()); else pipeline.render();
  },
  getCounters() {
    if (!state.renderer) return {};
    const { drawCalls, triangles } = state.renderer.info.render;
    return { drawCalls, triangles: Math.round(triangles), instances: countInstances() };
  },
  getInfo: () => ({ engine: 'three', version: THREE.REVISION, backend: state.backend, depth: 'inversée, flottants 32 bits', trees: vegetation?.total ?? 0, ...chrono?.info }),
  settle: () => state.renderer.backend.device?.queue.onSubmittedWorkDone(),
});

/** Instances soumises : pièces répétées et arbres, objets visibles seulement. */
function countInstances() {
  let count = 0;
  for (const { object } of world.anchored) if (object.visible) count += object.isInstancedMesh ? object.count : object.geometry.instanceCount ?? 1;
  return count;
}

/** Carte d'environnement prise une fois, au centre du corps, sans l'océan animé. */
function captureEnvironment(water) {
  const size = ark.bench('environmentMapSize');
  const target = new THREE.CubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cubeCamera = new THREE.CubeCamera(1, FAR, target);
  // Depuis l'axe, les deux bouts du col sont ouverts sur le vide : on y met la couleur de l'air.
  const { background } = scene;
  scene.background = new THREE.Color(...ark.bench('airColor')).multiplyScalar(0.5);
  placeWorld([0, 0, 0], 0);
  // Eau rendue mate le temps de la prise : sinon son reflet du fuseau, vu de l'axe, est une bague éblouissante que l'océan refléterait à son tour.
  const { roughness } = water;
  water.roughness = 1;
  cubeCamera.update(state.renderer, scene);
  water.roughness = roughness;
  scene.background = background;
  return target.texture;
}

async function start() {
  fitCanvas(canvas, params);
  ark = createArk(sceneJson);
  const engine = await createEngine({
    canvas, backend: params.backend, width: params.width, height: params.height, samples: ark.bench('msaaSamples'), exposure: ark.bench('exposure') * EXPOSURE_CALIBRATION,
  });
  state.renderer = engine.renderer;
  state.backend = engine.obtained;

  scene.background = new THREE.Color(0x000000);
  scene.fogNode = fog(vec3(...ark.bench('airColor')), airVeilFactor(ark));

  light = new SpindleLight(ark);
  const ambient = new DiffuseAmbientLight(new THREE.Color(...ark.bench('ambientColor')), ark.bench('ambientIntensity'));
  const spaceLight = new THREE.DirectionalLight(0xffffff, ark.bench('spaceLightIntensity'));
  spaceLight.position.set(...ark.bench('spaceLightDirection'));
  const spaceAmbient = new DiffuseAmbientLight(0xffffff, ark.bench('spaceAmbientIntensity'));
  scene.add(light, light.target, ambient, spaceLight, spaceAmbient);

  const materialOf = createMaterials(ark, { interior: [light, ambient], exterior: [spaceLight, spaceAmbient] });
  let oceanMesh = null;
  for (const part of buildScene(ark, params.scene)) {
    const [object] = world.addPart(part, materialOf(part));
    if (part.id === 'ocean') oceanMesh = object;
  }
  if (params.scene === 'exterieur') vegetation = await Vegetation.create(ark, { world, light, ambient });
  else {
    if (params.ocean) ocean = new Ocean(ark, { environment: captureEnvironment(oceanMesh.material), light, ambient, farMesh: oceanMesh, world });
    if (params.vegetation !== '0') vegetation = await Vegetation.create(ark, { world, light, ambient, level: params.vegetation });
  }

  ({ pipeline } = createPipeline(state.renderer, scene, camera, {
    samples: ark.bench('msaaSamples'), bloomStrength: ark.bench('bloomStrength'), bloomRadius: 0, bloomThreshold: ark.bench('bloomThreshold'),
  }));
  if (params.variant === 'chrono') chrono = new Chrono(state.renderer);
  await bench.start(ark, canvas);
}

start().catch((error) => bench.fail(error));

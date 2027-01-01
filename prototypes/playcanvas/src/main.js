import { version } from 'playcanvas';
import sceneData from '../../commun/scene.json';
import { buildScene, createArk, createBench, fitCanvas, readParams } from '../../commun/index.mjs';
import { createDevice } from './device.js';
import { installArkChunks } from './light-chunks.js';
import { colorFromLinear, MaterialLibrary } from './materials.js';
import { addPart } from './parts.js';
import { Stage } from './stage.js';
import { Ocean } from './ocean.js';
import { Forest } from './trees.js';

const params = readParams();
const ENGINE = 'PlayCanvas';
// Étalonnage commun aux trois prototypes : avec la courbe ACES de Hill, il faut ce gain sur l'exposition du socle pour
// qu'un blanc diffus en pleine lumière sorte à 232 sur 255.
const EXPOSURE_GAIN = 1.35;
// Halo serré autour des pièces lumineuses : quatre niveaux de flou, dont le moteur fait la somme et non la moyenne.
const BLOOM_LEVELS = 4;
// Le moteur applique le seuil après une première réduction : des alvéoles plus fines que le pixel réduit ont déjà perdu
// l'essentiel de leur excès de lumière. Ce gain, réglé à l'œil sur la corolle vue de 45 km, le rend.
const BLOOM_GAIN = 2.5;
let stage = null, ark = null, ocean = null, forest = null, counters = { drawCalls: 0, triangles: 0, instances: 0 };

const bench = createBench(params, {
  applyPose(pose, time) {
    stage.setPose(pose);
    const frame = ark.shadowFrame(pose.position);
    stage.aimLight(frame.direction, frame.center);
    forest?.update(stage, pose);
    ocean?.update(stage, pose, time);
  },
  renderFrame() {
    stage.renderFrame();
    counters = { drawCalls: stage.drawCalls, triangles: stage.triangles, instances: staticInstances + (forest?.instances ?? 0) };
  },
  getCounters: () => counters,
  getInfo: () => ({
    engine: ENGINE, version, backend: stage ? (stage.device.isWebGPU ? 'webgpu' : 'webgl2') : null,
    reverseDepth: Boolean(stage?.camera.camera.camera.reverseZActive),
    hdrFormat: stage?.frame.hdrFormat ?? null,
  }),
  settle: () => {
    forest?.reveal();
    return stage.precompile();
  },
});

let staticInstances = 0;

async function load() {
  const canvas = document.getElementById('canvas');
  fitCanvas(canvas, params);
  const device = await createDevice(canvas, params.backend);
  ark = createArk(sceneData);
  stage = new Stage(canvas, device, { width: params.width, height: params.height, samples: ark.bench('msaaSamples'), exposure: ark.bench('exposure') * EXPOSURE_GAIN });
  const chunks = installArkChunks(device, ark);
  const library = new MaterialLibrary(device, ark, chunks);

  // Le moteur renvoie albédo × éclairement, sans diviser par pi : on divise les éclairements du socle.
  stage.app.scene.ambientLight = colorFromLinear(ark.bench('ambientColor').map((c) => c * ark.bench('ambientIntensity') / Math.PI));
  const light = stage.addSpindleLight({
    shadowSize: ark.bench('shadowWidth'), shadowDepth: ark.bench('shadowDepth'), shadowResolution: ark.bench('shadowMapSize'), color: colorFromLinear(ark.bench('lightColor')),
  });
  light.light.intensity = ark.bench('lightIntensity') / Math.PI;
  stage.setAir(ark.bench('airExtinction'));
  stage.setBloom(ark.bench('bloomStrength') * BLOOM_GAIN / BLOOM_LEVELS, ark.bench('bloomThreshold'), BLOOM_LEVELS);

  const placed = buildScene(ark, params.scene).map((part) => addPart(stage, library, part));
  staticInstances = placed.reduce((sum, { part }) => sum + part.instances.count, 0);
  if (params.scene === 'exterieur' || params.vegetation !== '0') forest = await Forest.create(stage, library, params);
  stage.start();
  if (params.ocean) ocean = await Ocean.create(stage, library, chunks, placed);
  document.getElementById('message').remove();
  await bench.start(ark, canvas);
}

load().catch((error) => bench.fail(error));

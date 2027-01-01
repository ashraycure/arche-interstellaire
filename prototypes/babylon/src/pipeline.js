// Graphe de rendu (FrameGraph) : ombres, opaque, eau, halo, courbe de tons.
import { Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { FrameGraph } from '@babylonjs/core/FrameGraph/frameGraph.js';
import { backbufferColorTextureHandle } from '@babylonjs/core/FrameGraph/frameGraphTypes.js';
import { FrameGraphClearTextureTask } from '@babylonjs/core/FrameGraph/Tasks/Texture/clearTextureTask.js';
import { FrameGraphObjectRendererTask } from '@babylonjs/core/FrameGraph/Tasks/Rendering/objectRendererTask.js';
import { FrameGraphShadowGeneratorTask } from '@babylonjs/core/FrameGraph/Tasks/Rendering/shadowGeneratorTask.js';
import { FrameGraphBloomTask } from '@babylonjs/core/FrameGraph/Tasks/PostProcesses/bloomTask.js';
import { FrameGraphImageProcessingTask } from '@babylonjs/core/FrameGraph/Tasks/PostProcesses/imageProcessingTask.js';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration.js';

const SAMPLES = 4;
/**
 * Étalonnage commun aux trois prototypes : un blanc diffus en pleine lumière du fuseau sort à 232 ± 6 sur 255.
 * La courbe ACES de Babylon.js n'a pas le gain de 1/0,6 de three.js, d'où un facteur plus grand que 1.
 */
const EXPOSURE_GAIN = 2.25;

/**
 * @param objects { opaque, water, casters } : listes de maillages, modifiables d'une image à l'autre
 * @returns le graphe construit, et la texture de profondeur que lit l'océan
 */
export async function createPipeline(scene, camera, { opaque, water, casters, light, shadow, bloom, exposure }) {
  const graph = new FrameGraph(scene);
  scene.frameGraph = graph;
  const full = { width: 100, height: 100 };
  const target = (name, type, format) => graph.textureManager.createRenderTargetTexture(name, {
    size: full,
    sizeIsPercentage: true,
    options: { createMipMaps: false, samples: SAMPLES, types: [type], formats: [format], useSRGBBuffers: [false], labels: [name] },
  });
  const color = target('couleur', Constants.TEXTURETYPE_HALF_FLOAT, Constants.TEXTUREFORMAT_RGBA);
  const depth = target('profondeur', Constants.TEXTURETYPE_FLOAT, Constants.TEXTUREFORMAT_DEPTH32_FLOAT);

  let shadowTask = null;
  if (casters) {
    shadowTask = new FrameGraphShadowGeneratorTask('ombres', graph);
    shadowTask.mapSize = shadow.mapSize;
    shadowTask.light = light;
    shadowTask.camera = camera;
    shadowTask.bias = shadow.bias;
    shadowTask.normalBias = shadow.normalBias;
    // Bord de la carte d'ombres estompé (à 0, la coupure est franche).
    shadowTask.shadowGenerator.frustumEdgeFalloff = 0.15;
    shadowTask.objectList = { meshes: casters, particleSystems: [] };
    graph.addTask(shadowTask);
  }

  const clear = new FrameGraphClearTextureTask('effacer', graph);
  clear.clearColor = true;
  clear.clearDepth = true;
  clear.color = new Color4(0, 0, 0, 1);
  clear.targetTexture = color;
  clear.depthTexture = depth;
  graph.addTask(clear);

  const main = new FrameGraphObjectRendererTask('opaque', graph, scene, { doNotChangeAspectRatio: true });
  main.targetTexture = clear.outputTexture;
  main.depthTexture = clear.outputDepthTexture;
  main.objectList = { meshes: opaque, particleSystems: [] };
  main.camera = camera;
  main.isMainObjectRenderer = true;
  main.disableImageProcessing = true;
  main.resolveMSAAColors = !water;
  main.resolveMSAADepth = !!water;
  if (shadowTask) main.shadowGenerators = [shadowTask];
  graph.addTask(main);

  let lit = main;
  if (water) {
    // L'eau est dessinée dans la même image à quatre échantillons, et lit la profondeur résolue de la passe opaque.
    lit = new FrameGraphObjectRendererTask('eau', graph, scene, { doNotChangeAspectRatio: true });
    lit.targetTexture = main.outputTexture;
    lit.depthTexture = main.outputDepthTexture;
    lit.objectList = { meshes: water, particleSystems: [] };
    lit.camera = camera;
    lit.disableImageProcessing = true;
    if (shadowTask) lit.shadowGenerators = [shadowTask];
    graph.addTask(lit);
  }

  let source = lit.outputTexture;
  if (bloom) {
    const bloomTask = new FrameGraphBloomTask('halo', graph, bloom.weight, bloom.kernel, bloom.threshold, true, bloom.scale);
    bloomTask.sourceTexture = source;
    graph.addTask(bloomTask);
    source = bloomTask.outputTexture;
  }

  const toneTask = new FrameGraphImageProcessingTask('tons', graph);
  const settings = toneTask.postProcess.imageProcessingConfiguration;
  settings.toneMappingEnabled = true;
  settings.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
  settings.exposure = exposure * EXPOSURE_GAIN;
  toneTask.sourceTexture = source;
  toneTask.targetTexture = backbufferColorTextureHandle;
  graph.addTask(toneTask);

  await graph.buildAsync(false);
  return { graph, shadowTask, getSceneDepth: () => graph.textureManager.getTextureFromHandle(depth) };
}

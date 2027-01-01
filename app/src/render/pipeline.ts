// Les passes d'une image (FrameGraph) : ombres, scène (opaques puis transparents), halo au quart de la taille, image finale.
import { Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Vector2 } from '@babylonjs/core/Maths/math.vector.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { FrameGraph } from '@babylonjs/core/FrameGraph/frameGraph.js';
import { FrameGraphTask } from '@babylonjs/core/FrameGraph/frameGraphTask.js';
import type { FrameGraphRenderPass } from '@babylonjs/core/FrameGraph/Passes/renderPass.js';
import { backbufferColorTextureHandle, type FrameGraphTextureHandle } from '@babylonjs/core/FrameGraph/frameGraphTypes.js';
import { FrameGraphClearTextureTask } from '@babylonjs/core/FrameGraph/Tasks/Texture/clearTextureTask.js';
import { FrameGraphObjectRendererTask } from '@babylonjs/core/FrameGraph/Tasks/Rendering/objectRendererTask.js';
import { FrameGraphShadowGeneratorTask } from '@babylonjs/core/FrameGraph/Tasks/Rendering/shadowGeneratorTask.js';
import { FrameGraphCustomPostProcessTask } from '@babylonjs/core/FrameGraph/Tasks/PostProcesses/customPostProcessTask.js';
import { FrameGraphBlurTask } from '@babylonjs/core/FrameGraph/Tasks/PostProcesses/blurTask.js';
import { ThinBlurPostProcess } from '@babylonjs/core/PostProcesses/thinBlurPostProcess.js';
import { ShaderLanguage } from '@babylonjs/core/Materials/shaderLanguage.js';
import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh.js';
import type { Camera } from '@babylonjs/core/Cameras/camera.js';
import type { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { LightSettings } from '../data/content.ts';
import { BLOOM_SCALE, EXTRACT_SHADER, EXTRACT_UNIFORMS, FINAL_SAMPLERS, FINAL_SHADER, FINAL_UNIFORMS, registerPostProcesses } from './postprocess.ts';

/** Largeur du flou du halo, en part de la hauteur de l'image. */
const BLOOM_KERNEL = 96 / 1080;
/** Décalages de la carte d'ombres, éprouvés à l'étape P1 : profondeur, et le long de la normale. */
const SHADOW_BIAS = 0.0006, SHADOW_NORMAL_BIAS = 0.35;
/** Bord de la carte d'ombres estompé (à 0, la coupure est franche). */
const SHADOW_EDGE_FALLOFF = 0.15;

export interface PipelineOptions {
  /** Listes refaites sur place à chaque image (FrameList). */
  readonly drawn: AbstractMesh[];
  readonly casters: AbstractMesh[];
  readonly samples: number;
  /** Côté de la carte d'ombres ; 0 : pas d'ombres. */
  readonly shadowMap: number;
  readonly bloom: boolean;
  /** Faux : ni courbe de tons ni exposition, pour les contrôles. */
  readonly toneMapping: boolean;
}

export interface Pipeline {
  /** Taille de l'image calculée, en part de celle du canevas. À suivre d'un `build`. */
  scale: number;
  /** (Re)construit les textures : au départ, et après tout changement de taille. */
  build(): Promise<void>;
  isReady(): boolean;
  setShadowsActive(active: boolean): void;
  readonly samples: number;
  readonly shadowMap: number;
  readonly bloom: boolean;
  dispose(): void;
}

/**
 * Première tâche du graphe : crée les textures pendant l'enregistrement. Elles appartiennent ainsi à une tâche, et le moteur les libère
 * à chaque reconstruction ; créées ailleurs, elles s'accumuleraient à chaque changement de taille.
 */
class TargetsTask extends FrameGraphTask {
  configure: () => void = () => {};
  override record(): void {
    this.configure();
    this._frameGraph.addPass(this.name).setExecuteFunc(() => {});
  }
}

/** Image finale, qui lit aussi le halo. */
class FinalTask extends FrameGraphCustomPostProcessTask {
  halo: FrameGraphTextureHandle | null = null;
  override record(skipCreationOfDisabledPasses = false): FrameGraphRenderPass {
    const { halo } = this;
    const pass = super.record(skipCreationOfDisabledPasses, undefined, (context) => { if (halo !== null) context.bindTextureHandle(this.drawWrapper.effect!, 'archeHalo', halo); });
    if (halo !== null) pass.addDependencies(halo);
    return pass;
  }
}

export function createPipeline(scene: Scene, camera: Camera, sun: DirectionalLight, light: LightSettings, options: PipelineOptions): Pipeline {
  const engine = scene.getEngine(), webgpu = engine.isWebGPU, graph = new FrameGraph(scene), { samples, shadowMap, bloom } = options;
  const shaderLanguage = webgpu ? ShaderLanguage.WGSL : ShaderLanguage.GLSL;
  let scale = 1;
  registerPostProcesses(webgpu);

  const clear = new FrameGraphClearTextureTask('effacer', graph);
  clear.clearColor = true;
  clear.clearDepth = true;
  clear.color = new Color4(0, 0, 0, 1);

  let shadows: FrameGraphShadowGeneratorTask | null = null;
  if (shadowMap > 0) {
    shadows = new FrameGraphShadowGeneratorTask('ombres', graph);
    shadows.mapSize = shadowMap;
    shadows.light = sun;
    shadows.camera = camera;
    shadows.bias = SHADOW_BIAS;
    shadows.normalBias = SHADOW_NORMAL_BIAS;
    shadows.shadowGenerator.frustumEdgeFalloff = SHADOW_EDGE_FALLOFF;
    shadows.objectList = { meshes: options.casters, particleSystems: [] };
  }

  const main = new FrameGraphObjectRendererTask('scene', graph, scene, { doNotChangeAspectRatio: true });
  main.objectList = { meshes: options.drawn, particleSystems: [] };
  main.camera = camera;
  main.isMainObjectRenderer = true;
  main.disableImageProcessing = true;
  if (shadows) main.shadowGenerators = [shadows];

  let extract: FrameGraphCustomPostProcessTask | null = null, blurs: readonly FrameGraphBlurTask[] = [];
  if (bloom) {
    extract = new FrameGraphCustomPostProcessTask('halo', graph, { fragmentShader: EXTRACT_SHADER, useShaderStore: true, shaderLanguage, uniforms: EXTRACT_UNIFORMS, useAsPostProcess: true });
    extract.onApplyObservable.add((effect) => {
      const width = engine.getRenderWidth() * scale, height = engine.getRenderHeight() * scale;
      effect.setFloat2('archeTexel', 1 / width, 1 / height);
      effect.setFloat('archeThreshold', light.bloomThreshold);
    });
    blurs = [new Vector2(1, 0), new Vector2(0, 1)].map((axis, k) => new FrameGraphBlurTask(`flou-${k}`, graph, new ThinBlurPostProcess(`flou-${k}`, engine, axis, 32)));
  }
  const final = new FinalTask('image', graph, {
    fragmentShader: FINAL_SHADER, useShaderStore: true, shaderLanguage, uniforms: FINAL_UNIFORMS, samplers: bloom ? FINAL_SAMPLERS : [], defines: bloom ? '#define ARCHE_HALO' : '', useAsPostProcess: true,
  });
  final.onApplyObservable.add((effect) => { effect.setFloat3('archeTone', light.exposure, light.bloomStrength, options.toneMapping ? 1 : 0); });

  const targets = new TargetsTask('textures', graph);
  for (const task of [targets, ...(shadows ? [shadows] : []), clear, main, ...(extract ? [extract, ...blurs] : []), final]) graph.addTask(task);
  targets.configure = () => {
    const target = (name: string, part: number, type: number, format: number, count: number): FrameGraphTextureHandle => graph.textureManager.createRenderTargetTexture(name, {
      size: { width: 100 * part, height: 100 * part }, sizeIsPercentage: true,
      options: { createMipMaps: false, samples: count, types: [type], formats: [format], useSRGBBuffers: [false], labels: [name] },
    });
    clear.targetTexture = target('couleur', scale, Constants.TEXTURETYPE_HALF_FLOAT, Constants.TEXTUREFORMAT_RGBA, samples);
    clear.depthTexture = target('profondeur', scale, Constants.TEXTURETYPE_FLOAT, Constants.TEXTUREFORMAT_DEPTH32_FLOAT, samples);
    main.targetTexture = clear.outputTexture;
    main.depthTexture = clear.outputDepthTexture;
    main.resolveMSAAColors = samples > 1;
    let source = main.outputTexture;
    if (extract) {
      for (const [k, task] of [extract, ...blurs].entries()) {
        task.sourceTexture = source;
        task.sourceSamplingMode = Constants.TEXTURE_BILINEAR_SAMPLINGMODE;
        task.targetTexture = target(`halo-${k}`, scale * BLOOM_SCALE, Constants.TEXTURETYPE_HALF_FLOAT, Constants.TEXTUREFORMAT_RGBA, 1);
        source = task.outputTexture;
      }
      // Indépendant de l'échelle de rendu : sinon chaque ajustement compilerait un nouveau flou en plein mouvement.
      const kernel = BLOOM_KERNEL * engine.getRenderHeight() * BLOOM_SCALE;
      for (const task of blurs) (task.postProcess as ThinBlurPostProcess).kernel = kernel;
      final.halo = source;
    }
    final.sourceTexture = main.outputTexture;
    final.sourceSamplingMode = Constants.TEXTURE_BILINEAR_SAMPLINGMODE;
    final.targetTexture = backbufferColorTextureHandle;
  };
  scene.frameGraph = graph;

  return {
    samples, shadowMap, bloom,
    get scale() { return scale; },
    set scale(value) { scale = value; },
    build: () => graph.buildAsync(false),
    isReady: () => graph.isReady(),
    setShadowsActive(active) { if (shadows) shadows.disabled = !active; },
    dispose() { scene.frameGraph = null; graph.dispose(); },
  };
}

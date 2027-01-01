// Création du moteur de rendu : WebGPU d'abord, WebGL 2 en repli. Le navigateur ne télécharge que le moteur dont il se sert.
import type { AbstractEngine } from '@babylonjs/core/Engines/abstractEngine.js';
import { AbstractEngine as EngineBase } from '@babylonjs/core/Engines/abstractEngine.js';
import type { RenderMode, ViewerInfo } from '../app/contracts.ts';

/** Grande échelle : matrices en double précision avec origine à la caméra, et profondeur inversée en flottants. */
const COMMON_OPTIONS = {
  useLargeWorldRendering: true,
  useReverseDepthBuffer: true,
  antialias: false, // l'anticrénelage est fait dans les cibles du graphe de rendu
  stencil: false,
  powerPreference: 'high-performance',
} as const;

async function createWebGL2(canvas: HTMLCanvasElement): Promise<AbstractEngine> {
  const [{ Engine }] = await Promise.all([
    import('@babylonjs/core/Engines/engine.js'),
    import('@babylonjs/core/Engines/Extensions/engine.multiRender.js'), // le graphe de rendu en dépend, sans l'importer
  ]);
  const engine = new Engine(canvas, false, {
    ...COMMON_OPTIONS,
    useNDCHalfZRange: true, // EXT_clip_control : sans elle, la profondeur inversée n'apporte rien
    disableWebGL2Support: false, alpha: false, depth: false, preserveDrawingBuffer: false,
  }, false);
  if (engine.webGLVersion !== 2) { engine.dispose(); throw new Error('WebGL 2 absent de ce navigateur'); }
  if (!engine.isNDCHalfZRange) console.warn('EXT_clip_control absent : les surfaces lointaines et proches l\'une de l\'autre peuvent scintiller');
  return engine;
}

async function createWebGPU(canvas: HTMLCanvasElement): Promise<AbstractEngine> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  if (!gpu || !await gpu.requestAdapter()) throw new Error('WebGPU absent de ce navigateur');
  const [{ WebGPUEngine }] = await Promise.all([
    import('@babylonjs/core/Engines/webgpuEngine.js'),
    import('@babylonjs/core/Engines/WebGPU/Extensions/index.js'),
  ]);
  const engine = new WebGPUEngine(canvas, { ...COMMON_OPTIONS, setMaximumLimits: true });
  await engine.initAsync();
  return engine;
}

const CREATORS = { webgpu: createWebGPU, webgl2: createWebGL2 } as const;

/** Mode demandé, sans repli ; ou le premier qui marche. Lève une erreur si aucun ne marche. */
export async function createEngine(canvas: HTMLCanvasElement, mode: Exclude<RenderMode, 'none'> | null): Promise<AbstractEngine> {
  if (mode) return CREATORS[mode](canvas);
  try { return await createWebGPU(canvas); } catch (gpuProblem) {
    try { return await createWebGL2(canvas); } catch (glProblem) {
      const text = (problem: unknown): string => (problem instanceof Error ? problem.message : String(problem));
      throw new Error(`Ce navigateur n'offre ni WebGPU ni WebGL 2 (${text(gpuProblem)} ; ${text(glProblem)}).`);
    }
  }
}

/** Mode réellement obtenu, lu sur le moteur et non sur la demande. */
export function describeEngine(engine: AbstractEngine): ViewerInfo {
  // Les deux moteurs ont cette méthode ; leur type commun ne la déclare pas.
  const { vendor, renderer } = (engine as AbstractEngine & { getInfo(): { vendor: string; renderer: string } }).getInfo();
  const adapter = [vendor, renderer].filter((t) => t && !t.startsWith('unknown')).join(' ');
  return { engine: 'Babylon.js', version: EngineBase.Version, mode: engine.isWebGPU ? 'webgpu' : 'webgl2', adapter: adapter || null };
}

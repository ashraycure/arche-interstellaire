// Création du moteur de rendu dans le mode demandé, sans repli silencieux.
// Rien n'est importé d'avance : le navigateur ne télécharge que le moteur dont il se sert.

/** Options communes : grands mondes (matrices en 64 bits, origine à la caméra) et profondeur inversée. */
const COMMON_OPTIONS = {
  useLargeWorldRendering: true,
  useReverseDepthBuffer: true,
  antialias: false, // l'anticrénelage est fait dans les cibles du graphe de rendu
  stencil: false,
  powerPreference: 'high-performance',
};

async function createWebGL2(canvas) {
  const [{ Engine }] = await Promise.all([
    import('@babylonjs/core/Engines/engine.js'),
    import('@babylonjs/core/Engines/Extensions/engine.multiRender.js'), // le graphe de rendu en dépend, sans l'importer
  ]);
  const engine = new Engine(canvas, false, {
    ...COMMON_OPTIONS,
    useNDCHalfZRange: true, // EXT_clip_control : sans elle, la profondeur inversée n'apporte rien
    disableWebGL2Support: false,
    alpha: false,
    depth: false,
    preserveDrawingBuffer: false,
  }, false);
  if (engine.webGLVersion !== 2) throw new Error('WebGL 2 demandé, non obtenu');
  return engine;
}

async function createWebGPU(canvas) {
  if (!navigator.gpu) throw new Error('WebGPU demandé, absent de ce navigateur');
  const [{ WebGPUEngine }] = await Promise.all([
    import('@babylonjs/core/Engines/webgpuEngine.js'),
    import('@babylonjs/core/Engines/WebGPU/Extensions/index.js'),
  ]);
  const engine = new WebGPUEngine(canvas, { ...COMMON_OPTIONS, setMaximumLimits: true, enableAllFeatures: true });
  await engine.initAsync();
  if (!engine.isWebGPU) throw new Error('WebGPU demandé, non obtenu');
  return engine;
}

export async function createEngine(canvas, backend, { width, height }) {
  const engine = backend === 'webgpu' ? await createWebGPU(canvas) : await createWebGL2(canvas);
  engine.setSize(width, height, true);
  return engine;
}

/** Mode réellement obtenu, lu sur le moteur et non sur l'adresse. */
export function obtainedBackend(engine) {
  return engine.isWebGPU ? 'webgpu' : `webgl${engine.webGLVersion}`;
}

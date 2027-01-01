// Page de développement du rendu : montre les vues de contrôle sans parcours ni interface, et sert les contrôles chiffrés.
//
//   npm run dev, puis /dev-rendu.html?vue=corolle&rendu=webgl2&qualite=haut     vues : views.ts
//   &tourne=1 : le corps tourne, cent fois plus vite qu'en vrai
//
// outils/controler-rendu.mjs et outils/vues-rendu.mjs s'en servent par window.__rendu. Cette page n'entre pas dans le site construit.
import type { ArkState, Instances, Mesh, Part, Pose, QualityLevel, StateSpec, Vec3, ViewerInfo } from '../../app/contracts.ts';
import { loadDataset } from '../../data/index.ts';
import { createArk, type Ark } from '../../model/index.ts';
import type { Fault } from '../materials/index.ts';
import { createViewer, type BabylonViewer } from '../index.ts';
import { DEV_VIEWS } from './views.ts';

/** Carré horizontal dans son repère : normale +Y, côté 1. Employé par les contrôles comme surface de position connue. */
export interface Plate { readonly id: string; readonly material: string; readonly anchor: Vec3; readonly quaternion: readonly [number, number, number, number]; readonly size: number; readonly cut?: boolean }
export interface OpenOptions { readonly mode?: 'webgpu' | 'webgl2' | null; readonly quality?: QualityLevel; readonly plain?: boolean; readonly toneMapping?: boolean; readonly fault?: Fault | null; readonly plates?: readonly Plate[]; readonly state?: StateSpec; readonly width?: number; readonly height?: number }

const PLATE: Mesh = {
  positions: new Float32Array([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5]), normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), uvs: new Float32Array(8),
  colors: null, indices: new Uint16Array([0, 2, 1, 0, 3, 2]), vertexCount: 4, triangleCount: 2, bounds: { min: [-0.5, 0, -0.5], max: [0.5, 0, 0.5], center: [0, 0, 0], radius: 0.71 },
};
const platePart = ({ id, material, anchor, quaternion, size, cut = false }: Plate): Part => {
  const instances: Instances = { count: 1, ids: [id], anchors: Float64Array.from(anchor), quaternions: Float64Array.from(quaternion), scales: Float32Array.of(size, size, size), colors: null };
  return {
    id, element: id, includes: [], frame: 'body', material, cut, thin: null, dependsOn: { shape: [], placement: [], material: [] },
    shape: () => [{ mesh: PLATE, from: 0 }], placement: () => instances,
  };
};

const ark: Ark = createArk(await loadDataset());
let canvas = document.querySelector<HTMLCanvasElement>('#view')!, viewer: BabylonViewer | null = null;

const hooks = {
  status: 'loading' as 'loading' | 'ready' | 'error', error: null as string | null, info: null as ViewerInfo | null, views: Object.keys(DEV_VIEWS),
  get viewer() { return viewer; }, ark,
  /** (Re)crée l'afficheur. Rend le délai jusqu'à la première image complète, en ms. */
  async open({ mode = null, quality = 'haut', plain = false, toneMapping, fault = null, plates = [], state = {}, width, height }: OpenOptions): Promise<number> {
    const start = performance.now(), fresh = canvas.cloneNode() as HTMLCanvasElement;
    viewer?.dispose();
    canvas.replaceWith(fresh); // un canevas garde à vie le mode de rendu de son premier contexte
    canvas = fresh;
    viewer = await createViewer({ canvas, ark, mode, quality, plain, toneMapping, fault, extraParts: plates.map(platePart), state: ark.resolveState(state) });
    hooks.info = viewer.info;
    viewer.resize(width ?? innerWidth, height ?? innerHeight, 1);
    await viewer.ready;
    return performance.now() - start;
  },
  /** Dessine une pose et un état ; rend les comptes. */
  async show(pose: Pose, state: ArkState) {
    viewer!.setState(state); viewer!.setPose(pose);
    await viewer!.settle();
    viewer!.render(0);
    return viewer!.counters();
  },
  async showView(name: string) {
    const entry = DEV_VIEWS[name];
    if (!entry) throw new Error(`vue inconnue : ${name}`);
    const state = typeof entry.state === 'function' ? entry.state(ark) : ark.resolveState(entry.state);
    return hooks.show(ark.resolveView(entry.view, state), state);
  },
  /** Dessine une pose et lit des points de l'image, en fractions de la largeur et de la hauteur. Niveaux de 0 à 255. */
  async read(pose: Pose, state: StateSpec, points: readonly (readonly [number, number])[] = [[0.5, 0.5]]): Promise<number[][]> {
    await hooks.show(pose, ark.resolveState(state));
    const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext('2d', { willReadFrequently: true })!;
    copy.drawImage(canvas, 0, 0);
    return points.map(([u, v]) => [...copy.getImageData(Math.floor(u * canvas.width), Math.floor(v * canvas.height), 1, 1).data].slice(0, 3));
  },
  /** Programmes compilés depuis la création du moteur : membre interne, lu ici pour les seuls contrôles. */
  programs: (): number => Object.keys((viewer as unknown as { engine: { _compiledEffects: object } }).engine._compiledEffects).length,
  setQuality(level: QualityLevel) { viewer!.setQuality(level); },
  resize(width: number, height: number) { viewer!.resize(width, height, 1); },
  setAir(extinction: number, radius: number, halfLength: number) { viewer!.shared.setAir(extinction, radius, halfLength); },
  /** Travail de la page (ms) et intervalles d'une suite d'images, le corps tournant et la caméra avançant un peu. */
  async measure(name: string, frames: number) {
    await hooks.showView(name);
    const pose = viewer!.pose, work: number[] = [], stamps: number[] = [];
    let state = viewer!.state;
    for (let k = 0; k < frames; k++) {
      stamps.push(await new Promise<number>(requestAnimationFrame));
      const start = performance.now();
      state = ark.advanceRotation(state, 1 / 60);
      viewer!.setState(state); viewer!.setPose({ ...pose, fov: pose.fov * (1 - k * 1e-5) });
      viewer!.render(0);
      work.push(performance.now() - start);
    }
    const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length;
    return { work: mean(work.slice(10)), interval: (stamps[frames - 1] - stamps[10]) / (frames - 11), worst: Math.max(...work.slice(10)) };
  },
};
export type DevHooks = typeof hooks;
declare global { interface Window { __rendu?: DevHooks } }
window.__rendu = hooks;

const query = new URLSearchParams(location.search), name = query.get('vue');
if (query.has('attendre')) hooks.status = 'ready'; // les outils ouvrent l'afficheur eux-mêmes
else try {
  await hooks.open({ mode: query.get('rendu') as 'webgpu' | 'webgl2' | null, quality: (query.get('qualite') ?? 'haut') as QualityLevel });
  await hooks.showView(name ?? 'ensemble');
  hooks.status = 'ready';
  let last = performance.now();
  const loop = (now: number): void => {
    if (query.has('tourne')) { viewer!.setState(ark.advanceRotation(viewer!.state, (now - last) / 10)); viewer!.render(now / 1000); }
    last = now;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  addEventListener('resize', () => { viewer!.resize(innerWidth, innerHeight, 1); void viewer!.settle().then(() => viewer!.render(0)); });
} catch (problem) {
  hooks.status = 'error'; hooks.error = problem instanceof Error ? problem.message : String(problem);
  console.error(problem);
}

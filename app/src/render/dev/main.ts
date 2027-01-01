// Page de développement du rendu : montre les vues de contrôle sans parcours ni interface, et sert les contrôles chiffrés.
//
//   npm run dev, puis /dev-rendu.html?vue=corolle&rendu=webgl2&qualite=haut     vues : views/
//   ou /dev-rendu.html?piece=coque&distance=50m                                 pièces et distances : views/, `closeUps`
//   &lumiere=oeil_nu : un des partis de lumière du dehors (partis, contenu/representation/lumiere.yaml)
//   &tourne=1 : le corps tourne, cent fois plus vite qu'en vrai
//
// outils/controler-rendu.mjs et outils/vues-rendu.mjs s'en servent par window.__rendu. Cette page n'entre pas dans le site construit.
import type { ArkState, ChromeInsets, Instances, LabelPlacement, Mesh, Part, Pose, QualityLevel, StateSpec, Vec3, ViewerInfo } from '../../app/contracts.ts';
import { isPointable, loadDataset } from '../../data/index.ts';
import { createArk, type Ark } from '../../model/index.ts';
import type { Fault } from '../materials/index.ts';
import { createViewer, type BabylonViewer } from '../index.ts';
import { SAMPLE_MATERIALS, SAMPLES, sampleParts } from './samples.ts';
import { CLOSE_UPS, closeUpView, DEV_VIEWS, DISTANCES, VIEW_GROUPS, type DistanceName } from './views/index.ts';

/** Carré horizontal dans son repère : normale +Y, côté 1. Employé par les contrôles comme surface de position connue. */
export interface Plate { readonly id: string; readonly material: string; readonly anchor: Vec3; readonly quaternion: readonly [number, number, number, number]; readonly size: number; readonly cut?: boolean; /** Référentiel ; celui du corps s'il manque. */ readonly frame?: 'body' | 'fixed' }
export interface OpenOptions { readonly mode?: 'webgpu' | 'webgl2' | null; readonly quality?: QualityLevel; readonly plain?: boolean; readonly uniformSky?: boolean; readonly toneMapping?: boolean; readonly fault?: Fault | null; readonly plates?: readonly Plate[]; /** Ajoute les pièces d'essai (samples.ts), toutes ou certaines. */ readonly samples?: boolean | readonly string[]; readonly state?: StateSpec; readonly width?: number; readonly height?: number; /** Parti de lumière du dehors. */ readonly lighting?: string | null }

const PLATE: Mesh = {
  positions: new Float32Array([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5]), normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), uvs: new Float32Array(8),
  colors: null, indices: new Uint16Array([0, 2, 1, 0, 3, 2]), vertexCount: 4, triangleCount: 2, bounds: { min: [-0.5, 0, -0.5], max: [0.5, 0, 0.5], center: [0, 0, 0], radius: 0.71 },
};
const platePart = ({ id, material, anchor, quaternion, size, cut = false, frame = 'body' }: Plate): Part => {
  const instances: Instances = { count: 1, ids: [id], anchors: Float64Array.from(anchor), quaternions: Float64Array.from(quaternion), scales: Float32Array.of(size, size, size), colors: null };
  return {
    id, element: id, includes: [], frame, material, cut, thin: null, dependsOn: { shape: [], placement: [], material: [] },
    shape: () => [{ mesh: PLATE, from: 0 }], placement: () => instances,
  };
};

const real = createArk(await loadDataset()), ark: Ark = { ...real, materials: { ...real.materials, ...SAMPLE_MATERIALS } };
let canvas = document.querySelector<HTMLCanvasElement>('#view')!, viewer: BabylonViewer | null = null;
/** Tampons créés et envoyés à la carte depuis l'ouverture. */
const transfers = { created: 0, sent: 0 };
function watchBuffers(engine: object): void {
  const methods = engine as Record<string, (...args: unknown[]) => unknown>;
  for (const [name, count] of [['createVertexBuffer', 'created'], ['createDynamicVertexBuffer', 'created'], ['createIndexBuffer', 'created'], ['updateDynamicVertexBuffer', 'sent'], ['updateDynamicIndexBuffer', 'sent']] as const) {
    const original = methods[name];
    methods[name] = function (...args) { transfers[count]++; return original.apply(this, args); };
  }
}

const hooks = {
  status: 'loading' as 'loading' | 'ready' | 'error', error: null as string | null, info: null as ViewerInfo | null, views: Object.keys(DEV_VIEWS),
  /** Pièces à regarder aux quatre distances : groupe, pièce, distances. */
  closeUps: Object.entries(VIEW_GROUPS).flatMap(([group, { closeUps }]) => Object.entries(closeUps).map(([name, { part, distances }]) => ({ group, name, part, distances: distances ?? Object.keys(DISTANCES) }))),
  get viewer() { return viewer; }, ark,
  /** (Re)crée l'afficheur. Rend le délai jusqu'à la première image complète, en ms. */
  async open({ mode = null, quality = 'haut', plain = false, uniformSky = false, toneMapping, fault = null, plates = [], samples = false, state = {}, width, height, lighting = null }: OpenOptions): Promise<number> {
    const start = performance.now(), fresh = canvas.cloneNode() as HTMLCanvasElement;
    viewer?.dispose();
    canvas.replaceWith(fresh); // un canevas garde à vie le mode de rendu de son premier contexte
    canvas = fresh;
    viewer = await createViewer({ canvas, ark, mode, quality, plain, uniformSky, toneMapping, fault, lighting, extraParts: [...plates.map(platePart), ...(samples ? sampleParts(ark).filter(({ id }) => samples === true || samples.includes(id)) : [])], state: ark.resolveState(state) });
    watchBuffers((viewer as unknown as { engine: object }).engine);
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
  /** Une pièce à l'une des quatre distances ; rend ses comptes, et si elle est dans l'image. */
  async showCloseUp(name: string, distance: DistanceName) {
    const entry = CLOSE_UPS[name];
    if (!entry) throw new Error(`pièce sans vues de détail : ${name}`);
    const { pose, state } = closeUpView(ark, entry, distance), counts = await hooks.show(pose, state), { drawn } = viewer as unknown as { drawn: { meshes: readonly { name: string }[] } };
    return { ...counts, materials: viewer!.drawnMaterialCount, shown: drawn.meshes.some((mesh) => mesh.name === entry.part) };
  },
  transfers: () => ({ ...transfers }),
  sampleSizes: () => SAMPLES, sampleMaterials: () => SAMPLE_MATERIALS,
  /** Pièces de la dernière image, et triangles du niveau montré. */
  drawnParts(): Record<string, number> {
    const { drawn } = viewer as unknown as { drawn: { meshes: readonly { name: string; subMeshes: readonly { indexCount: number }[] }[] } };
    return Object.fromEntries(drawn.meshes.map((mesh) => [mesh.name, mesh.subMeshes[0].indexCount / 3]));
  },
  /** Joue des images le long d'un segment, sans attendre : la caméra va de `from` à `to`, le corps tourne. */
  glide(from: Pose, to: Pose, state: StateSpec, frames: number): void {
    const start = ark.resolveState(state), between = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let k = 0; k < frames; k++) {
      const t = k / (frames - 1);
      viewer!.setPose({ ...from, position: between(from.position, to.position, t), target: between(from.target, to.target, t) });
      viewer!.setState(ark.advanceRotation(start, k / 60));
      viewer!.render(0);
    }
  },
  /** Dessine une pose et lit des points de l'image, en fractions de la largeur et de la hauteur. Niveaux de 0 à 255. */
  async read(pose: Pose, state: StateSpec, points: readonly (readonly [number, number])[] = [[0.5, 0.5]]): Promise<number[][]> {
    await hooks.show(pose, ark.resolveState(state));
    const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext('2d', { willReadFrequently: true })!;
    copy.drawImage(canvas, 0, 0);
    return points.map(([u, v]) => [...copy.getImageData(Math.floor(u * canvas.width), Math.floor(v * canvas.height), 1, 1).data].slice(0, 3));
  },
  /** Dessine deux poses et compare un rectangle de l'image, en pixels : pire écart (niveaux), et pixels allumés dans la première. */
  async compare(first: Pose, second: Pose, state: StateSpec, [x, y, w, h]: readonly [number, number, number, number]) {
    const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext('2d', { willReadFrequently: true })!, seen: Uint8ClampedArray[] = [];
    for (const pose of [first, second]) { await hooks.show(pose, ark.resolveState(state)); copy.drawImage(canvas, 0, 0); seen.push(copy.getImageData(x, y, w, h).data); }
    let worst = 0, lit = 0;
    for (let i = 0; i < seen[0].length; i += 4) { let level = 0; for (let k = 0; k < 3; k++) { worst = Math.max(worst, Math.abs(seen[0][i + k] - seen[1][i + k])); level = Math.max(level, seen[0][i + k]); } if (level > 8) lit++; }
    return { worst, lit };
  },
  /** Survol, comme dans l'application : désigne et entoure ce qui est sous le pointeur, sauf un fond. */
  async hover(x: number, y: number) {
    const hit = await viewer!.pick(x, y), shown = hit && isPointable(ark.data.content.elements[hit.element], hit.distance) ? hit : null;
    viewer!.highlight(shown?.element ?? null, shown);
    return { element: shown?.element ?? null, instance: shown?.instance ?? null, part: hit?.part ?? null, distance: Math.round(hit?.distance ?? 0) };
  },
  /** Élément de la pièce sous un point de l'écran, sans égard à ce qui était désigné avant. */
  async elementAt(x: number, y: number) { (viewer as unknown as { held: unknown }).held = null; const hit = await viewer!.pick(x, y); return hit && { element: hit.element, part: hit.part }; },
  /** Pixels franchement orange de la dernière image : contours de la mise en avant. `least` : rouge au-dessus duquel un pixel compte ; à 245, le plein orange seulement. */
  orange(least = 200): number {
    const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext('2d')!;
    viewer!.render(0);
    copy.drawImage(canvas, 0, 0);
    const d = copy.getImageData(0, 0, canvas.width, canvas.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > least && Math.abs(d[i + 1] - 138) < 30 && Math.abs(d[i + 2] - 61) < 40) n++;
    return n;
  },
  /** Changements d'élément désigné sous des pointeurs immobiles, le corps tournant. */
  async steadiness(points: readonly (readonly [number, number])[], images: number): Promise<number> {
    let changes = 0;
    for (const [x, y] of points) {
      let last: string | null | undefined;
      for (let k = 0; k < images; k++) {
        viewer!.setState(ark.advanceRotation(viewer!.state, 1 / 10)); viewer!.render(0);
        const now = (await viewer!.pick(x, y))?.element ?? null;
        if (last !== undefined && now !== last) changes++;
        last = now;
      }
    }
    return changes;
  },
  /** Éléments désignés, dans l'ordre, par un pointeur qui va d'un point à l'autre. */
  async sweep(from: readonly [number, number], to: readonly [number, number], steps: number): Promise<string[]> {
    const seen: string[] = [];
    for (let k = 0; k <= steps; k++) { const name = (await viewer!.pick(from[0] + (to[0] - from[0]) * k / steps, from[1] + (to[1] - from[1]) * k / steps))?.element ?? '—'; if (name !== seen.at(-1)) seen.push(name); }
    return seen;
  },
  /** Programmes compilés depuis la création du moteur : membre interne, lu ici pour les seuls contrôles. */
  programs: (): number => Object.keys((viewer as unknown as { engine: { _compiledEffects: object } }).engine._compiledEffects).length,
  /** Partis de lumière du dehors, et passage de l'un à l'autre sans rouvrir. */
  lightings: () => Object.keys(ark.light.settings.outside.schemes),
  setLighting(scheme: string) { viewer!.setLighting(scheme); },
  setQuality(level: QualityLevel) { viewer!.setQuality(level); },
  setInsets(insets: ChromeInsets) { viewer!.setInsets(insets); },
  setSeam(edge: number, under: number) { viewer!.setSeam({ edge, under }); },
  highlight(element: string | null) { viewer!.highlight(element); },
  /** Ancrages pour la dernière image, et durée moyenne (µs) d'un appel répété `again` fois. */
  anchors(elements: readonly string[], again = 0) {
    const out: LabelPlacement[] = [];
    viewer!.anchors(elements, out);
    const start = performance.now();
    for (let k = 0; k < again; k++) { viewer!.render(0); viewer!.anchors(elements, out); }
    const both = performance.now();
    for (let k = 0; k < again; k++) viewer!.render(0);
    return { placements: out, cost: again ? (2 * both - start - performance.now()) / again * 1000 : 0 };
  },
  resize(width: number, height: number) { viewer!.resize(width, height, 1); },
  setAir(extinction: Vec3, radius: number, halfLength: number) { viewer!.shared.setAir(extinction, radius, halfLength); },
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
  await hooks.open({ mode: query.get('rendu') as 'webgpu' | 'webgl2' | null, quality: (query.get('qualite') ?? 'haut') as QualityLevel, lighting: query.get('lumiere') });
  const piece = query.get('piece');
  if (piece) await hooks.showCloseUp(piece, (query.get('distance') ?? '50m') as DistanceName); else await hooks.showView(name ?? 'ensemble');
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

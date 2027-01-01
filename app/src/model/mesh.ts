// Construction des maillages et des exemplaires, en tableaux typés. Face avant en sens direct vue du côté de la normale.
import type { Instances, Mesh, Quat, Vec3 } from '../app/contracts.ts';
import { add, cross, DEG, dot, lerp, normalize, scale, sub } from './math.ts';
import { radial } from './frames.ts';

type Uv = readonly [number, number];
/** Point d'un profil de révolution : position et normale, dans le plan (x, r). */
export interface ProfilePoint { readonly x: number; readonly r: number; readonly nx: number; readonly nr: number }

const DEGENERATE = 1e-18;
const MAX_SHORT_INDEX = 65535;

/** Liste de nombres qui garde sa mémoire d'un maillage à l'autre : la glace se refait trente fois par seconde, sans rien laisser à ramasser. */
class Numbers {
  data = new Float64Array(FIRST_ROOM);
  length = 0;
  private reserve(more: number): void {
    if (this.length + more <= this.data.length) return;
    const grown = new Float64Array(Math.max(2 * this.data.length, this.length + more));
    grown.set(this.data);
    this.data = grown;
  }
  push2(a: number, b: number): void { this.reserve(2); this.data[this.length++] = a; this.data[this.length++] = b; }
  push3(a: number, b: number, c: number): void { this.reserve(3); this.data[this.length++] = a; this.data[this.length++] = b; this.data[this.length++] = c; }
  /** Ce qui est écrit, sans copie : à recopier avant le maillage suivant. */
  get used(): Float64Array { return this.data.subarray(0, this.length); }
}
const FIRST_ROOM = 4 ** 7;
/** Rayons d'un tour, trois nombres chacun : direction (y, z), et angle depuis le départ en radians. Gardés : les mêmes servent sans cesse. */
const spokeCache = new Map<string, Float64Array>();
function spokesOf(cols: number, from: number, to: number): Float64Array {
  const key = `${cols} ${from} ${to}`, known = spokeCache.get(key);
  if (known) return known;
  const made = new Float64Array(3 * (cols + 1));
  for (let c = 0; c <= cols; c++) { const lon = lerp(from, to, c / cols), d = radial(lon); made.set([d[1], d[2], (lon - from) * DEG], 3 * c); }
  spokeCache.set(key, made);
  return made;
}
/** Partagés : les maillages se construisent l'un après l'autre, jamais à deux à la fois. */
const scratch = { positions: new Numbers(), normals: new Numbers(), uvs: new Numbers(), colors: new Numbers(), indices: new Numbers(), kept: new Numbers() };

const refill = (old: Float32Array | undefined, values: Float64Array): Float32Array => {
  if (!old || old.length !== values.length) return new Float32Array(values);
  old.set(values);
  return old;
};
function sameNumbers(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Accumulateur de sommets et de triangles. En créer un oublie ce que contenait le précédent : finir par `build`. */
export class Builder {
  private readonly positions = scratch.positions;
  private readonly normals = scratch.normals;
  private readonly uvs = scratch.uvs;
  private readonly colors = scratch.colors;
  private readonly indices = scratch.indices;

  constructor() { for (const list of Object.values(scratch)) list.length = 0; }

  get count(): number { return this.positions.length / 3; }

  vertex(p: Vec3, n: Vec3, uv: Uv = [0, 0], color: Vec3 | null = null): number {
    this.positions.push3(p[0], p[1], p[2]);
    this.normals.push3(n[0], n[1], n[2]);
    this.uvs.push2(uv[0], uv[1]);
    if (color) this.colors.push3(color[0], color[1], color[2]);
    return this.count - 1;
  }
  position(i: number): Vec3 { const { data } = this.positions; return [data[3 * i], data[3 * i + 1], data[3 * i + 2]]; }
  setNormal(i: number, n: Vec3): void { for (let a = 0; a < 3; a++) this.normals.data[3 * i + a] = n[a]; }
  triangle(a: number, b: number, c: number): void { this.indices.push3(a, b, c); }
  quad(a: number, b: number, c: number, d: number): void { this.indices.push3(a, b, c); this.indices.push3(a, c, d); }

  /** Relie une grille de (rows + 1) × (cols + 1) sommets déjà ajoutés à partir de start, rangée par rangée. */
  grid(start: number, rows: number, cols: number): void {
    const w = cols + 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = start + r * w + c;
      this.quad(a, a + 1, a + w + 1, a + w);
    }
  }
  /** Polygone plan étoilé autour de son premier point, sommets dans l'ordre. */
  polygon(points: readonly Vec3[], normal: Vec3, uvs: readonly Uv[] | null = null, color: Vec3 | null = null): void {
    const ids = points.map((p, k) => this.vertex(p, normal, uvs ? uvs[k] : [0, 0], color));
    for (let k = 1; k < ids.length - 1; k++) this.triangle(ids[0], ids[k], ids[k + 1]);
  }

  /** Surface de révolution autour de l'axe. uv en mètres : u le long du tour au rayon uvRadius, v le long du profil. */
  lathe(points: readonly ProfilePoint[], columns: number, { from = 0, to = 360, uvRadius = 1 }: { from?: number; to?: number; uvRadius?: number } = {}): void {
    const cols = Math.max(1, Math.ceil(columns * (to - from) / 360)), start = this.count;
    // Écrit sans tableau intermédiaire : la glace se refait pendant que la caméra bouge.
    const spokes = spokesOf(cols, from, to);
    let v = 0;
    points.forEach((q, row) => {
      if (row) v += Math.hypot(q.x - points[row - 1].x, q.r - points[row - 1].r);
      for (let c = 0; c < spokes.length; c += 3) {
        const y = spokes[c], z = spokes[c + 1];
        this.positions.push3(q.x, y * q.r, z * q.r);
        this.normals.push3(q.nx, y * q.nr, z * q.nr);
        this.uvs.push2(spokes[c + 2] * uvRadius, v);
      }
    });
    this.grid(start, points.length - 1, cols);
  }

  /** Cylindre ou cône entre deux points, fermé aux bouts. */
  tube(p0: Vec3, p1: Vec3, r0: number, r1: number, sides: number): void {
    const axis = normalize(sub(p1, p0)), helper: Vec3 = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const e1 = normalize(cross(helper, axis)), e2 = cross(axis, e1), start = this.count;
    const around = (k: number): Vec3 => { const a = 2 * Math.PI * k / sides; return add(scale(e1, Math.cos(a)), scale(e2, Math.sin(a))); };
    for (const [end, p, r] of [[0, p0, r0], [1, p1, r1]] as const) {
      for (let k = 0; k <= sides; k++) { const n = around(k); this.vertex(add(p, scale(n, r)), n, [k / sides, end]); }
    }
    this.grid(start, 1, sides);
    for (const [p, r, s] of [[p0, r0, -1], [p1, r1, 1]] as const) this.polygon(Array.from({ length: sides }, (_, k) => add(p, scale(around(k), r))), scale(axis, s));
  }

  /** Ellipsoïde d'axes parallèles au repère. */
  ellipsoid(center: Vec3, radii: Vec3, around: number, up: number): void {
    const start = this.count;
    for (let r = 0; r <= up; r++) for (let c = 0; c <= around; c++) {
      const phi = Math.PI * r / up, a = 2 * Math.PI * c / around;
      const d: Vec3 = [Math.sin(phi) * Math.cos(a), Math.cos(phi), Math.sin(phi) * Math.sin(a)];
      this.vertex([center[0] + d[0] * radii[0], center[1] + d[1] * radii[1], center[2] + d[2] * radii[2]],
        normalize([d[0] / radii[0], d[1] / radii[1], d[2] / radii[2]]), [c / around, r / up]);
    }
    this.grid(start, up, around);
  }

  /** Recalcule des normales lissées d'après les triangles, du côté de la direction reference. */
  smoothNormals(reference: (vertex: number) => Vec3): void {
    const sum = new Float64Array(this.positions.length), corners = this.indices.data;
    for (let k = 0; k < this.indices.length; k += 3) {
      const t = [corners[k], corners[k + 1], corners[k + 2]], [p, q, r] = t.map((i) => this.position(i));
      let f = cross(sub(q, p), sub(r, p));
      if (dot(f, reference(t[0])) < 0) f = scale(f, -1);
      for (const i of t) for (let a = 0; a < 3; a++) sum[3 * i + a] += f[a];
    }
    for (let i = 0; i < this.count; i++) this.setNormal(i, normalize([sum[3 * i], sum[3 * i + 1], sum[3 * i + 2]]));
  }

  /** Retourne les triangles dont le sens contredit la normale de leurs sommets, écarte les triangles nuls, mesure les bornes. `reuse` : voir `Part.shape`. */
  build(reuse?: Mesh): Mesh {
    // Calculé composante par composante, sans tableau intermédiaire : même raison que pour `lathe`.
    const { kept } = scratch, indices = this.indices.data, n = this.normals.data, p = this.positions.data;
    for (let k = 0; k < this.indices.length; k += 3) {
      const a = indices[k], b = indices[k + 1], c = indices[k + 2], i = 3 * a, j = 3 * b, l = 3 * c;
      const ux = p[j] - p[i], uy = p[j + 1] - p[i + 1], uz = p[j + 2] - p[i + 2], vx = p[l] - p[i], vy = p[l + 1] - p[i + 1], vz = p[l + 2] - p[i + 2];
      const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
      if (fx * fx + fy * fy + fz * fz < DEGENERATE) continue;
      const side = fx * (n[i] + n[j] + n[l]) + fy * (n[i + 1] + n[j + 1] + n[l + 1]) + fz * (n[i + 2] + n[j + 2] + n[l + 2]);
      if (side >= 0) kept.push3(a, b, c); else kept.push3(a, c, b);
    }
    const vertexCount = this.count, again = reuse && reuse.vertexCount === vertexCount ? reuse : null;
    const positions = refill(again?.positions, this.positions.used);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < positions.length; k += 3) for (let a = 0; a < 3; a++) { const x = positions[k + a]; if (x < min[a]) min[a] = x; if (x > max[a]) max[a] = x; }
    if (!vertexCount) { min.fill(0); max.fill(0); }
    const center: Vec3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
    let radius = 0;
    for (let k = 0; k < positions.length; k += 3) radius = Math.max(radius, (positions[k] - center[0]) ** 2 + (positions[k + 1] - center[1]) ** 2 + (positions[k + 2] - center[2]) ** 2);
    radius = Math.sqrt(radius);
    return {
      positions, normals: refill(again?.normals, this.normals.used), uvs: refill(again?.uvs, this.uvs.used),
      colors: vertexCount && this.colors.length === this.positions.length ? new Float32Array(this.colors.used) : null,
      indices: again && sameNumbers(again.indices, kept.used) ? again.indices : vertexCount > MAX_SHORT_INDEX ? new Uint32Array(kept.used) : new Uint16Array(kept.used),
      vertexCount, triangleCount: kept.length / 3,
      bounds: { min: [min[0], min[1], min[2]], max: [max[0], max[1], max[2]], center, radius },
    };
  }
}

/** Droite d'un profil, découpée en n mailles, normale constante du côté (sideX, sideR). */
export function straight(x0: number, r0: number, x1: number, r1: number, n: number, sideX: number, sideR: number): ProfilePoint[] {
  const l = Math.hypot(x1 - x0, r1 - r0) || 1;
  let nx = -(r1 - r0) / l, nr = (x1 - x0) / l;
  if (nx * sideX + nr * sideR < 0) { nx = -nx; nr = -nr; }
  return Array.from({ length: n + 1 }, (_, k) => ({ x: lerp(x0, x1, k / n), r: lerp(r0, r1, k / n), nx, nr }));
}

export interface InstanceSpec { readonly id: string; readonly anchor?: Vec3; readonly quaternion?: Quat; readonly scale?: Vec3; readonly color?: Vec3 }

export function createInstances(list: readonly InstanceSpec[]): Instances {
  const count = list.length, colored = list.some((i) => i.color);
  const anchors = new Float64Array(count * 3), quaternions = new Float64Array(count * 4);
  const scales = new Float32Array(count * 3).fill(1), colors = colored ? new Float32Array(count * 3).fill(1) : null;
  list.forEach((item, k) => {
    anchors.set(item.anchor ?? [0, 0, 0], 3 * k);
    quaternions.set(item.quaternion ?? [0, 0, 0, 1], 4 * k);
    if (item.scale) scales.set(item.scale, 3 * k);
    if (item.color && colors) colors.set(item.color, 3 * k);
  });
  return { count, ids: list.map((i) => i.id), anchors, quaternions, scales, colors };
}

/**
 * Exemplaires d'une pièce suiveuse : une place réservée une fois pour toutes, récrite à chaque appel. Rien ne s'y alloue.
 * Le nom d'un exemplaire est celui de sa place dans la liste, pas de l'objet qu'il montre.
 */
export class InstanceWriter implements Instances {
  count = 0;
  readonly ids: readonly string[];
  readonly anchors: Float64Array;
  readonly quaternions: Float64Array;
  readonly scales: Float32Array;
  readonly colors = null;

  constructor(most: number, name: string) {
    this.ids = Array.from({ length: most }, (_, k) => `${name}-${k}`);
    this.anchors = new Float64Array(3 * most); this.quaternions = new Float64Array(4 * most); this.scales = new Float32Array(3 * most);
  }
  get full(): boolean { return this.count >= this.ids.length; }

  /** Ajoute un exemplaire ; sans effet s'il n'y a plus de place. Quaternion : x, y, z, w. */
  add(x: number, y: number, z: number, qx = 0, qy = 0, qz = 0, qw = 1, sx = 1, sy = sx, sz = sx): void {
    if (this.full) return;
    const { anchors, quaternions, scales } = this, k = this.count++;
    anchors[3 * k] = x; anchors[3 * k + 1] = y; anchors[3 * k + 2] = z;
    quaternions[4 * k] = qx; quaternions[4 * k + 1] = qy; quaternions[4 * k + 2] = qz; quaternions[4 * k + 3] = qw;
    scales[3 * k] = sx; scales[3 * k + 1] = sy; scales[3 * k + 2] = sz;
  }
  /**
   * Ajoute un exemplaire posé à (x, r, longitude). Son maillage est dessiné comme à la longitude 0, mais depuis ce point : X vers la proue,
   * -Y en s'éloignant de l'axe, Z vers l'est. Partir de ce point, et non de l'axe, garde au maillage toute sa précision.
   */
  addAround(x: number, r: number, lon: number, size = 1): void {
    const half = lon * DEG / 2, c = Math.cos(half), s = Math.sin(half), cos = c * c - s * s, sin = 2 * s * c;
    this.add(x, -r * cos, r * sin, -s, 0, 0, c, size);
  }
}

/** Une disposition répétée autour de l'axe : noms de tous les exemplaires, et tours à faire depuis celle de référence. */
export interface Ring { readonly ids: readonly string[]; readonly turns: Float64Array }
/** `count` tours égaux ; un nom par tour et par exemplaire de référence, dans cet ordre. */
export function ring(count: number, names: readonly ((turn: number) => string)[]): Ring {
  const ids: string[] = [], turns = new Float64Array(2 * count);
  for (let k = 0; k < count; k++) { turns[2 * k] = Math.cos(Math.PI * k / count); turns[2 * k + 1] = -Math.sin(Math.PI * k / count); for (const name of names) ids.push(name(k)); }
  return { ids, turns };
}
/** Exemplaires de référence, recopiés à chaque tour : on ne calcule que les premiers. Mêmes rotations que `longitudeQuaternion`. */
export function spreadAround(bases: readonly InstanceSpec[], { ids, turns }: Ring, reuse?: Instances): Instances {
  const steps = turns.length / 2, count = steps * bases.length;
  const out = reuse && reuse.count === count ? reuse : { count, ids: count ? ids : [], anchors: new Float64Array(3 * count), quaternions: new Float64Array(4 * count), scales: new Float32Array(3 * count), colors: null };
  const { anchors, quaternions, scales } = out;
  for (let k = 0, i = 0; k < steps; k++) {
    const w = turns[2 * k], x = turns[2 * k + 1], cos = w * w - x * x, sin = -2 * w * x;
    for (let b = 0; b < bases.length; b++, i++) {
      const { anchor: p = ORIGIN, quaternion: q = UPRIGHT, scale: s = UNIT } = bases[b];
      anchors[3 * i] = p[0]; anchors[3 * i + 1] = p[1] * cos + p[2] * sin; anchors[3 * i + 2] = p[2] * cos - p[1] * sin;
      quaternions[4 * i] = w * q[0] + x * q[3]; quaternions[4 * i + 1] = w * q[1] - x * q[2]; quaternions[4 * i + 2] = w * q[2] + x * q[1]; quaternions[4 * i + 3] = w * q[3] - x * q[0];
      scales[3 * i] = s[0]; scales[3 * i + 1] = s[1]; scales[3 * i + 2] = s[2];
    }
  }
  return out;
}
const ORIGIN: Vec3 = [0, 0, 0], UPRIGHT: Quat = [0, 0, 0, 1], UNIT: Vec3 = [1, 1, 1];

/** Matrice 4×4 (colonnes d'abord, 16 nombres) de l'exemplaire i ; translation relative à origin, calculée en double. */
export function instanceMatrix<T extends Float32Array | Float64Array = Float32Array>(instances: Instances, i: number, origin: Vec3 = [0, 0, 0], out: T = new Float32Array(16) as T, offset = 0): T {
  const q = instances.quaternions, s = instances.scales, a = instances.anchors;
  const x = q[4 * i], y = q[4 * i + 1], z = q[4 * i + 2], w = q[4 * i + 3], sx = s[3 * i], sy = s[3 * i + 1], sz = s[3 * i + 2];
  out[offset] = (1 - 2 * (y * y + z * z)) * sx; out[offset + 1] = 2 * (x * y + z * w) * sx; out[offset + 2] = 2 * (x * z - y * w) * sx; out[offset + 3] = 0;
  out[offset + 4] = 2 * (x * y - z * w) * sy; out[offset + 5] = (1 - 2 * (x * x + z * z)) * sy; out[offset + 6] = 2 * (y * z + x * w) * sy; out[offset + 7] = 0;
  out[offset + 8] = 2 * (x * z + y * w) * sz; out[offset + 9] = 2 * (y * z - x * w) * sz; out[offset + 10] = (1 - 2 * (x * x + y * y)) * sz; out[offset + 11] = 0;
  out[offset + 12] = a[3 * i] - origin[0]; out[offset + 13] = a[3 * i + 1] - origin[1]; out[offset + 14] = a[3 * i + 2] - origin[2]; out[offset + 15] = 1;
  return out;
}

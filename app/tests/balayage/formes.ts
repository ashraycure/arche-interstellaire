// Géométrie du balayage : exemplaires placés, maillages qui se percent, volumes balayés par la rotation, distances.
import type { Frame, Instances, Mesh, Part } from '../../src/app/contracts.ts';
import { instanceMatrix } from '../../src/model/index.ts';

/** Neuf nombres par triangle : trois sommets placés dans le référentiel de la pièce. */
type Triangles = Float64Array;
/** x bas, x haut, y bas… : six nombres. */
type Box = Float64Array;

/** Arbre de boîtes sur les triangles d'un exemplaire. Nœud k : boîte `boxes[6k…]`, enfants `right[k]` et k + 1, ou feuille `first[k]`, `count[k]`. */
interface Tree { readonly boxes: Float64Array; readonly right: Int32Array; readonly first: Int32Array; readonly count: Int32Array; readonly order: Int32Array }
const LEAF = 4;

function buildTree(triangles: Triangles): Tree {
  const n = triangles.length / 9, bounds = new Float64Array(6 * n), centers = new Float64Array(3 * n), order = Int32Array.from({ length: n }, (_, k) => k);
  for (let t = 0; t < n; t++) for (let a = 0; a < 3; a++) {
    const p = triangles[9 * t + a], q = triangles[9 * t + 3 + a], r = triangles[9 * t + 6 + a];
    const low = Math.min(p, q, r), high = Math.max(p, q, r);
    bounds[6 * t + 2 * a] = low; bounds[6 * t + 2 * a + 1] = high; centers[3 * t + a] = low + high;
  }
  const size = Math.max(1, 2 * n), boxes = new Float64Array(6 * size), right = new Int32Array(size), first = new Int32Array(size), count = new Int32Array(size);
  let used = 0;
  const split = (from: number, to: number): void => {
    const node = used++, at = 6 * node;
    for (let a = 0; a < 3; a++) { boxes[at + 2 * a] = Infinity; boxes[at + 2 * a + 1] = -Infinity; }
    for (let k = from; k < to; k++) for (let a = 0, t = 6 * order[k]; a < 6; a += 2) { if (bounds[t + a] < boxes[at + a]) boxes[at + a] = bounds[t + a]; if (bounds[t + a + 1] > boxes[at + a + 1]) boxes[at + a + 1] = bounds[t + a + 1]; }
    if (to - from <= LEAF) { first[node] = from; count[node] = to - from; return; }
    let axis = 0;
    for (let a = 1; a < 3; a++) if (boxes[at + 2 * a + 1] - boxes[at + 2 * a] > boxes[at + 2 * axis + 1] - boxes[at + 2 * axis]) axis = a;
    const pivot = boxes[at + 2 * axis] + boxes[at + 2 * axis + 1];
    let middle = from;
    for (let k = from; k < to; k++) if (centers[3 * order[k] + axis] < pivot) { const swap = order[k]; order[k] = order[middle]; order[middle++] = swap; }
    if (middle === from || middle === to) middle = (from + to) >> 1;
    split(from, middle);
    right[node] = used;
    split(middle, to);
  };
  split(0, n);
  return { boxes, right, first, count, order };
}

/** Un exemplaire placé. Ses triangles et son arbre ne se calculent que si quelque chose s'en approche. */
export class Placed {
  readonly box: Box = Float64Array.of(Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity);
  readonly matrix: Float64Array;
  private readonly mesh: Mesh;
  private made: Triangles | null = null;
  private tree_: Tree | null = null;
  private spans_: Float64Array | null = null;
  constructor(mesh: Mesh, instances: Instances, index: number) {
    this.mesh = mesh;
    const m = this.matrix = instanceMatrix(instances, index, [0, 0, 0], new Float64Array(16)), p = mesh.positions;
    for (let v = 0; v < p.length; v += 3) for (let a = 0; a < 3; a++) {
      const value = m[a] * p[v] + m[4 + a] * p[v + 1] + m[8 + a] * p[v + 2] + m[12 + a];
      if (value < this.box[2 * a]) this.box[2 * a] = value;
      if (value > this.box[2 * a + 1]) this.box[2 * a + 1] = value;
    }
  }
  get triangles(): Triangles {
    if (this.made) return this.made;
    const { positions: p, indices } = this.mesh, m = this.matrix, out = new Float64Array(3 * indices.length);
    for (let k = 0; k < indices.length; k++) { const v = 3 * indices[k]; for (let a = 0; a < 3; a++) out[3 * k + a] = m[a] * p[v] + m[4 + a] * p[v + 1] + m[8 + a] * p[v + 2] + m[12 + a]; }
    return this.made = out;
  }
  get tree(): Tree { return this.tree_ ??= buildTree(this.triangles); }
  /** Plus petite et plus grande distance à l'axe, faces comprises. */
  get reach(): readonly [number, number] { return this.reachBetween(-Infinity, Infinity); }
  /** Deux exemplaires de même signature se déduisent l'un de l'autre par un tour autour de l'axe. */
  get signature(): string {
    const m = this.matrix, dot = (i: number, j: number): number => m[i + 1] * m[j + 1] + m[i + 2] * m[j + 2], out: number[] = [m[0], m[4], m[8], m[12]];
    for (let i = 0; i < 16; i += 4) for (let j = i; j < 16; j += 4) out.push(dot(i, j));
    const largest = Math.max(...out.map(Math.abs));
    return out.map((v) => Math.round(v / largest * 1e7)).join(' ');
  }
  /** Place de l'exemplaire après `turn` radians autour de l'axe, arrondie au centimètre : pour reconnaître une disposition régulière. */
  place(turn: number): string {
    const m = this.matrix, c = Math.cos(turn), s = Math.sin(turn), out: number[] = [];
    for (let k = 0; k < 16; k += 4) { const unit = k === 12 ? 100 : 1e4 / Math.hypot(m[k], m[k + 1], m[k + 2]); out.push(Math.round(m[k] * unit), Math.round((m[k + 1] * c - m[k + 2] * s) * unit), Math.round((m[k + 1] * s + m[k + 2] * c) * unit)); }
    return out.join(' ');
  }
  /** Par triangle : x bas, x haut, distances extrêmes à l'axe. */
  get spans(): Float64Array {
    if (this.spans_) return this.spans_;
    const t = this.triangles, out = new Float64Array(t.length / 9 * 4);
    for (let k = 0, i = 0; k < t.length; k += 9, i += 4) {
      const [low, high] = flatReach([t[k + 1], t[k + 2], t[k + 4], t[k + 5], t[k + 7], t[k + 8]]);
      out[i] = Math.min(t[k], t[k + 3], t[k + 6]); out[i + 1] = Math.max(t[k], t[k + 3], t[k + 6]); out[i + 2] = low; out[i + 3] = high;
    }
    return this.spans_ = out;
  }
  /** Distances extrêmes à l'axe des triangles qui ont une part entre ces deux positions. */
  reachBetween(from: number, to: number): readonly [number, number] {
    const s = this.spans;
    let low = Infinity, high = 0;
    for (let i = 0; i < s.length; i += 4) if (s[i] <= to && s[i + 1] >= from) { if (s[i + 2] < low) low = s[i + 2]; if (s[i + 3] > high) high = s[i + 3]; }
    return [low, high];
  }
}

/** Distances extrêmes de l'origine à un polygone plan (y, z, y, z…). */
function flatReach(points: readonly number[]): readonly [number, number] {
  let low = Infinity, high = 0, left = false, right = false;
  for (let k = 0, n = points.length; k < n; k += 2) {
    const y = points[k], z = points[k + 1], y1 = points[(k + 2) % n], z1 = points[(k + 3) % n], dy = y1 - y, dz = z1 - z, l = dy * dy + dz * dz;
    const t = l ? Math.min(1, Math.max(0, -(y * dy + z * dz) / l)) : 0, side = y * dz - z * dy;
    low = Math.min(low, Math.sqrt((y + t * dy) ** 2 + (z + t * dz) ** 2)); high = Math.max(high, Math.sqrt(y * y + z * z));
    // Vue par la tranche, la face ne peut pas entourer l'axe.
    if (Math.abs(side) <= 0.01 * Math.sqrt(l)) { left = right = true; } else if (side > 0) left = true; else right = true;
  }
  return [left && right ? low : 0, high];
}

/** Une pièce dans un état : ses exemplaires placés. */
export interface Shape {
  readonly id: string;
  readonly frame: Frame;
  readonly part: Part;
  readonly mesh: Mesh;
  readonly instances: Instances;
  readonly placed: readonly Placed[];
  /** Exemplaires qui ne se déduisent pas d'un autre par un tour. */
  readonly distinct: readonly Placed[];
  /** Nombre de tours égaux qui ramènent les exemplaires sur eux-mêmes. */
  readonly turns: number;
}
/** Une disposition régulière autour de l'axe : chaque tour amène chaque exemplaire sur un autre. */
function turnsOf(placed: readonly Placed[], distinct: number): number {
  const n = placed.length / distinct;
  if (n < 2 || !Number.isInteger(n)) return 1;
  const places = new Set(placed.map((p) => p.place(0)));
  return placed.every((p) => places.has(p.place(2 * Math.PI / n))) ? n : 1;
}
export function shapeOf(part: Part, mesh: Mesh, instances: Instances): Shape {
  const placed = mesh.triangleCount ? Array.from({ length: instances.count }, (_, k) => new Placed(mesh, instances, k)) : [];
  let distinct: readonly Placed[] | null = null, turns = 0;
  return {
    id: part.id, frame: part.frame, part, mesh, instances, placed,
    get distinct() { return distinct ??= [...new Map(placed.map((p) => [p.signature, p])).values()]; },
    get turns() { return turns ||= turnsOf(placed, this.distinct.length); },
  };
}

const overlap = (a: Box, b: Box): boolean => a[0] <= b[1] && b[0] <= a[1] && a[2] <= b[3] && b[2] <= a[3] && a[4] <= b[5] && b[4] <= a[5];

/** Ce qui perce : de combien, et où. */
export interface Hit { readonly depth: number; readonly x: number; readonly r: number; readonly lon: number }
const hitAt = (depth: number, x: number, y: number, z: number): Hit => ({ depth, x, r: Math.hypot(y, z), lon: Math.atan2(z, -y) * 180 / Math.PI });

/** Arêtes du triangle `a` de `p` contre le triangle `b` de `q`. Ne compte que si l'arête dépasse de plus de `slack` des deux côtés du plan. */
function pierce(p: Triangles, a: number, q: Triangles, b: number, slack: number): Hit | null {
  const ux = q[b + 3] - q[b], uy = q[b + 4] - q[b + 1], uz = q[b + 5] - q[b + 2], vx = q[b + 6] - q[b], vy = q[b + 7] - q[b + 1], vz = q[b + 8] - q[b + 2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (l < 1e-9) return null;
  const side = (i: number): number => ((p[i] - q[b]) * nx + (p[i + 1] - q[b + 1]) * ny + (p[i + 2] - q[b + 2]) * nz) / l;
  const s0 = side(a), s1 = side(a + 3), s2 = side(a + 6);
  for (let e = 0; e < 3; e++) {
    const from = e === 0 ? s0 : e === 1 ? s1 : s2, to = e === 0 ? s1 : e === 1 ? s2 : s0;
    if (from * to >= 0 || Math.abs(from) <= slack || Math.abs(to) <= slack) continue;
    const i = a + 3 * e, j = a + 3 * ((e + 1) % 3), t = from / (from - to), x = p[i] + (p[j] - p[i]) * t, y = p[i + 1] + (p[j + 1] - p[i + 1]) * t, z = p[i + 2] + (p[j + 2] - p[i + 2]) * t;
    const wx = x - q[b], wy = y - q[b + 1], wz = z - q[b + 2], uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, wu = wx * ux + wy * uy + wz * uz, wv = wx * vx + wy * vy + wz * vz;
    const d = uv * uv - uu * vv, m = (uv * wv - vv * wu) / d, n = (uv * wu - uu * wv) / d;
    if (m >= 0 && n >= 0 && m + n <= 1) return hitAt(Math.min(Math.abs(from), Math.abs(to)), x, y, z);
  }
  return null;
}

/** Deux exemplaires du même référentiel se percent-ils ? Rend le premier endroit trouvé. */
function crossPair(a: Placed, b: Placed, slack: number): Hit | null {
  const s = a.tree, t = b.tree, p = a.triangles, q = b.triangles, stack = [0, 0];
  while (stack.length) {
    const j = stack.pop()!, i = stack.pop()!, u = 6 * i, v = 6 * j, A = s.boxes, B = t.boxes;
    if (A[u] > B[v + 1] || B[v] > A[u + 1] || A[u + 2] > B[v + 3] || B[v + 2] > A[u + 3] || A[u + 4] > B[v + 5] || B[v + 4] > A[u + 5]) continue;
    if (s.count[i] && t.count[j]) {
      for (let k = s.first[i]; k < s.first[i] + s.count[i]; k++) for (let m = t.first[j]; m < t.first[j] + t.count[j]; m++) {
        const hit = pierce(p, 9 * s.order[k], q, 9 * t.order[m], slack) ?? pierce(q, 9 * t.order[m], p, 9 * s.order[k], slack);
        if (hit) return hit;
      }
    } else if (!s.count[i] && (t.count[j] || A[u + 1] - A[u] + A[u + 3] - A[u + 2] + A[u + 5] - A[u + 4] > B[v + 1] - B[v] + B[v + 3] - B[v + 2] + B[v + 5] - B[v + 4])) stack.push(i + 1, j, s.right[i], j);
    else stack.push(i, j + 1, i, t.right[j]);
  }
  return null;
}

/** Chaque arête sert-elle un nombre pair de fois ? Le maillage enferme alors un volume. */
export function isClosed({ positions: p, indices }: Mesh): boolean {
  const ids = new Map<string, number>(), edges = new Map<string, number>();
  const weld = (v: number): number => { const key = `${Math.round(p[3 * v] * 100)} ${Math.round(p[3 * v + 1] * 100)} ${Math.round(p[3 * v + 2] * 100)}`; let id = ids.get(key); if (id === undefined) ids.set(key, id = ids.size); return id; };
  for (let k = 0; k < indices.length; k += 3) {
    const t = [weld(indices[k]), weld(indices[k + 1]), weld(indices[k + 2])];
    if (t[0] === t[1] || t[1] === t[2] || t[2] === t[0]) continue;
    for (let e = 0; e < 3; e++) { const [a, b] = [t[e], t[(e + 1) % 3]], key = a < b ? `${a} ${b}` : `${b} ${a}`; edges.set(key, (edges.get(key) ?? 0) + 1); }
  }
  return edges.size > 0 && [...edges.values()].every((n) => n % 2 === 0);
}
/** Un sommet de `a` est-il enfermé dans `b`, dont le maillage est fermé ? Compte les faces au-dessus de lui. */
function inside(a: Placed, b: Placed): Hit | null {
  for (let k = 0; k < 6; k += 2) if (a.box[k] < b.box[k] || a.box[k + 1] > b.box[k + 1]) return null;
  // Direction quelconque : aucune arête du modèle ne lui est parallèle.
  const [x, y, z] = a.triangles, d = [0.5377, 0.6241, 0.5669], q = b.triangles;
  let count = 0;
  for (let t = 0; t < q.length; t += 9) {
    const ux = q[t + 3] - q[t], uy = q[t + 4] - q[t + 1], uz = q[t + 5] - q[t + 2], vx = q[t + 6] - q[t], vy = q[t + 7] - q[t + 1], vz = q[t + 8] - q[t + 2];
    const hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, det = ux * hx + uy * hy + uz * hz;
    if (Math.abs(det) < 1e-9) continue;
    const sx = x - q[t], sy = y - q[t + 1], sz = z - q[t + 2], m = (sx * hx + sy * hy + sz * hz) / det;
    if (m < 0 || m > 1) continue;
    const gx = sy * uz - sz * uy, gy = sz * ux - sx * uz, gz = sx * uy - sy * ux, n = (d[0] * gx + d[1] * gy + d[2] * gz) / det;
    if (n >= 0 && m + n <= 1 && (vx * gx + vy * gy + vz * gz) / det > 0) count++;
  }
  return count % 2 ? hitAt(0, x, y, z) : null;
}

const greatestCommon = (a: number, b: number): number => (b ? greatestCommon(b, a % b) : a);
const commonTurns = (a: Shape, b: Shape): number => greatestCommon(a.turns, b.turns);
/** Ce qui se répète à l'identique autour de l'axe ne s'examine qu'une fois : un exemplaire par tour commun. */
function sector({ placed }: Shape, turns: number): readonly Placed[] {
  if (turns < 2) return placed;
  const done = new Set<string>(), kept: Placed[] = [];
  for (const p of placed) if (!done.has(p.place(0))) { kept.push(p); for (let k = 0; k < turns; k++) done.add(p.place(2 * Math.PI * k / turns)); }
  return kept;
}

/** Deux pièces du même référentiel, ou les exemplaires d'une seule : se percent-elles, ou l'une est-elle enfermée dans l'autre ? */
export function crossing(a: Shape, b: Shape, slack: number, closed: (shape: Shape) => boolean): Hit | null {
  for (const p of sector(a, commonTurns(a, b))) for (const q of b.placed) {
    if (p === q || !overlap(p.box, q.box)) continue;
    const hit = crossPair(p, q, slack) ?? (closed(b) ? inside(p, q) : null) ?? (closed(a) ? inside(q, p) : null);
    if (hit) return hit;
  }
  return null;
}

const SLICES = 48;
/** Distances à l'axe qu'occupent des triangles dans des plans x = constante : pour chaque plan, des intervalles [bas, haut], à la suite. */
function slices({ triangles: t, spans }: Placed, planes: Float64Array): number[][] {
  const out: number[][] = Array.from(planes, () => []);
  for (let k = 0; k < t.length; k += 9) {
    const low = spans[4 * k / 9], high = spans[4 * k / 9 + 1];
    if (high < planes[0] || low > planes[planes.length - 1]) continue;
    let i = 0, top = planes.length;
    while (i < top) { const mid = (i + top) >> 1; if (planes[mid] < low) i = mid + 1; else top = mid; }
    for (; i < planes.length && planes[i] <= high; i++) {
      const x = planes[i], points: number[] = [];
      for (let e = 0; e < 3; e++) {
        const p = k + 3 * e, q = k + 3 * ((e + 1) % 3), u = t[p] - x, v = t[q] - x;
        if (u === 0) points.push(t[p + 1], t[p + 2]);
        if (u * v < 0) { const s = u / (u - v); points.push(t[p + 1] + (t[q + 1] - t[p + 1]) * s, t[p + 2] + (t[q + 2] - t[p + 2]) * s); }
      }
      if (points.length) { const [a, b] = flatReach(points); out[i].push(a, b); }
    }
  }
  return out.map(merged);
}
/** Les mêmes distances, sans recouvrement : un tour complet de facettes devient un seul intervalle. */
function merged(list: readonly number[]): number[] {
  const order = Array.from({ length: list.length / 2 }, (_, k) => 2 * k).sort((a, b) => list[a] - list[b]), out: number[] = [];
  for (const k of order) { if (out.length && list[k] <= out[out.length - 1]) out[out.length - 1] = Math.max(out[out.length - 1], list[k + 1]); else out.push(list[k], list[k + 1]); }
  return out;
}
/** Plans communs à deux exemplaires : réguliers dans ce qu'ils partagent de l'axe, plus les faces perpendiculaires à l'axe. */
function planesOf(a: Placed, b: Placed): Float64Array {
  const from = Math.max(a.box[0], b.box[0]), to = Math.min(a.box[1], b.box[1]), list = new Set<number>();
  for (let k = 0; k <= SLICES; k++) list.add(from + (to - from) * k / SLICES);
  for (const { triangles: t } of [a, b]) for (let k = 0; k < t.length; k += 9) if (t[k] === t[k + 3] && t[k] === t[k + 6] && t[k] >= from && t[k] <= to) list.add(t[k]);
  return Float64Array.from(list).sort();
}

/** Ce que mesure la rencontre d'une pièce fixe et d'une pièce du corps, à tous les angles de rotation. */
export interface Meeting { readonly hit: Hit | null; /** Plus petit écart mesuré, en mètres ; infini si rien n'est en vis-à-vis. */ readonly gap: number }
/**
 * Le corps tourne : une pièce fixe rencontre une pièce du corps si elles occupent, au même x, la même distance à l'axe, quelle que soit la
 * longitude. Exact plan par plan. L'écart ne se mesure que le long du rayon ou de l'axe, et seulement sous `near`.
 */
export function meeting(fixed: Shape, body: Shape, slack: number, near: number): Meeting {
  let gap = Infinity;
  for (const a of fixed.distinct) for (const b of body.distinct) {
    const along = Math.max(a.box[0], b.box[0]) - Math.min(a.box[1], b.box[1]);
    if (along > near) continue;
    const from = Math.max(a.box[0], b.box[0]), to = Math.min(a.box[1], b.box[1]), A0 = along > 0 ? a.reach : a.reachBetween(from, to), B0 = along > 0 ? b.reach : b.reachBetween(from, to);
    const across = Math.max(A0[0], B0[0]) - Math.min(A0[1], B0[1]);
    if (across > near) continue;
    if (along > 0) { if (across <= 0) gap = Math.min(gap, along); continue; }
    const planes = planesOf(a, b), A = slices(a, planes), B = slices(b, planes);
    for (let k = 0; k < planes.length; k++) for (let i = 0; i < A[k].length; i += 2) for (let j = 0; j < B[k].length; j += 2) {
      const apart = Math.max(A[k][i], B[k][j]) - Math.min(A[k][i + 1], B[k][j + 1]);
      if (apart > 0) gap = Math.min(gap, apart);
      else if (A[k][i] < B[k][j + 1] - slack && B[k][j] < A[k][i + 1] - slack) return { hit: { depth: -apart, x: planes[k], r: Math.max(A[k][i], B[k][j]), lon: NaN }, gap: 0 };
    }
  }
  return { hit: null, gap };
}

/** Un point est-il à moins de `reach` d'une face de l'exemplaire ? */
export function touches(shape: Placed, x: number, y: number, z: number, reach: number): boolean {
  const { box } = shape;
  if (x < box[0] - reach || x > box[1] + reach || y < box[2] - reach || y > box[3] + reach || z < box[4] - reach || z > box[5] + reach) return false;
  const { boxes, right, first, count, order } = shape.tree, t = shape.triangles, stack = [0];
  while (stack.length) {
    const node = stack.pop()!, at = 6 * node;
    if (x < boxes[at] - reach || x > boxes[at + 1] + reach || y < boxes[at + 2] - reach || y > boxes[at + 3] + reach || z < boxes[at + 4] - reach || z > boxes[at + 5] + reach) continue;
    if (!count[node]) { stack.push(node + 1, right[node]); continue; }
    for (let k = first[node]; k < first[node] + count[node]; k++) if (distanceTo(t, 9 * order[k], x, y, z) <= reach) return true;
  }
  return false;
}
/** Distance d'un point à un triangle. Appelée des millions de fois : rien n'y est alloué. */
function distanceTo(t: Triangles, k: number, x: number, y: number, z: number): number {
  const ux = t[k + 3] - t[k], uy = t[k + 4] - t[k + 1], uz = t[k + 5] - t[k + 2], vx = t[k + 6] - t[k], vy = t[k + 7] - t[k + 1], vz = t[k + 8] - t[k + 2], wx = x - t[k], wy = y - t[k + 1], wz = z - t[k + 2];
  const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, wu = wx * ux + wy * uy + wz * uz, wv = wx * vx + wy * vy + wz * vz, d = uu * vv - uv * uv;
  if (d > 1e-12) {
    const m = (vv * wu - uv * wv) / d, n = (uu * wv - uv * wu) / d, gx = wx - m * ux - n * vx, gy = wy - m * uy - n * vy, gz = wz - m * uz - n * vz;
    if (m >= 0 && n >= 0 && m + n <= 1) return Math.sqrt(gx * gx + gy * gy + gz * gz);
  }
  let best = Infinity;
  for (let edge = 0; edge < 3; edge++) {
    const a = k + 3 * edge, b = k + 3 * ((edge + 1) % 3), ex = t[b] - t[a], ey = t[b + 1] - t[a + 1], ez = t[b + 2] - t[a + 2], ox = x - t[a], oy = y - t[a + 1], oz = z - t[a + 2];
    const s = Math.min(1, Math.max(0, (ox * ex + oy * ey + oz * ez) / (ex * ex + ey * ey + ez * ez || 1))), gx = ox - s * ex, gy = oy - s * ey, gz = oz - s * ez;
    best = Math.min(best, gx * gx + gy * gy + gz * gz);
  }
  return Math.sqrt(best);
}

/** Volume enfermé par un maillage fermé, compté positif si ses faces regardent vers le dehors. Les volumes de pièces qui se ferment l'une l'autre s'ajoutent. */
export function enclosedVolume({ positions: p, indices: t }: Mesh): number {
  let sum = 0;
  for (let k = 0; k < t.length; k += 3) { const a = 3 * t[k], b = 3 * t[k + 1], c = 3 * t[k + 2]; sum += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); }
  return sum / 6;
}
const faces = ({ positions: p, indices: t }: Mesh, add: (area: number, radius: number) => void): void => {
  for (let k = 0; k < t.length; k += 3) {
    const [a, b, c] = [3 * t[k], 3 * t[k + 1], 3 * t[k + 2]], u = [0, 1, 2].map((i) => p[b + i] - p[a + i]), v = [0, 1, 2].map((i) => p[c + i] - p[a + i]), r = (i: number): number => Math.hypot(p[i + 1], p[i + 2]);
    add(Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2, (r(a) + r(b) + r(c)) / 3);
  }
};
export function surfaceArea(mesh: Mesh): number { let sum = 0; faces(mesh, (area) => { sum += area; }); return sum; }
/** Volume qu'engendre une tranche plane, dessinée dans un demi-plan qui contient l'axe, en faisant un tour (théorème de Guldin). */
export function revolvedVolume(mesh: Mesh): number { let sum = 0; faces(mesh, (area, radius) => { sum += 2 * Math.PI * radius * area; }); return sum; }

/** Défauts d'un maillage : nombres, indices, normales, sens des faces. */
export function meshFaults({ positions: p, normals: n, uvs, colors, indices, vertexCount, triangleCount }: Mesh): string[] {
  const faults: string[] = [], finite = (list: ArrayLike<number> | null): boolean => { if (list) for (let i = 0; i < list.length; i++) if (!Number.isFinite(list[i])) return false; return true; };
  if (![p, n, uvs, colors].every(finite)) faults.push('nombres non finis');
  if (p.length !== 3 * vertexCount || n.length !== p.length || uvs.length !== 2 * vertexCount || indices.length !== 3 * triangleCount) faults.push('tailles de tableaux');
  let wrongNormals = 0, against = 0, outOfRange = 0;
  for (let i = 0; i < n.length; i += 3) if (Math.abs(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2] - 1) > 2e-3) wrongNormals++;
  for (let k = 0; k < indices.length; k += 3) {
    const a = 3 * indices[k], b = 3 * indices[k + 1], c = 3 * indices[k + 2];
    if (Math.max(a, b, c) >= p.length) { outOfRange++; continue; }
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    if ((uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]) < -1e-9) against++;
  }
  if (outOfRange) faults.push('indice hors bornes');
  if (wrongNormals) faults.push(`${wrongNormals} normales non unitaires`);
  if (against) faults.push(`${against} triangles à l'envers`);
  return faults;
}

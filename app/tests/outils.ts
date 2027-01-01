// Ce que les contrôles partagent : données compilées, arche, mesure d'une pièce dans le repère de l'arche.
import { readFileSync } from 'node:fs';
import type { ArkState, Part, QualityLevel, Vec3 } from '../src/app/contracts.ts';
import type { Dataset } from '../src/data/content.ts';
import { expect } from 'vitest';
import { createArk, instanceMatrix, type Ark } from '../src/model/index.ts';
import { cross, dot, sub } from '../src/model/math.ts';

const read = (name: string): unknown => JSON.parse(readFileSync(new URL(`../genere/${name}.json`, import.meta.url), 'utf8'));
export const dataset = {
  parameters: read('parametres'), cells: read('carte'), river: read('fleuve'), biomes: read('milieux'), nomenclature: read('nomenclature'), content: read('contenu'),
} as Dataset;
export const ark = createArk(dataset);
/** Une arche plus large et plus longue : toute pièce doit la suivre (décision D88). */
export const wider = ark.withParameters({ 'corps.rayon': 5400, 'corps.longueur': 11000 });
/** Valeur à un mètre près, sauf mention. */
export const near = (value: number, expected: number, what: string, tolerance = 1): void =>
  expect(Math.abs(value - expected), `${what} : ${value} au lieu de ${expected}`).toBeLessThanOrEqual(tolerance);

/** Sommet placé : position sur l'axe et distance à l'axe. */
export interface Placed { readonly x: number; readonly r: number; readonly instance: string }
/** Tous les sommets des exemplaires d'une pièce, dans son référentiel. `eye` : la caméra, pour une pièce suiveuse, qui n'a sans elle aucun exemplaire. */
export function placedVertices(part: Part, state: ArkState, level: QualityLevel = 'haut', eye?: Vec3): Placed[] {
  const { mesh } = part.shape(state, level)[0], instances = part.placement(state, undefined, eye), m = new Float64Array(16), p = mesh.positions, out: Placed[] = [];
  const used = new Set(mesh.indices);
  for (let i = 0; i < instances.count; i++) {
    instanceMatrix(instances, i, [0, 0, 0], m);
    for (const v of used) {
      const [x, y, z] = [p[3 * v], p[3 * v + 1], p[3 * v + 2]], at = (k: number): number => m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k];
      out.push({ x: at(0), r: Math.hypot(at(1), at(2)), instance: instances.ids[i] });
    }
  }
  return out;
}
export function partOf(id: string, from: Ark = ark): Part {
  const part = from.parts.find((p) => p.id === id);
  if (!part) throw new Error(`pièce absente : ${id}`);
  return part;
}
const lowest = (values: readonly number[]): number => values.reduce((a, b) => Math.min(a, b), Infinity);
const highest = (values: readonly number[]): number => values.reduce((a, b) => Math.max(a, b), -Infinity);

/** Mesures d'une pièce : bornes, et rayons extrêmes à une position. */
export function measure(id: string, state: ArkState, from: Ark = ark) {
  const points = placedVertices(partOf(id, from), state);
  const around = (x: number, slack = 0.5): number[] => points.filter((p) => Math.abs(p.x - x) < slack).map((p) => p.r);
  return {
    empty: points.length === 0, points,
    minX: lowest(points.map((p) => p.x)), maxX: highest(points.map((p) => p.x)), minR: lowest(points.map((p) => p.r)), maxR: highest(points.map((p) => p.r)),
    innerAt: (x: number): number => lowest(around(x)), outerAt: (x: number): number => highest(around(x)),
  };
}

type Triangle = readonly [Vec3, Vec3, Vec3];
/** Triangles d'une pièce placés dans son référentiel ; le premier exemplaire seulement si `first`. */
export function placedTriangles(part: Part, state: ArkState, level: QualityLevel = 'haut', first = false): Triangle[] {
  const { positions: p, indices } = part.shape(state, level)[0].mesh, instances = part.placement(state), m = new Float64Array(16), out: Triangle[] = [];
  for (let i = 0; i < (first ? Math.min(1, instances.count) : instances.count); i++) {
    instanceMatrix(instances, i, [0, 0, 0], m);
    const place = (v: number): Vec3 => { const at = (k: number): number => m[k] * p[3 * v] + m[4 + k] * p[3 * v + 1] + m[8 + k] * p[3 * v + 2] + m[12 + k]; return [at(0), at(1), at(2)]; };
    for (let k = 0; k < indices.length; k += 3) out.push([place(indices[k]), place(indices[k + 1]), place(indices[k + 2])]);
  }
  return out;
}
/** Vrai si le segment ab perce le triangle. */
function pierces(a: Vec3, b: Vec3, [p, q, r]: Triangle): boolean {
  const u = sub(q, p), v = sub(r, p), d = sub(b, a), h = cross(d, v), det = dot(u, h);
  if (Math.abs(det) < 1e-9) return false;
  const s = sub(a, p), i = dot(s, h) / det, g = cross(s, u), j = dot(d, g) / det, t = dot(v, g) / det;
  return i >= 0 && j >= 0 && i + j <= 1 && t >= 0 && t <= 1;
}
/** Nombre de paires de triangles qui se coupent, d'une surface à l'autre. */
export function crossings(first: readonly Triangle[], second: readonly Triangle[]): number {
  // Boîtes à plat : un pétale a dix mille triangles, le bouclier plus de mille.
  const boxes = (list: readonly Triangle[]) => Float64Array.from(list.flatMap((t) => [0, 1, 2].flatMap((k) => [Math.min(t[0][k], t[1][k], t[2][k]), Math.max(t[0][k], t[1][k], t[2][k])])));
  const a = boxes(first), b = boxes(second);
  const cuts = (a: Triangle, b: Triangle): boolean => a.some((p, k) => pierces(p, a[(k + 1) % 3], b));
  let count = 0;
  for (let i = 0; i < a.length; i += 6) for (let j = 0; j < b.length; j += 6) {
    if (a[i] > b[j + 1] || a[i + 1] < b[j] || a[i + 2] > b[j + 3] || a[i + 3] < b[j + 2] || a[i + 4] > b[j + 5] || a[i + 5] < b[j + 4]) continue;
    if (cuts(first[i / 6], second[j / 6]) || cuts(second[j / 6], first[i / 6])) count++;
  }
  return count;
}

/** Distance à l'axe de la partie des triangles comprise entre les plans x = -halfLength et x = halfLength : exacte, `Infinity` s'il n'y en a pas. */
export function radiusWithin(triangles: readonly Triangle[], halfLength: number): number {
  let best = Infinity;
  for (const triangle of triangles) {
    let polygon: Vec3[] = [...triangle];
    for (const sign of [1, -1]) polygon = polygon.flatMap((p, k) => {
      const q = polygon[(k + 1) % polygon.length], u = halfLength - sign * p[0], v = halfLength - sign * q[0], t = u / (u - v);
      return [...(u >= 0 ? [p] : []), ...(u * v < 0 ? [[0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t) as unknown as Vec3] : [])];
    });
    // Vu le long de l'axe : distance de l'origine au polygone.
    let left = 0, right = 0;
    polygon.forEach(([, y, z], k) => {
      const [, y1, z1] = polygon[(k + 1) % polygon.length], dy = y1 - y, dz = z1 - z, t = Math.min(1, Math.max(0, -(y * dy + z * dz) / (dy * dy + dz * dz || 1))), side = y * dz - z * dy;
      best = Math.min(best, Math.hypot(y + t * dy, z + t * dz));
      // Sous un centimètre, le polygone est vu par la tranche, ou l'arête est nulle : il ne peut pas entourer l'axe.
      if (Math.abs(side) < 0.01 * Math.hypot(dy, dz)) { left++; right++; } else if (side > 0) left++; else if (side < 0) right++;
    });
    if (polygon.length && !(left && right)) best = 0;
  }
  return best;
}

/** Lignes d'un tableau du document 02, sous un titre donné, cellules débarrassées des marques de source. */
export function documentTable(heading: string): string[][] {
  const text = readFileSync(new URL('../../docs/arche/02-geometrie-et-rotation.md', import.meta.url), 'utf8');
  const start = text.indexOf(`### ${heading}`);
  if (start < 0) throw new Error(`titre absent du document 02 : ${heading}`);
  const lines = text.slice(start).split(/\r?\n/), first = lines.findIndex((l) => l.startsWith('|')), table = lines.slice(first);
  const end = table.findIndex((l) => !l.startsWith('|'));
  return table.slice(0, end).filter((l) => !/^\|[-| ]+\|$/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.replace(/\[[SDE] (?:[^[\]]|\[[^\]]*\])*\]/g, '').trim()));
}
/** Nombres d'une cellule : « -12 400 », « vers +6200 », « -1900 à +1900 ». */
export const numbers = (cell: string): number[] => [...cell.matchAll(/[-+]?\d+(?: \d{3})*/g)].map((m) => Number(m[0].replaceAll(' ', '')));

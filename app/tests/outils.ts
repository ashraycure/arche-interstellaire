// Ce que les contrôles partagent : données compilées, arche, mesure d'une pièce dans le repère de l'arche.
import { readFileSync } from 'node:fs';
import type { ArkState, Part, QualityLevel, Vec3 } from '../src/app/contracts.ts';
import type { Dataset } from '../src/data/content.ts';
import { createArk, instanceMatrix, type Ark } from '../src/model/index.ts';
import { cross, dot, sub } from '../src/model/math.ts';

const read = (name: string): unknown => JSON.parse(readFileSync(new URL(`../genere/${name}.json`, import.meta.url), 'utf8'));
export const dataset = {
  parameters: read('parametres'), cells: read('carte'), biomes: read('milieux'), nomenclature: read('nomenclature'), content: read('contenu'),
} as Dataset;
export const ark = createArk(dataset);

/** Sommet placé : position sur l'axe et distance à l'axe. */
export interface Placed { readonly x: number; readonly r: number; readonly instance: string }
/** Tous les sommets des exemplaires d'une pièce, dans son référentiel. */
export function placedVertices(part: Part, state: ArkState, level: QualityLevel = 'haut'): Placed[] {
  const { mesh } = part.shape(state, level)[0], instances = part.placement(state), m = new Float64Array(16), p = mesh.positions, out: Placed[] = [];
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
  const near = (x: number, slack = 0.5): number[] => points.filter((p) => Math.abs(p.x - x) < slack).map((p) => p.r);
  return {
    empty: points.length === 0, points,
    minX: lowest(points.map((p) => p.x)), maxX: highest(points.map((p) => p.x)), minR: lowest(points.map((p) => p.r)), maxR: highest(points.map((p) => p.r)),
    innerAt: (x: number): number => lowest(near(x)), outerAt: (x: number): number => highest(near(x)),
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
  const box = (t: Triangle) => [0, 1, 2].map((k) => [Math.min(t[0][k], t[1][k], t[2][k]), Math.max(t[0][k], t[1][k], t[2][k])]);
  const others = second.map((t) => ({ t, b: box(t) }));
  const cuts = (a: Triangle, b: Triangle): boolean => a.some((p, k) => pierces(p, a[(k + 1) % 3], b));
  let count = 0;
  for (const t of first) { const b = box(t); for (const o of others) if (b.every(([low, high], k) => low <= o.b[k][1] && high >= o.b[k][0]) && (cuts(t, o.t) || cuts(o.t, t))) count++; }
  return count;
}

/** Lignes d'un tableau du document 02, sous un titre donné, cellules débarrassées des marques de source. */
export function documentTable(heading: string): string[][] {
  const text = readFileSync(new URL('../../docs/arche/02-geometrie-et-rotation.md', import.meta.url), 'utf8');
  const start = text.indexOf(`### ${heading}`);
  if (start < 0) throw new Error(`titre absent du document 02 : ${heading}`);
  const lines = text.slice(start).split(/\r?\n/), first = lines.findIndex((l) => l.startsWith('|')), table = lines.slice(first);
  const end = table.findIndex((l) => !l.startsWith('|'));
  return table.slice(0, end).filter((l) => !/^\|[-| ]+\|$/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.replace(/\[[SDE] [^\]]*\]/g, '').trim()));
}
/** Nombres d'une cellule : « -12 400 », « vers +6200 », « -1900 à +1900 ». */
export const numbers = (cell: string): number[] => [...cell.matchAll(/[-+]?\d+(?: \d{3})*/g)].map((m) => Number(m[0].replaceAll(' ', '')));

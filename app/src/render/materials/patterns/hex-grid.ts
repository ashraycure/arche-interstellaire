// Pavage en hexagones, côtés plats vers ±u, un centre à l'origine : ce que partagent les motifs qui découpent une surface ainsi. Pas un motif.
import type { Node } from '../graph.ts';
import type { Vocabulary } from './pattern.ts';

/** `q` : position, en largeurs d'hexagone (deux coordonnées). Rend la distance au bord le plus proche, dans la même unité, et la case, deux nombres entiers à tirer au sort. */
export function hexGrid({ abs, add, floor, fract, max, mix, mul, split, step, sub, vec3 }: Vocabulary, q: Node): { readonly edge: Node; readonly cell: Node } {
  const root3 = Math.sqrt(3), at = split(q), column = at.x, row = mul(at.y, 1 / root3);
  // Deux grilles de centres, décalées d'une demi-case : le plus proche l'emporte.
  const around = (shift: number) => {
    const a = add(column, shift), b = add(row, shift), x = sub(fract(a), 0.5), y = mul(sub(fract(b), 0.5), root3);
    return { x: abs(x), y: abs(y), square: add(mul(x, x), mul(y, y)), i: add(mul(floor(a), 2), 1 - 2 * shift), j: add(mul(floor(b), 2), 1 - 2 * shift) };
  };
  const a = around(0), b = around(0.5), nearer = step(a.square, b.square), x = mix(b.x, a.x, nearer), y = mix(b.y, a.y, nearer);
  return { edge: sub(0.5, max(x, add(mul(x, 0.5), mul(y, root3 / 2)))), cell: split(vec3(mix(b.i, a.i, nearer), mix(b.j, a.j, nearer), 0)).xyOut };
}

/** Part d'un pixel que couvre un trait de demi-largeur `half`, à `distance` de son milieu. Plus fin que le pixel, il pâlit au lieu de grossir. */
export const lineCover = ({ clamp, covered, div, mul }: Vocabulary, distance: Node, half: number, soft: Node): Node => mul(covered(distance, half, soft), clamp(div(half / THIN, soft), 0, 1));
/** Aire, du côté positif, d'un bord adouci sur une largeur de un. */
const THIN = 0.375;

// Panneaux rectangulaires jointifs, chacun d'une clarté un peu différente : les caissons du bouclier d'eau. Un panneau tous les `period`, le
// long de u et de v : c'est le maillage qui donne des coordonnées où un nombre entier de panneaux fait le tour.
import { lineCover } from './hex-grid.ts';
import { draw, spots } from './light-noise.ts';
import { definePattern } from './pattern.ts';

interface Panels {
  /** Côté d'un panneau, et largeur du joint (m). */
  readonly period: number; readonly joint: number;
  /** Clarté du joint, en part de celle du panneau ; écart de clarté d'un panneau à l'autre. */
  readonly shade: number; readonly contrast: number;
  /** Taille (m) des plus grandes irrégularités de la surface, et leur écart de clarté. */
  readonly grain: number; readonly mottle: number;
}

export const panels = definePattern<Panels>({
  type: 'panels', label: 'caissons',
  fields: {
    cote: { name: 'period', kind: 'number' }, joint: { name: 'joint', kind: 'number' }, clarte_joint: { name: 'shade', kind: 'share' }, contraste: { name: 'contrast', kind: 'share' },
    grain: { name: 'grain', kind: 'number' }, contraste_grain: { name: 'mottle', kind: 'share' },
  },
  shade(v, { base }, { uv }, { period, joint, shade, contrast, grain, mottle }) {
    const { abs, add, div, floor, fract, fwidthLargest, min, mix, mul, split, sub } = v, q = div(uv, period), f = split(fract(q)), soft = add(fwidthLargest(uv), 1e-4);
    const fromEdge = (t: ReturnType<typeof abs>) => mul(sub(0.5, abs(sub(t, 0.5))), period), spread = (n: ReturnType<typeof abs>, k: number) => add(1, mul(sub(mul(n, 2), 1), k));
    const line = lineCover(v, min(fromEdge(f.x), fromEdge(f.y)), joint / 2, soft), cell = split(floor(q));
    return { base: mul(base, mul(mul(spread(draw(v, cell.x, cell.y), contrast), spread(spots(v, uv, grain, soft), mottle)), mix(1, shade, line))) };
  },
  fault: { name: 'caissons', spoil: (settings) => ({ ...settings, period: settings.period * 1.03 }) },
});

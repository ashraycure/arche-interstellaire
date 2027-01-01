// La glace taillée : grands hexagones et leurs joints, blocs, traits de scie, givre. Chaque bloc
// est plus ou moins clair : blanc quand la glace est pleine de bulles, bleuté quand elle est limpide. Le maillage donne en uv la place du point dans l'arche : sur les
// faces perpendiculaires à l'axe, les deux coordonnées du plan ; sur les flancs, le tour et la place le long de l'axe. La face peut reculer,
// elle découvre la suite du même découpage.
import { hexGrid, lineCover } from './hex-grid.ts';
import { definePattern } from './pattern.ts';
import { blocksAcross } from '../../../model/ice-benches.ts';
import type { Node } from '../graph.ts';

type Color = readonly [number, number, number];
interface Ice {
  /** Largeur d'un grand hexagone entre côtés opposés, de son joint, d'un bloc (ramenée à une part entière de l'hexagone), de l'intervalle entre deux blocs (m). */
  readonly width: number; readonly joint: number; readonly block: number; readonly gap: number;
  /** Couleur du fond des joints, et de la glace la plus limpide, en parts de celle de la glace. */
  readonly jointColor: Color; readonly clear: Color;
  /** Part de limpidité qui varie d'un hexagone à l'autre, et d'un bloc à l'autre ; écart de clarté du givre. */
  readonly contrast: number; readonly blockContrast: number; readonly mottle: number;
  /** Ombre au bord des hexagones, où la lumière du ciel entre moins : clarté perdue au ras du joint, et largeur (m). */
  readonly shade: number; readonly shadeWidth: number;
  /** Clarté des flancs, jamais taillés, en part de celle d'une coupe. */
  readonly flank: number;
  /** Écart (m) entre deux traits de scie, sur les coupes seulement. */
  readonly saw: number;
}

/** Givre : taille (m), part du contraste, hauteur (m). Rien de plus grand qu'une main n'a de relief : une glace sciée est plane. */
const FROST = [{ size: 2.3, share: 0.5, height: 0 }, { size: 0.31, share: 0.6, height: 0.006 }, { size: 0.045, share: 0.8, height: 0.0025 }, { size: 0.011, share: 1, height: 0.0008 }] as const;
/** Étendues d'un pixel, en parts de la maille, entre lesquelles le givre s'efface. */
const BLUR = [0.35, 1] as const;
/** Creux d'un trait de scie (m), doublé : il monte et redescend sur un demi-écart. */
const SAW_DEPTH = 0.02;
/** Clarté du fond d'un intervalle entre deux blocs. */
const SEAM_SHADE = 0.3;

export const ice = definePattern<Ice>({
  type: 'ice', label: 'glace',
  fields: {
    hexagone: { name: 'width', kind: 'number' }, joint: { name: 'joint', kind: 'number' }, bloc: { name: 'block', kind: 'number' }, intervalle: { name: 'gap', kind: 'number' },
    couleur_joint: { name: 'jointColor', kind: 'color' }, couleur_limpide: { name: 'clear', kind: 'color' }, contraste: { name: 'contrast', kind: 'share' }, contraste_blocs: { name: 'blockContrast', kind: 'share' }, contraste_givre: { name: 'mottle', kind: 'share' },
    ombre_joint: { name: 'shade', kind: 'share' }, ombre_largeur: { name: 'shadeWidth', kind: 'number' }, clarte_flanc: { name: 'flank', kind: 'share' }, trait_de_scie: { name: 'saw', kind: 'number' },
  },
  shade(v, { base, normal }, { uv, ray }, { width, joint, block, gap, jointColor, clear, contrast, blockContrast, mottle, shade, shadeWidth, flank, saw }) {
    const { abs, add, blurred, cellHash, clamp, div, fract, fwidth, fwidthLargest, mix, mul, product, split, step, sub, tilt, valueNoise, vec3 } = v;
    const cut = step(0.5, abs(split(normal).x)), soft = add(fwidthLargest(uv), 1e-4);
    const large = hexGrid(v, div(uv, width)), small = width / blocksAcross(width, block), blocks = hexGrid(v, div(uv, small)), edge = mul(large.edge, width);
    const limpid = add(mul(cellHash(large.cell), contrast), mul(mix(cellHash(blocks.cell), 0.5, blurred(soft, small, [0.25, 1])), blockContrast));
    // Chaque taille de givre s'efface avant de passer sous le pixel.
    const frost = FROST.map(({ size, share, height }) => ({ share, height, noise: mix(valueNoise(div(uv, size)), 0.5, blurred(soft, size, BLUR)) }));
    const speckle = frost.reduce<Node>((k, { noise, share }) => mul(k, add(1, mul(sub(noise, 0.5), 2 * mottle * share))), mix(flank, 1, cut));
    const seam = lineCover(v, mul(blocks.edge, small), gap / 2, soft), groove = lineCover(v, edge, joint / 2, soft), open = clamp(div(sub(edge, joint / 2), shadeWidth), 0, 1);
    const color = product(speckle, mix(1, SEAM_SHADE, seam), mix(1 - shade, 1, open));
    const s = split(uv).y, teeth = product(abs(sub(fract(div(s, saw)), 0.5)), SAW_DEPTH, cut, sub(1, blurred(fwidth(s), saw, [0.2, 0.6])));
    const height = frost.reduce<Node>((sum, { noise, height: rise }) => (rise ? add(sum, mul(noise, rise)) : sum), teeth);
    return { base: mul(mul(base, color), mul(mix(vec3(1, 1, 1), vec3(...clear), limpid), mix(vec3(1, 1, 1), vec3(...jointColor), groove))), normal: tilt(normal, ray, height, 1) };
  },
  fault: { name: 'glace', spoil: (settings) => ({ ...settings, width: settings.width * 1.02 }) },
});

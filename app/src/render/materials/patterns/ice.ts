// La glace taillée : grands hexagones et leurs joints, blocs, traits de scie, givre. Le maillage donne en uv la place du point dans l'arche : sur les
// faces perpendiculaires à l'axe, les deux coordonnées du plan ; sur les flancs, le tour et la place le long de l'axe. La face peut reculer,
// elle découvre la suite du même découpage.
import { hexGrid, lineCover } from './hex-grid.ts';
import { draw, spots } from './light-noise.ts';
import { definePattern } from './pattern.ts';
import { blocksAcross } from '../../../model/ice-benches.ts';
import type { Node } from '../graph.ts';

interface Ice {
  /** Largeur d'un grand hexagone entre côtés opposés, de son joint, d'un bloc (ramenée à une part entière de l'hexagone), de l'intervalle entre deux blocs (m). */
  readonly width: number; readonly joint: number; readonly block: number; readonly gap: number;
  /** Couleur du fond des joints, en part de celle de la glace. */
  readonly jointColor: readonly [number, number, number];
  /** Écart de clarté d'un hexagone à l'autre, d'un bloc à l'autre, et des irrégularités. */
  readonly contrast: number; readonly blockContrast: number; readonly mottle: number;
  /** Clarté des flancs, jamais taillés, en part de celle d'une coupe. */
  readonly flank: number;
  /** Écart (m) entre deux traits de scie, sur les coupes seulement. */
  readonly saw: number;
}

/** Irrégularités, du névé au givre : taille (m), part du contraste, hauteur (m) ; sans hauteur, la clarté seule. */
const ROUGH = [{ size: 47, share: 0.9, height: 0 }, { size: 13, share: 0.6, height: 0 }, { size: 1.9, share: 0.5, height: 0.1 }, { size: 0.43, share: 0.4, height: 0.03 }, { size: 0.09, share: 0.45, height: 0.008 }, { size: 0.017, share: 0.5, height: 0.0015 }] as const;
/** Creux d'un trait de scie (m), doublé : il monte et redescend sur un demi-écart. */
const SAW_DEPTH = 0.06;

export const ice = definePattern<Ice>({
  type: 'ice', label: 'glace',
  fields: {
    hexagone: { name: 'width', kind: 'number' }, joint: { name: 'joint', kind: 'number' }, bloc: { name: 'block', kind: 'number' }, intervalle: { name: 'gap', kind: 'number' },
    couleur_joint: { name: 'jointColor', kind: 'color' }, contraste: { name: 'contrast', kind: 'share' }, contraste_blocs: { name: 'blockContrast', kind: 'share' }, contraste_grain: { name: 'mottle', kind: 'share' },
    clarte_flanc: { name: 'flank', kind: 'share' }, trait_de_scie: { name: 'saw', kind: 'number' },
  },
  shade(v, { base, normal }, { uv, ray }, { width, joint, block, gap, jointColor, contrast, blockContrast, mottle, flank, saw }) {
    const { abs, add, blurred, div, fract, fwidth, fwidthLargest, mix, mul, product, split, step, sub, tilt, vec3 } = v;
    const cut = step(0.5, abs(split(normal).x)), soft = add(fwidthLargest(uv), 1e-4), spread = (n: Node, k: number): Node => add(1, mul(sub(mul(n, 2), 1), k));
    const large = hexGrid(v, div(uv, width)), small = width / blocksAcross(width, block), blocks = hexGrid(v, div(uv, small));
    let color = product(spread(draw(v, large.i, large.j), contrast), mix(spread(draw(v, blocks.i, blocks.j), blockContrast), 1, blurred(soft, small, [0.25, 1])), mix(flank, 1, cut));
    for (const { size, share } of ROUGH) color = mul(color, spread(spots(v, uv, size, soft), mottle * share));
    const seam = lineCover(v, mul(blocks.edge, small), gap / 2, soft), groove = lineCover(v, mul(large.edge, width), joint / 2, soft);
    color = mul(color, mix(1, SEAM_SHADE, seam));
    // Relief : le givre partout, les traits de scie sur les coupes. Chacun s'efface avant de passer sous le pixel.
    const s = split(uv).y, teeth = product(abs(sub(fract(div(s, saw)), 0.5)), SAW_DEPTH, cut, sub(1, blurred(fwidth(s), saw, [0.2, 0.6])));
    const height = ROUGH.reduce<Node>((sum, { size, height: rise }) => (rise ? add(sum, mul(spots(v, uv, size, soft), rise)) : sum), teeth);
    return { base: mul(mul(base, color), mix(vec3(1, 1, 1), vec3(...jointColor), groove)), normal: tilt(normal, ray, height, 1) };
  },
  fault: { name: 'glace', spoil: (settings) => ({ ...settings, width: settings.width * 1.02 }) },
});
/** Clarté du fond d'un intervalle entre deux blocs. */
const SEAM_SHADE = 0.45;

// Stries irrégulières, allongées le long de v : l'écorce d'une bride, les traces de sciage d'un bloc de métal. Coordonnées du maillage, en mètres.
// Trois octaves d'un même hasard étiré, chacune deux fois plus fine et deux fois plus faible ; au besoin, des gerçures sombres entre les crêtes.
import type { Node } from '../graph.ts';
import { definePattern } from './pattern.ts';

interface Streaks {
  /** Largeur et longueur des plus grandes stries (m). */
  readonly width: number; readonly length: number;
  /** Écart de clarté, de part et d'autre de la couleur. */
  readonly contrast: number;
  /** Assombrissement au fond d'une gerçure ; 0 : aucune. */
  readonly cracks: number;
  /** Hauteur des stries (m), pour la seule normale. */
  readonly relief: number;
}
const OCTAVES = 3;
/** Largeur d'une gerçure, en écart du hasard à sa moyenne. */
const CRACK = 0.16;
/** Étendues d'un pixel, en parts d'une maille, entre lesquelles une octave s'efface. */
const BLUR = [0.35, 1] as const;

export const streaks = definePattern<Streaks>({
  type: 'streaks', label: 'stries',
  fields: {
    largeur: { name: 'width', kind: 'number' }, longueur: { name: 'length', kind: 'number' }, contraste: { name: 'contrast', kind: 'share' }, gercures: { name: 'cracks', kind: 'share', fallback: 0 }, relief: { name: 'relief', kind: 'number', fallback: 0 },
  },
  shade(v, { base, normal }, { uv, ray }, { width, length, contrast, cracks, relief }) {
    const { abs, add, blurred, div, fwidth, max, mix, mul, smoothstep, split, sub, tilt, valueNoise, vec2 } = v, { x, y } = split(uv);
    let noise: Node | null = null, weight = 0;
    for (let k = 0; k < OCTAVES; k++) {
      const share = 1 / 2 ** k, s = div(x, width * share), t = div(y, length * share), part = mul(mix(valueNoise(vec2(s, t)), 0.5, blurred(max(fwidth(s), fwidth(t)), 1, BLUR)), share);
      noise = noise ? add(noise, part) : part; weight += share;
    }
    const n = sub(mul(noise!, 2 / weight), 1), soft = blurred(fwidth(div(x, width)), 1, BLUR);
    const shaded = mul(base, add(1, mul(n, contrast)));
    // Vue de loin, une gerçure ne laisse que son assombrissement moyen.
    const open = cracks ? mix(sub(1, smoothstep(0, CRACK, abs(n))), CRACK, soft) : null;
    return { base: open ? mul(shaded, sub(1, mul(open, cracks))) : shaded, ...(relief && { normal: tilt(normal, ray, n, relief / 2) }) };
  },
  fault: { name: 'stries', spoil: (settings) => ({ ...settings, width: settings.width * 1.1 }) },
});

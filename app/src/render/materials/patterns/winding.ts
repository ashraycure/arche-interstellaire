// Fil enroulé en hélice autour d'un tube, dans les deux sens : la façon ordinaire de faire un tube en fibre. Fines rainures croisées, plus sombres.
// Coordonnées du maillage, en mètres : u autour du tube, v le long.
import { definePattern } from './pattern.ts';

interface Winding {
  /** Écart de deux rainures voisines (m), mesuré autour du tube puis le long : leur rapport donne la pente de l'hélice. */
  readonly around: number; readonly along: number;
  /** Largeur d'une rainure, en part de cet écart. */
  readonly groove: number;
  /** Assombrissement au fond d'une rainure. */
  readonly contrast: number;
}

/** Étendues d'un pixel, en parts de l'écart, entre lesquelles les rainures se fondent en leur moyenne. */
const BLUR = [0.12, 0.4] as const;

export const winding = definePattern<Winding>({
  type: 'winding', label: 'enroulement',
  fields: { tour: { name: 'around', kind: 'period' }, pas: { name: 'along', kind: 'period' }, rainure: { name: 'groove', kind: 'share' }, contraste: { name: 'contrast', kind: 'share' } },
  shade({ abs, add, blurred, div, fract, fwidth, mix, mul, product, smoothstep, split, sub }, { base }, { uv }, { around, along, groove, contrast }) {
    const { x: u, y: v } = split(uv), a = div(u, around), b = div(v, along);
    const dark = [add(a, b), sub(a, b)].map((s) => {
      const edge = smoothstep(1 - groove, 1, abs(sub(mul(fract(s), 2), 1)));
      return sub(1, mul(mix(edge, groove / 2, blurred(fwidth(s), 1, BLUR)), contrast));
    });
    return { base: product(base, dark[0], dark[1]) };
  },
  fault: { name: 'enroulement', spoil: (settings) => ({ ...settings, along: settings.along * 1.1 }) },
});

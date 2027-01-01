// Moteurs hexagonaux d'une cellule de pétale : l'ouverture de chacun émet, son bord non. uv en mètres depuis le centre du grand hexagone.
import { definePattern } from './pattern.ts';

interface Hexagons {
  /** Largeur d'un moteur entre côtés opposés, et largeur de son ouverture (m). */
  readonly width: number; readonly opening: number;
}

/** Part de lumière que renvoie encore l'ouverture d'un moteur éteint. */
const OPENING_ALBEDO = 0.06;
/** Étendues d'un pixel, en parts de la largeur, entre lesquelles les moteurs se fondent en leur moyenne. */
const BLUR = [0.25, 1] as const;

export const hexagons = definePattern<Hexagons>({
  type: 'hexagons', label: 'alveoles',
  fields: { largeur: { name: 'width', kind: 'number' }, ouverture: { name: 'opening', kind: 'number' } },
  shade({ abs, add, blurred, covered, div, fwidth, max, mix, mul, split, step, sub, wrap }, { base, emission }, { uv }, { width, opening }) {
    const q = split(div(uv, width)), root3 = Math.sqrt(3);
    const centered = (shift: number) => {
      const x = sub(wrap(sub(q.x, shift / 2), 1), 0.5), y = sub(wrap(sub(q.y, shift * root3 / 2), root3), root3 / 2);
      return { x: abs(x), y: abs(y), square: add(mul(x, x), mul(y, y)) };
    };
    const a = centered(0), b = centered(1), nearer = step(a.square, b.square); // 1 si a est le centre le plus proche
    const x = mix(b.x, a.x, nearer), y = mix(b.y, a.y, nearer);
    const edge = mul(max(x, add(mul(x, 0.5), mul(y, root3 / 2))), width * 2);
    const size = split(fwidth(uv)), soft = add(max(size.x, size.y), 1e-3);
    // Part du pixel couverte par l'ouverture, puis sa moyenne quand les moteurs passent sous le pixel.
    const coverage = mix(covered(edge, opening, soft), (opening / width) ** 2, blurred(soft, width, BLUR));
    return { emission: mul(emission, coverage), base: mul(base, mix(1, OPENING_ALBEDO, coverage)) };
  },
});

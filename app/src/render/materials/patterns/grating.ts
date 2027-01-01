// Caillebotis : lattes parallèles à la marche, jours entre elles, traverses. u le long de la marche, v en travers depuis une rive, en mètres.
// On voit au travers : de loin, il ne reste que la part couverte.
import { definePattern } from './pattern.ts';

interface Grating {
  /** Largeur du plancher, et de sa rive pleine, de chaque côté (m). */
  readonly width: number; readonly edge: number;
  /** Pas des lattes, et jour entre deux (m). */
  readonly slat: number; readonly gap: number;
  /** Pas des traverses, et leur largeur (m). */
  readonly bar: number; readonly barWidth: number;
}
/** Étendues d'un pixel, en parts du pas, entre lesquelles les lattes se fondent en leur moyenne. */
const BLUR = [0.3, 1] as const;

export const grating = definePattern<Grating>({
  type: 'grating', label: 'caillebotis', transparent: true,
  fields: {
    largeur: { name: 'width', kind: 'number' }, rive: { name: 'edge', kind: 'number' }, pas: { name: 'slat', kind: 'period' }, jour: { name: 'gap', kind: 'number' },
    traverse_pas: { name: 'bar', kind: 'period' }, traverse: { name: 'barWidth', kind: 'number' },
  },
  shade({ abs, add, blurred, covered, fwidth, max, mix, mul, split, step, sub, wrap }, { base, opacity }, { uv }, { width, edge, slat, gap, bar, barWidth }) {
    const { x: u, y: v } = split(uv), full = (at: ReturnType<typeof abs>, pitch: number, solid: number) => {
      const pixel = add(fwidth(at), 1e-4), distance = abs(sub(wrap(at, pitch), pitch / 2));
      return mix(covered(distance, solid / 2, mul(pixel, 0.5)), solid / pitch, blurred(pixel, pitch, BLUR));
    };
    const slats = full(v, slat, slat - gap), bars = full(u, bar, barWidth), rim = step(width / 2 - edge, abs(sub(v, width / 2)));
    // Les traverses passent sous les lattes : on les voit plus sombres, dans les jours.
    const top = max(slats, rim), share = max(top, bars);
    return { opacity: mul(opacity, share), base: mul(base, mix(0.6, 1, top)) };
  },
  fault: { name: 'caillebotis', spoil: (settings) => ({ ...settings, gap: settings.gap * 2 }) },
});

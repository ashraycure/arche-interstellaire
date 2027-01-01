// Bourrelets parallèles, en demi-ellipse, réguliers le long d'une coordonnée du maillage : les torons de la coque.
import { definePattern } from './pattern.ts';

interface Ridges {
  readonly axis: 'u' | 'v';
  /** Largeur et flèche d'un bourrelet (m). */
  readonly period: number; readonly height: number;
  /** Distances (m) où il s'estompe puis disparaît. */
  readonly fade: readonly [number, number];
}

/** Étendues d'un pixel, en parts de la période, entre lesquelles les bourrelets s'effacent. */
const BLUR = [0.2, 0.6] as const;

export const ridges = definePattern<Ridges>({
  type: 'ridges', label: 'bourrelets',
  fields: {
    axe: { name: 'axis', kind: { choice: ['u', 'v'] } }, periode: { name: 'period', kind: 'period' }, hauteur: { name: 'height', kind: 'number' }, estompe: { name: 'fade', kind: 'pair' },
  },
  shade({ blurred, div, fract, fwidth, length, max, mul, product, smoothstep, split, sqrt, sub, tilt }, { normal }, { uv, ray }, { axis, period, height, fade }) {
    const s = axis === 'u' ? split(uv).x : split(uv).y, t = sub(mul(fract(div(s, period)), 2), 1), visible = sub(1, smoothstep(fade[0], fade[1], length(ray)));
    // Vus de biais, les bourrelets passent sous le pixel bien avant la distance d'estompage : ils s'effacent alors, au lieu de moirer.
    const resolved = sub(1, blurred(fwidth(s), period, BLUR));
    const slope = product(div(mul(t, -height), sqrt(max(sub(1, mul(t, t)), 0.04))), 2 / period, visible, resolved);
    return { normal: tilt(normal, ray, s, slope) };
  },
  fault: { name: 'bourrelets', spoil: (settings) => ({ ...settings, height: settings.height * 0.8 }) },
});

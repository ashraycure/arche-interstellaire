// Moteurs d'un grand hexagone de pétale, vus de loin : des disques clairs, le fond des puits, sur une plaque sombre. Seuls les fonds émettent.
// u : une unité par moteur, un entier au milieu de chacun, différent pour tous. v : en travers de la rangée, même unité, plus quatre fois le
// rapport ouverture / pas en 256es ; négatif, c'est le dos de la plaque, où se voient les culots, éteints ; nul, il n'y a pas de moteur.
import { definePattern } from './pattern.ts';
import { GLOW_FIELDS, incandescence, type Glow } from './glow.ts';

interface Hexagons extends Glow {
  /** Clarté de la plaque et des culots, en part de celle des fonds. */
  readonly plate: number; readonly back: number;
  /** Écart de température d'un moteur à l'autre pendant qu'ils refroidissent, en part. */
  readonly uneven: number;
}

const CODE_STEP = 4, CODE_SCALE = 256;
/** Étendues d'un pixel, en pas, entre lesquelles les moteurs se fondent en leur moyenne. */
const BLUR = [0.35, 1] as const;

export const hexagons = definePattern<Hexagons>({
  type: 'hexagons', label: 'alveoles',
  fields: { ...GLOW_FIELDS, plaque: { name: 'plate', kind: 'share' }, culot: { name: 'back', kind: 'share' }, inegalite: { name: 'uneven', kind: 'share', fallback: 0 } },
  shade(vocabulary, { base, emission }, { uv }, settings) {
    const { abs, add, blurred, cellHash, div, floor, fwidthLargest, max, mix, mul, smoothstep, split, sqrt, step, sub, vec3 } = vocabulary;
    const { x: u, y: v } = split(uv), code = floor(add(div(v, CODE_STEP), 0.5)), y = sub(v, mul(code, CODE_STEP)), engine = floor(add(u, 0.5)), x = sub(u, engine);
    const ratio = div(abs(code), CODE_SCALE), across = mul(sqrt(add(mul(x, x), mul(y, y))), 2), pixel = max(fwidthLargest(uv), 1e-4);
    // Part du pixel couverte par l'ouverture, puis sa moyenne quand les moteurs passent sous le pixel.
    const disc = sub(1, smoothstep(sub(ratio, pixel), add(ratio, pixel), across)), coverage = mul(mix(disc, mul(mul(ratio, ratio), Math.PI / (2 * Math.sqrt(3))), blurred(pixel, 1, BLUR)), step(1 / CODE_SCALE, ratio)), front = step(0.5, code);
    const engines = div(split(emission).x, max(split(base).x, 1e-3)), warmth = mul(sub(cellHash(vec3(engine, 0, 0)), 0.5), 2 * settings.uneven);
    return { emission: mul(incandescence(vocabulary, engines, settings, warmth), mul(coverage, front)), base: mul(base, mix(settings.plate, mix(settings.back, 1, front), coverage)) };
  },
  fault: { name: 'alveoles', spoil: (settings) => ({ ...settings, glow: settings.glow * 0.8 }) },
});

// Pièce du moteur de près : ce qui est clair brille quand les moteurs sont allumés, ce qui est sombre reste une silhouette.
import { definePattern } from './pattern.ts';
import { GLOW_FIELDS, incandescence, type Glow } from './glow.ts';

/** Clarté sous laquelle rien ne brille, et au-dessus de laquelle tout brille. */
const DARK = 0.1, BRIGHT = 0.8;

export const incandescent = definePattern<Glow>({
  type: 'incandescent', label: 'incandescent',
  fields: GLOW_FIELDS,
  shade(vocabulary, { base, emission }, _context, settings) {
    const { div, max, mul, smoothstep, split } = vocabulary, level = split(base).x;
    return { emission: mul(incandescence(vocabulary, div(split(emission).x, max(level, 1e-3)), settings), smoothstep(DARK, BRIGHT, level)) };
  },
  fault: { name: 'incandescent', spoil: (settings) => ({ ...settings, glow: settings.glow * 0.8 }) },
});

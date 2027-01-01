// Voile du jet : il n'a que sa lueur, et pâlit vers son bout et vers ses bords. u : de -1 à 1 en travers ; v : de 0, à la sortie, à 1.
import { definePattern } from './pattern.ts';

interface Veil {
  /** Opacité d'un feuillet à la sortie des moteurs. */
  readonly strength: number;
  readonly glow: number;
  /** Couleur au bout ; celle de la matière est à la sortie. */
  readonly far: readonly [number, number, number];
}

export const veil = definePattern<Veil>({
  type: 'veil', label: 'voile', transparent: true,
  fields: { force: { name: 'strength', kind: 'share' }, eclat: { name: 'glow', kind: 'number' }, couleur_loin: { name: 'far', kind: 'color' } },
  shade({ div, max, mix, mul, product, split, sub, vec3 }, { base, emission }, { uv }, { strength, glow, far }) {
    const { x: u, y: v } = split(uv), engines = div(split(emission).x, max(split(base).x, 1e-3)), rest = sub(1, v), side = sub(1, mul(u, u));
    return { base: mul(base, 0), emission: mul(mix(base, vec3(...far), v), glow), opacity: product(engines, strength, rest, rest, side) };
  },
  fault: { name: 'voile', spoil: (settings) => ({ ...settings, strength: settings.strength * 1.5 }) },
});

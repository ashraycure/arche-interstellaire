// Irrégularités sans direction : taches plus claires et plus sombres, et au besoin creux et bosses. Pour une matière qui n'est pas lisse.
import { definePattern } from './pattern.ts';

interface Grain {
  /** Taille des plus grandes taches (m), et nombre d'octaves : chacune deux fois plus fine et deux fois plus faible que la précédente. */
  readonly size: number; readonly octaves: number;
  /** Écart de clarté, de part et d'autre de la couleur. */
  readonly contrast: number;
  /** Hauteur des bosses (m), donnée aux sommets : il faut un maillage plus fin que les taches. 0 : aucune. */
  readonly relief: number;
  /** Vrai : suit la position dans le maillage, et non ses coordonnées de surface. Pour une forme dont celles-ci se resserrent ou se coupent. */
  readonly solid: boolean;
}

export const grain = definePattern<Grain>({
  type: 'grain', label: 'grain',
  fields: {
    taille: { name: 'size', kind: 'number' }, octaves: { name: 'octaves', kind: 'number', fallback: 3 }, contraste: { name: 'contrast', kind: 'share' }, relief: { name: 'relief', kind: 'number', fallback: 0 }, volume: { name: 'solid', kind: 'boolean', fallback: false },
  },
  shade({ add, div, fractalNoise, fwidthLargest, mul, sub }, { base }, { uv, local }, { size, octaves, contrast, solid }) {
    const p = div(solid ? local : uv, size);
    return { base: mul(base, add(1, mul(sub(mul(fractalNoise(p, octaves, fwidthLargest(p)), 2), 1), contrast))) };
  },
  displace: ({ div, fractalNoise, mul }, { uv, local }, { size, octaves, relief, solid }) => (relief ? mul(fractalNoise(div(solid ? local : uv, size), octaves), relief) : null),
  fault: { name: 'grain', spoil: (settings) => ({ ...settings, size: settings.size * 1.05 }) },
});

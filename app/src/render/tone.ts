// Courbe de tons : la même formule que le programme de postprocess.ts, pour les contrôles et l'étalonnage.
import type { Vec3 } from '../app/contracts.ts';

/**
 * Étalonnage : avec l'exposition de lumiere.yaml, un blanc diffus en pleine lumière du soleil intérieur (radiance 1), sans ambiante
 * ni air, sort à 232 ± 6 sur 255. La courbe ACES employée ne contient aucun gain, d'où ce facteur.
 */
export const EXPOSURE_GAIN = 2.25;

/** Matrices de l'approximation ACES de Stephen Hill, par lignes : RVB linéaire → espace de la courbe, et retour. */
export const ACES_INPUT = [[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]] as const;
export const ACES_OUTPUT = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]] as const;

const apply = (m: readonly Vec3[], v: Vec3): Vec3 => [0, 1, 2].map((r) => m[r][0] * v[0] + m[r][1] * v[1] + m[r][2] * v[2]) as unknown as Vec3;
const each = (v: Vec3, f: (x: number) => number): Vec3 => [f(v[0]), f(v[1]), f(v[2])];
const saturate = (x: number): number => Math.min(1, Math.max(0, x));

export const toSrgb = (x: number): number => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);

/** Couleur linéaire → niveaux de 0 à 255 à l'écran. Sans courbe : simple passage en sRGB. */
export function toScreen(color: Vec3, exposure: number, curve = true): Vec3 {
  if (!curve) return each(color, (x) => 255 * toSrgb(saturate(x)));
  const v = apply(ACES_INPUT, each(color, (x) => x * exposure * EXPOSURE_GAIN));
  const fitted = each(v, (x) => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081));
  return each(apply(ACES_OUTPUT, fitted), (x) => 255 * toSrgb(saturate(x)));
}

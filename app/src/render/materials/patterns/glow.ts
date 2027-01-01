// Lueur d'une surface qui refroidit, commune aux motifs de la corolle. Ce n'est pas un motif : rien à inscrire dans index.ts.
import type { Node } from '../graph.ts';
import type { Vocabulary } from './pattern.ts';

export interface Glow {
  /** Radiance à pleine puissance ; 1 est le blanc de l'écran. */
  readonly glow: number;
  /** Température (K) moteurs allumés, et celle où la lueur s'éteint. */
  readonly hot: number; readonly cold: number;
  /** De 0 à 1 : ce qui reste, à l'image, des écarts de clarté réels ; la teinte n'y perd rien. L'œil et l'objectif s'adaptent ; à 1, tout serait noir dès l'orange. */
  readonly contrast: number;
}
/** Réglages à déclarer par un motif qui s'en sert. */
export const GLOW_FIELDS = {
  eclat: { name: 'glow', kind: 'number' }, temperature: { name: 'hot', kind: 'number' }, temperature_froide: { name: 'cold', kind: 'number' }, contraste: { name: 'contrast', kind: 'share' },
} as const;

/** hc / kλ, en kelvins, à 610, 550 et 465 nm. */
const WIEN = [23587, 26160, 30941] as const;
/** État des moteurs sous lequel il ne reste plus rien. */
const LAST = 0.05;

/** `engines` : de 0 à 1. La température baisse avec lui ; la couleur suit la loi de Wien, du blanc à l'orange, au rouge, puis plus rien. `warmth` : écart de température propre à l'endroit, en part. */
export function incandescence({ add, clamp, div, exp, mul, smoothstep, sub, vec3 }: Vocabulary, engines: Node, { glow, hot, cold, contrast }: Glow, warmth: Node | number = 0): Node {
  const temperature = mul(add(cold, mul(clamp(engines, 0, 1), hot - cold)), add(1, mul(warmth, sub(1, clamp(engines, 0, 1))))), cooling = sub(div(1, temperature), 1 / hot);
  // La teinte est la vraie ; seule la clarté est resserrée.
  const [r, g, b] = WIEN.map((k) => exp(mul(cooling, -(k - WIEN[0]) - WIEN[0] * contrast)));
  return mul(vec3(r, g, b), mul(smoothstep(0, LAST, engines), glow));
}

// Hasard à peu de chemins. Le moteur prépare un programme en suivant chaque chemin du graphe de nœuds, et non chaque nœud : le tirage de
// noise.ts, qui relit sa case des centaines de fois, met des secondes à se préparer dès qu'on l'emploie dans une normale. Celui-ci la lit
// deux fois. Il se répète toutes les 256 cases, ce qui garde à fract assez de chiffres pour que les deux modes de rendu s'accordent.
// Référence sous node : outils/rendu/bruit-leger.mjs.
import type { Node } from '../graph.ts';
import type { Vocabulary } from './pattern.ts';

const SIDE = 256, ALONG = 0.6180339887, ACROSS = 0.7548776662, SHIFT = 3.3, GAIN = 17.7;

/** Nombre de 0 à 1 tiré pour une case, coordonnées entières. */
export function draw({ add, fract, mul, wrap }: Vocabulary, i: Node, j: Node): Node {
  const h = fract(add(mul(wrap(i, SIDE), ALONG), mul(wrap(j, SIDE), ACROSS)));
  return fract(mul(mul(h, GAIN), add(h, SHIFT)));
}

/** Bruit de valeur à deux dimensions, de 0 à 1, mailles de côté `size` (m). `soft` : étendue d'un pixel (m) ; plus fin qu'elle, il laisse sa moyenne. */
export function spots(v: Vocabulary, p: Node, size: number, soft: Node): Node {
  const { add, blurred, div, floor, fract, mix, smoothstep, split } = v, q = split(div(p, size)), i = floor(q.x), j = floor(q.y), s = smoothstep(0, 1, fract(q.x)), t = smoothstep(0, 1, fract(q.y));
  const row = (k: number): Node => mix(draw(v, i, add(j, k)), draw(v, add(i, 1), add(j, k)), s);
  return mix(mix(row(0), row(1), t), 0.5, blurred(soft, size, BLUR));
}
/** Étendues d'un pixel, en parts de la maille, entre lesquelles il s'efface. */
const BLUR = [0.35, 1] as const;

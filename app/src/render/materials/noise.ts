// Hasard et bruit, les mêmes dans les deux modes de rendu et sur toute carte graphique : le tirage ne manie que des entiers que la simple
// précision représente exactement. Pas de fract(sin(x) × grand nombre), dont le résultat dépend du pilote.
// Le tirage se répète toutes les 289 cases. Référence sous node : outils/rendu/bruit.mjs.
import { add, coordinates, div, floor, mix, mul, product, step, sub, type Node } from './graph.ts';
import { blurred } from './filters.ts';

/** Côté de la table : 17², pour que x → (34 x + 1) x modulo 289 en soit une permutation, et que 34 × 289² reste exact. */
const SIDE = 289;
/** Étendue d'un pixel, en parts de la taille d'une octave, entre lesquelles celle-ci s'efface. */
const BLUR = [0.35, 1] as const;

/** Reste entier de la division par SIDE ; le demi écarte l'arrondi qui ferait tomber un multiple exact d'un côté ou de l'autre. */
const modulo = (x: Node): Node => sub(x, mul(floor(div(add(x, 0.5), SIDE)), SIDE));
/** x entier de 0 à 288. WGSL n'assure la division qu'à 2,5 unités du dernier chiffre près : sur un grand nombre, le reste peut tomber d'un tour à côté, et se ramène. */
const permute = (x: Node): Node => { const rest = modulo(mul(add(mul(x, 34), 1), x)); return add(rest, mul(sub(sub(1, step(0, rest)), step(SIDE, rest)), SIDE)); };



/** Nombre de 0 à 1 (exclu) tiré pour une case : coordonnées entières, deux ou trois. Une valeur sur 289. */
export const cellHash = (cell: Node): Node => {
  const [first, ...others] = coordinates(cell);
  return div(others.reduce((h, c) => permute(modulo(add(h, modulo(c)))), permute(modulo(first))), SIDE);
};

/** `count` nombres de 0 à 1 (exclu) tirés pour une case : son tirage, puis ses permutations successives. 289 jeux de nombres en tout. */
export const cellDraws = (cell: Node, count: number): Node[] => {
  const [first, ...others] = coordinates(cell), draws = [others.reduce((h, c) => permute(modulo(add(h, modulo(c)))), permute(modulo(first)))];
  while (draws.length < count) draws.push(permute(modulo(add(draws[draws.length - 1], 7 * draws.length))));
  return draws.map((d) => div(d, SIDE));
};

/** Bruit de valeur, de 0 à 1, de mailles de côté 1 : un tirage par sommet de la grille, lissé entre eux. Deux ou trois dimensions. */
export function valueNoise(p: Node): Node {
  const axes = coordinates(p).map((x) => { const cell = floor(x), f = sub(x, cell); return { cell: modulo(cell), next: modulo(add(cell, 1)), t: product(f, f, sub(3, mul(f, 2))) }; });
  // Un axe après l'autre : le tirage d'un sommet part de celui de sa rangée.
  const along = (k: number, hash: Node | null): Node => {
    if (k === axes.length) return div(hash!, SIDE);
    const { cell, next, t } = axes[k], draw = (c: Node): Node => permute(hash ? modulo(add(hash, c)) : c);
    return mix(along(k + 1, draw(cell)), along(k + 1, draw(next)), t);
  };
  return along(0, null);
}

/**
 * Somme d'octaves de bruit, ramenée entre 0 et 1 : chacune deux fois plus fine et deux fois plus faible. `footprint` : étendue d'un pixel,
 * dans l'unité de `p` ; une octave plus fine que le pixel y laisse sa moyenne. À omettre au sommet, où il n'y a pas de pixel.
 */
export function fractalNoise(p: Node, octaves: number, footprint: Node | null = null): Node {
  let total: Node | null = null, weight = 0;
  for (let k = 0; k < octaves; k++) {
    const scale = 2 ** k, share = 1 / scale, drawn = valueNoise(mul(p, scale)), value = footprint ? mix(drawn, 0.5, blurred(footprint, 1 / scale, BLUR)) : drawn;
    total = total ? add(total, mul(value, share)) : mul(value, share);
    weight += share;
  }
  return div(total!, weight);
}

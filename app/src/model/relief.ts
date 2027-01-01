// La forme d'un relief : une crête droite, deux flancs en terrasses, un contrefort par demi-case. Calculée une fois ; le dessin et la hauteur du
// sol lisent les mêmes points, donc les mêmes triangles. Ce que dit l'auteur et ce que choisit le projet : contenu/representation/maquette.yaml.
import type { ReliefSettings } from '../data/content.ts';
import { clamp, createRandom, hashString, lerp } from './math.ts';

/** Ce qu'il y a entre deux lignes d'un flanc, de la crête au pied. */
export type Band = 'crest' | 'terrace' | 'cliff' | 'apron';
export interface Portal {
  /** Milieu de la voûte le long de l'axe, et distance de la crête où s'ouvre sa façade. */
  readonly x: number; readonly s: number;
  /** Demi-largeur de la façade et de la tranchée qui y mène ; altitude du replat qui la coiffe. */
  readonly half: number; readonly top: number;
}
/**
 * Un flanc : une grille de points. Une ligne par position x, `bands.length + 1` points chacune, de la crête au pied ; `s` : distance à la
 * crête, toujours positive ; `h` : altitude au-dessus de l'océan.
 */
export interface Flank {
  readonly side: 1 | -1;
  readonly bands: readonly Band[];
  readonly x: Float64Array; readonly s: Float64Array; readonly h: Float64Array;
  /** Rang du contrefort qui suit chaque ligne. */
  readonly strip: Int32Array;
  readonly steep: boolean;
  readonly portal: Portal | null;
}
export interface Relief { readonly longitude: number; readonly west: Flank; readonly east: Flank }

interface ReliefSize {
  readonly rows: number; readonly tileHalf: number; readonly halfLength: number; readonly borderWidth: number; readonly crestHalf: number;
  readonly reliefHeight: number; readonly groundAltitude: number;
}
interface Profile { readonly s: number[]; readonly h: number[] }

const mixed = (a: Profile, b: Profile): Profile => ({ s: a.s.map((v, k) => (v + b.s[k]) / 2), h: a.h.map((v, k) => (v + b.h[k]) / 2) });

/** Limites des contreforts, d'un bout à l'autre du relief. */
function buttressCuts({ rows, tileHalf, halfLength: L, borderWidth }: ReliefSize): number[] {
  const cuts = [-L, borderWidth - L, L - borderWidth, L];
  for (let k = -rows; k <= rows; k++) cuts.push(k * tileHalf);
  return cuts.sort((a, b) => a - b);
}
/** Ligne de crête : un sommet par contrefort, des cols entre eux. Le plus haut sommet atteint la hauteur du relief, aucun ne la dépasse. */
export function createCrest(name: string, size: ReliefSize, { saddle, facets }: ReliefSettings): (x: number) => number {
  const cuts = buttressCuts(size), random = createRandom(hashString(name)), places: number[] = [], drops: number[] = [];
  cuts.forEach((cut, k) => {
    places.push(cut); drops.push(lerp(0.5, 1, random()));
    if (k + 1 < cuts.length) { places.push(lerp(cut, cuts[k + 1], Math.ceil(random() * (facets - 1)) / facets)); drops.push(random() / 2); }
  });
  // Aux deux bouts, la face en biseau rabote la crête : le plus haut sommet se cherche entre eux.
  const least = Math.min(...drops.filter((_, k) => Math.abs(places[k]) <= size.crestHalf));
  return (x) => {
    let k = 0;
    while (k + 2 < places.length && places[k + 1] < x) k++;
    return size.reliefHeight - saddle * (lerp(drops[k], drops[k + 1], clamp((x - places[k]) / (places[k + 1] - places[k]), 0, 1)) - least);
  };
}

/**
 * @param foot pied du flanc à la position x, en mètres depuis la crête
 * @param crest altitude de la crête à la position x, commune aux deux flancs
 * @param passage position x du fleuve sous ce relief, ou null
 */
export function createFlank(name: string, side: 1 | -1, size: ReliefSize, rule: ReliefSettings, steep: boolean, foot: (x: number) => number, crest: (x: number) => number, passage: number | null): Flank {
  const { terraces, tread } = steep ? rule.steep : rule.gentle, { halfLength: L, groundAltitude: ground } = size;
  const bands: Band[] = ['crest', ...Array.from({ length: terraces - 1 }, (_, j): Band[] => (j ? ['cliff', 'terrace'] : ['terrace'])).flat(), 'cliff', 'apron'];
  const bound = (x: number, h: number): number => Math.min(h, lerp(ground, size.reliefHeight, clamp((L - Math.abs(x)) / (L - size.crestHalf), 0, 1)));

  // Un contrefort par demi-case : ses limites sont les pointes et les creux du pied, puis les deux bouts.
  const cuts = buttressCuts(size);

  const xs: number[] = [], rows: Profile[] = [], strips: number[] = [];
  const push = (x: number, profile: Profile, strip: number): void => { xs.push(x); rows.push({ s: profile.s, h: profile.h.map((h) => bound(x, h)) }); strips.push(strip); };
  const count = cuts.length - 1, step = 1 / terraces, half = tread * step / 2, riser = (1 - tread) * step;
  /** Un contrefort : des replats tous à leur niveau, aux bords irréguliers. Ceux de deux voisins sont décalés d'une demi-marche. */
  const buttress = (strip: number): ((x: number) => Profile) => {
    const random = createRandom(hashString(`${name}-${strip}`)), shift = (strip % 2 ? 1 : -1) / 4, wander = (amount: number): number => (2 * random() - 1) * rule.ragged * amount;
    const levels = Array.from({ length: terraces - 1 }, (_, j) => (j + 1 + shift) * step + wander(riser / 4));
    return (x) => {
      const reach = foot(x), s = [0], h = [crest(x)];
      for (const u of levels) {
        const altitude = lerp(size.reliefHeight, ground, u);
        s.push((u - half + wander(riser / 2)) * reach, (u + half + wander(riser / 2)) * reach);
        h.push(altitude, altitude);
      }
      s.push(Math.min((levels[levels.length - 1] + half + riser * (1 + shift)) * reach, (1 - riser / 8) * reach), reach);
      h.push(ground, ground);
      return { s, h };
    };
  };
  const makers = Array.from({ length: count }, (_, k) => buttress(k));
  const portalHalf = rule.vault.width / 2 * rule.vault.frame;
  let portal: Portal | null = null;
  push(cuts[0], makers[0](cuts[0]), 0);
  for (let k = 0; k < count; k++) {
    const [from, to] = [cuts[k], cuts[k + 1]], opens = (x: number): boolean => passage !== null && Math.abs(x - passage) < 1;
    const margin = (x: number): number => (Math.abs(x) === L ? 0 : Math.min(opens(x) ? portalHalf + rule.ravine / 4 : rule.ravine / 2, (to - from) / (2 * rule.facets)));
    const start = from + margin(from), end = to - margin(to), places = new Set([start, end]);
    for (let j = 1; j < rule.facets; j++) places.add(lerp(from, to, j / rule.facets));
    for (const x of [-size.crestHalf, size.crestHalf]) if (x > start + 1 && x < end - 1) places.add(x);
    places.delete(-L); places.delete(L);
    for (const x of [...places].sort((a, b) => a - b)) push(x, makers[k](x), k);
    if (k + 1 === count) { push(to, makers[k](to), k); continue; }
    if (opens(to)) {
      // La tranchée et la façade : les replats trop bas pour coiffer la voûte s'effacent, la façade tombe du premier qui suffit jusqu'au sol.
      const base = makers[k](to), last = base.s.length - 1;
      let lintel = last - 2;
      while (lintel > 2 && bound(to, base.h[lintel]) < ground + rule.vault.height * rule.vault.frame) lintel -= 2;
      const at = base.s[lintel];
      portal = { x: to, s: at, half: portalHalf, top: bound(to, base.h[lintel]) };
      for (const x of [to - portalHalf, to, to + portalHalf]) push(x, { s: base.s.map((s, j) => (j < lintel ? Math.min(s, at) : j < last ? at : foot(x))), h: base.h.map((h, j) => (j <= lintel ? h : ground)) }, k);
    } else push(to, mixed(makers[k](to), makers[k + 1](to)), k);
  }
  return {
    side, bands, steep, portal, x: Float64Array.from(xs), strip: Int32Array.from(strips),
    s: Float64Array.from(rows.flatMap((r) => r.s)), h: Float64Array.from(rows.flatMap((r) => r.h)),
  };
}

/** Altitude d'un flanc à la distance s (positive) de la crête, ou -1 au-delà de son pied. Lit les triangles dessinés ; n'alloue rien. */
export function flankAltitude({ bands, x: xs, s, h }: Flank, distance: number, x: number): number {
  let low = 0, high = xs.length - 1;
  while (high - low > 1) { const middle = (low + high) >> 1; if (xs[middle] <= x) low = middle; else high = middle; }
  const width = bands.length + 1, a = low * width, b = high * width, t = clamp((x - xs[low]) / (xs[high] - xs[low]), 0, 1);
  for (let k = 0; k < bands.length; k++) {
    const inner = lerp(s[a + k], s[b + k], t), outer = lerp(s[a + k + 1], s[b + k + 1], t);
    if (distance > outer || outer - inner < 1e-6) continue;
    // La diagonale va du point bas de la première ligne au point haut de la seconde : voir `relief` dans parts/world.ts.
    const cross = lerp(s[a + k + 1], s[b + k], t), middle = lerp(h[a + k + 1], h[b + k], t);
    if (distance <= cross) return cross - inner < 1e-6 ? middle : lerp(lerp(h[a + k], h[b + k], t), middle, (distance - inner) / (cross - inner));
    return lerp(middle, lerp(h[a + k + 1], h[b + k + 1], t), (distance - cross) / (outer - cross));
  }
  return -1;
}

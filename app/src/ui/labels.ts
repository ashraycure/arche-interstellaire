// Étiquettes posées sur l'arche. Le rendu dit où est chaque élément ; elles s'y déplacent par transformation, sans mise en page.
// Celle de l'élément survolé se montre toujours : sur la pièce, « derrière » ce qui la cache, ou au bord de l'écran dans sa direction.
import type { LabelPlacement, Viewer } from '../app/contracts.ts';
import { h } from './dom.ts';
import { icon } from './icons.ts';

export interface LabelItem { readonly element: string; /** Élément que le rendu sait situer. */ readonly anchor: string; readonly name: string }
interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
/** Une étiquette à placer : son point à l'écran, sa largeur, et où la mettre. Récrit sur place. */
export interface Placed {
  x: number; y: number; readonly width: number;
  /** Plus petit : placée d'abord, et gardée quand la place manque. */
  rank: number;
  /** Elle a un point à montrer. */
  wanted: boolean;
  /** Place retenue, rang dans `SPOTS`, ou -1 : pas de place, elle ne se montre pas. */
  spot: number;
  /** Images depuis qu'elle attend une place. */
  waited: number;
}
interface Tag extends Placed { readonly item: LabelItem; readonly node: HTMLElement; readonly width: number; drawn: number; behind: boolean; /** Images depuis que le rendu ne le voit plus. */ lost: number }
/** Hauteur d'une étiquette ; ce qu'on laisse entre deux, et entre un trait de rappel et une étiquette ; écart entre deux points en deçà duquel un seul est nommé, en pixels. */
const HEIGHT = 27, GAP = 6, CLEAR = 4, APART = 26;
/** Places possibles, de la meilleure à la pire : hauteur du bas du nom au-dessus du point (négative : le nom est dessous), et de quel côté il s'étend. */
const SPOTS = [22, 52, 82, 112, -18 - HEIGHT].flatMap((rise) => [{ rise, left: false }, { rise, left: true }]);
/** Images qu'une étiquette sans place attend avant de revenir : elle ne clignote pas au bord d'une autre. */
const RETURN = 20;
/** Déplacement en deçà duquel on n'écrit rien, en pixels ; images de patience avant de retirer une étiquette que le rendu ne voit plus. */
const STILL = 0.2, PATIENCE = 12;
/** Distance au bord de la zone libre de la marque d'une pièce hors champ, en pixels. */
const EDGE = 26;

export interface Zone { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }

const apart = (a0: number, a1: number, b0: number, b1: number, gap: number): boolean => a1 + gap <= b0 || b1 + gap <= a0;
/** Le nom de `a` à cette place, et son trait, gênent-ils ceux de `b` ? */
function clash(a: Placed, { rise, left }: (typeof SPOTS)[number], b: Placed): boolean {
  const other = SPOTS[b.spot], ax = left ? a.x - a.width : a.x, bx = other.left ? b.x - b.width : b.x, ay = a.y - rise - HEIGHT, by = b.y - other.rise - HEIGHT;
  if (Math.hypot(a.x - b.x, a.y - b.y) < APART) return true;
  if (!apart(ax, ax + a.width, bx, bx + b.width, GAP) && !apart(ay, ay + HEIGHT, by, by + HEIGHT, GAP)) return true;
  // Un trait de rappel ne passe ni sur le nom ni sur le point d'une autre.
  const through = (x: number, y: number, at: number, left0: number, width: number, top: number): boolean => !apart(x, x, left0, left0 + width, CLEAR) && !apart(Math.min(y, y - at), Math.max(y, y - at), top, top + HEIGHT, CLEAR);
  return through(a.x, a.y, rise, bx, b.width, by) || through(b.x, b.y, other.rise, ax, a.width, ay) || (Math.abs(a.x - b.x) < CLEAR && !apart(Math.min(a.y, a.y - rise), Math.max(a.y, a.y - rise), Math.min(b.y, b.y - other.rise), Math.max(b.y, b.y - other.rise), 0));
}
/**
 * Donne une place à chaque étiquette, par rang : aucune n'en couvre une autre ni ne sort de la zone libre, aucun trait ne croise un nom, deux
 * points voisins n'en portent qu'une. Celle qui a une place qui convient encore la garde : rien ne saute d'une image à l'autre. Pur, sans rien
 * allouer ; `order` : les mêmes, par rang croissant ; `window` : la fiche ouverte, à ne pas passer dessous.
 */
export function arrange(order: readonly Placed[], zone: Zone, window: Box | null = null): void {
  for (let i = 0; i < order.length; i++) {
    const tag = order[i], held = tag.spot;
    tag.spot = -1;
    if (!tag.wanted) { tag.waited = RETURN; continue; }
    for (let k = -1; k < SPOTS.length && tag.spot < 0; k++) {
      if (k < 0 && held < 0) continue;
      const at = k < 0 ? held : k, place = SPOTS[at], start = place.left ? tag.x - tag.width : tag.x, top = tag.y - place.rise - HEIGHT;
      let free = start >= zone.left + CLEAR && start + tag.width <= zone.right - CLEAR && top >= zone.top && top + HEIGHT <= zone.bottom - CLEAR;
      if (free && window && !apart(start, start + tag.width, window.x, window.x + window.width, CLEAR) && !apart(top, top + HEIGHT, window.y, window.y + window.height, CLEAR)) free = false;
      for (let j = 0; j < i && free; j++) if (order[j].spot >= 0 && clash(tag, place, order[j])) free = false;
      if (free) tag.spot = at;
    }
    if (tag.spot < 0) tag.waited = 0; else if (held < 0 && tag.waited < RETURN) { tag.waited++; tag.spot = -1; }
  }
}
/** Recouvrements entre étiquettes placées, et sorties de la zone : contrôles. */
export function overlaps(tags: readonly Placed[], zone: Zone): number {
  let count = 0;
  const shown = tags.filter((t) => t.spot >= 0);
  shown.forEach((tag, i) => {
    const place = SPOTS[tag.spot], start = place.left ? tag.x - tag.width : tag.x;
    if (start < zone.left || start + tag.width > zone.right) count++;
    for (const other of shown.slice(0, i)) if (clash(tag, place, other)) count++;
  });
  return count;
}
/** Point du bord de la zone libre dans une direction de l'écran (x vers la droite, y vers le bas), à partir de son centre. Pur. */
export function edgePoint(zone: Zone, x: number, y: number, inset = EDGE): { readonly x: number; readonly y: number } {
  const cx = (zone.left + zone.right) / 2, cy = (zone.top + zone.bottom) / 2, halfX = Math.max(1, (zone.right - zone.left) / 2 - inset), halfY = Math.max(1, (zone.bottom - zone.top) / 2 - inset);
  const size = Math.hypot(x, y), dx = size > 0 ? x / size : 0, dy = size > 0 ? y / size : 1, t = Math.min(dx === 0 ? Infinity : halfX / Math.abs(dx), dy === 0 ? Infinity : halfY / Math.abs(dy));
  return { x: cx + dx * t, y: cy + dy * t };
}

/** `bearing` : direction à l'écran d'un élément hors champ ; `null` si rien ne le situe. */
export function createLabels(layer: HTMLElement, onHover: (element: string | null) => void, onOpen: (element: string) => void, bearing: (anchor: string) => readonly [number, number] | null) {
  const box = h('div', { class: 'labels' });
  const arrow = h('span', { class: 'aim' }, icon('arrow')), sign = h('span', {}), mark = h('div', { class: 'offscreen', hidden: true }, arrow, sign);
  layer.append(box, mark);
  let tags: Tag[] = [], order: Tag[] = [], ids: string[] = [], every = false, hot: string | null = null, muted: string | null = null, wait = 0;
  const placements: LabelPlacement[] = [];
  /** Hors champ : une marque au bord de l'écran, qui montre de quel côté chercher. Sa place se revoit quelques fois par seconde. */
  function point(tag: Tag | null, zone: Zone): void {
    if (!tag) { if (!mark.hidden) mark.hidden = true; wait = 0; return; }
    if (wait-- > 0 && !mark.hidden) return;
    wait = PATIENCE;
    const way = bearing(tag.item.anchor) ?? [0, 1], at = edgePoint(zone, way[0], way[1]);
    sign.textContent = tag.item.name; mark.hidden = false; mark.classList.toggle('from-right', at.x > (zone.left + zone.right) / 2);
    mark.style.transform = `translate(${at.x.toFixed(0)}px, ${at.y.toFixed(0)}px)`;
    arrow.style.transform = `rotate(${(Math.atan2(way[1], way[0]) * 180 / Math.PI).toFixed(0)}deg)`;
  }
  return {
    /** Éléments à nommer : ceux que cite le texte. */
    set(items: readonly LabelItem[]): void {
      const nodes = items.map(({ element, name }) => {
        const node = h('button', { type: 'button', class: 'tag', tabindex: '-1', hidden: true }, h('span', { class: 'name' }, name));
        node.addEventListener('pointerenter', () => onHover(element)); node.addEventListener('pointerleave', () => onHover(null)); node.addEventListener('click', () => onOpen(element));
        return node;
      });
      // Une seule mesure, à la pose ; ensuite, plus aucune lecture de mise en page.
      nodes.forEach((node) => { node.hidden = false; }); box.replaceChildren(...nodes);
      const widths = nodes.map((node) => (node.firstElementChild as HTMLElement).offsetWidth);
      tags = items.map((item, i) => { nodes[i].hidden = true; return { item, node: nodes[i], width: widths[i], x: NaN, y: NaN, rank: i, wanted: false, spot: -1, waited: RETURN, drawn: -1, behind: false, lost: PATIENCE }; });
      order = [...tags];
      ids = items.map((i) => i.anchor); mark.hidden = true; wait = 0;
    },
    /** Toutes les étiquettes, ou seulement celle qui est mise en avant. Seule, elle n'arrête pas la souris : elle couperait le survol qui la montre. */
    set every(value: boolean) { every = value; box.classList.toggle('every', value); },
    set hot(element: string | null) {
      hot = element;
      // Celle que l'on montre passe devant les autres, et n'attend pas.
      tags.forEach((tag, i) => { const mine = tag.item.element === element; tag.node.classList.toggle('hot', mine); tag.rank = mine ? -1 : i; if (mine) tag.waited = RETURN; });
      order.sort((a, b) => a.rank - b.rank);
    },
    /** Celui dont la fiche est ouverte : elle le nomme déjà. */
    set muted(element: string | null) { muted = element; },
    /** L'étiquette de cet élément est à l'écran. */
    shows: (element: string): boolean => tags.some((tag) => tag.item.element === element && tag.spot >= 0),
    /** Un nom de cette largeur, posé là, couvrirait-il une étiquette ? */
    covers: (x: number, y: number, width: number): boolean => tags.some((tag) => { if (tag.spot < 0) return false; const { rise, left } = SPOTS[tag.spot]; return !apart(x, x + width, left ? tag.x - tag.width : tag.x, left ? tag.x : tag.x + tag.width, GAP) && !apart(y, y + HEIGHT, tag.y - rise - HEIGHT, tag.y - rise, GAP); }),
    /** Après chaque image. `active` : faux pendant un trajet, où l'on ne nomme que ce qui est survolé. */
    place(viewer: Viewer, zone: Zone, active: boolean, window: Box | null): void {
      if (!tags.length || ((!every || !active) && hot === null)) { for (const tag of tags) { tag.wanted = false; tag.spot = -1; tag.waited = RETURN; if (!tag.node.hidden) tag.node.hidden = true; } point(null, zone); return; }
      viewer.anchors(ids, placements);
      let missing: Tag | null = null;
      for (let i = 0; i < tags.length; i++) {
        const tag = tags[i], at = placements[i], mine = tag.item.element === hot;
        // Une image où le rendu perd la pièce ne fait pas clignoter l'étiquette.
        tag.lost = at?.visible ? 0 : Math.min(PATIENCE, tag.lost + 1);
        tag.wanted = (mine || (every && active && tag.item.element !== muted)) && at !== undefined && (at.visible || (tag.wanted && tag.lost < PATIENCE));
        if (mine && !tag.wanted) missing = tag;
        if (tag.wanted && at.visible) {
          const x = Math.min(zone.right - 6, Math.max(zone.left + 6, at.x)), y = Math.min(zone.bottom - 4, Math.max(zone.top + 6, at.y));
          if (Number.isNaN(tag.x) || Math.abs(x - tag.x) > STILL || Math.abs(y - tag.y) > STILL) { tag.x = x; tag.y = y; tag.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
          if (at.occluded !== tag.behind) { tag.behind = at.occluded; tag.node.classList.toggle('behind', at.occluded); }
        }
      }
      point(missing, zone);
      arrange(order, zone, window);
      for (let i = 0; i < tags.length; i++) {
        const tag = tags[i], { spot, node } = tag;
        if (node.hidden === spot >= 0) node.hidden = spot < 0;
        if (spot < 0 || spot === tag.drawn) continue;
        const { rise, left } = SPOTS[spot];
        tag.drawn = spot; node.classList.toggle('left', left); node.classList.toggle('under', rise < 0);
        node.style.setProperty('--rise', `${Math.max(0, rise)}px`);
      }
    },
  };
}
export type Labels = ReturnType<typeof createLabels>;

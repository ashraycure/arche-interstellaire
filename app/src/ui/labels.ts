// Étiquettes posées sur l'arche. Le rendu dit où est chaque élément ; elles s'y déplacent par transformation, sans mise en page.
// Celle de l'élément survolé se montre toujours : sur la pièce, « derrière » ce qui la cache, ou au bord de l'écran dans sa direction.
import type { LabelPlacement, Viewer } from '../app/contracts.ts';
import { h } from './dom.ts';
import { icon } from './icons.ts';

export interface LabelItem { readonly element: string; /** Élément que le rendu sait situer. */ readonly anchor: string; readonly name: string }
interface Tag { readonly item: LabelItem; readonly node: HTMLElement; readonly width: number; x: number; y: number; rise: number; drawn: number; left: boolean; under: boolean; behind: boolean; shown: boolean; fits: boolean; first: boolean; /** Images depuis que le rendu ne le voit plus. */ lost: number }
/** Hauteurs possibles de la tige, en pixels : une étiquette qui en gêne une autre s'écarte d'un cran. Hauteur d'une étiquette, et jour laissé entre deux. */
const RISES = [22, 56, 90, 124], HEIGHT = 27, GAP = 6;
/** Déplacement en deçà duquel on n'écrit rien, en pixels ; images de patience avant de retirer une étiquette que le rendu ne voit plus. */
const STILL = 0.2, PATIENCE = 12;
/** Distance au bord de la zone libre de la marque d'une pièce hors champ, en pixels. */
const EDGE = 26;

export interface Zone { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }
/** Ce que l'empilement lit et écrit. `under` : étiquette sous son point ; `first` : à placer avant les autres ; `fits` : une place lui a été trouvée. */
export interface Stacked { readonly x: number; readonly y: number; readonly width: number; readonly left: boolean; readonly under?: boolean; readonly first?: boolean; readonly shown: boolean; rise: number; fits?: boolean }
const boxTop = (tag: Stacked, rise: number): number => (tag.under ? tag.y + RISES[rise] : tag.y - RISES[rise] - HEIGHT);
/**
 * Le rang de chaque étiquette visible : le premier cran libre, au-dessus de son point ou dessous. L'étiquette mise en avant se place d'abord,
 * les autres dans l'ordre du texte ; celle qui ne trouve aucune place ne se montre pas, plutôt que d'en recouvrir une autre. Pur, pour les contrôles.
 */
export function stack(tags: readonly Stacked[]): void {
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < tags.length; i++) {
    const tag = tags[i];
    if (!tag.shown || (pass === 0) !== (tag.first === true)) continue;
    const start = tag.left ? tag.x - tag.width : tag.x;
    let free = false;
    for (let k = 0; k < RISES.length && !free; k++) {
      const top = boxTop(tag, k);
      free = true;
      for (let j = 0; j < tags.length && free; j++) {
        const other = tags[j];
        // Déjà placées : les premières, puis celles d'avant dans l'ordre.
        if (j === i || !other.shown || other.fits === false || !(other.first === true ? pass === 1 || j < i : pass === 1 && j < i)) continue;
        const from = other.left ? other.x - other.width : other.x;
        if (start < from + other.width + GAP && from < start + tag.width + GAP && Math.abs(top - boxTop(other, other.rise)) < HEIGHT + GAP) free = false;
      }
      if (free) tag.rise = k;
    }
    tag.fits = free || tag.first === true;
    if (!free) tag.rise = 0;
  }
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
  let tags: Tag[] = [], ids: string[] = [], every = false, hot: string | null = null, wait = 0;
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
      tags = items.map((item, i) => { nodes[i].hidden = true; return { item, node: nodes[i], width: widths[i], x: NaN, y: NaN, rise: 0, drawn: -1, left: false, under: false, behind: false, shown: false, fits: true, first: false, lost: PATIENCE }; });
      ids = items.map((i) => i.anchor); mark.hidden = true; wait = 0;
    },
    /** Toutes les étiquettes, ou seulement celle qui est mise en avant. Seule, elle n'arrête pas la souris : elle couperait le survol qui la montre. */
    set every(value: boolean) { every = value; box.classList.toggle('every', value); },
    set hot(element: string | null) { hot = element; for (const { node, item } of tags) node.classList.toggle('hot', item.element === element); },
    /** Après chaque image. `active` : faux pendant un trajet, où l'on ne nomme que ce qui est survolé. */
    place(viewer: Viewer, zone: Zone, active: boolean): void {
      if (!tags.length || ((!every || !active) && hot === null)) { for (const tag of tags) if (!tag.node.hidden) { tag.node.hidden = true; tag.shown = false; } point(null, zone); return; }
      viewer.anchors(ids, placements);
      let missing: Tag | null = null;
      for (let i = 0; i < tags.length; i++) {
        const tag = tags[i], at = placements[i], mine = tag.item.element === hot;
        // Une image où le rendu perd la pièce ne fait pas clignoter l'étiquette.
        tag.lost = at?.visible ? 0 : Math.min(PATIENCE, tag.lost + 1);
        const shown = (mine || (every && active)) && at !== undefined && (at.visible || (tag.shown && tag.lost < PATIENCE));
        if (mine && !shown) missing = tag;
        tag.shown = shown; tag.first = mine;
        if (shown && at.visible) {
          const x = Math.min(zone.right - 6, Math.max(zone.left + 6, at.x)), y = Math.min(zone.bottom - 4, Math.max(zone.top + 6, at.y));
          if (Number.isNaN(tag.x) || Math.abs(x - tag.x) > STILL || Math.abs(y - tag.y) > STILL) {
            tag.x = x; tag.y = y;
            tag.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
            const left = x + tag.width > zone.right - 8, under = y - RISES[RISES.length - 1] - HEIGHT < zone.top;
            if (left !== tag.left) { tag.left = left; tag.node.classList.toggle('left', left); }
            if (under !== tag.under) { tag.under = under; tag.node.classList.toggle('under', under); }
          }
          if (at.occluded !== tag.behind) { tag.behind = at.occluded; tag.node.classList.toggle('behind', at.occluded); }
        }
      }
      point(missing, zone);
      stack(tags);
      for (const tag of tags) {
        const visible = tag.shown && tag.fits;
        if (tag.node.hidden === visible) tag.node.hidden = !visible;
        if (visible && tag.rise !== tag.drawn) { tag.drawn = tag.rise; tag.node.style.setProperty('--rise', `${RISES[tag.rise]}px`); }
      }
    },
  };
}
export type Labels = ReturnType<typeof createLabels>;

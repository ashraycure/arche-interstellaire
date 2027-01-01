// Fenêtre d'une fiche, posée près de la pièce et reliée à elle par un trait. La place se choisit à l'ouverture ; ensuite, seul le trait suit.
import { h } from './dom.ts';
import { icon } from './icons.ts';
import type { Zone } from './labels.ts';

/** Écart entre la pièce et la fenêtre, et marge gardée aux bords de la zone libre, en pixels. */
const GAP = 64, EDGE = 14;

/** Place d'une fenêtre : à droite de la pièce s'il y a la place, sinon à gauche ; sans pièce visible, à droite de la zone. Pur. */
export function placeWindow(anchor: { readonly x: number; readonly y: number } | null, size: { readonly width: number; readonly height: number }, zone: Zone): { readonly x: number; readonly y: number } {
  const highest = zone.top + EDGE, lowest = Math.max(highest, zone.bottom - EDGE - size.height), rightmost = zone.right - EDGE - size.width, leftmost = Math.min(zone.left + EDGE + 14, rightmost);
  const bounded = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
  if (!anchor) return { x: rightmost, y: bounded(zone.top + 64, highest, lowest) };
  const right = anchor.x + GAP, left = anchor.x - GAP - size.width;
  const x = right <= rightmost ? right : left >= leftmost ? left : anchor.x < (zone.left + zone.right) / 2 ? rightmost : leftmost;
  return { x, y: bounded(anchor.y - 40, highest, lowest) };
}

export function createWindow(layer: HTMLElement, onClose: () => void) {
  const kicker = h('span', {}), title = h('h2', { id: 'sheet-title' }), body = h('div', { class: 'content' });
  const close = h('button', { type: 'button', class: 'plain close', onclick: onClose, 'aria-keyshortcuts': 'Escape' }, icon('close'));
  const node = h('section', { class: 'sheet block corners', role: 'dialog', 'aria-labelledby': 'sheet-title', tabindex: '-1', hidden: true }, h('header', { class: 'over' }, kicker, close), title, h('hr', { class: 'rule' }), body);
  const across = h('i', { class: 'tether across' }), down = h('i', { class: 'tether down' }), dot = h('i', { class: 'tether dot' }), line = h('div', { class: 'line', 'aria-hidden': 'true', hidden: true }, across, down, dot);
  layer.append(line, node);
  let box = { x: 0, y: 0, width: 0, height: 0 }, lastX = NaN, lastY = NaN;
  return {
    node,
    get open() { return !node.hidden; },
    show(over: string, name: string, content: readonly Node[], closeName: string): void {
      kicker.textContent = over; title.textContent = name; body.replaceChildren(...content); close.setAttribute('aria-label', closeName); close.title = closeName;
      node.hidden = false; node.scrollTop = 0;
    },
    /** Pose la fenêtre ; à appeler une fois le contenu en place. */
    /** Place qu'elle prend à l'écran. */
    get box() { return box; },
    settle(anchor: { readonly x: number; readonly y: number } | null, zone: Zone): void {
      node.style.maxHeight = `${Math.max(160, zone.bottom - zone.top - 2 * EDGE)}px`;
      const width = node.offsetWidth, height = node.offsetHeight, at = placeWindow(anchor, { width, height }, zone);
      box = { ...at, width, height }; lastX = NaN;
      node.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)`;
    },
    /** Trait de la pièce à la fenêtre : à l'horizontale, puis à la verticale s'il le faut. `null` : pas de trait. */
    tie(anchor: { readonly x: number; readonly y: number } | null): void {
      const inside = anchor !== null && anchor.x > box.x && anchor.x < box.x + box.width && anchor.y > box.y && anchor.y < box.y + box.height;
      if (node.hidden || anchor === null || inside) { if (!line.hidden) line.hidden = true; return; }
      if (line.hidden) line.hidden = false;
      if (Math.abs(anchor.x - lastX) < 0.2 && Math.abs(anchor.y - lastY) < 0.2) return;
      lastX = anchor.x; lastY = anchor.y;
      const level = anchor.y > box.y + 6 && anchor.y < box.y + box.height - 6, before = anchor.x < box.x;
      const endX = level ? (before ? box.x : box.x + box.width) : Math.min(box.x + box.width - 24, Math.max(box.x + 24, anchor.x)), endY = anchor.y <= box.y ? box.y : box.y + box.height;
      across.style.transform = `translate(${Math.min(anchor.x, endX)}px, ${anchor.y}px) scaleX(${Math.max(1, Math.abs(endX - anchor.x))})`;
      down.style.transform = `translate(${endX}px, ${level ? anchor.y : Math.min(anchor.y, endY)}px) scaleY(${level ? 1 : Math.max(1, Math.abs(endY - anchor.y))})`;
      dot.style.transform = `translate(${anchor.x - 7.5}px, ${anchor.y - 7.5}px)`;
    },
    hide(): void { node.hidden = true; line.hidden = true; },
  };
}

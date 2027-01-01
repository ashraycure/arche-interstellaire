// Place libre autour de la caméra, et avance freinée jusqu'à l'arrêt devant un obstacle. Partagé par la caméra d'une vue et par « Se déplacer ».
import type { ArkState, Frame, Vec3 } from '../app/contracts.ts';
import { clamp, convertFrame, toPolar, type Ark } from '../model/index.ts';

/** Distance à une pièce pleine posée sur l'axe, d'après sa demi-longueur et son rayon à cet endroit ; négative dedans. */
const beyond = (along: number, half: number, r: number, radius: number): number => (along > half ? Math.hypot(along - half, Math.max(0, r - radius)) : r - radius);

export type Room = (position: Vec3, frame: Frame, state: ArkState) => number;
/** Place libre en un point, en mètres ; négative dans une pièce. Le mât, le soleil intérieur et les fonds sont repris d'après leur vrai profil : la distance aux obstacles n'en connaît que des cordes. */
export function createRoom(ark: Ark): Room {
  const { size, sourceRadius, capAirAt } = ark.geometry;
  return (position, frame, state) => {
    const body = convertFrame(position, frame, 'body', state.rotation), { x, r, lon } = toPolar(body), region = ark.region(body), along = Math.abs(x);
    let room = ark.obstacleDistance(position, frame, state);
    room = Math.min(room, beyond(along, ark.mastReach, r, ark.mastOuterAt(x)));
    if (region === 'habitat') room = Math.min(room, beyond(along, size.sourceHalf, r, sourceRadius(clamp(x, -size.sourceHalf, size.sourceHalf))));
    if (ark.inOpening(lon, state)) return room;
    if (region === 'wall') return -1;
    if (region === 'habitat') return Math.min(room, capAirAt(r).x - along);
    return region === 'outside' && r > size.neckRadius && r < size.radius ? Math.min(room, along - ark.hullFaceAt(r)) : room;
  };
}

/**
 * Distance à la surface la plus proche, pour juger de ce qui défile. Le corps ouvert, la place libre se compte jusqu'aux bords du secteur, même
 * là où il n'y a pas de paroi : hors de son épaisseur, celle du corps refermé est alors plus juste.
 */
export function createNearest(ark: Ark): Room {
  const room = createRoom(ark);
  return (position, frame, state) => {
    const found = room(position, frame, state);
    if (state.opening.width <= 0 || ark.region(convertFrame(position, frame, 'body', state.rotation)) === 'wall') return found;
    return Math.max(found, room(position, frame, { ...state, opening: { ...state.opening, width: 0 } }));
  };
}

/** Distance de garde à un obstacle, en mètres. */
export const MARGIN = 1.5;
const RULE = {
  /** Part de la place restante parcourue au plus en une image. En deçà de `contact` (part de la garde), la caméra est arrivée ; de même si elle n'avance plus que de `still`. */
  brake: 0.25, contact: 0.05, still: 0.01,
  /** Le relief n'est pas mesuré au plus court mais à la verticale : on n'avance que d'une part de la distance. */
  trust: 0.5,
};
/** Avancées au plus en une image. */
const MARCHES = 120;

/**
 * Part d'un déplacement que la caméra peut faire, de 0 à 1 : elle freine à l'approche d'un obstacle, s'arrête à la distance de garde, et n'y
 * glisse pas. Ce qui éloigne de l'obstacle n'est jamais freiné. Elle n'avance jamais de plus que la place libre : aucune paroi ne peut être sautée.
 * `roomAt` : place libre à la part `t` du déplacement ; `whole` : sa longueur au plus, en mètres ; `resting` : elle est déjà à l'arrêt contre un obstacle.
 */
export function allowedShare(roomAt: (t: number) => number, whole: number, margin: number, resting: boolean): number {
  if (whole < 1e-9) return 1;
  const first = roomAt(0);
  let t = 0, room = first;
  for (let i = 0; i < MARCHES && t < 1; i++) {
    const next = Math.min(1, t + Math.max(room, 0) * RULE.trust / whole), left = next > t ? roomAt(next) : -1;
    // Sous la garde, seul ce qui éloigne est permis.
    if (left < margin && left <= room) break;
    t = next; room = left;
  }
  const spare = first - margin, lost = first - roomAt(t);
  if (resting && lost > 0) return 0;
  if (t >= 1 && lost <= spare * RULE.brake) return 1;
  if (lost <= 0) return t;
  const part = spare <= margin * RULE.contact ? 0 : Math.min(t, t * RULE.brake * spare / lost);
  // Arrivée : elle s'arrête tout à fait, au lieu de s'approcher sans fin.
  return part * whole < margin * RULE.still ? 0 : part;
}

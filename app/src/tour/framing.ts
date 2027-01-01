// Ce que la caméra garde sous les yeux en chemin : l'arche, ou ce que montre l'un des deux bouts du trajet. Logique pure.
import type { Vec3 } from '../app/contracts.ts';
import { clamp, DEG, dot, length, sub, type Ark } from '../model/index.ts';

/** Points de l'axe où l'on cherche l'arche ; et part du demi-champ où elle doit entrer : dans la moitié centrale de l'image, pas au bord. */
const ALONG = 13, CENTRAL = 0.5;

export function createFraming(ark: Ark) {
  const { size } = ark.geometry, ends = size.mastLength, radius = size.radius;
  const away = (to: Vec3, forward: Vec3): number => { const l = length(to); return l < 1 ? 0 : Math.acos(clamp(dot(to, forward) / l, -1, 1)) / DEG; };
  /** Angle (degrés) entre le regard et le plus proche du corps et du mât ; négatif si le regard tombe dessus. Repère fixe. */
  function offset(position: Vec3, forward: Vec3): number {
    let least = 180;
    for (let k = 0; k < ALONG; k++) { const to = sub([ends * (2 * k / (ALONG - 1) - 1), 0, 0], position); least = Math.min(least, away(to, forward) - Math.asin(Math.min(1, radius / Math.max(1, length(to)))) / DEG); }
    return least;
  }
  return {
    /** L'arche est dans la moitié centrale de l'image, ou l'un des sujets dans l'image. */
    shows: (position: Vec3, forward: Vec3, fov: number, subjects: readonly Vec3[]): boolean =>
      offset(position, forward) <= CENTRAL * fov / 2 || subjects.some((at) => away(sub(at, position), forward) <= fov / 2),
    /** Où regarder pour voir l'arche depuis cet endroit : sur l'axe, du côté où l'on est. */
    heart: ([x]: Vec3): Vec3 => [clamp(x, -ends, ends) * 0.5, 0, 0],
  };
}

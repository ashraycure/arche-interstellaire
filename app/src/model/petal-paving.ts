// Pavage d'un pétale par ses grands hexagones : exactement petale.nombre_hexagones centres dans le trapèze.
import type { Parameters } from '../data/parameters.ts';
import { lerp } from './math.ts';

export type Point2 = readonly [number, number];
export interface PetalPaving { readonly width: number; readonly centers: readonly Point2[] }

const PHASES = 100;

/** Colonnes dans le sens de la longueur, décalées d'un demi-pas. Part de la largeur documentée et la réduit jusqu'à trouver le compte. */
export function petalPaving(p: Parameters): PetalPaving {
  const target = p.number('petale.nombre_hexagones'), length = p.number('petale.longueur');
  const inner = p.number('petale.petit_cote') / 2, outer = p.number('petale.grand_cote') / 2;
  for (let width = p.number('petale.largeur_hexagone'); width > 0; width--) {
    const step = width * Math.sqrt(3) / 2, columns = Math.ceil(outer / step);
    for (let phase = 0; phase < PHASES; phase++) {
      const centers: Point2[] = [];
      for (let column = -columns; column <= columns; column++) {
        const across = column * step, start = (phase / PHASES + (column % 2 ? 0.5 : 0)) % 1;
        for (let along = start * width; along < length; along += width) {
          if (Math.abs(across) < inner + (outer - inner) * along / length) centers.push([across, along]);
        }
      }
      if (centers.length === target) return { width, centers };
    }
  }
  throw new Error('pavage du pétale introuvable');
}

/** Coupe un polygone convexe du plan (travers, longueur) par le trapèze du pétale. Liste vide s'il n'en reste rien. */
export function clipToPetal(points: readonly Point2[], inner: number, outer: number, length: number): readonly Point2[] {
  const slope = (outer - inner) / length, norm = Math.hypot(1, slope);
  const sides: readonly ((q: Point2) => number)[] = [
    (q) => q[1], (q) => length - q[1], (q) => (inner + slope * q[1] - q[0]) / norm, (q) => (inner + slope * q[1] + q[0]) / norm,
  ];
  for (const side of sides) {
    const out: Point2[] = [];
    points.forEach((p, k) => {
      const q = points[(k + 1) % points.length], a = side(p), c = side(q);
      if (a >= 0) out.push(p);
      if (a * c < 0) { const t = a / (a - c); out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
    });
    points = out;
    if (points.length < 3) return [];
  }
  return points;
}

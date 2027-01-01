// Aides des pièces suiveuses : un morceau de vraie forme qui accompagne la caméra le long d'une surface répétitive. Fonctions pures, qui
// n'allouent rien : elles servent à chaque image. Le rendu donne l'œil ; rien ici ne connaît le moteur.
import { clamp, DEG, smoothstep } from './math.ts';

/** Rayon et longitude (degrés) de l'œil, sans tableau intermédiaire. */
export const eyeRadius = (eye: ArrayLike<number>): number => Math.hypot(eye[1], eye[2]);
export const eyeLongitude = (eye: ArrayLike<number>): number => Math.atan2(eye[2], -eye[1]) / DEG;

/**
 * Cale une position sur la période d'un motif : le multiple de `period`, compté depuis `phase`, le plus proche de `value`. Le morceau saute
 * alors d'une période entière, ce qui ne se voit pas. `low` et `high` : bornes du motif ; le calage reste en phase et n'en sort pas.
 */
export function snapToPeriod(value: number, period: number, phase = 0, low = -Infinity, high = Infinity): number {
  const k = Math.round((value - phase) / period);
  return phase + period * clamp(k, Math.ceil((low - phase) / period), Math.floor((high - phase) / period));
}

/**
 * Part du relief à cette distance du milieu d'un morceau : entière jusqu'à `flat`, nulle à partir de `edge`, sans cassure entre les deux.
 * Le bord du morceau épouse ainsi la surface lisse qui le continue, où le motif de la matière prend le relais.
 */
export const reliefShare = (distance: number, flat: number, edge: number): number => 1 - smoothstep(flat, edge, Math.abs(distance));

/** Grille régulière d'objets sur une surface dépliée, en mètres (ou en degrés le long de u, si `radius` s'y mesure aussi). */
export interface Lattice {
  /** Place de l'objet de colonne 0 et de rangée 0, et pas le long de u (colonnes) et de v (rangées). */
  readonly originU: number; readonly originV: number; readonly stepU: number; readonly stepV: number;
  /** Décalage d'une rangée sur deux, en part du pas : 1/2 pour un pavage en nid d'abeilles. */
  readonly stagger?: number;
  /** Nombre de colonnes et de rangées ; `around` : les colonnes font le tour de l'axe, la dernière touche la première. */
  readonly columns: number; readonly rows: number; readonly around?: boolean;
}
export const latticeU = ({ originU, stepU, stagger = 0 }: Lattice, column: number, row: number): number => originU + stepU * (column + (row & 1 ? stagger : 0));
export const latticeV = ({ originV, stepV }: Lattice, row: number): number => originV + stepV * row;

/**
 * Objets de la grille à moins de `radius` du point (u, v). Écrit dans `out` leur colonne et leur rangée, deux nombres chacun, et rend leur
 * nombre. Si `out` est trop petit, les plus proches sont gardés. `distances` : place de travail, un nombre par objet que `out` peut tenir.
 */
export function nearestInLattice(lattice: Lattice, u: number, v: number, radius: number, out: Int32Array, distances: Float64Array): number {
  const { originU, originV, stepU, stepV, stagger = 0, columns, rows, around = false } = lattice, most = Math.min(out.length >> 1, distances.length);
  const firstRow = Math.max(0, Math.ceil((v - radius - originV) / stepV)), lastRow = Math.min(rows - 1, Math.floor((v + radius - originV) / stepV));
  let count = 0;
  for (let row = firstRow; row <= lastRow; row++) {
    const dv = originV + stepV * row - v, reach = Math.sqrt(Math.max(0, radius * radius - dv * dv)), start = originU + (row & 1 ? stagger * stepU : 0);
    let first = Math.ceil((u - reach - start) / stepU), last = Math.floor((u + reach - start) / stepU);
    if (around) last = Math.min(last, first + columns - 1); else { first = Math.max(0, first); last = Math.min(columns - 1, last); }
    for (let column = first; column <= last; column++) {
      const du = start + stepU * column - u, square = du * du + dv * dv;
      let slot = count;
      if (count < most) count++; else {
        // Plein : prend la place du plus lointain, s'il l'est davantage.
        slot = -1;
        let farthest = square;
        for (let k = 0; k < count; k++) if (distances[k] > farthest) { farthest = distances[k]; slot = k; }
        if (slot < 0) continue;
      }
      distances[slot] = square;
      out[2 * slot] = around ? ((column % columns) + columns) % columns : column;
      out[2 * slot + 1] = row;
    }
  }
  return count;
}

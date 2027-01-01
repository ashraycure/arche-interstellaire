// Filtrage d'un motif à la taille du pixel, et normale inclinée par un relief. Un motif répété plus vite que les pixels ne montre que du
// moiré : il doit se fondre en sa moyenne avant d'en arriver là.
import { abs, add, coordinates, cross, derivatives, dot, fwidth, max, mul, normalize, sign, smoothstep, sub, type Node } from './graph.ts';

/** Étendue d'un pixel sur un motif de cette période : 0, il se voit ; 1, il se confond avec sa moyenne. `range` : étendues où l'on passe de l'un à l'autre, en parts de la période. */
export const blurred = (footprint: Node, period: number, [from, to]: readonly [number, number]): Node => smoothstep(from * period, to * period, footprint);
/** Étendue d'un pixel sur des coordonnées du plan ou de l'espace : la plus grande. */
export const fwidthLargest = (p: Node): Node => { const [first, ...others] = coordinates(fwidth(p)); return others.reduce(max, first); };
/** Part d'un pixel où `distance` est sous `edge` : bord adouci sur `soft`, l'étendue d'un pixel, et non en marches d'escalier. */
export const covered = (distance: Node, edge: number, soft: Node): Node => sub(1, smoothstep(sub(edge, soft), add(edge, soft), distance));

/**
 * Normale d'une surface dont le relief monte de `slope` (m par m) le long de la coordonnée `s` (m). `ray` : de la caméra au point.
 * Pour un relief h quelconque, donné en mètres : tilt(n, ray, h, 1).
 */
export function tilt(n: Node, ray: Node, s: Node, slope: Node | number): Node {
  const p = derivatives(ray), q = derivatives(s), r1 = cross(p.dy, n), r2 = cross(n, p.dx), det = dot(p.dx, r1);
  const gradient = mul(add(mul(r1, q.dx), mul(r2, q.dy)), mul(sign(det), slope));
  return normalize(sub(mul(n, abs(det)), gradient));
}

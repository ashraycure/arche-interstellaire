// Désignation à la souris : le rayon de la caméra contre les triangles du modèle, en double précision et sans le moteur.
// Le rendu ne relit donc rien de la carte graphique, et le résultat ne dépend pas de la finesse de l'écran.
import type { Frame, Instances, Mesh, Opening, Part, Quat, Vec3 } from '../app/contracts.ts';
import { PACKET, trianglePackets } from './bounds.ts';
import { addScaled, clamp, cross, dot, length, rotateByQuaternion, sub, toPolar, wrapDegrees } from '../model/index.ts';

export interface PickTarget { readonly part: Part; readonly source: Mesh; readonly instances: Instances; readonly opacity: number; readonly doubleSided?: boolean }
/** Rayon dans un référentiel ; direction unitaire. */
export interface Ray { readonly origin: Vec3; readonly direction: Vec3 }
export interface PickHit { readonly target: PickTarget; readonly index: number; readonly distance: number; readonly point: Vec3 }

/** Ce qui reste désigné tant que le pointeur n'en est pas à plus de tant de pixels : le bord d'une pièce, le creux d'une cellule ne font rien osciller. */
export const GRIP = 4;
/** Une matière plus transparente que cela laisse désigner ce qu'il y a derrière. */
const SEE_THROUGH = 0.25;
/** Un câble se désigne à cette distance, en rayons d'un pixel. */
const CABLE_REACH = 2;

const inOpening = (p: Vec3, { longitude, width }: Opening): boolean => width > 0 && Math.abs(wrapDegrees(toPolar(p).lon - longitude)) < width / 2;

/** Rapport le long du rayon où il passe au plus près d'un segment, si c'est à moins de `reach(distance)`. */
function hitCable({ origin, direction }: Ray, from: Vec3, axis: Vec3, size: number, reach: (distance: number) => number): number | null {
  const w = sub(origin, from), b = dot(direction, axis), d = dot(direction, w), e = dot(axis, w), denominator = 1 - b * b;
  const along = clamp(denominator < 1e-12 ? e : (e - b * d) / denominator, 0, size), t = along * b - d;
  if (t <= 0) return null;
  const gap = length(sub(addScaled(origin, direction, t), addScaled(from, axis, along)));
  return gap <= reach(t) ? t : null;
}

/** Plus proche triangle touché entre 0 et `limit`, et accepté. Rayon dans le repère du maillage, direction non unitaire. */
function hitMesh(part: Part, mesh: Mesh, doubleSided: boolean, o: Vec3, d: Vec3, limit: number, accept: (t: number) => boolean): number | null {
  const { positions: p, indices } = mesh, packets = trianglePackets(part, mesh), square = dot(d, d);
  let best: number | null = null;
  for (let k = 0; k < indices.length; k += 3) {
    if (packets && k % PACKET === 0) {
      const s = 4 * k / PACKET, wx = packets[s] - o[0], wy = packets[s + 1] - o[1], wz = packets[s + 2] - o[2], along = wx * d[0] + wy * d[1] + wz * d[2];
      if ((wx * wx + wy * wy + wz * wz) * square - along * along > packets[s + 3] * packets[s + 3] * square) { k += PACKET - 3; continue; }
    }
    const a = 3 * indices[k], b = 3 * indices[k + 1], c = 3 * indices[k + 2];
    const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
    const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, det = e1x * hx + e1y * hy + e1z * hz;
    // Une face vue de dos n'est pas dessinée, sauf matière à double face : elle ne se désigne pas.
    if (doubleSided ? Math.abs(det) < 1e-30 : det < 1e-30) continue;
    const sx = o[0] - p[a], sy = o[1] - p[a + 1], sz = o[2] - p[a + 2], u = (sx * hx + sy * hy + sz * hz) / det;
    if (u < 0 || u > 1) continue;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
    if (v < 0 || u + v > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) / det;
    if (t > 0 && t < (best ?? limit) && accept(t)) best = t;
  }
  return best;
}

/** Ce que le rayon touche en premier. `pixelAngle` : angle vu par un pixel. */
export function pick(targets: Iterable<PickTarget>, rays: Readonly<Record<Frame, Ray>>, opening: Opening, pixelAngle: number): PickHit | null {
  let solid: PickHit | null = null, veil: PickHit | null = null;
  for (const target of targets) {
    const { part, source, instances } = target, ray = rays[part.frame], { origin, direction } = ray, faint = target.opacity < SEE_THROUGH;
    if (!source.triangleCount) continue;
    const c = source.bounds.center, { anchors, quaternions, scales } = instances;
    for (let i = 0; i < instances.count; i++) {
      const limit: number = (faint ? veil : solid)?.distance ?? Infinity;
      const anchor: Vec3 = [anchors[3 * i], anchors[3 * i + 1], anchors[3 * i + 2]], s: Vec3 = [scales[3 * i], scales[3 * i + 1], scales[3 * i + 2]];
      const q: Quat = [quaternions[4 * i], quaternions[4 * i + 1], quaternions[4 * i + 2], quaternions[4 * i + 3]];
      const accept = (t: number): boolean => !part.cut || !inOpening(addScaled(origin, direction, t), opening);
      let distance: number | null;
      if (part.thin) {
        const { radius } = part.thin;
        distance = hitCable(ray, anchor, rotateByQuaternion([1, 0, 0], q), s[0], (t) => Math.max(radius, t * pixelAngle * CABLE_REACH));
        if (distance !== null && (distance >= limit || !accept(distance))) distance = null;
      } else {
        const toCenter = sub(addScaled(anchor, rotateByQuaternion([c[0] * s[0], c[1] * s[1], c[2] * s[2]], q), 1), origin), reach = source.bounds.radius * Math.max(...s);
        const along = dot(toCenter, direction);
        if (along < -reach || along - reach > limit || length(cross(toCenter, direction)) > reach) continue;
        const back: Quat = [-q[0], -q[1], -q[2], q[3]], o = rotateByQuaternion(sub(origin, anchor), back), d = rotateByQuaternion(direction, back);
        distance = hitMesh(part, source, target.doubleSided ?? false, [o[0] / s[0], o[1] / s[1], o[2] / s[2]], [d[0] / s[0], d[1] / s[1], d[2] / s[2]], limit, accept);
      }
      if (distance === null) continue;
      const hit: PickHit = { target, index: i, distance, point: addScaled(origin, direction, distance) };
      if (faint) veil = hit; else solid = hit;
    }
  }
  return solid ?? veil;
}

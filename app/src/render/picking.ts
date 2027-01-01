// Désignation à la souris : le rayon de la caméra contre les triangles du modèle, en double précision et sans le moteur.
// Le rendu ne relit donc rien de la carte graphique, et le résultat ne dépend pas de la finesse de l'écran.
import type { Frame, Instances, Material, Mesh, Opening, Part, Quat, Vec3 } from '../app/contracts.ts';
import { PACKET, trianglePackets } from './bounds.ts';
import { addScaled, clamp, cross, dot, length, rotateByQuaternion, sub, toPolar, wrapDegrees } from '../model/index.ts';

export interface PickTarget { readonly part: Part; readonly source: Mesh; readonly instances: Instances; readonly opacity: number; readonly doubleSided?: boolean }
/** Rayon dans un référentiel ; direction unitaire. */
export interface Ray { readonly origin: Vec3; readonly direction: Vec3 }
export interface PickHit { readonly target: PickTarget; readonly index: number; readonly distance: number; readonly point: Vec3 }

/** Un exemplaire reste désigné à tant de pixels près, mais seulement contre un creux ou une autre pièce du même exemplaire (les moteurs d'un pétale et son bord) : jamais contre sa voisine. */
export const GRIP = 4;
/** Une matière plus transparente que cela laisse désigner ce qu'il y a derrière. */
const SEE_THROUGH = 0.25;
/** Un câble se désigne à tant de pixels près ; devant une pièce de moins de `MODEST` pixels de rayon, qu'un faisceau couvrirait toute, il faut être dessus, à `CABLE_EXACT` près. */
const CABLE_REACH = 3, CABLE_EXACT = 1, MODEST = 60;
/** Une nervure, un câble de l'élément posé sur l'une de ses surfaces, n'est qu'un détail d'elle : moins loin d'elle, le long du rayon, que tant de portées et de rayons du câble. */
const RIB = 3, RIB_RADII = 10;
/** Une petite pièce (rayon à l'écran, en pixels, entre ces bornes) se désigne sur tout son disque et à `HALO` pixels autour ; plus petite, elle ne se voit pas. */
const SMALL = [0.75, 12] as const, HALO = 6;
/** Un jet de moteurs n'est qu'une lueur : des kilomètres de feuillets presque invisibles, qui ne se désignent pas et ne cachent rien. */
export const isIntangible = (material: Pick<Material, 'pattern'>): boolean => material.pattern?.type === 'veil';

const inOpening = (p: Vec3, { longitude, width }: Opening): boolean => width > 0 && Math.abs(wrapDegrees(toPolar(p).lon - longitude)) < width / 2;

/** Où le rayon passe au plus près d'un segment, et à quelle distance de lui, si c'est à moins de `reach(t)`. */
function hitCable({ origin, direction }: Ray, from: Vec3, axis: Vec3, size: number, reach: (distance: number) => number): { readonly t: number; readonly gap: number } | null {
  const w = sub(origin, from), b = dot(direction, axis), d = dot(direction, w), e = dot(axis, w), denominator = 1 - b * b;
  const along = clamp(denominator < 1e-12 ? e : (e - b * d) / denominator, 0, size), t = along * b - d;
  if (t <= 0) return null;
  const gap = length(sub(addScaled(origin, direction, t), addScaled(from, axis, along)));
  return gap <= reach(t) ? { t, gap } : null;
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

/**
 * Ce que désigne le rayon : la petite pièce sous lui, sinon le câble qui passe tout près, la petite pièce voisine, et enfin la surface touchée.
 * Rien de ce que cette surface cache n'est retenu, ni un détail de l'élément qu'elle montre déjà. `pixelAngle` : angle vu par un pixel ;
 * `kin` : l'un de ces deux éléments est-il une partie de l'autre ?
 */
export function pick(targets: Iterable<PickTarget>, rays: Readonly<Record<Frame, Ray>>, opening: Opening, pixelAngle: number, kin: (a: string, b: string) => boolean = () => false): PickHit | null {
  let solid: PickHit | null = null, veil: PickHit | null = null, solidSize = Infinity;
  const fine: { readonly hit: PickHit; readonly cable: boolean; /** Pixels entre le rayon et la pièce. */ readonly miss: number }[] = [];
  for (const target of targets) {
    const { part, source, instances } = target, ray = rays[part.frame], { origin, direction } = ray, faint = target.opacity < SEE_THROUGH;
    if (!source.triangleCount) continue;
    const c = source.bounds.center, { anchors, quaternions, scales } = instances;
    for (let i = 0; i < instances.count; i++) {
      const limit: number = (faint ? veil : solid)?.distance ?? Infinity;
      const anchor: Vec3 = [anchors[3 * i], anchors[3 * i + 1], anchors[3 * i + 2]], s: Vec3 = [scales[3 * i], scales[3 * i + 1], scales[3 * i + 2]];
      const q: Quat = [quaternions[4 * i], quaternions[4 * i + 1], quaternions[4 * i + 2], quaternions[4 * i + 3]];
      const accept = (t: number): boolean => !part.cut || !inOpening(addScaled(origin, direction, t), opening);
      const hitAt = (distance: number): PickHit => ({ target, index: i, distance, point: addScaled(origin, direction, distance) });
      if (part.thin) {
        const { radius } = part.thin, found = hitCable(ray, anchor, rotateByQuaternion([1, 0, 0], q), s[0], (t) => Math.max(radius, t * pixelAngle * CABLE_REACH));
        if (found && found.t < limit && accept(found.t)) fine.push({ hit: hitAt(found.t), cable: true, miss: Math.max(0, found.gap - radius) / (found.t * pixelAngle) });
        continue;
      }
      const toCenter = sub(addScaled(anchor, rotateByQuaternion([c[0] * s[0], c[1] * s[1], c[2] * s[2]], q), 1), origin), reach = source.bounds.radius * Math.max(...s);
      const along = dot(toCenter, direction), aside = length(cross(toCenter, direction)), size = along > reach ? reach / (along * pixelAngle) : Infinity;
      if (along < -reach || along - reach > limit) continue;
      if (!faint && size >= SMALL[0] && size <= SMALL[1]) {
        const miss = Math.max(0, aside - reach) / (along * pixelAngle);
        if (miss <= HALO && accept(along)) fine.push({ hit: hitAt(along - reach), cable: false, miss });
      }
      if (aside > reach) continue;
      const back: Quat = [-q[0], -q[1], -q[2], q[3]], o = rotateByQuaternion(sub(origin, anchor), back), d = rotateByQuaternion(direction, back);
      const distance = hitMesh(part, source, target.doubleSided ?? false, [o[0] / s[0], o[1] / s[1], o[2] / s[2]], [d[0] / s[0], d[1] / s[1], d[2] / s[2]], limit, accept);
      if (distance === null) continue;
      if (faint) veil = hitAt(distance); else { solid = hitAt(distance); solidSize = size; }
    }
  }
  if (solid && solidSize <= SMALL[1]) return solid;
  let best: PickHit | null = null, least = Infinity;
  for (const { hit, cable, miss } of fine) {
    if (solid && (hit.distance >= solid.distance || hit.target.part.element === solid.target.part.element)) continue;
    if (solid && cable && ((miss > CABLE_EXACT && solidSize < MODEST) || (kin(hit.target.part.element, solid.target.part.element) && solid.distance - hit.distance < RIB * CABLE_REACH * hit.distance * pixelAngle + RIB_RADII * hit.target.part.thin!.radius))) continue;
    // Rang d'abord, écart ensuite : sur le disque d'une petite pièce, sur un câble, à côté d'une petite pièce.
    const note = (cable ? 1 : miss === 0 ? 0 : 2) * 100 + miss;
    if (note < least || (note === least && hit.distance < best!.distance)) { best = hit; least = note; }
  }
  return best ?? solid ?? veil;
}

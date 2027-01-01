// Sphères qui entourent les exemplaires d'une pièce : tri par le champ de la caméra, et rayons des ancrages.
import type { Instances, Mesh, Part } from '../app/contracts.ts';

/** Quatre nombres par exemplaire : centre dans le référentiel de la pièce, rayon. Récrit `reuse` s'il est assez grand. */
export function instanceSpheres({ count, anchors, quaternions: q, scales: s }: Instances, { bounds }: Pick<Mesh, 'bounds'>, reuse: Float64Array): Float64Array {
  const spheres = reuse.length < 4 * count ? new Float64Array(4 * count) : reuse, { center, radius } = bounds, cx = center[0], cy = center[1], cz = center[2];
  for (let i = 0; i < count; i++) {
    const vx = cx * s[3 * i], vy = cy * s[3 * i + 1], vz = cz * s[3 * i + 2], a = q[4 * i], b = q[4 * i + 1], c = q[4 * i + 2], w = q[4 * i + 3];
    const tx = 2 * (b * vz - c * vy), ty = 2 * (c * vx - a * vz), tz = 2 * (a * vy - b * vx);
    spheres[4 * i] = anchors[3 * i] + vx + w * tx + b * tz - c * ty;
    spheres[4 * i + 1] = anchors[3 * i + 1] + vy + w * ty + c * tx - a * tz;
    spheres[4 * i + 2] = anchors[3 * i + 2] + vz + w * tz + a * ty - b * tx;
    spheres[4 * i + 3] = radius * Math.max(s[3 * i], s[3 * i + 1], s[3 * i + 2]);
  }
  return spheres;
}

/** Indices par paquet de triangles. */
export const PACKET = 96;
const packets = new WeakMap<Mesh, Float32Array>();
/**
 * Sphère de chaque paquet de triangles d'un maillage, dans son repère : un rayon n'en ouvre que quelques-uns. Gardées ; `null` pour une pièce
 * dont la forme change, ses tableaux étant récrits sur place.
 */
export function trianglePackets(part: Part, mesh: Mesh): Float32Array | null {
  if (part.dependsOn.shape.length) return null;
  const known = packets.get(mesh);
  if (known) return known;
  const { positions: p, indices } = mesh, made = new Float32Array(4 * Math.ceil(indices.length / PACKET));
  for (let k = 0; k < indices.length; k += PACKET) {
    const end = Math.min(indices.length, k + PACKET), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity], c = 4 * k / PACKET;
    for (let i = k; i < end; i++) for (let a = 0; a < 3; a++) { const v = p[3 * indices[i] + a]; low[a] = Math.min(low[a], v); high[a] = Math.max(high[a], v); }
    for (let a = 0; a < 3; a++) made[c + a] = (low[a] + high[a]) / 2;
    let reach = 0;
    for (let i = k; i < end; i++) { const v = 3 * indices[i]; reach = Math.max(reach, Math.hypot(p[v] - made[c], p[v + 1] - made[c + 1], p[v + 2] - made[c + 2])); }
    made[c + 3] = reach * 1.001;
  }
  packets.set(mesh, made);
  return made;
}

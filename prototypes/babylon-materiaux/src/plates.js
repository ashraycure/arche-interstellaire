// Plaques d'essai : pièces de contrôle, placées là où la formule de référence est connue exactement.
import { quaternionFromBasis } from '../../commun/math.mjs';

/** Carré de côté « size » (m), normale donnée, au point donné (repère du corps). */
export function createPlate(id, material, position, normal, size) {
  const helper = Math.abs(normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], h = size / 2;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let X = cross(helper, normal);
  const l = Math.hypot(...X);
  X = X.map((v) => v / l);
  const Z = cross(X, normal), q = quaternionFromBasis(X, normal, Z);
  return {
    id, material,
    mesh: {
      positions: new Float32Array([-h, 0, -h, h, 0, -h, h, 0, h, -h, 0, h]), normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]),
      uvs: new Float32Array(8), colors: null, indices: new Uint16Array([0, 2, 1, 0, 3, 2]), vertexCount: 4,
      bounds: { center: [0, 0, 0], radius: size },
    },
    instances: { count: 1, anchors: new Float64Array(position), quaternions: new Float64Array(q), scales: new Float32Array([1, 1, 1]), colors: null },
  };
}

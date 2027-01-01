// Groupe « propulsion » : émission des moteurs.
import { add, addScaled, cross, scale } from '../../../src/model/index.ts';
import { ark, gap, lambert, LIMIT, linear, poseAbove, report } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['corolle', 'bascule-mi-course'];

export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  // Ouverture du moteur central d'une cellule de pétale : émission proportionnelle à l'état des moteurs.
  const part = ark.parts.find((p) => p.id === 'petal-cells'), state = ark.stateAt(0), { mesh } = part.shape(state, 'haut')[0], frame = part.placement(state), material = ark.materials['petal-cell'];
  const vertex = Math.floor(mesh.vertexCount / 2), p = mesh.positions, uv = mesh.uvs, local = [p[3 * vertex] - uv[2 * vertex], p[3 * vertex + 1] - uv[2 * vertex + 1], p[3 * vertex + 2]];
  const q = [...frame.quaternions.slice(0, 4)], turn = (v) => { const u = [q[0], q[1], q[2]], t = scale(cross(u, v), 2); return add(addScaled(v, t, q[3]), cross(u, t)); };
  const point = add([...frame.anchors.slice(0, 3)], turn(local)), normal = turn([0, 0, 1]), glow = [];
  for (const engines of [0, 0.05, 0.15, 0.3]) {
    const [measured] = await call('read', poseAbove(point, normal, 15, 5, 'fixed'), { engines });
    glow.push(gap(measured, linear(material.colorLinear.map((c) => c * (material.emissive * engines + 0.06 * lambert(normal))))));
  }
  report('moteurs, émission de 0 à 30 %', Math.max(...glow), LIMIT);
}

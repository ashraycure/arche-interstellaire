// Groupe « propulsion » : lueur et couverture des moteurs, de la pleine puissance à l'extinction.
import { add, addScaled, cross, scale } from '../../../src/model/index.ts';
import { valueNoise } from '../bruit.mjs';
import { ark, gap, lambert, LIMIT, linear, report } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['corolle', 'corolle-eteinte', 'petale-moteurs', 'puits-de-l-arriere', 'petit-bord', 'bascule-mi-course'];

/** Loi de Wien à 610, 550 et 465 nm, redite ici pour que le contrôle ne dépende pas du motif. */
const WIEN = [23587, 26160, 30941];
function glowOf({ glow, hot, cold, contrast }, engines, warmth) {
  const cooling = 1 / ((cold + engines * (hot - cold)) * (1 + warmth * (1 - engines))) - 1 / hot, t = Math.min(1, engines / 0.05);
  return WIEN.map((k) => glow * t * t * (3 - 2 * t) * Math.exp(-cooling * (k - WIEN[0] + WIEN[0] * contrast)));
}

export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  const part = ark.parts.find((p) => p.id === 'petal-cells'), state = ark.stateAt(0), { mesh } = part.shape(state, 'haut')[0], frame = part.placement(state), material = ark.materials['petal-cell'], { pattern } = material;
  const q = [...frame.quaternions.slice(0, 4)], turn = (v) => { const u = [q[0], q[1], q[2]], t = scale(cross(u, v), 2); return add(addScaled(v, t, q[3]), cross(u, t)); }, normal = turn([0, 0, 1]);
  const { positions: p, uvs } = mesh, at = (i) => [p[3 * i], p[3 * i + 1], p[3 * i + 2]];
  // Une bande de plusieurs moteurs, vers le milieu du pétale : quatre sommets à la suite, v codé au-dessus de quatre.
  let first = Math.floor(mesh.vertexCount / 2);
  while (!(uvs[2 * first + 1] > 4 && uvs[2 * first] % 1 === 0.5 && uvs[2 * (first + 1)] - uvs[2 * first] >= 3)) first++;
  const [a, b, , d] = [0, 1, 2, 3].map((k) => at(first + k)), count = uvs[2 * (first + 1)] - uvs[2 * first], step = scale(addScaled(b, a, -1), 1 / count), middle = scale(add(a, d), 0.5), pitch = Math.hypot(...step);
  /** Point de la face, à tant de moteurs du premier. */
  const pointAt = (engines) => add([...frame.anchors.slice(0, 3)], turn(addScaled(middle, step, engines + 0.5)));
  // Assez haut pour que les vrais puits n'aient pas encore de relief, et un champ étroit.
  const pose = (target, away, fov) => ({ position: addScaled(target, normal, away), target, up: turn([0, 1, 0]), fov, frame: 'fixed' }), away = 20 * pitch, base = material.colorLinear;
  const glow = [], seen = [];
  for (const engines of [0, 0.06, 0.1, 0.14]) {
    const [measured] = await call('read', pose(pointAt(1), away, 1), { engines });
    // Écart de température propre à ce moteur : aux coordonnées entières, le bruit vaut le tirage de la case.
    const warmth = (valueNoise([uvs[2 * first] + 1.5, 0, 0]) - 0.5) * 2 * pattern.uneven;
    glow.push(gap(measured, linear(glowOf(pattern, engines, warmth).map((c, k) => base[k] * lambert(normal) + c)))); seen.push(measured.join('/'));
  }
  report('moteurs, lueur de 0 à 14 %, teinte comprise', Math.max(...glow), LIMIT, ` ; lu ${seen.join(' ')}`);
  // Éteints : fond clair au milieu, plaque sombre entre deux moteurs, et le bord du disque là où le modèle met l'ouverture.
  const ratio = ark.parameters.number('moteur.ouverture') / pitch, level = (share) => linear(base.map((c) => c * share * lambert(normal))), edges = [];
  for (const [where, share] of [[1, 1], [1 + ratio / 2 - 0.03, 1], [1 + ratio / 2 + 0.03, pattern.plate], [1.5, pattern.plate]]) edges.push(gap((await call('read', pose(pointAt(where), away, 1), { engines: 0 }))[0], level(share)));
  report('moteurs éteints, disque et plaque', Math.max(...edges), LIMIT);
  // De loin, sous le pixel : la moyenne des disques d'une bande.
  // Depuis l'arrière, le long de l'axe : de face, le bouclier d'eau passerait devant. Le milieu du pixel peut tomber sur la plaque ou sur la bande.
  const spot = pointAt(count / 2 - 0.5), [far] = await call('read', { position: addScaled(spot, [-1, 0, 0], 120000), target: spot, up: turn([1, 0, 0]), fov: 20, frame: 'fixed' }, { engines: 0 }), mean = Math.PI * ratio * ratio / (2 * Math.sqrt(3));
  const low = level(pattern.plate)[0], high = level(pattern.plate + (1 - pattern.plate) * mean)[0];
  report('moteurs sous le pixel, entre la plaque et la moyenne des disques', Math.max(0, far[0] - high, low - far[0]), LIMIT, ` ; lu ${far[0]}, plaque ${low.toFixed(0)}, moyenne ${high.toFixed(0)}`);
}

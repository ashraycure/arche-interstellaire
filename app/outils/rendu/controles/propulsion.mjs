// Groupe « propulsion » : moteurs de loin et de près, de la pleine puissance à l'extinction ; filet nu ; voile des jets.
import { add, addScaled, cross, instanceMatrix, normalize, polarPoint, radial, scale } from '../../../src/model/index.ts';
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
  await call('open', { mode, plain: true, fault, width: 801, height: 601 }); // impairs : le pixel du milieu est centré sur ce que l'on vise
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

  await net({ call, turn, normal, origin: [...frame.anchors.slice(0, 3)], plates: mesh });
  await veil({ call });
  await well({ call, mode, fault, pose: pose(pointAt(1), 20, 40) });
}

const partOf = (id) => ark.parts.find((p) => p.id === id);
/** Une valeur de l'écran (0 à 255) ramenée à une radiance, sans courbe de tons. */
const radiance = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** Filet nu, près du grand bord, sur le noir du ciel : sur un câble, dans une maille, et de loin sa part couverte. */
async function net({ call, turn, normal, origin, plates }) {
  const state = ark.stateAt(0), { pattern } = ark.materials['petal-net'], { positions: p } = partOf('petal-net').shape(state, 'haut')[0].mesh, z = p[2], m = pattern.pitch;
  const ropes = partOf('petal-slab').shape(state, 'haut')[0].mesh, most = Math.max(...Array.from({ length: p.length / 3 }, (_, k) => p[3 * k + 1]));
  /** Rien devant ni derrière à moins de `free` mètres, vu de face. */
  const clear = (x, y, free, { positions: q, indices }) => {
    for (let t = 0; t < indices.length; t += 3) {
      const c = [0, 1, 2].map((k) => [q[3 * indices[t + k]] - x, q[3 * indices[t + k] + 1] - y]), turnOf = (a, b) => a[0] * b[1] - a[1] * b[0];
      const sides = [0, 1, 2].map((k) => turnOf(c[k], c[(k + 1) % 3]));
      if (sides.every((s) => s >= 0) || sides.every((s) => s <= 0)) return false;
      for (let k = 0; k < 3; k++) { const a = c[k], b = c[(k + 1) % 3], d = [b[0] - a[0], b[1] - a[1]], s = Math.min(1, Math.max(0, -(a[0] * d[0] + a[1] * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); if (Math.hypot(a[0] + s * d[0], a[1] + s * d[1]) < free) return false; }
    }
    return true;
  };
  let spot = null;
  for (let y = Math.floor((most - 1) / m) * m; y > most - 1500 && !spot; y -= m) for (let x = 0; x < ark.geometry.size.petalOuter - m && !spot; x += m) if (clear(x + m / 4, y + m / 4, m * 0.4, plates) && clear(x + m / 4, y + m / 4, m * 0.4, ropes)) spot = [x, y];
  if (!spot) throw new Error('filet : aucun endroit dégagé où le lire');
  const read = async (x, y, away) => { const target = add(origin, turn([x, y, z])); return (await call('read', { position: addScaled(target, normal, away), target, up: turn([0, 1, 0]), fov: 2, frame: 'fixed' }, { engines: 0 }))[0]; };
  const lit = (share) => linear([1, 1, 1].map((c) => c * lambert(normal) * share)), [x, y] = spot, q = m / 4, half = pattern.width / 2, near = 200;
  const gaps = [gap(await read(x, y + q, near), lit(1)), gap(await read(x + half - 0.1, y + q, near), lit(1)), gap(await read(x + half + 0.1, y + q, near), lit(0)), gap(await read(x + q, y + q, near), lit(0))];
  report('filet nu, câble et maille', Math.max(...gaps), LIMIT);
  // Un câble plus fin que le pixel n'en couvre que sa part : 2° sur 601 pixels, un pixel vaut alors cinq câbles.
  const far = await read(x, y + q, 5 * pattern.width * 601 / (2 * Math.tan(Math.PI / 180)));
  report('filet nu, câble plus fin que le pixel', gap(far, lit(1 / 5)), LIMIT, ` ; lu ${far[0]}, attendu ${lit(1 / 5)[0].toFixed(1)}`);
}

/** Jets : feuillets vus de face, à mi-longueur, sur le noir du ciel. */
async function veil({ call }) {
  const state = ark.stateAt(0), part = partOf('jets'), lon = ark.flip.petalLongitude(0), { pattern, colorLinear: white } = ark.materials.jet, size = ark.geometry.size, gaps = [], seen = [];
  const jets = part.placement(state, undefined, [0, 0, 0]), long = jets.scales[0], start = jets.anchors[0], m = new Float64Array(16);
  for (const share of [0.4, 0.7]) for (const engines of [0.5, 1]) {
    const x = start - share * long, out = radial(lon), target = polarPoint(x, size.corollaRadius, lon), eye = addScaled(target, out, 12000);
    // Tous les feuillets que perce la ligne de visée, du plus proche au plus lointain : un pétale, puis celui d'en face.
    const hits = [];
    for (let i = 0; i < jets.count; i++) {
      instanceMatrix(jets, i, [0, 0, 0], m);
      const n = [m[8], m[9], m[10]], o = [m[12], m[13], m[14]], facing = -n.reduce((s, c, k) => s + c * out[k], 0);
      if (Math.abs(facing) < 1e-6) continue;
      const t = n.reduce((s, c, k) => s + c * (o[k] - eye[k]), 0) / facing, d = addScaled(eye, out, -t).map((c, k) => c - o[k]), v = (d[0] * m[0] + d[1] * m[1] + d[2] * m[2]) / m[0] ** 2, u = (d[0] * m[4] + d[1] * m[5] + d[2] * m[6]) / (m[4] ** 2 + m[5] ** 2 + m[6] ** 2);
      if (t > 0 && v > 0 && v < 1 && Math.abs(u) < 1) hits.push({ t, v, u });
    }
    let expected = [0, 0, 0];
    for (const { v, u } of hits.sort((a, b) => b.t - a.t)) { const a = engines * pattern.strength * (1 - v) ** 2 * (1 - u * u); expected = expected.map((c, k) => c * (1 - a) + a * pattern.glow * (white[k] + (pattern.far[k] - white[k]) * v)); }
    const [measured] = await call('read', { position: eye, target, up: [1, 0, 0], fov: 2, frame: 'fixed' }, { engines });
    gaps.push(gap(measured, linear(expected))); seen.push(`${measured.join('/')} pour ${linear(expected).map((v) => v.toFixed(0)).join('/')} (${hits.length} feuillets)`);
  }
  report('jets, clarté du voile', Math.max(...gaps), LIMIT, ` ; lu ${seen.join(' ; ')}`);
}

/** Puits de près : ce que l'allumage ajoute à la paroi claire, et rien au dessus sombre. Les couleurs de sommet demandent le vrai matériau. */
async function well({ call, mode, fault, pose }) {
  await call('open', { mode, toneMapping: false, lighting: 'appoint', fault, width: 801, height: 601 });
  const state = ark.stateAt(0), part = partOf('engine-wells'), { positions: p, normals, colors } = part.shape(state, 'haut')[0].mesh, { pattern, colorLinear: white } = ark.materials.engine, placed = part.placement(state, undefined, pose.position), m = new Float64Array(16);
  const nearest = Array.from({ length: placed.count }, (_, i) => i).reduce((a, b) => (Math.hypot(...[0, 1, 2].map((k) => placed.anchors[3 * a + k] - pose.target[k])) <= Math.hypot(...[0, 1, 2].map((k) => placed.anchors[3 * b + k] - pose.target[k])) ? a : b));
  instanceMatrix(placed, nearest, [0, 0, 0], m);
  const rotate = (v) => [0, 1, 2].map((k) => m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2]), at = (i) => add(rotate([p[3 * i], p[3 * i + 1], p[3 * i + 2]]), [m[12], m[13], m[14]]), smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const vertices = Array.from({ length: p.length / 3 }, (_, i) => i), deepest = (list) => list[Math.floor(list.length / 4)];
  // La paroi : sommets clairs, entre le fond et l'ouverture ; le dessus : premier cercle, au bord de l'hexagone.
  const wall = deepest(vertices.filter((i) => colors[3 * i] > 0.6 && colors[3 * i] < 0.7)), rim = vertices.filter((i) => colors[3 * i] < 0.1 && normals[3 * i + 2] > 0.99);
  const roof = rim[Math.floor(rim.length * 0.6)], inner = rim[Math.floor(rim.length * 0.6) - rim.length / 2], gaps = [], seen = [];
  const look = async (target, n, away, engines) => (await call('read', { position: addScaled(target, n, away), target, up: Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], fov: 2, frame: 'fixed' }, { engines }))[0].map(radiance);
  const onWall = [at(wall), normalize(rotate([...normals.slice(3 * wall, 3 * wall + 3)])), 3, colors[3 * wall]], onRoof = [scale(add(at(roof), at(inner)), 0.5), normalize(rotate([0, 0, 1])), 20, colors[3 * roof]];
  for (const [target, n, away, level] of [onWall, onRoof]) {
    const off = await look(target, n, away, 0);
    for (const engines of [0.06, 0.1]) {
      const added = (await look(target, n, away, engines)).map((v, k) => v - off[k]), share = smooth(0.1, 0.8, level), expected = glowOf(pattern, engines, 0).map((c, k) => c * share * (white[k] ? 1 : 0));
      gaps.push(gap(linear(added.map((v, k) => v + off[k])), linear(expected.map((v, k) => v + off[k])))); seen.push(`${added.map((v) => v.toFixed(3)).join('/')} pour ${expected.map((v) => v.toFixed(3)).join('/')}`);
    }
  }
  report('puits de près, lueur de la paroi et dessus sombre', Math.max(...gaps), LIMIT, ` ; ajouté ${seen.join(' ; ')}`);
}

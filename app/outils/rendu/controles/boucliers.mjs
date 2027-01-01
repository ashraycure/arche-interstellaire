// Groupe « boucliers » : un câble du bouclier de glace, du plus loin au plus près. Le même calcul sert à tous les câbles.
import { add, addScaled, cross, dot, normalize, scale } from '../../../src/model/index.ts';
import { unrolledCone } from '../../../src/model/ice-benches.ts';
import { valueNoise } from '../bruit.mjs';
import { ark, gap, lambert, LIMIT, linear, report, settings, size } from './commun.mjs';

const { ice } = ark, sun = () => normalize(settings.exteriorDirection);

/** Vues comparées d'un mode à l'autre. */
export const vues = ['glace'];

/** Câbles : leur section a huit côtés, et non un cercle. On ne lit pas le tout dernier quart de pixel du bord, où cela se verrait. Selon l'angle où l'on voit les côtés, l'écart va jusqu'à six niveaux. */
const CABLE_LIMIT = 7;
/** Réglages du trait, redits ici pour que le contrôle ne dépende pas du matériau : rayon minimal (pixels) et opacité du plus fin. */
const MIN_CABLE_RADIUS = 0.75, FAINTEST_CABLE = 0.5;
/** Niveaux : l'arrondi de l'écran, sur un écart de teinte de dix niveaux. */
const SEGMENT_LIMIT = 1;

export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  const state = ark.stateAt(0), sun = normalize(settings.exteriorDirection);
  // Hauban de la glace, vu de côté sur le noir de l'espace : de loin un trait de largeur constante qui pâlit, de près sa vraie largeur.
  const stays = ark.parts.find((p) => p.id === 'ice-stays'), { radius } = stays.thin, placed = stays.placement(state), cables = [], view = 2, columns = [-1, 0, 2];
  /** Aucun autre câble ne passe derrière, à moins de tant de mètres de l'endroit lu. */
  const clear = 100, spots = Array.from({ length: placed.count * 101 }, (_, k) => { const i = Math.floor(k / 101), q = [...placed.quaternions.slice(4 * i, 4 * i + 4)]; return { i, p: addScaled([...placed.anchors.slice(3 * i, 3 * i + 3)], [1 - 2 * (q[1] ** 2 + q[2] ** 2), 2 * (q[0] * q[1] + q[2] * q[3]), 2 * (q[0] * q[2] - q[1] * q[3])], placed.scales[3 * i] * (k % 101) / 100) }; });
  const alone = ({ i, axis, middle, out }) => spots.every(({ i: other, p }) => { const d = addScaled(p, middle, -1); return other === i || Math.abs(dot(d, axis)) > clear || Math.abs(dot(d, cross(axis, out))) > clear; });
  const best = Array.from({ length: placed.count }, (_, i) => {
    const r = [...placed.quaternions.slice(4 * i, 4 * i + 4)], axis = normalize([1 - 2 * (r[1] ** 2 + r[2] ** 2), 2 * (r[0] * r[1] + r[2] * r[3]), 2 * (r[0] * r[2] - r[1] * r[3])]), middle = addScaled([...placed.anchors.slice(3 * i, 3 * i + 3)], axis, placed.scales[3 * i] / 2);
    return [1, -1].map((s) => ({ i, axis, middle, out: scale(normalize(cross(axis, [1, 0, 0])), s) }));
  }).flat().filter(alone).reduce((a, b) => (dot(b.out, sun) > dot(a.out, sun) ? b : a));
  const across = normalize(cross(best.axis, best.out));
  for (const pixels of [0.1, 0.4, 0.7, 1.5, 6]) {
    // `pixels` : rayon réel du câble à l'écran. Le centre du pixel lu tombe à 0,2 pixel de l'axe, puis un pixel plus loin à chaque lecture.
    const size = radius / pixels, away = size * 600 / (2 * Math.tan(view / 2 * Math.PI / 180));
    for (const column of columns) {
      const offset = column + 0.2, shown = Math.max(pixels, MIN_CABLE_RADIUS) + 0.5, d = Math.abs(offset) / shown, n = add(scale(best.out, Math.sqrt(Math.max(0, 1 - d * d))), scale(across, offset / shown));
      const e = d >= 1 ? 0 : lambert(n) * Math.min(1, (1 - d) * shown) * (FAINTEST_CABLE + (1 - FAINTEST_CABLE) * Math.min(1, pixels / MIN_CABLE_RADIUS)), target = addScaled(best.middle, across, (offset - 0.5) * size);
      const [measured] = await call('read', { position: addScaled(target, best.out, away), target, up: best.axis, fov: view, frame: 'fixed' }, { date: 0 });
      cables.push({ pixels, column, gap: gap(measured, linear([e, e, e])), measured, expected: linear([e, e, e])[0] });
    }
  }
  report('hauban, de 0,1 à 6 pixels de rayon, trois lectures en travers', Math.max(...cables.map((c) => c.gap)), CABLE_LIMIT, ` ; attendu ${cables.map((c) => c.expected.toFixed(0)).join(' ')} ; lu ${cables.map((c) => c.measured[0]).join(' ')}`);
  await checkPatterns({ call, mode, fault }, state);
}

/** Tirage d'une case : le bruit de valeur, pris sur un sommet de sa grille. */
const cellHash = (cell) => valueNoise(cell);

/** Motifs : vus de si près qu'aucun trait ne s'efface. Le point lu, sa normale et ses coordonnées de matière viennent du maillage. */
async function checkPatterns({ call, mode, fault }, state) {
  const grey = (v) => linear([v, v, v]), root3 = Math.sqrt(3), spread = (n, k) => 1 + (2 * n - 1) * k, meshOf = (id) => ark.parts.find((p) => p.id === id).shape(state, 'haut')[0].mesh;
  const facing = (p, n, d, fov) => ({ position: addScaled(p, n, d), target: p, up: Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], fov, frame: 'fixed' });
  /** Milieu du triangle `t` : place, normale, uv. */
  const middleOf = ({ positions, normals, uvs, indices }, t) => {
    const mean = (list, size) => Array.from({ length: size }, (_, a) => [0, 1, 2].reduce((sum, k) => sum + list[size * indices[3 * t + k] + a], 0) / 3);
    return { point: mean(positions, 3), normal: normalize(mean(normals, 3)), uv: mean(uvs, 2) };
  };
  const hexagon = (x, y) => {
    const near = [0, 0.5].map((shift) => { const i = Math.round(x - shift) + shift, j = Math.round(y / root3 - shift) + shift, dx = Math.abs(x - i), dy = Math.abs(y - j * root3); return { i: Math.round(2 * i), j: Math.round(2 * j), square: dx * dx + dy * dy, edge: 0.5 - Math.max(dx, dx / 2 + dy * root3 / 2) }; });
    return near[0].square < near[1].square ? near[0] : near[1];
  };

  // Caissons du bouclier d'eau, face des moteurs : bascule à demi vidée comprise, ils ne bougent pas.
  const panel = ark.materials['shield-mirror'].pattern, cone = meshOf('rear-cone'), caissons = [], sunny = [];
  for (let t = 0; t < cone.triangleCount; t++) { const m = middleOf(cone, t), f = m.uv.map((v) => Math.abs(v / panel.period - Math.round(v / panel.period)) * panel.period); if (lambert(m.normal) > 0.5 * lambert(sun()) && Math.min(...f) > 2 * panel.joint) sunny.push(m); }
  for (let k = 0; k < 24; k++) {
    const { point, normal, uv: [u, v] } = sunny[Math.floor((k + 0.5) / 24 * sunny.length)], [measured] = await call('read', facing(point, normal, 3, 2), { date: 0 });
    caissons.push(gap(measured, grey(lambert(normal) * spread(cellHash([Math.floor(u / panel.period), Math.floor(v / panel.period)]), panel.contrast) * spread(valueNoise([u / panel.grain, v / panel.grain]), panel.mottle))));
  }
  report("caissons du bouclier d'eau, clarté de 24 points", Math.max(...caissons), LIMIT);

  // Glace : les joints tombent où le pavage les met, sur un flanc au soleil, et n'y bougent pas quand la face recule.
  const g = ark.materials.ice.pattern, widths = [], places = [];
  const width = 800, across = 24, fov = 20, distance = across / 2 / (Math.tan(fov / 2 * Math.PI / 180) * 4 / 3), line = Array.from({ length: width / 4 }, (_, k) => [(4 * k + 2) / width, 0.5]);
  // Le cône du flanc, déroulé : la place d'un point de la feuille dans l'arche, et la normale.
  const edge = size.halfLength + size.iceClearance, slope = (ice.base - ice.frontRadius(ice.outside)) / ice.outside, taper = slope / Math.hypot(1, slope), sheet = unrolledCone(taper, ice.base, g.width);
  const folded = ([u, v]) => { const far = v + sheet.origin, lon = Math.atan2(u, far) / sheet.turn + Math.PI, r = Math.hypot(u, far) / sheet.reach; return { point: [edge + (ice.base - r) / slope, -r * Math.cos(lon), r * Math.sin(lon)], normal: normalize([slope, -Math.cos(lon), Math.sin(lon)]) }; };
  // Le pavage se referme : un tour complet du cône tourne la feuille d'un nombre entier de sixièmes de tour autour d'un centre d'hexagone.
  report('fermeture du pavage autour du flanc, en sixièmes de tour', Math.abs(6 * sheet.turn - Math.round(6 * sheet.turn)) + Math.abs(sheet.origin / (root3 * g.width) - Math.round(sheet.origin / (root3 * g.width))), 1e-9);
  // Joints entre deux voisins d'une même rangée, au soleil ; la ligne lue les coupe d'équerre.
  for (let j = -30; j <= 0; j++) for (let i = -40; i < 40; i++) {
    const on = [(i + 0.5) * g.width, j * root3 * g.width], { point, normal } = folded(on), next = folded([on[0] + 1, on[1]]).point;
    if (places.length >= 12 || point[0] < edge + g.width || point[0] > edge + ice.outside - 3 * g.width || dot(normal, sun()) < 0.7) continue;
    for (const consumed of [state.ice, 0.1]) {
      const stretch = Math.hypot(...addScaled(next, point, -1)) ** -1, pose = { ...facing(point, normal, distance, fov), up: cross(normal, addScaled(next, point, -1)) }, levels = (await call('read', pose, { ice: consumed }, line)).map(([level]) => level), sorted = [...levels].sort((a, b) => a - b);
      const half = (sorted[line.length >> 4] + sorted[sorted.length >> 1]) / 2, dark = levels.flatMap((level, k) => (level < half ? [k] : [])), step = across / line.length;
      widths.push(Math.abs(dark.length * step - g.joint / stretch)); places.push(Math.abs((dark.reduce((a, b) => a + b, 0) / dark.length + 0.5) * step - across / 2));
    }
  }
  report(`joints de la glace, largeur (m), ${widths.length} lectures, glace entière puis entamée`, Math.max(...widths), 0.4);
  report('joints de la glace, place (m)', Math.max(...places), 0.3);

  // Segments d'un miroir, sur le premier télescope. La lumière d'appoint n'atteint pas les faces tournées vers la proue : on lit donc l'image
  // ordinaire, où ne reste que l'ambiante, et l'on compare les panneaux entre eux.
  await call('open', { mode, toneMapping: false, quality: 'bas', fault, width: 400, height: 300 });
  const cut = ark.materials['telescope-mirror'].pattern, mirror = meshOf('telescopes'), { anchors, quaternions: q, scales } = ark.parts.find((p) => p.id === 'telescopes').placement(state), read = [];
  const turn = (v) => { const u = [q[0], q[1], q[2]], t = scale(cross(u, v), 2); return add(add(v, scale(t, q[3])), cross(u, t)); };
  for (let t = 0; t < mirror.triangleCount && read.length < 24; t += 7) {
    const { point, normal, uv: [y, z] } = middleOf(mirror, t), h = hexagon(y / cut.width, z / cut.width);
    if (Math.abs(h.edge * cut.width - cut.joint / 2) < cut.joint) continue; // trop près du bord d'un joint
    const [[, level]] = await call('read', facing(add([anchors[0], anchors[1], anchors[2]], turn(scale(point, scales[0]))), turn(normal), 3, 2), { date: 0 }), v = level / 255;
    read.push({ level, light: v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, tint: spread(cellHash([h.i, h.j]), cut.contrast) });
  }
  const common = read.reduce((sum, r) => sum + r.light / r.tint, 0) / read.length;
  report(`segments d'un miroir, ${read.length} panneaux entre eux (niveaux de ${Math.min(...read.map((r) => r.level))} à ${Math.max(...read.map((r) => r.level))})`, Math.max(...read.map((r) => Math.abs(r.level - grey(common * r.tint)[0]))), SEGMENT_LIMIT);
}

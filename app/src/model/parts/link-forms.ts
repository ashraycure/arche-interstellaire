// Formes du groupe « liaisons », dans leur propre repère : vaisseau de débarquement, navette de service, quai, station, portique, émetteur,
// sas en œil. Aucune n'est dessinée par l'auteur ; les choix sont dans docs/projet/briefs/2.4-pieces/choix-c3.md. Les proportions d'une
// forme sont ici, en parts de sa longueur ou de sa largeur ; toute longueur en mètres vient des paramètres ou de dessin/liaisons.yaml.
import type { Vec3 } from '../../app/contracts.ts';
import { add, addScaled, cross, dot, lerp, normalize, scale, smoothstep, sub } from '../math.ts';
import type { Builder } from '../mesh.ts';
import type { Detail } from './part.ts';

/** Clarté d'une surface : elle multiplie la couleur de la matière, pour que toute une pièce se dessine d'un seul appel. */
type Shade = number | ((normal: Vec3, point: Vec3) => number);
const gray = (shade: Shade, n: Vec3, p: Vec3): Vec3 => { const v = typeof shade === 'number' ? shade : shade(n, p); return [v, v, v]; };

/** Mailles d'une forme ronde, à ce niveau de qualité ; `coarse` : niveau de détail lointain. */
export interface Grid { readonly along: number; readonly round: number }

/** Surface paramétrée, u et v de 0 à 1. La normale se mesure sur la surface ; `inside(u)` est un point qu'elle entoure, pour l'orienter. */
function patch(b: Builder, rowCount: number, colCount: number, at: (u: number, v: number) => Vec3, inside: (u: number) => Vec3, shade: Shade): void {
  const start = b.count, e = 1e-3, rows = Math.round(rowCount), cols = Math.round(colCount);
  for (let i = 0; i <= rows; i++) for (let k = 0; k <= cols; k++) {
    // Aux pôles la surface se resserre en un point : on y mesure la normale juste à côté.
    const u = i / rows, v = k / cols, near = Math.min(1 - 2 * e, Math.max(2 * e, u)), p = at(u, v);
    let n = normalize(cross(sub(at(near + e, v), at(near - e, v)), sub(at(near, v + e), at(near, v - e))));
    if (dot(n, sub(at(near, v), inside(near))) < 0) n = scale(n, -1);
    b.vertex(p, n, [u, v], gray(shade, n, p));
  }
  b.grid(start, rows, cols);
}
function face(b: Builder, points: readonly Vec3[], toward: Vec3, shade: Shade): void {
  let n = normalize(cross(sub(points[1], points[0]), sub(points[2], points[0])));
  if (dot(n, toward) < 0) n = scale(n, -1);
  b.polygon(points, n, null, gray(shade, n, points[0]));
}
/** Tronc de cône fermé entre deux points ; `hollow` : ouvert au second bout, avec un fond à cette part de sa longueur. */
function rod(b: Builder, from: Vec3, to: Vec3, r0: number, r1: number, sideCount: number, shade: Shade, hollow?: { readonly depth: number; readonly shade: number }): void {
  const sides = Math.round(sideCount), X = normalize(sub(to, from)), Z = normalize(cross(X, Math.abs(X[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), Y = cross(Z, X);
  const at = (t: number, r: number, k: number): Vec3 => { const a = 2 * Math.PI * k / sides; return add(addScaled(from, sub(to, from), t), add(scale(Y, r * Math.cos(a)), scale(Z, r * Math.sin(a)))); };
  const side = (t0: number, a: number, t1: number, c: number, facing: 1 | -1, tone: Shade): void => {
    const start = b.count;
    for (const [t, r] of [[t0, a], [t1, c]]) for (let k = 0; k <= sides; k++) { const p = at(t, r, k), n = scale(normalize(sub(p, at(t, 0, k))), facing); b.vertex(p, n, [k / sides, t], gray(tone, n, p)); }
    b.grid(start, 1, sides);
  };
  const disc = (t: number, r: number, facing: 1 | -1, tone: Shade): void => face(b, Array.from({ length: sides }, (_, k) => at(t, r, k)), scale(X, facing), tone);
  side(0, r0, 1, r1, 1, shade);
  disc(0, r0, -1, shade);
  if (!hollow) { disc(1, r1, 1, shade); return; }
  const lip = 0.9;
  for (let k = 0; k < sides; k++) face(b, [at(1, r1, k), at(1, r1, k + 1), at(1, r1 * lip, k + 1), at(1, r1 * lip, k)], X, shade);
  side(1, r1 * lip, 1 - hollow.depth, lerp(r1, r0, hollow.depth) * lip, -1, hollow.shade);
  disc(1 - hollow.depth, lerp(r1, r0, hollow.depth) * lip, 1, hollow.shade);
}
/** Pavé droit, axes du repère. */
function block(b: Builder, [x, y, z]: Vec3, [a, c, d]: Vec3, shade: Shade): void {
  for (const s of [1, -1]) {
    face(b, [[x + s * a / 2, y - c / 2, z - d / 2], [x + s * a / 2, y + c / 2, z - d / 2], [x + s * a / 2, y + c / 2, z + d / 2], [x + s * a / 2, y - c / 2, z + d / 2]], [s, 0, 0], shade);
    face(b, [[x - a / 2, y + s * c / 2, z - d / 2], [x + a / 2, y + s * c / 2, z - d / 2], [x + a / 2, y + s * c / 2, z + d / 2], [x - a / 2, y + s * c / 2, z + d / 2]], [0, s, 0], shade);
    face(b, [[x - a / 2, y - c / 2, z + s * d / 2], [x + a / 2, y - c / 2, z + s * d / 2], [x + a / 2, y + c / 2, z + s * d / 2], [x - a / 2, y + c / 2, z + s * d / 2]], [0, 0, s], shade);
  }
}
/** Anneau dans un plan perpendiculaire à X, de section ronde ou aplatie (`flat` : sa largeur le long de X, en parts de son épaisseur). */
function torus(b: Builder, center: Vec3, radius: number, section: number, grid: Grid, shade: Shade, flat = 1): void {
  const middle = (u: number): Vec3 => { const a = 2 * Math.PI * u; return add(center, [0, radius * Math.cos(a), radius * Math.sin(a)]); };
  patch(b, grid.along, grid.round, (u, v) => { const a = 2 * Math.PI * u, c = 2 * Math.PI * v, r = section * Math.cos(c); return add(middle(u), [section * flat * Math.sin(c), r * Math.cos(a), r * Math.sin(a)]); }, middle, shade);
}
/** Boule aplatie ou allongée le long des axes. */
function ball(b: Builder, center: Vec3, [a, c, d]: Vec3, grid: Grid, shade: Shade): void {
  patch(b, grid.along, grid.round, (u, v) => { const p = Math.PI * u, q = 2 * Math.PI * v; return add(center, [-a * Math.cos(p), c * Math.sin(p) * Math.cos(q), d * Math.sin(p) * Math.sin(q)]); }, () => center, shade);
}
/** Direction dans le plan (Y, Z), comptée depuis Y, en tours. */
const turn = (t: number): Vec3 => [0, Math.cos(2 * Math.PI * t), Math.sin(2 * Math.PI * t)];

export const grid = (detail: Detail, along: number, round: number, coarse = false): Grid => ({ along: detail.scaled(coarse ? along / 3 : along, 4), round: detail.scaled(coarse ? round / 3 : round, 6) });

// ─── Vaisseau de débarquement ───────────────────────────────────────────────────────────────────────────────────────
// X vers le nez, Y vers le dos, origine au milieu. Tout est en parts de sa longueur.
const LANDER = {
  /** Fuselage, de la queue au nez : place, demi-largeur, hauteur du dos, profondeur du ventre. Gros, parce que l'hydrogène est peu dense. */
  hull: [[-0.44, 0.06, 0.055, 0.035], [-0.36, 0.085, 0.078, 0.05], [-0.1, 0.1, 0.09, 0.056], [0.14, 0.098, 0.088, 0.054], [0.3, 0.078, 0.066, 0.046], [0.41, 0.05, 0.036, 0.034], [0.475, 0.022, 0.012, 0.018], [0.5, 0, 0, 0]],
  /** Aile, de l'emplanture au bout : écart, bord d'attaque, bord de fuite, épaisseur. */
  wing: [[0.05, 0.24, -0.41, 0.034], [0.12, 0.06, -0.42, 0.026], [0.5, -0.27, -0.43, 0.012]],
  wingDrop: 0.03, finHeight: 0.13, finChord: [0.15, 0.08], backTop: 0.09,
  intake: { z: 0.088, y: 0.062, from: -0.34, to: -0.02, radius: 0.026 }, nozzle: { from: -0.43, to: -0.5, throat: 0.022, mouth: 0.042 },
} as const;
export const LANDER_BACK = LANDER.backTop;
type Row = readonly number[];
/** Valeurs d'une table entre ses rangées, sans angle : la tangente d'une rangée vient de ses deux voisines. */
function blend(rows: readonly Row[], at: number): number[] {
  let k = 0;
  while (k < rows.length - 2 && (rows[k + 1][0] - at) * (rows[1][0] - rows[0][0]) < 0) k++;
  const a = rows[k], c = rows[k + 1], h = c[0] - a[0], t = Math.min(1, Math.max(0, (at - a[0]) / h)), before = rows[Math.max(0, k - 1)], after = rows[Math.min(rows.length - 1, k + 2)];
  return a.map((v, i) => {
    const m0 = (c[i] - before[i]) / (c[0] - before[0]) * h, m1 = (after[i] - v) / (after[0] - a[0]) * h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[i] + (t3 - t2) * m1;
  });
}
/** Point de la peau du fuselage : place le long de l'axe, et tour compté depuis le dos. */
function landerSkin(L: number, x: number, v: number): Vec3 {
  const { hull } = LANDER, nose = hull[hull.length - 1][0], last = hull[hull.length - 2][0];
  // Près du nez, la section s'arrondit comme une racine, pour finir en dôme et non en pointe.
  const close = x > last ? Math.sqrt((nose - x) / (nose - last)) : 1, [, w, top, bottom] = blend(hull, Math.min(x, last));
  const a = 2 * Math.PI * v, c = Math.cos(a), s = Math.sin(a), round = (q: number): number => Math.sign(q) * Math.abs(q) ** 0.8;
  return [x * L, (c > 0 ? top : bottom) * round(c) * close * L, w * round(s) * close * L];
}
/** Place d'une rangée de mailles du fuselage, u de 0 (queue) à 1 (nez) : plus serrées vers le nez. */
const landerRow = (u: number): number => lerp(LANDER.hull[0][0], LANDER.hull[LANDER.hull.length - 1][0], 1 - (1 - u) ** 1.5);
export interface LanderShades { readonly back: number; readonly belly: number; readonly dark: number }
export function lander(b: Builder, L: number, span: number, g: Grid, { back, belly, dark }: LanderShades, fine: boolean): void {
  const { hull, wing, wingDrop } = LANDER, tail = hull[0][0];
  // Le ventre et les bords d'attaque portent le bouclier thermique, sombre.
  const skin: Shade = (n) => (n[1] < -0.15 || n[0] > 0.8 ? belly : back), wide = span / L, section = (x: number, v: number): Vec3 => landerSkin(L, x, v);
  const place = landerRow;
  patch(b, g.along, g.round, (u, v) => section(place(u), v), (u) => [place(u) * L, 0, 0], skin);
  face(b, Array.from({ length: g.round }, (_, k) => section(tail, k / g.round)), [-1, 0, 0], dark);
  for (const side of [1, -1]) {
    const at = (t: number): Row => { const k = t < 0.25 ? 0 : 1, q = k ? (t - 0.25) / 0.75 : t / 0.25; return wing[k].map((v, i) => lerp(v, wing[k + 1][i], q)); };
    const chord = (t: number, v: number): Vec3 => {
      const upper = (v + 1) % 1 < 0.5, [z, lead, trail, thick] = at(t), c = (1 - Math.cos(2 * Math.PI * v)) / 2, half = thick * (2.6 * Math.sqrt(c) * (1 - c) + 0.06 * c);
      return [lerp(lead, trail, c) * L, (-wingDrop + (upper ? half : -half * 0.7)) * L, side * z * wide * L];
    };
    const core = (t: number): Vec3 => { const [z, lead, trail] = at(t); return [lerp(lead, trail, 0.4) * L, -wingDrop * L, side * z * wide * L]; };
    patch(b, Math.max(2, Math.round(g.along / 4)), g.round, chord, core, skin);
    const tip = wing[wing.length - 1];
    // Dérive au bout de l'aile : au milieu du dos, elle buterait contre le mât.
    const fin = (t: number, v: number): Vec3 => {
      const upper = (v + 1) % 1 < 0.5, c = (1 - Math.cos(2 * Math.PI * v)) / 2, size = lerp(LANDER.finChord[0], LANDER.finChord[1], t), lead = lerp(tip[1], tip[2] + size, smoothstep(0, 0.2, t)) - 0.02 * t, half = tip[3] * (Math.sqrt(c) * (1 - c) * 2 + 0.1 * c);
      return [lerp(lead, tip[2] - 0.02 * t, c) * L, (-wingDrop + t * LANDER.finHeight) * L, side * (tip[0] * wide + (upper ? half : -half)) * L];
    };
    patch(b, 4, Math.max(8, Math.round(g.round / 2)), fin, (t) => { const p = fin(t, 0), q = fin(t, 0.5); return scale(add(p, q), 0.5); }, (n) => (n[0] > 0.7 ? belly : back));
    const top = (v: number): Vec3 => fin(1, v), count = Math.max(8, Math.round(g.round / 2));
    face(b, Array.from({ length: count }, (_, k) => top(k / count)), [0, 1, 0], back);
    const { z, y, from, to, radius } = LANDER.intake;
    rod(b, [from * L, y * L * 0.8, side * z * L], [to * L, y * L, side * z * L], radius * L * 0.7, radius * L, Math.max(8, g.round / 2), back, { depth: 0.3, shade: dark });
  }
  const { from, to, throat, mouth } = LANDER.nozzle;
  rod(b, [from * L, 0, 0], [to * L, 0, 0], throat * L, mouth * L, g.round, dark, { depth: 0.9, shade: dark / 2 });
  if (!fine) return;
  // Pare-brise : six vitres sombres, posées sur la peau du nez.
  const panes = 5;
  for (let k = 0; k < panes; k++) {
    const v = (q: number): number => (k + q - panes / 2) * 0.06, lift = (p: Vec3): Vec3 => addScaled(p, normalize([0.4, p[1], p[2]]), L / 2000);
    face(b, [lift(section(0.375, v(0.06))), lift(section(0.375, v(0.94))), lift(section(0.398, v(0.94))), lift(section(0.398, v(0.06)))], [0.5, 1, 0], dark / 2);
  }
}
/** Joints entre panneaux de la peau, et petites tuyères d'orientation : ce qui reste à voir quand on touche le vaisseau. `width` : largeur d'un joint. */
export function landerSeams(b: Builder, L: number, width: number, g: Grid, panel: number, dark: number): void {
  // Sur les arêtes mêmes de la peau, à tout niveau de qualité : entre deux, un joint passerait sous ses facettes.
  const nearNose = 0.47, every = (size: number, count: number): number => Math.max(1, Math.round(panel / (size * L / count))), axis = (p: Vec3): Vec3 => normalize([0, p[1], p[2]]);
  const raised = (x: number, v: number): Vec3 => { const p = landerSkin(L, x, v); return addScaled(p, axis(p), width / 3); };
  let last = 0;
  for (let k = every(1, g.along); k < g.along; k += every(1, g.along)) {
    const x = landerRow(k / g.along);
    if (x > nearNose) break;
    last = k;
    patch(b, 1, g.round, (u, v) => { const p = raised(x, v); return [p[0] + (u - 0.5) * width, p[1], p[2]]; }, () => [x * L, 0, 0], dark);
  }
  const around = every(2 * Math.PI * LANDER.hull[2][1], g.round);
  for (let k = around; k < g.round; k += around) {
    patch(b, last - 1, 1, (u, v) => { const p = raised(landerRow((1 + u * (last - 1)) / g.along), k / g.round), o = axis(p); return addScaled(p, [0, -o[2], o[1]], (v - 0.5) * width); }, (u) => [landerRow((1 + u * (last - 1)) / g.along) * L, 0, 0], dark);
  }
  for (const [x, v] of [[0.43, 0.12], [0.43, 0.88], [0.43, 0.25], [0.43, 0.75], [-0.4, 0.12], [-0.4, 0.88]] as const) for (const s of [-1, 1]) {
    const p = landerSkin(L, x + s * 0.004, v), o = axis(p);
    rod(b, addScaled(p, o, -width), addScaled(p, o, width * 2), width * 4, width * 5, Math.max(6, g.round / 2), dark, { depth: 0.9, shade: dark / 2 });
  }
}
/** Ce qui tient le vaisseau à son tube : un tunnel d'accès, trois bras, leurs plaques. `gap` : du dos au tube ; `tube` : rayon de celui-ci. */
export function mooring(b: Builder, L: number, gap: number, tube: number, arm: number, tunnel: number, g: Grid, shade: number, dark: number): void {
  const top = LANDER.backTop * L, far = top + gap, bite = arm * 2, onTube = (z: number): number => far + tube - Math.sqrt(tube * tube - z * z);
  rod(b, [0.02 * L, top - bite, 0], [0.02 * L, far + bite / 2, 0], tunnel, tunnel, g.round, shade);
  const ribs = Math.min(5, g.round - 4);
  for (let k = 1; k <= ribs; k++) torus90(b, [0.02 * L, top + gap * k / (ribs + 1), 0], tunnel, arm / 3, g, dark);
  for (const y of [top, far]) torus90(b, [0.02 * L, y, 0], tunnel * 1.25, arm * 0.7, g, dark);
  for (const [x, z, foot] of [[0.2, 0.05, 0.4], [0.2, -0.05, -0.4], [-0.24, 0, 0]] as const) {
    const a: Vec3 = [x * L, top * 0.8, z * L], knee: Vec3 = [(x + 0.05) * L, top + gap * 0.45, lerp(z * L, foot * tube, 0.5) + foot * arm * 2], c: Vec3 = [x * L, onTube(foot * tube) + bite / 2, foot * tube];
    rod(b, a, knee, arm, arm, Math.max(6, g.round / 2), shade);
    rod(b, knee, c, arm, arm, Math.max(6, g.round / 2), shade);
    ball(b, knee, [arm * 1.5, arm * 1.5, arm * 1.5], { along: 6, round: g.round }, dark);
    block(b, [c[0], c[1] - bite / 2, c[2]], [arm * 5, arm, arm * 5], dark);
  }
}
/** Anneau autour de Y. */
const torus90 = (b: Builder, center: Vec3, radius: number, section: number, g: Grid, shade: number): void => {
  const middle = (u: number): Vec3 => { const a = 2 * Math.PI * u; return add(center, [radius * Math.cos(a), 0, radius * Math.sin(a)]); };
  patch(b, g.round, Math.min(6, g.round - 2), (u, v) => { const a = 2 * Math.PI * u, c = 2 * Math.PI * v, r = section * Math.cos(c); return add(middle(u), [r * Math.cos(a), section * Math.sin(c), r * Math.sin(a)]); }, middle, shade);
};

// ─── Navette de service ─────────────────────────────────────────────────────────────────────────────────────────────
// X vers l'avant, le long de ses câbles ; Y à l'opposé de la jupe ; origine au milieu.
/** Rayon de l'œuf à la place x (de -1 à 1) : plus gros vers l'arrière. */
const egg = (x: number): number => Math.sqrt(Math.max(0, 1 - x * x)) * (1 - 0.13 * x) / 1.01;
const DOOR = -0.62;
export interface ShuttleSize { readonly length: number; readonly width: number; /** Épaisseur d'eau. */ readonly water: number; /** Rayon du cercle des câbles, et leur nombre. */ readonly line: number; readonly cables: number }
/** Les deux parois transparentes ; l'eau est entre elles. Celle du dedans d'abord, pour que l'autre se dessine par-dessus. */
export function shuttleShell(b: Builder, { length, width, water }: ShuttleSize, g: Grid): void {
  for (const inset of [water, 0]) {
    const a = length / 2 - inset, r = width / 2 - inset, place = (u: number): number => -Math.cos(Math.PI * u);
    const from = Math.acos(-DOOR) / Math.PI;
    patch(b, g.along, g.round, (u, v) => { const x = place(lerp(from, 1, u)); return add([x * a, 0, 0], scale(turn(v), egg(x) * r)); }, (u) => [place(lerp(from, 1, u)) * a, 0, 0], 1);
  }
}
/** Cadres de carbone, porte arrière et ses fermetures, bras et poings, tuyères. */
export function shuttleFrame(b: Builder, { length, width, line, cables }: ShuttleSize, latches: number, g: Grid, shade: number, dark: number, light: number): void {
  const a = length / 2, r = width / 2, rib = width / 60, few = Math.max(4, Math.round(g.round / 4)), door = Math.acos(-DOOR) / Math.PI, place = (u: number): number => -Math.cos(Math.PI * u);
  const skin = (x: number, t: number, out = 0): Vec3 => add([x * a, 0, 0], scale(turn(t), egg(x) * r + out));
  // La porte : le gros bout de l'œuf, plein, d'un seul bloc.
  patch(b, Math.max(4, g.along / 2), g.round, (u, v) => skin(place(door * u), v), (u) => [place(door * u) * a, 0, 0], light);
  face(b, Array.from({ length: g.round }, (_, k) => skin(DOOR, k / g.round)), [1, 0, 0], light);
  torus(b, [DOOR * a, 0, 0], egg(DOOR) * r, rib * 2, { along: g.round, round: 8 }, dark);
  for (let k = 0; k < latches; k++) {
    const t = (k + 0.5) / latches;
    rod(b, skin(DOOR - 0.06, t, rib), skin(DOOR + 0.06, t, rib), rib * 1.6, rib * 1.6, few, dark);
  }
  // Méridiens et ceintures ; les bras partent d'une ceinture, à l'aplomb des câbles.
  const meridians = 2 * cables, belts = [-0.2, 0.3, 0.72];
  for (let k = 0; k < meridians; k++) {
    const t = k / meridians, middle = (u: number): Vec3 => skin(lerp(DOOR, belts[2], u), t);
    patch(b, g.along / 2, few, (u, v) => { const c = 2 * Math.PI * v, o = turn(t); return add(add(middle(u), scale(o, rib * Math.cos(c))), scale(cross([1, 0, 0], o), rib * Math.sin(c))); }, middle, shade);
  }
  for (const x of belts) torus(b, [x * a, 0, 0], egg(x) * r, rib, { along: g.round, round: few }, shade);
  for (let k = 0; k < cables; k++) for (const x of [belts[0], belts[1]]) {
    const t = k / cables, root = skin(x, t), fist = add([x * a, 0, 0], scale(turn(t), line));
    rod(b, root, fist, rib * 3, rib * 2, few + 2, shade);
    ball(b, root, [rib * 5, rib * 4, rib * 4], { along: few, round: few + 2 }, dark);
    // Le poing, refermé sur le câble.
    rod(b, add(fist, [-width / 10, 0, 0]), add(fist, [width / 10, 0, 0]), rib * 4, rib * 4, few + 2, dark);
    for (const s of [-1, 1]) torus(b, add(fist, [s * width / 10, 0, 0]), rib * 4, rib, { along: few + 2, round: 4 }, light);
  }
  for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4, x = -0.86, p = skin(x, t); rod(b, p, addScaled(p, normalize(add(scale(turn(t), 0.8), [-1, 0, 0])), width / 9), rib * 2, rib * 4, 8, dark, { depth: 0.8, shade: dark / 2 }); }
}
/** Ce que l'on voit au travers : plancher, console, banquettes, et les occupants en scaphandre. */
export function shuttleCabin(b: Builder, { length, width, water }: ShuttleSize, places: number, g: Grid, shade: number, dark: number, suit: number): void {
  const a = length / 2 - water, r = width / 2 - water, pilots = Math.min(2, places), seated = places - pilots, seat = -0.55 * r;
  block(b, [0, -0.8 * r, 0], [1.1 * a, r / 12, r], dark);
  rod(b, [0.52 * a, -0.35 * r, -0.45 * r], [0.52 * a, -0.35 * r, 0.45 * r], r / 7, r / 7, 8, dark);
  const person = (x: number, z: number, heading: Vec3): void => {
    const size = r / 1.25, at = (forward: number, up: number): Vec3 => add([x, seat + up * size, z], scale(heading, forward * size)), lean: Vec3 = [0.14 * size, 0.3 * size, 0.2 * size], body: Grid = { along: Math.max(4, g.along / 2), round: Math.max(6, g.round / 2) };
    ball(b, at(0, 0.38), lean[0] && heading[0] ? lean : [lean[2], lean[1], lean[0]], body, suit);
    ball(b, at(0, 0.8), [0.15 * size, 0.16 * size, 0.15 * size], body, suit);
    ball(b, at(0.07, 0.81), [0.11 * size, 0.09 * size, 0.11 * size], body, dark / 2);
    const across = cross(heading, [0, 1, 0]);
    for (const s of [-1, 1]) {
      const hip = addScaled(at(0, 0.14), across, s * 0.1 * size), knee = addScaled(at(0.4, 0.28), across, s * 0.12 * size), foot = addScaled(at(0.42, -0.14), across, s * 0.12 * size), shoulder = addScaled(at(0, 0.56), across, s * 0.19 * size), hand = addScaled(at(0.3, 0.32), across, s * 0.14 * size);
      for (const [p, q, t] of [[hip, knee, 0.085], [knee, foot, 0.07], [shoulder, hand, 0.06]] as const) rod(b, p, q, t * size, t * size, Math.max(4, g.round / 3), suit);
    }
  };
  for (let k = 0; k < pilots; k++) person(0.3 * a, (k - (pilots - 1) / 2) * 0.8 * r, [1, 0, 0]);
  const rows = Math.ceil(seated / 2);
  if (rows) for (const s of [-1, 1]) block(b, [-0.2 * a, seat - 0.06 * r, s * 0.55 * r], [0.62 * a, 0.12 * r, 0.35 * r], shade);
  for (let k = 0; k < seated; k++) { const s = k % 2 ? 1 : -1, row = Math.floor(k / 2); person((-0.2 + (rows > 1 ? (row / (rows - 1) - 0.5) * 0.4 : 0)) * a, s * 0.55 * r, [0, 0, -s]); }
}

// ─── Ligne de câbles, quai, station ─────────────────────────────────────────────────────────────────────────────────
// Repère de la ligne : X le long de la jupe, du pied au bord ; Y à l'opposé de la jupe ; origine sur la jupe.
export interface LineSize {
  /** Hauteur de la ligne au-dessus de la jupe, cercle des câbles et leur nombre, section des montants. */
  readonly height: number; readonly line: number; readonly cables: number; readonly strut: number;
  /** Profondeur des pieds sous la face de la jupe : ils s'ancrent dans son épaisseur, sans la traverser. */
  readonly sink: number;
  readonly shuttle: ShuttleSize;
}
/** Angle de chaque câble autour de la ligne, en tours depuis Y. */
export const cableTurn = (k: number, cables: number): number => k / cables;
/** Cerceau par où passe la navette : il porte les câbles par le dehors, et ses deux jambes tiennent à la jupe. */
export function gantry(b: Builder, x: number, { height, line, cables, strut, shuttle, sink }: LineSize, g: Grid, shade: number, dark: number): void {
  const hoop = line + shuttle.width / 5;
  torus(b, [x, height, 0], hoop, strut, { along: g.round, round: 6 }, shade);
  for (let k = 0; k < cables; k++) { const o = turn(cableTurn(k, cables)); rod(b, add([x, height, 0], scale(o, line - strut / 2)), add([x, height, 0], scale(o, hoop)), strut / 2, strut, 6, dark); }
  for (const s of [-1, 1]) {
    const hip: Vec3 = [x, height - hoop * 0.5, s * hoop * 0.866], foot: Vec3 = [x, -sink, s * hoop * 1.4];
    rod(b, hip, foot, strut, strut, 6, shade);
    rod(b, [x, height * 0.3, s * hoop * 1.25], [x, height - hoop, 0], strut / 2, strut / 2, 6, shade);
    block(b, [foot[0], strut / 2, foot[2]], [strut * 6, strut, strut * 6], dark);
  }
}
export interface QuaySize { readonly width: number; readonly depth: number; readonly cabin: number; readonly airlock: number; readonly berths: number }
/** Hauteur de la plateforme : sous la salle et sous le plus bas des câbles, garde-corps compris. */
const deckOf = ({ cabin }: QuaySize, { height, line, strut }: LineSize): number => height - Math.max(cabin, line) - strut * 10;
/** Place du nez du sas le long de la ligne : là où vient se brancher l'arrière d'une navette. */
export const quayDock = ({ depth }: QuaySize): number => depth;
const berthAt = (k: number, { width, berths }: QuaySize): number => k * width / (berths + 1);
/** Un sas : manchon, collerette, et la plaque où s'ancrent les câbles. */
function airlock(b: Builder, x0: number, x1: number, y: number, z: number, radius: number, g: Grid, shade: number, dark: number): void {
  rod(b, [x0, y, z], [x1, y, z], radius, radius, g.round, shade, { depth: 0.25, shade: dark });
  for (const t of [0.35, 0.65]) torus(b, [lerp(x0, x1, t), y, z], radius, radius / 16, { along: g.round, round: 6 }, dark);
  torus(b, [x1, y, z], radius, radius / 8, { along: g.round, round: 8 }, dark);
}
export function quay(b: Builder, size: QuaySize, lineSize: LineSize, g: Grid, shade: number, dark: number, light: number): void {
  const { width, depth, cabin, airlock: radius, berths } = size, { height, line, strut, sink } = lineSize, deck = deckOf(size, lineSize), back = cabin * 1.15;
  // Plateforme à claire-voie : des lisses, et des lattes espacées de leur largeur.
  for (const x of [0, depth]) block(b, [x, deck, 0], [strut * 1.5, strut * 2, width], shade);
  const slats = Math.round(width / (strut * 4));
  for (let k = 0; k <= slats; k++) block(b, [depth / 2, deck, lerp(-width / 2, width / 2, k / slats)], [depth, strut / 2, strut * 1.6], dark);
  for (let k = 0; k < 4; k++) for (const x of [0, depth]) {
    const z = (k / 3 - 0.5) * width * 0.9, foot: Vec3 = [x, -sink, z];
    rod(b, [x, deck, z], foot, strut, strut, 6, shade);
    rod(b, [x, deck, z], [depth - x, strut, z], strut / 2, strut / 2, 6, shade);
    block(b, [x, strut / 2, z], [strut * 6, strut, strut * 6], dark);
  }
  // La salle d'attente : un cylindre couché, ses bouts bombés, ses cadres.
  const half = width * 0.36, skin = light;
  rod(b, [back, height, -half], [back, height, half], cabin, cabin, g.round, skin);
  for (const s of [-1, 1]) ball(b, [back, height, s * half], [cabin, cabin, cabin / 2], g, skin);
  const frames = Math.round(2 * half / cabin);
  for (let k = 0; k <= frames; k++) hoop90(b, [back, height, lerp(-half, half, k / frames)], cabin, strut / 2, g, shade);
  for (const s of [-1, 1]) for (const x of [back - cabin / 2, back + cabin / 2]) rod(b, [x, height - cabin * 0.8, s * half * 0.7], [x, deck, s * half * 0.7], strut, strut, 6, shade);
  for (let k = 0; k < berths; k++) airlock(b, back, quayDock(size), height, berthAt(k, size), radius, g, shade, dark);
  // Plaque d'ancrage des câbles, autour du sas de la ligne.
  const plate = back + cabin + strut;
  rod(b, [plate - strut, height, 0], [plate + strut, height, 0], line + strut * 2, line + strut * 2, g.round, dark);
}
/** Où commencent les câbles, sur le quai. */
export const quayPlate = ({ cabin }: QuaySize, strut: number): number => cabin * 2.15 + strut;
/** Anneau autour de Z. */
const hoop90 = (b: Builder, center: Vec3, radius: number, section: number, g: Grid, shade: number): void => {
  const middle = (u: number): Vec3 => { const a = 2 * Math.PI * u; return add(center, [radius * Math.cos(a), radius * Math.sin(a), 0]); };
  patch(b, g.round, 6, (u, v) => { const a = 2 * Math.PI * u, c = 2 * Math.PI * v, r = section * Math.cos(c); return add(middle(u), [r * Math.cos(a), r * Math.sin(a), section * Math.sin(c)]); }, middle, shade);
};
/** Garde-corps du quai : bouts des lisses et des montants, pour des câbles fins. */
export function quayRails(quaySize: QuaySize, line: LineSize, rail: number): (readonly [Vec3, Vec3])[] {
  const { width, depth } = quaySize, deck = deckOf(quaySize, line), out: (readonly [Vec3, Vec3])[] = [], posts = Math.round(width / (2 * rail)), at = (x: number, k: number, y: number): Vec3 => [x, deck + y, lerp(-width / 2, width / 2, k / posts)];
  for (const x of [0, depth]) {
    for (const y of [rail / 2, rail]) out.push([at(x, 0, y), at(x, posts, y)]);
    for (let k = 0; k <= posts; k++) out.push([at(x, k, 0), at(x, k, rail)]);
  }
  for (const k of [0, posts]) for (const y of [rail / 2, rail]) out.push([at(0, k, y), at(depth, k, y)]);
  return out;
}
/** Rayon balayé par la station quand elle pivote, une navette à chacun de ses deux sas. */
export const stationReach = (hub: number, neck: number, shuttle: ShuttleSize): number => hub + neck + shuttle.length;
/** Station : un tambour qui pivote dans le plan qui contient l'axe de l'arche, un sas de chaque côté, sur une fourche tenue à la jupe. */
export function station(b: Builder, hub: number, neck: number, airlockRadius: number, lineSize: LineSize, g: Grid, shade: number, dark: number, light: number): void {
  const { height, strut, shuttle, sink } = lineSize, half = hub * 1.1;
  rod(b, [0, height, -half], [0, height, half], hub, hub, g.round, light);
  for (const z of [-half, 0, half]) hoop90(b, [0, height, z], hub, strut / 2, g, shade);
  for (const s of [-1, 1]) {
    airlock(b, s * hub * 0.8, s * (hub + neck), height, 0, airlockRadius, g, shade, dark);
    rod(b, [0, height, s * half], [0, height, s * (half + strut * 4)], hub / 3, hub / 3, g.round, dark);
    // Fourche : deux jambes par côté, croisillonnées. Maigre : l'auteur la dit d'aspect fragile.
    for (const x of [-1, 1]) {
      const foot: Vec3 = [x * hub, -sink, s * (half + strut * 8)];
      rod(b, [0, height, s * (half + strut * 3)], foot, strut, strut, 6, shade);
      rod(b, [x * hub * 0.5, height / 2, s * (half + strut * 5.5)], [-x * hub, 0, s * (half + strut * 8)], strut / 2, strut / 2, 6, shade);
      block(b, [foot[0], strut / 2, foot[2]], [strut * 6, strut, strut * 6], dark);
    }
    // Bras du berceau : ils tiennent la navette pendant que la station pivote.
    for (const t of [0.25, 0.75]) { const o = turn(t), from = add([s * (hub + neck), height, 0], scale(o, airlockRadius)); rod(b, from, add([s * (hub + neck + shuttle.length * 0.45), height, 0], scale(o, shuttle.width / 2 + strut * 2)), strut * 0.7, strut * 0.4, 6, shade); }
  }
  gantry(b, -stationEnd(hub, neck, lineSize), lineSize, g, shade, dark);
}
/** Distance du pivot au cerceau fixe où finissent les câbles. */
export const stationEnd = (hub: number, neck: number, { shuttle, strut }: LineSize): number => stationReach(hub, neck, shuttle) + strut * 4;

/** Feux : centre et côtés d'un pavé lumineux, dans le repère de la ligne. Vitres de la salle d'attente, lampes de la plateforme. */
export function quayLights(quaySize: QuaySize, line: LineSize): (readonly [Vec3, Vec3])[] {
  const { width, depth, cabin } = quaySize, { height, strut } = line, deck = deckOf(quaySize, line), out: (readonly [Vec3, Vec3])[] = [], half = width * 0.36, back = cabin * 1.15, frames = Math.round(2 * half / cabin);
  for (let k = 0; k < frames; k++) for (const y of [-1, 1]) out.push([[back, height + y * cabin, lerp(-half, half, (k + 0.5) / frames)], [cabin * 0.5, strut / 2, cabin * 0.45]]);
  for (const x of [0, depth]) for (let k = 0; k < 6; k++) out.push([[x, deck + strut * 1.2, lerp(-width / 2, width / 2, (k + 0.5) / 6)], [strut, strut / 2, strut * 3]]);
  return out;
}
export const stationLights = (hub: number, { height, strut }: LineSize): (readonly [Vec3, Vec3])[] =>
  [-1, 1].flatMap((s) => [-0.55, 0.55].map((z): readonly [Vec3, Vec3] => [[0, height + s * hub, z * hub * 1.1], [hub * 0.4, strut / 2, hub * 0.4]]));
export const gantryLight = ({ height, line, strut, shuttle }: LineSize): readonly [Vec3, Vec3] => [[0, height + line + shuttle.width / 5 + strut, 0], [strut * 2, strut, strut * 2]];

// ─── Émetteur ───────────────────────────────────────────────────────────────────────────────────────────────────────
// X vers la poupe, donc vers la Terre ; origine à la surface de la boule qui finit le mât, sur l'axe. Tout est en parts de l'ouverture.
export function emitter(b: Builder, aperture: number, g: Grid, shade: number, dark: number, mirror: number): void {
  const A = aperture, axis = 3.4 * A, half = 0.62 * A;
  rod(b, [-0.2 * A, 0, 0], [1.9 * A, 0, 0], 0.55 * A, 0.45 * A, g.round, shade);
  rod(b, [-0.2 * A, 0, 0], [0.12 * A, 0, 0], 1.1 * A, 1.1 * A, g.round, dark);
  torus(b, [1.2 * A, 0, 0], 0.5 * A, 0.08 * A, { along: g.round, round: 8 }, dark);
  // Premier axe : un plateau tournant. Second : une fourche, et le tube entre ses bras.
  rod(b, [1.9 * A, 0, 0], [2.15 * A, 0, 0], 0.7 * A, 0.7 * A, g.round, dark);
  for (const s of [-1, 1]) {
    block(b, [2.85 * A, 0, s * 0.8 * A], [1.5 * A, 0.5 * A, 0.16 * A], shade);
    rod(b, [axis, 0, s * 0.55 * A], [axis, 0, s * 0.95 * A], 0.2 * A, 0.2 * A, g.round, dark);
  }
  // Le télescope : tube sombre, ouvert vers l'arrière ; miroir au fond, petit miroir devant, tenu par trois lames.
  const from = axis - 0.75 * A, to = axis + 1.15 * A, mouth = to - 0.1 * A;
  rod(b, [from, 0, 0], [to, 0, 0], half, half, g.round * 2, dark, { depth: 0.8, shade: dark / 2 });
  for (const x of [from + 0.1 * A, axis, to - 0.08 * A]) torus(b, [x, 0, 0], half, 0.03 * A, { along: g.round * 2, round: 6 }, shade);
  const bottom = lerp(from, to, 0.2) + 0.02 * A, bowl = (r: number, v: number): Vec3 => add([bottom + 0.12 * A * r * r, 0, 0], scale(turn(v), 0.5 * A * r)), start = b.count, rings = Math.max(3, Math.round(g.along / 4));
  for (let i = 0; i <= rings; i++) for (let k = 0; k <= g.round * 2; k++) { const r = i / rings, v = k / (g.round * 2); b.vertex(bowl(r, v), normalize(add([1, 0, 0], scale(turn(v), -0.48 * r))), [r, v], [mirror, mirror, mirror]); }
  b.grid(start, rings, g.round * 2);
  rod(b, [mouth - 0.12 * A, 0, 0], [mouth, 0, 0], 0.1 * A, 0.1 * A, g.round, shade);
  for (let k = 0; k < 3; k++) { const o = turn(k / 3 + 1 / 6); rod(b, add([mouth - 0.06 * A, 0, 0], scale(o, 0.08 * A)), add([mouth - 0.06 * A, 0, 0], scale(o, half * 0.95)), 0.012 * A, 0.012 * A, 6, dark); }
  // Volet, rabattu : il se referme sur le miroir.
  const hinge: Vec3 = [to, half + 0.05 * A, 0], lid = normalize([0.25, 1, 0]), normal: Vec3 = [lid[1], -lid[0], 0], middle = addScaled(hinge, lid, half + 0.06 * A);
  rod(b, addScaled(middle, normal, -0.02 * A), addScaled(middle, normal, 0.02 * A), half * 1.04, half * 1.04, g.round * 2, shade);
  rod(b, [to, half + 0.03 * A, -0.25 * A], [to, half + 0.03 * A, 0.25 * A], 0.035 * A, 0.035 * A, 8, dark);
}

// ─── Sas du mât ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Un œil : bourrelet fuselé, deux paupières presque jointes. X le long du tube, Y vers le dehors, origine sur la ligne extérieure du tube, de rayon `tube`. */
export function eye(b: Builder, width: number, tube: number, g: Grid, shade: number, dark: number): void {
  const a = width / 2, c = width * 0.3, lip = width * 0.07;
  const surface = (x: number, z: number, lift: number): Vec3 => { const d = Math.sqrt(tube * tube - z * z) - tube; return [x, d + lift, z]; };
  // Contour en amande : deux arcs qui se rejoignent en pointe adoucie.
  const edge = (u: number, k = 1): readonly [number, number] => { const q = 2 * Math.PI * u, s = Math.sin(q); return [a * k * Math.cos(q), c * k * Math.sign(s) * Math.abs(s) ** 1.4]; };
  const middle = (u: number): Vec3 => surface(...edge(u), 0);
  patch(b, g.along * 2, g.round, (u, v) => {
    const q = 2 * Math.PI * v, thick = lip * (0.55 + 0.45 * Math.abs(Math.sin(2 * Math.PI * u))), [x, z] = edge(u), l = Math.hypot(x / a, z / c) || 1;
    return add(surface(x + thick * Math.cos(q) * x / a / l, z + thick * Math.cos(q) * z / c / l, 0), [0, thick * Math.sin(q), 0]);
  }, middle, shade);
  // Paupières : bombées, l'une plus avancée que l'autre ; entre elles, une fente noire.
  for (const s of [-1, 1]) {
    const start = b.count, rows = Math.max(4, Math.round(g.along / 2)), cols = g.round * 2, close = s > 0 ? 0.06 : 0.12;
    const at = (u: number, v: number): Vec3 => { const x = a * lerp(-0.98, 0.98, v), far = c * Math.max(0, 1 - (x / a) ** 2) ** 0.7, z = s * far * lerp(close, 1, u); return surface(x, z, lip * (0.25 + 0.5 * (1 - u) * (far / c))); };
    for (let i = 0; i <= rows; i++) for (let k = 0; k <= cols; k++) {
      const u = i / rows, v = k / cols, e = 1e-3, w = Math.min(1 - e, Math.max(e, v)), t = Math.min(1 - e, Math.max(e, u));
      let n = normalize(cross(sub(at(t + e, w), at(t - e, w)), sub(at(t, w + e), at(t, w - e))));
      if (n[1] < 0) n = scale(n, -1);
      b.vertex(at(u, v), n, [u, v], gray(shade * 0.8, n, n));
    }
    b.grid(start, rows, cols);
  }
  const slit = Array.from({ length: g.round }, (_, k): Vec3 => { const [x, z] = edge(k / g.round, 0.96); return surface(x, z * 0.3, lip * 0.12); });
  face(b, slit, [0, 1, 0], dark / 3);
}
/** Pavé de côté 1, blanc : un feu. */
export const lamp = (b: Builder): void => block(b, [0, 0, 0], [1, 1, 1], 1);

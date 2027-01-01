// Le mât et son palier en formules : profil des tubes, rangs de colliers, pointe ; puis les volumes simples dont ses pièces sont faites.
// Aucun état ici, et aucune cote : tout vient des paramètres et de contenu/representation/dessin/mat.yaml.
import type { Vec3 } from '../../app/contracts.ts';
import { add, cross, DEG, dot, lerp, normalize, scale, sub } from '../math.ts';
import { polarPoint, radial, type LocalFrame } from '../frames.ts';
import type { Geometry } from '../geometry.ts';
import type { Builder } from '../mesh.ts';
import type { Drawing } from './part.ts';

/** Un rang de colliers : sa distance au palier, et celle de l'axe d'un tube à l'axe de l'arche. `tip` : au pied de la pointe. */
export interface CollarRank { readonly at: number; readonly radius: number; readonly slope: number; readonly tip: boolean }

/**
 * Profil d'un fuseau, compté depuis le palier. Entre ses deux bouts, le profil du modèle (`mastRadius`). Aux bouts, les tubes s'amincissent et se
 * rapprochent jusqu'à se toucher : sur la boule de la pointe, et dans le palier, bien plus étroit que leur couronne. Partout où un tube change
 * de direction, un rang de colliers le tient.
 */
export function mastProfile({ size, parameters, mastRadius, settings }: Geometry, draw: Drawing) {
  const n = (id: string): number => parameters.number(id), L = size.mastLength, beams = n('mat.nombre_poutres'), ranks = n('mat.nombre_colliers'), touching = Math.sin(Math.PI / beams);
  const nodeRadius = draw('noeud_rayon') * size.mastTube, tipLength = draw('raccord_pointe') * size.mastEnd, tipFoot = L - tipLength;
  /** Cercle des axes et rayon des tubes, quand ils se touchent et que le faisceau a ce rayon hors tout. */
  const bundle = (outer: number) => ({ axis: outer / (1 + touching), tube: outer / (1 + touching) * touching });
  const bearingRadius = n('palier.diametre') / 2, disc = draw('disque_epaisseur') * 2 * bearingRadius, neckRadius = draw('pied_rayon') * bearingRadius;
  const neck = bundle(neckRadius), tip = bundle(nodeRadius), neckEnd = 2 * disc, first = L / (ranks + 1);
  /** Points où le profil change de loi : distance au palier, axe, rayon du tube. */
  const knots = [
    { at: 0, ...neck }, { at: neckEnd, ...neck }, { at: first, axis: mastRadius(first), tube: size.mastTube },
    { at: tipFoot, axis: mastRadius(tipFoot), tube: size.mastTube }, { at: L, ...tip },
  ];
  /** Le profil à la distance `at` du palier, dans la travée `bay` : deux travées voisines s'accordent à leur nœud, pas leur pente. */
  function sample(at: number, bay: number): { axis: number; tube: number; slope: number; taper: number } {
    const a = knots[bay], b = knots[bay + 1], l = b.at - a.at;
    if (bay === 2) return { axis: mastRadius(at), tube: size.mastTube, slope: (mastRadius(Math.min(L, at + 1)) - mastRadius(at - 1)) / (Math.min(L, at + 1) - at + 1), taper: 0 };
    const t = (at - a.at) / l;
    return { axis: lerp(a.axis, b.axis, t), tube: lerp(a.tube, b.tube, t), slope: (b.axis - a.axis) / l, taper: (b.tube - a.tube) / l };
  }
  const collars: readonly CollarRank[] = [
    ...Array.from({ length: ranks }, (_, k) => first * (k + 1)).filter((at) => at < tipFoot - size.mastTube).map((at) => ({ at, ...pick(sample(at, 2)), tip: false })),
    // À l'angle des tubes, l'axe du collier n'en suit aucun des deux côtés : il reste celui de l'arche.
    { at: tipFoot, radius: mastRadius(tipFoot), slope: 0, tip: true },
  ];
  const collarHalf = draw('collier_largeur') * size.mastTube, collarLength = draw('collier_longueur') * 2 * size.mastTube;

  // ─── Palier : disques, bagues, et les câbles en X qui vont des uns aux autres ───
  const play = draw('disque_jour'), groove = draw('disque_rainure'), ringRadius = n('palier.diametre_bagues') / 2, ringAt = n('palier.ecart_bagues') / 2, ringThickness = settings.bearingRingRadius;
  const rotorFrom = disc / 2 + play, rotorMiddle = rotorFrom + disc / 2;
  // Poussée la plus forte des deux voyages, comme pour les haubans de la corolle.
  const thrust = n('proxima.poussee_a1'), steepest = Math.atan((ringRadius + ringThickness - bearingRadius) / (ringAt + rotorMiddle));
  const tieRadius = Math.sqrt(thrust / Math.cos(steepest) / n('cables.contrainte') / (n('cage_ecureuil.nombre_tiges') * n('redondance.exemplaires')) / Math.PI), pack = 1.05 * tieRadius;
  const tieFoot = bearingRadius + play + tieRadius + pack, tieCrest = ringRadius + ringThickness + tieRadius + pack;
  const bearing = { play, groove, thrust, ringRadius, ringAt, ringThickness, rotorFrom, rotorMiddle, tieRadius, pack, tieFoot, tieCrest, saddleTop: tieFoot + pack + 2 * tieRadius, ringTop: tieCrest + pack + tieRadius, halfLength: rotorFrom + draw('disque_retrait') + disc + groove };

  /** Rayon hors tout du mât à cette place le long de l'axe, colliers, boules des pointes et disques du palier compris : ce qu'une caméra ne traverse pas. */
  function outerAt(x: number): number {
    const at = Math.min(Math.abs(x), L), bay = Math.max(0, knots.findIndex((k, i) => i > 0 && at <= k.at) - 1), { axis, tube } = sample(at, bay);
    let outer = axis + tube;
    for (const c of collars) if (Math.abs(at - c.at) <= collarLength / 2 + Math.abs(c.slope) * collarHalf) outer = Math.max(outer, c.radius + c.slope * (at - c.at) + collarHalf);
    if (Math.abs(x) >= L - nodeRadius) outer = Math.max(outer, nodeRadius);
    return Math.abs(x - n('arche.position_palier')) <= bearing.halfLength ? Math.max(outer, bearing.saddleTop) : outer;
  }
  return { beams, knots, sample, collars, tipFoot, nodeRadius, tip, neckRadius, neckEnd, bearingRadius, disc, collarHalf, collarLength, bearing, outerAt, /** Demi-longueur, boules comprises. */ reach: L + nodeRadius };
}
export type MastProfile = ReturnType<typeof mastProfile>;
const pick = ({ axis, slope }: { axis: number; slope: number }) => ({ radius: axis, slope });

/** Repère posé sur un tube : X le long du tube vers la pointe, Y en s'éloignant de l'axe. `side` : +1 proue, -1 poupe. */
export function tubeFrame(side: number, { at, radius, slope }: Pick<CollarRank, 'at' | 'radius' | 'slope'>, lon: number): LocalFrame {
  const out = radial(lon), X = normalize([side, out[1] * slope, out[2] * slope]), Y = normalize([-side * slope, out[1], out[2]]);
  return { position: polarPoint(side * at, radius, lon), X, Y, Z: cross(X, Y) };
}

// ─── Volumes ────────────────────────────────────────────────────────────────────────────────────────────────────
const SHIFT = 7;
/** Face plane, tournée à l'opposé de `inside`. */
export function facet(b: Builder, points: readonly Vec3[], inside: Vec3): void {
  const [first, second] = points, normal = normalize(cross(sub(second, first), sub(points[2], first))), along = normalize(sub(second, first)), across = cross(normal, along);
  // Coordonnées en mètres dans le plan de la face, décalées par sa place : deux faces voisines ne montrent pas le même dessin.
  const shift = SHIFT * (first[0] + first[1] + first[2]);
  b.polygon(points, dot(normal, sub(first, inside)) < 0 ? scale(normal, -1) : normal, points.map((p): Point2 => [dot(sub(p, first), across) + shift, dot(sub(p, first), along) + shift]));
}
/** Volume à facettes tendu entre des sections de même nombre de points, fermé aux deux bouts, sauf s'ils sont cachés dans d'autres pièces. */
export function skin(b: Builder, sections: readonly (readonly Vec3[])[], inside: Vec3, closed = true): void {
  for (let s = 0; s + 1 < sections.length; s++) sections[s].forEach((p, k) => { const j = (k + 1) % sections[s].length; facet(b, [p, sections[s][j], sections[s + 1][j], sections[s + 1][k]], inside); });
  if (closed) { facet(b, sections[0], inside); facet(b, sections[sections.length - 1], inside); }
}
/** Boîte d'axes et de demi-côtés donnés. */
export function box(b: Builder, center: Vec3, [X, Y, Z]: readonly [Vec3, Vec3, Vec3], [hx, hy, hz]: Vec3, closed = true): void {
  const at = (x: number, y: number, z: number): Vec3 => add(center, add(scale(X, x * hx), add(scale(Y, y * hy), scale(Z, z * hz))));
  skin(b, [-1, 1].map((x) => [at(x, -1, -1), at(x, 1, -1), at(x, 1, 1), at(x, -1, 1)]), center, closed);
}
/** Ellipsoïde dont les coordonnées sont des mètres, vus à plat le long de X et de Z : pour un motif étiré le long de X. */
export function pebble(b: Builder, [a, h, c]: Vec3, around: number, rows: number): void {
  const start = b.count;
  for (let k = 0; k <= rows; k++) for (let s = 0; s <= around; s++) {
    const t = Math.PI * k / rows, p = 2 * Math.PI * s / around, d: Vec3 = [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)];
    b.vertex([d[0] * a, d[1] * h, d[2] * c], normalize([d[0] / a, d[1] / h, d[2] / c]), [d[2] * c, d[0] * a]);
  }
  b.grid(start, rows, around);
}
export type Point2 = readonly [number, number];
/** Carré aux angles abattus, de demi-côté `half`. `wedge` : demi-largeur permise à cette hauteur, quand les voisins serrent. */
export function chamfered(half: number, cut: number, wedge?: { readonly base: number; readonly slope: number }): Point2[] {
  const h = half, c = half - cut, corners: Point2[] = [[h, -c], [h, c], [c, h], [-c, h], [-h, c], [-h, -c], [-c, -h], [c, -h]];
  return wedge ? [1, -1].reduce<Point2[]>((points, side) => clip(points, ([y, z]) => wedge.base + wedge.slope * y - side * z), corners) : corners;
}
/** Partie d'un polygone convexe où `inside` est positive. */
function clip(points: readonly Point2[], inside: (p: Point2) => number): Point2[] {
  return points.flatMap((p, k) => {
    const q = points[(k + 1) % points.length], a = inside(p), c = inside(q), kept: Point2[] = a >= 0 ? [p] : [];
    if (a * c < 0) { const t = a / (a - c); kept.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
    return kept;
  });
}
/** Secteur d'un disque épais autour de l'axe, entre deux rayons ; `low` et `high` : ses deux faces, en x, selon le rayon. `gap` : largeur des deux rainures qui le bordent. */
export function sector(b: Builder, [r0, r1]: Point2, lon: number, half: number, gap: number, low: (r: number) => number, high: (r: number) => number, rings: number, columns: number): void {
  const angle = (r: number, c: number): number => lon + (half - gap / 2 / r / DEG) * (2 * c / columns - 1), radius = (k: number): number => lerp(r0, r1, k / rings);
  for (const [face, side] of [[low, -1], [high, 1]] as const) {
    const start = b.count;
    for (let k = 0; k <= rings; k++) for (let c = 0; c <= columns; c++) b.vertex(polarPoint(face(radius(k)), radius(k), angle(radius(k), c)), [side, 0, 0]);
    b.grid(start, rings, columns);
  }
  for (const [r, side] of [[r0, -1], [r1, 1]] as const) {
    const start = b.count;
    for (const face of [low, high]) for (let c = 0; c <= columns; c++) b.vertex(polarPoint(face(r), r, angle(r, c)), scale(radial(angle(r, c)), side));
    b.grid(start, 1, columns);
  }
  for (const [c, side] of [[0, -1], [columns, 1]] as const) {
    const start = b.count, d = radial(lon + side * half), normal: Vec3 = [0, side * d[2], -side * d[1]];
    for (const face of [low, high]) for (let k = 0; k <= rings; k++) b.vertex(polarPoint(face(radius(k)), radius(k), angle(radius(k), c)), normal);
    b.grid(start, 1, rings);
  }
}

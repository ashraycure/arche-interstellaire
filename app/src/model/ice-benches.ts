// La face avant de la glace, taillée en gradins : un prisme par grand hexagone, et des blocs à moitié enlevés dans ceux où l'on travaille.
// Maillage posé sur le plan x = 0, vers +x. Il ne dépend pas de la fonte : il recule d'un bloc avec la face.
import type { Pattern, Vec3 } from '../app/contracts.ts';
import type { Builder, InstanceWriter } from './mesh.ts';
import { DEG } from './math.ts';

type Point = readonly [number, number];

/** Nombre entier de blocs dans la largeur d'un grand hexagone. La matière de la glace dessine les siens de même. */
export const blocksAcross = (width: number, block: number): number => Math.max(1, Math.round(width / block));
/** Découpage de la glace, lu dans le motif de sa matière : largeur d'un grand hexagone, de son joint, d'un bloc (m). */
export function iceCutting(pattern: Pattern | null): { readonly width: number; readonly joint: number; readonly block: number } {
  const [width, joint, block] = ['width', 'joint', 'block'].map((name) => pattern?.[name]);
  if (typeof width !== 'number' || typeof joint !== 'number' || typeof block !== 'number') throw new Error('matière « ice » : il lui faut le motif « glace »');
  return { width, joint, block: width / blocksAcross(width, block) };
}

/** Un cône déroulé : distance à la pointe par mètre de rayon, tours de feuille par tour d'arche, et distance de la pointe à l'origine des uv. */
export interface Sheet { readonly reach: number; readonly turn: number; readonly origin: number }
/**
 * Un pavage d'hexagones se referme autour d'un cône si un tour complet de celui-ci vaut, à plat, un nombre entier de sixièmes de tour, et si
 * sa pointe est au centre d'un hexagone. On prend l'angle permis le plus proche du vrai, et l'on garde les aires : les hexagones du flanc de la
 * documentation (69° à plat, ramenés à 60°) sont larges de 7 % de plus que hauts. `taper` : sinus du demi-angle. Null : trop peu conique.
 */
export function unrolledCone(taper: number, base: number, width: number): Sheet | null {
  const turn = Math.round(6 * taper) / 6, row = width * ROOT3;
  if (turn === 0) return null;
  // Aire d'un morceau de feuille, reach² × turn, pour celle du cône, 1 / taper.
  const reach = 1 / Math.sqrt(taper * turn);
  return { reach, turn, origin: Math.round(base * reach / row) * row };
}

// Places de travail : la glace se refait pendant que la caméra bouge, sans rien laisser à ramasser.
const at: [number, number, number] = [0, 0, 0], facing: [number, number, number] = [0, 0, 0], drawn: [number, number] = [0, 0];
/**
 * Une face de la glace, tronc de cône droit de (x0, r0) à (x1, r1), du côté (sideX, sideR) ; `side` : -1 à la poupe. En uv, la place du point
 * dans l'arche, pour que le découpage reste fixe quand la glace fond. Trois façons, toutes justes en tout point d'une facette :
 * - `plane` : les deux coordonnées du plan perpendiculaire à l'axe ;
 * - une feuille : le cône déroulé à plat, voir `unrolledCone` ;
 * - un rayon : cylindre, le tour à ce rayon et la place le long de l'axe.
 */
export function fillIceFace(b: Builder, side: 1 | -1, x0: number, r0: number, x1: number, r1: number, sideX: number, sideR: number, columns: number, paper: 'plane' | Sheet | number = 'plane'): void {
  const length = Math.hypot(x1 - x0, r1 - r0), start = b.count;
  let nx = -(r1 - r0) / length, nr = (x1 - x0) / length;
  if (nx * sideX + nr * sideR < 0) { nx = -nx; nr = -nr; }
  for (let row = 0; row < 2; row++) for (let c = 0; c <= columns; c++) {
    const angle = 2 * Math.PI * c / columns, y = -Math.cos(angle), z = Math.sin(angle), x = side * (row ? x1 : x0), r = row ? r1 : r0;
    at[0] = x; at[1] = y * r; at[2] = z * r;
    facing[0] = side * nx; facing[1] = y * nr; facing[2] = z * nr;
    if (paper === 'plane') { drawn[0] = at[1]; drawn[1] = at[2]; } else if (typeof paper === 'object') {
      const turn = (angle - Math.PI) * paper.turn;
      drawn[0] = r * paper.reach * Math.sin(turn); drawn[1] = r * paper.reach * Math.cos(turn) - paper.origin;
    } else { drawn[0] = angle * paper; drawn[1] = x; }
    b.vertex(at, facing, drawn);
  }
  b.grid(start, 1, columns);
}

const ROOT3 = Math.sqrt(3);
/** Directions des six côtés d'un hexagone, dans le sens direct. */
const SIDES: readonly Point[] = Array.from({ length: 6 }, (_, k) => [Math.cos(k * 60 * DEG), Math.sin(k * 60 * DEG)]);
const hexagon = ([y, z]: Point, half: number): Point[] => SIDES.map((_, k) => { const a = (60 * k - 30) * DEG, r = 2 * half / ROOT3; return [y + r * Math.cos(a), z + r * Math.sin(a)]; });
/** Distance d'un point au centre, comptée en demi-largeur : le plus grand écart vers un côté. */
const span = (p: Point, c: Point): number => Math.max(...SIDES.map(([a, b]) => (p[0] - c[0]) * a + (p[1] - c[1]) * b));
/** Centres d'un pavage de largeur `w`, dont un à l'origine, à moins de `reach` de `around`. */
function lattice(w: number, reach: number, around: Point = [0, 0]): Point[] {
  const list: Point[] = [], row = w * ROOT3 / 2, rows = Math.ceil(reach / row), columns = Math.ceil(reach / w) + 1;
  const j0 = Math.round(around[1] / row);
  for (let j = j0 - rows; j <= j0 + rows; j++) {
    const shift = j & 1 ? w / 2 : 0, i0 = Math.round((around[0] - shift) / w);
    for (let i = i0 - columns; i <= i0 + columns; i++) { const p: Point = [i * w + shift, j * row]; if (Math.hypot(p[0] - around[0], p[1] - around[1]) <= reach) list.push(p); }
  }
  return list;
}
function clip(points: readonly Point[], center: Point, half: number): readonly Point[] {
  for (const [a, b] of SIDES) {
    const out = (p: Point): number => (p[0] - center[0]) * a + (p[1] - center[1]) * b - half;
    points = points.flatMap((p, i) => { const q = points[(i + 1) % points.length], u = out(p), v = out(q), t = u / (u - v); return [...(u <= 0 ? [p] : []), ...(u * v < 0 ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] as const] : [])]; });
  }
  return points;
}

export interface Bench { readonly center: Point; /** Hauteur (m), et celle où les blocs déjà enlevés ont ramené la moitié de l'hexagone, ou null. */ readonly height: number; readonly lowered: number | null }

/** Couronnes que le bord de la face découvre en reculant : en nombre fixe, pour que l'arche ait les mêmes pièces quelles que soient ses cotes. */
const CROWNS = 3;
/**
 * Partage les gradins selon le rayon de face qu'il leur faut : ceux de la face du départ, puis, couronne par couronne, ceux que le bord
 * découvre en reculant. `first` : rayon du départ ; `last` : le plus grand à garnir. Chaque groupe porte le rayon où il tient en entier.
 */
export function benchCrowns(benches: readonly Bench[], width: number, margin: number, first: number, last: number): { readonly rim: number; readonly benches: readonly Bench[] }[] {
  const groups = Array.from({ length: CROWNS + 1 }, (_, k): { rim: number; benches: Bench[] } => ({ rim: first + (last - first) * k / CROWNS, benches: [] }));
  for (const bench of benches) { const need = Math.hypot(...bench.center) + width / ROOT3 + margin; groups.find(({ rim }) => need <= rim)?.benches.push(bench); }
  return groups;
}

export interface BenchPlan {
  readonly width: number; readonly block: number;
  /** Les hexagones entiers compris entre ces deux rayons, à un bloc près. */
  readonly inner: number; readonly outer: number;
  /** Ordre de symétrie : les secteurs se taillent pareillement, pour ne pas déséquilibrer l'arche. */
  readonly sectors: number;
  readonly levels: number; readonly working: number;
}
/** Hauteur de chaque hexagone : une rampe de gradins par secteur, qui tourne en s'éloignant de l'axe. */
export function planBenches({ width, block, inner, outer, sectors, levels, working }: BenchPlan): Bench[] {
  const corner = width / ROOT3, height = block;
  return lattice(width, outer).filter(([y, z]) => { const r = Math.hypot(y, z); return r - corner >= inner + block && r + corner <= outer - block; }).map((center) => {
    const r = Math.hypot(...center), turn = (Math.atan2(center[1], center[0]) / (2 * Math.PI) + 1) * sectors + r / width / 2, step = (turn % 1) * levels, level = Math.floor(step);
    return { center, height: height * (level + 1) / levels, lowered: step - level < working ? height * (level + 1 / 2) / levels : null };
  });
}

/** Ce dont le pied d'un gradin s'enfonce dans la face (m) : il y tient, au lieu d'y être posé au ras. */
const FOOTING = 1;
/** `joint` : jour entre deux hexagones (0 : aucun) ; `blocks` : montre les blocs enlevés. */
export function fillBenches(b: Builder, benches: readonly Bench[], width: number, block: number, joint: number, blocks: boolean): void {
  const half = (width - joint) / 2, layout = blocks ? blockLayout(width, block, half) : [];
  let walls = 0;
  const top = (points: readonly Point[], x: number): void => { b.polygon(points.map(([y, z]): Vec3 => [x, y, z]), [1, 0, 0], points); };
  // Les flancs prennent leurs coordonnées de matière au milieu d'un grand hexagone : aucun joint. Huit places se relaient, toutes proches de
  // l'origine : plus loin, la simple précision n'y distinguerait plus le givre.
  const wall = (p: Point, q: Point, [a, c]: Point, low: number, high: number): void => {
    const u = width * (walls++ % 8), side = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2;
    b.polygon([[low, ...p], [low, ...q], [high, ...q], [high, ...p]], [0, a, c], [[u - side, low], [u + side, low], [u + side, high], [u - side, high]]);
  };
  for (const { center, height, lowered } of benches) {
    if (lowered === null || !blocks) {
      const outline = hexagon(center, half), level = lowered === null ? height : (height + lowered) / 2;
      top(outline, level);
      SIDES.forEach((side, k) => wall(outline[k], outline[(k + 1) % 6], side, -FOOTING, level));
      continue;
    }
    // Le front de taille passe par le milieu, en travers du secteur : d'un côté les blocs sont enlevés.
    const [cy, cz] = center, heightAt = ([y, z]: Point): number => (z * cy - y * cz > 0 ? lowered : height);
    for (const { outline, middle, edges } of layout) {
      const level = heightAt(middle), placed = outline.map(([y, z]): Point => [y + cy, z + cz]);
      top(placed, level);
      edges.forEach(({ side, beyond }, k) => { const low = beyond ? heightAt(beyond) : -FOOTING; if (low < level) wall(placed[k], placed[(k + 1) % placed.length], side, low, level); });
    }
  }
}
/** Les blocs d'un grand hexagone centré en 0, rognés à son bord. Le pavage des blocs s'y pose toujours de même : on ne le taille qu'une fois. */
function blockLayout(width: number, block: number, half: number): { readonly outline: readonly Point[]; readonly middle: Point; /** Côtés : leur normale, et le bloc voisin, ou null au bord. */ readonly edges: readonly { readonly side: Point; readonly beyond: Point | null }[] }[] {
  return lattice(block, width / ROOT3 + block).flatMap((middle) => {
    const outline = clip(hexagon(middle, block / 2), [0, 0], half);
    if (outline.length < 3) return [];
    return [{ outline, middle, edges: outline.map((p, k) => {
      const q = outline[(k + 1) % outline.length], halfway: Point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], onRim = span(halfway, [0, 0]) > half - block * EDGE, from: Point = onRim ? [0, 0] : middle;
      const side = SIDES.reduce((best, s) => ((halfway[0] - from[0]) * (s[0] - best[0]) + (halfway[1] - from[1]) * (s[1] - best[1]) > 0 ? s : best));
      return { side, beyond: onRim ? null : [middle[0] + side[0] * block, middle[1] + side[1] * block] as const };
    }) }];
  });
}
/** Un côté à moins de cette part d'un bloc du bord est sur le bord. */
const EDGE = 1e-4;

/** Mains courantes au bord des gradins, près de l'œil : cotes (m). */
export interface RailPlan { readonly height: number; readonly inset: number; readonly spacing: number; readonly radius: number; /** Distance de l'œil où l'on cesse d'en poser. */ readonly reach: number }
/** Nombre d'exemplaires à réserver : deux lisses par côté sur l'hexagone de l'œil et ses six voisins, et les poteaux à portée. */
export const mostRails = ({ spacing, reach }: RailPlan): number => 7 * 6 * 2 + 6 * Math.ceil(2 * reach / spacing + 1) * 2;
/**
 * Pose les mains courantes autour de l'œil (x compté depuis la face, y, z), au bord des hexagones entiers. Tourne à chaque image : rien n'est
 * alloué. Le maillage est un cylindre de un mètre le long de x, de rayon un. `face` : place de la face le long de l'axe.
 */
export function createRails(benches: readonly Bench[], width: number, joint: number, { height, inset, spacing, radius, reach }: RailPlan): (out: InstanceWriter, face: number, x: number, y: number, z: number) => void {
  const row = width * ROOT3 / 2, heights = new Map(benches.filter((b) => b.lowered === null).map(({ center: [y, z], height: h }) => [key(Math.round(2 * y / width), Math.round(z / row)), h])), apothem = (width - joint) / 2 - inset, half = apothem / ROOT3;
  return (out, face, x, y, z) => {
    if (Math.abs(x) > reach + 2 * width) return;
    const middle = Math.round(z / row);
    for (let j = middle - 1; j <= middle + 1; j++) {
      const near = 2 * Math.round((y / width - (j & 1) / 2)) + (j & 1);
      for (let i = near - 2; i <= near + 2; i += 2) {
        const h = heights.get(key(i, j));
        if (h === undefined) continue;
        for (let k = 0; k < 6; k++) {
          // Le côté k : normale (a, b) dans le plan, direction (-b, a).
          const a = SIDES[k][0], b = SIDES[k][1], cy = i * width / 2 + a * apothem, cz = j * row + b * apothem, along = (z - cz) * a - (y - cy) * b, away = (y - cy) * a + (z - cz) * b, rest = reach * reach - (x - h) * (x - h) - away * away;
          if (rest <= 0) continue;
          const span = Math.sqrt(rest), from = Math.max(-half, along - span), to = Math.min(half, along + span);
          if (from >= to) continue;
          // Rotation qui mène l'axe x du cylindre sur la direction du côté.
          const turn = Math.atan2(a, -b) / 2, c = Math.SQRT1_2 * Math.cos(turn), s = Math.SQRT1_2 * Math.sin(turn);
          for (let rail = 1; rail <= 2; rail++) out.add(face + h + height * rail / 2, cy + b * half, cz - a * half, c, c, s, -s, 2 * half, radius, radius);
          for (let n = Math.ceil(from / spacing); n <= Math.floor(to / spacing); n++) out.add(face + h, cy - b * n * spacing, cz + a * n * spacing, 0, 0, 0, 1, height, radius, radius);
        }
      }
    }
  };
}
const key = (i: number, j: number): number => (i + KEY_SIDE / 2) * KEY_SIDE + j;
const KEY_SIDE = 2 ** 8 * 8;

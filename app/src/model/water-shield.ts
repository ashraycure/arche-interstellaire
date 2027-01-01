// Le bouclier d'eau : deux cônes minces, divisés en secteurs, et les fentes par où passent les haubans de la corolle.
import type { Vec3 } from '../app/contracts.ts';
import type { Builder } from './mesh.ts';
import { DEG, lerp } from './math.ts';
import { polarPoint } from './frames.ts';

type Pair = readonly [number, number];
/** Un cône, de son bout libre (`s` = 0) à son attache au bord du corps : x compté depuis le centre, vers la poupe ou la proue. */
export interface ShieldCone {
  readonly free: Pair; readonly attach: Pair;
  readonly length: number;
  /** Distance au bout libre jusqu'où vont les fentes, 0 s'il n'y en a pas. */
  readonly slit: number;
  /** Normale de la face tournée vers les moteurs : (x, r). */
  readonly engineSide: Pair;
}
export const alongCone = ({ free, attach, length }: ShieldCone, s: number): Pair => [lerp(free[0], attach[0], s / length), lerp(free[1], attach[1], s / length)];

/**
 * Jusqu'où fendre un cône pour laisser passer des haubans tendus de `tip`, sur l'axe, à des points d'attache (x, r), tous dans le plan du
 * milieu d'un vide entre deux pétales. Distance au bout libre du plus lointain passage, 0 s'il n'y en a aucun.
 */
export function slitLength({ free, attach, length }: Omit<ShieldCone, 'slit'>, tip: number, attachments: readonly Pair[]): number {
  let longest = 0;
  for (const [x, r] of attachments) {
    // free + a (attach - free) = tip + b (point - tip)
    const ax = attach[0] - free[0], ar = attach[1] - free[1], bx = x - tip, br = r, det = ar * bx - ax * br, ox = tip - free[0], or = -free[1];
    const a = (bx * or - br * ox) / det, b = (ax * or - ar * ox) / det;
    if (a > 0 && a < 1 && b > 0 && b < 1) longest = Math.max(longest, a * length);
  }
  return longest;
}

export interface ShieldDrawing {
  /** Nombre de secteurs : un par faisceau de haubans, le premier joint à la longitude 0. */
  readonly sectors: number;
  /** Largeur d'une fente, et côté d'un caisson (m). */
  readonly slitWidth: number; readonly panel: number;
  /** Caissons dans la hauteur d'une couronne. */
  readonly bandPanels: number;
}
/** Demi-angle d'une fente (degrés) à ce rayon. */
export const slitAngle = (width: number, r: number): number => Math.asin(Math.min(1, width / 2 / r)) / DEG;

/**
 * Une face d'un cône, du bout libre à `until`. `offset` : écart (m) le long de la normale, qui sépare les deux faces. Les couronnes et les
 * caissons se comptent depuis le bout libre : ils restent en place quand le bouclier se vide. uv : un caisson entier tous les `panel`.
 */
export function fillShieldFace(b: Builder, cone: ShieldCone, mirrored: 1 | -1, until: number, engines: boolean, offset: number, columns: number, { sectors, slitWidth, panel, bandPanels }: ShieldDrawing): void {
  const { length, slit, engineSide } = cone, facing = engines ? 1 : -1, nx = engineSide[0] * facing, nr = engineSide[1] * facing;
  const bands = Math.max(1, Math.round(length / (panel * bandPanels))), band = length / bands, rows = Math.max(1, Math.round(band / panel)), each = Math.max(1, Math.ceil(columns / sectors));
  const cuts = [...new Set([...Array.from({ length: bands + 1 }, (_, k) => k * band), slit, until])].filter((s) => s <= until).sort((p, q) => p - q);
  for (let k = 0; k + 1 < cuts.length; k++) {
    const s0 = cuts[k], s1 = cuts[k + 1], middle = alongCone(cone, (Math.floor((s0 + s1) / 2 / band) + 0.5) * band)[1];
    if (s1 - s0 < THIN) continue;
    const around = sectors * Math.max(1, Math.round(2 * Math.PI * middle / sectors / panel));
    for (let sector = 0; sector < sectors; sector++) {
      const start = b.count;
      for (const s of [s0, s1]) {
        const [x, r] = alongCone(cone, s), open = s1 <= slit ? slitAngle(slitWidth, r) : 0;
        for (let c = 0; c <= each; c++) {
          const lon = lerp(sector * 360 / sectors + open, (sector + 1) * 360 / sectors - open, c / each), [px, y, z] = polarPoint(x + nx * offset, r + nr * offset, lon), [, ny, nz] = polarPoint(0, nr, lon);
          b.vertex([mirrored * px, y, z], [mirrored * nx, ny, nz], [lon / 360 * around * panel, s / band * rows * panel]);
        }
      }
      b.grid(start, 1, each);
    }
  }
}
/** Bande trop mince pour un maillage (m). */
const THIN = 1e-3;

/**
 * Nervures d'un secteur, en segments droits : bord libre, attache, lèvres et fond de la fente, joint avec le secteur voisin. `radius` : le
 * leur. Leur nombre ne change pas quand le bouclier se vide : ce qui n'a plus de longueur s'y réduit à presque rien.
 */
export function shieldRibs(cone: ShieldCone, mirrored: 1 | -1, until: number, radius: number, { sectors, slitWidth }: ShieldDrawing): (readonly [Vec3, Vec3])[] {
  const list: (readonly [Vec3, Vec3])[] = [], { slit, free, attach } = cone, step = 360 / sectors, rim = until - 2 * radius; // l'attache est en retrait du bord, pour garder le jeu avec le corps
  if (rim <= 0) return list;
  const at = (s: number, lon: number): Vec3 => { const [x, r] = alongCone(cone, s); return polarPoint(mirrored * x, r, lon); }, opening = (s: number): number => slitAngle(slitWidth, alongCone(cone, s)[1]);
  /** Un arc : l'écart entre la corde et le cercle reste sous la moitié du rayon de la nervure. `full` : rayon de l'arc entier, qui fixe le nombre de segments. */
  const arc = (s: number, open: number, full: number): void => {
    const pieces = Math.ceil(step * DEG / (2 * Math.acos(1 - radius / 2 / full)));
    for (let k = 0; k < pieces; k++) list.push([at(s, lerp(open, step - open, k / pieces)), at(s, lerp(open, step - open, (k + 1) / pieces))]);
  };
  const end = Math.min(slit, rim);
  arc(0, slit > 0 ? opening(0) : 0, free[1]);
  arc(rim, 0, attach[1]);
  if (slit > 0) list.push([at(0, opening(0)), at(end, opening(end))], [at(0, -opening(0)), at(end, -opening(end))], [at(end, -opening(end)), at(end, opening(end))]);
  list.push([at(Math.min(end, rim - THIN), 0), at(rim, 0)]);
  return list;
}

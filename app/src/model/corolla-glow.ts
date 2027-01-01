// La lueur de la corolle allumée : ce qu'en reçoit un point, avec l'ombre du bouclier d'eau, du corps et des pétales. Éclairements en part de
// celui que la face des moteurs émet (1 : autant que la face elle-même). Référence de render/materials/exterior-light.ts. Groupe « ciel ».
//
// La corolle a beaucoup de pétales : on la tient pour ronde, et l'on moyenne autour de l'axe. Il reste une table à deux entrées, calculée une
// fois, dont les bords épousent les surfaces : entre le cône et la face des moteurs d'une part, derrière les pétales d'autre part. Une surface
// n'y lit jamais la lumière de l'autre côté d'une paroi. Elle vaut pour la corolle à la poupe ; à la proue, c'est son image dans un miroir.
import type { Vec3 } from '../app/contracts.ts';
import { addScaled, clamp, dot, lerp, scale, sub } from './math.ts';
import { pointIn, radial, type LocalFrame } from './frames.ts';
import type { Flip } from './flip.ts';
import type { Geometry } from './geometry.ts';

/** Points de la table : le long de l'axe ; du cône à la face des moteurs ; du dos des pétales vers la jupe. */
const COLUMNS = 40, INNER_ROWS = 12, OUTER_ROWS = 6, ROWS = INNER_ROWS + OUTER_ROWS;
/** Carreaux d'un pétale, en travers et en long ; longitudes moyennées entre le milieu d'un pétale et le milieu du vide voisin. */
const ACROSS = 6, ALONG = 16, TURNS = 3;
/** Carreaux serrés vers le petit bord, où le cône est tout proche : rang à cette puissance. */
const TIGHTENING = 1.5;
/** Plus près du petit bord que cette part de la longueur d'un pétale, on lit la table à cette distance : dans le coin que font le cône et les pétales, l'éclairement ne dépend que de l'angle. */
const CORNER = 1 / 12;
/** Décalage d'un point le long de sa normale (m), pour savoir de quel côté d'une paroi est la surface ; plus que l'épaisseur d'un pétale n'est pas utile. */
const LIFT = 5;
/** Une paroi ne fait pas d'ombre à un point plus proche d'elle que cela, en mètres. */
const CLOSE = 0.1;

/** Un tronc de cône autour de l'axe. */
interface Shell { readonly x0: number; readonly r0: number; readonly x1: number; readonly r1: number }

export function createCorollaGlow({ size }: Geometry, flip: Flip) {
  const attach = flip.corolla(0).x, petals: readonly LocalFrame[] = Array.from({ length: size.petalCount }, (_, k) => flip.petalFrame(k, 0)), spacing = 360 / size.petalCount;
  /** Étendue de la table le long de l'axe : de la pointe du mât au petit bord des pétales. */
  const from = -Math.abs(size.sternTip), to = attach, nearest = size.petalLength * CORNER, stepX = (to - nearest - from) / (COLUMNS - 1), root = flip.corolla(0).r;
  /** Pentes, en mètres d'écart à l'axe par mètre vers l'arrière : pétales, cône, jupe. Profondeur de la région derrière les pétales. */
  const petalSlope = Math.tan(size.petalAngle), coneSlope = (size.coneRadius - size.corollaRadius) / (to - size.coneX), skirtSlope = (size.skirtRadius - size.corollaRadius) / (to - size.skirtX), depth = size.skirtRadius - size.corollaRadius;
  /** Normale du dos d'un pétale : vers la proue, et en s'éloignant de l'axe. */
  const back = [Math.sin(size.petalAngle), Math.cos(size.petalAngle)] as const;
  const lowAt = (behind: number): number => (to - behind > size.coneX ? size.corollaRadius + coneSlope * behind : 0), highAt = (behind: number): number => root + petalSlope * behind;
  const shells: readonly Shell[] = [
    { x0: attach, r0: size.corollaRadius, x1: size.coneX, r1: size.coneRadius }, { x0: attach, r0: size.corollaRadius, x1: size.skirtX, r1: size.skirtRadius },
    { x0: -size.halfLength, r0: size.radius, x1: size.halfLength, r1: size.radius },
  ];

  /** Le segment p → q, long de `reach`, est-il coupé par ce cône, ailleurs qu'à ses bouts ? */
  function crossesShell(p: Vec3, d: Vec3, reach: number, { x0, r0, x1, r1 }: Shell): boolean {
    const k = (r1 - r0) / (x1 - x0), base = r0 + k * (p[0] - x0), slope = k * d[0];
    const a = d[1] * d[1] + d[2] * d[2] - slope * slope, b = p[1] * d[1] + p[2] * d[2] - base * slope, c = p[1] * p[1] + p[2] * p[2] - base * base, disc = b * b - a * c;
    if (disc <= 0 || Math.abs(a) < 1e-12) return false;
    const root = Math.sqrt(disc);
    for (const t of [(-b - root) / a, (-b + root) / a]) {
      const x = p[0] + t * d[0];
      if (t > CLOSE && t < reach - 1 && (x - x0) * (x - x1) < 0 && base + slope * t > 0) return true;
    }
    return false;
  }
  function crossesPetal(p: Vec3, d: Vec3, reach: number, frame: LocalFrame): boolean {
    const along = dot(d, frame.Z);
    if (Math.abs(along) < 1e-9) return false;
    const t = dot(sub(frame.position, p), frame.Z) / along;
    if (t <= CLOSE || t >= reach - 1) return false;
    const hit = sub(addScaled(p, d, t), frame.position), y = dot(hit, frame.Y);
    return y > 0 && y < size.petalLength && Math.abs(dot(hit, frame.X)) < lerp(size.petalInner, size.petalOuter, y / size.petalLength);
  }
  /** Carreaux de la face des moteurs : centre, normale, aire. */
  const tiles = petals.flatMap((frame) => Array.from({ length: ACROSS * ALONG }, (_, k) => {
    const row = k % ALONG, near = (row / ALONG) ** TIGHTENING, far = ((row + 1) / ALONG) ** TIGHTENING, y = (near + far) / 2 * size.petalLength;
    const half = lerp(size.petalInner, size.petalOuter, y / size.petalLength), x = half * ((2 * Math.floor(k / ALONG) + 1) / ACROSS - 1);
    return { center: pointIn(frame, [x, y, 0]), normal: frame.Z, area: 2 * half / ACROSS * (far - near) * size.petalLength };
  }));

  // Les mêmes carreaux et les mêmes pétales, en nombres à la suite : la table se calcule au chargement, et rien ne doit s'y allouer.
  const flat = Float64Array.from(tiles.flatMap(({ center, normal, area }) => [...center, ...normal, area])), TILE = 7;
  const planes = Float64Array.from(petals.flatMap(({ position, X, Y, Z }) => [...position, ...X, ...Y, ...Z])), PLANE = planes.length / petals.length;
  const cones = Float64Array.from(shells.flatMap(({ x0, r0, x1, r1 }) => [x0, x1, r0 - (r1 - r0) / (x1 - x0) * x0, (r1 - r0) / (x1 - x0)])), CONE = 4;
  /** `crossesShell` et `crossesPetal`, pour le segment qui part de p dans la direction d. `inside` : devant la face des moteurs, seul le cône s'interpose. */
  function hidden(px: number, py: number, pz: number, dx: number, dy: number, dz: number, reach: number, inside: boolean): boolean {
    for (let k = 0; k < (inside ? CONE : cones.length); k += CONE) {
      const x0 = cones[k], x1 = cones[k + 1], slope = cones[k + 3], base = cones[k + 2] + slope * px, rise = slope * dx;
      const a = dy * dy + dz * dz - rise * rise, b = py * dy + pz * dz - base * rise, disc = b * b - a * (py * py + pz * pz - base * base);
      if (disc <= 0 || Math.abs(a) < 1e-12) continue;
      const root = Math.sqrt(disc);
      for (let sign = -1; sign <= 1; sign += 2) {
        const t = (-b + sign * root) / a, x = px + t * dx;
        if (t > CLOSE && t < reach - 1 && (x - x0) * (x - x1) < 0 && base + rise * t > 0) return true;
      }
    }
    if (inside) return false;
    for (let k = 0; k < planes.length; k += PLANE) {
      const ox = px - planes[k], oy = py - planes[k + 1], oz = pz - planes[k + 2], along = dx * planes[k + 9] + dy * planes[k + 10] + dz * planes[k + 11];
      const t = -(ox * planes[k + 9] + oy * planes[k + 10] + oz * planes[k + 11]) / along;
      if (!(t > CLOSE && t < reach - 1)) continue;
      const hx = ox + t * dx, hy = oy + t * dy, hz = oz + t * dz, y = hx * planes[k + 6] + hy * planes[k + 7] + hz * planes[k + 8];
      if (y > 0 && y < size.petalLength && Math.abs(hx * planes[k + 3] + hy * planes[k + 4] + hz * planes[k + 5]) < lerp(size.petalInner, size.petalOuter, y / size.petalLength)) return true;
    }
    return false;
  }
  /** En un point (x, r) : flux reçu de toutes les directions, et sa somme vectorielle le long de l'axe et en s'en éloignant ; écrits dans `out`, à partir de `at`. */
  function gather(x: number, r: number, inside: boolean, out: Float32Array, at: number): void {
    let total = 0, along = 0, outward = 0;
    for (let turn = 0; turn < TURNS; turn++) {
      const [, uy, uz] = radial(flip.petalLongitude(0) + spacing / 2 * turn / (TURNS - 1)), py = r * uy, pz = r * uz, weight = turn % (TURNS - 1) ? 2 : 1;
      for (let k = 0; k < flat.length; k += TILE) {
        const ox = flat[k] - x, oy = flat[k + 1] - py, oz = flat[k + 2] - pz, facing = -(ox * flat[k + 3] + oy * flat[k + 4] + oz * flat[k + 5]);
        if (facing <= 0) continue;
        const d2 = ox * ox + oy * oy + oz * oz, d = Math.sqrt(d2), dx = ox / d, dy = oy / d, dz = oz / d;
        if (hidden(x, py, pz, dx, dy, dz, d, inside)) continue;
        // Un carreau tout proche n'est plus un point : son éclat est borné par l'angle qu'il occupe.
        const flux = weight * facing / d * flat[k + 6] / (Math.PI * d2 + flat[k + 6]);
        total += flux; along += flux * dx; outward += flux * (dy * uy + dz * uz);
      }
    }
    const share = 1 / (2 * (TURNS - 1));
    out[at] = total * share; out[at + 1] = along * share; out[at + 2] = outward * share;
  }

  let cells: Float32Array | null = null;
  /** La table, par rangées : flux total, somme le long de l'axe, somme vers le dehors, et rien. Calculée à la première demande. */
  const table = (): Float32Array => {
    if (cells) return cells;
    cells = new Float32Array(4 * COLUMNS * ROWS);
    for (let i = 0; i < COLUMNS; i++) {
      // Un peu en retrait des parois : juste à la surface, un point serait des deux côtés.
      const x = from + i * stepX, behind = to - x, low = lowAt(behind), high = highAt(behind);
      for (let j = 0; j < ROWS; j++) {
        const r = j < INNER_ROWS ? lerp(Math.min(low + 1, high), Math.max(high - 1, low), j / (INNER_ROWS - 1)) : high + 1 + depth * (j - INNER_ROWS) / (OUTER_ROWS - 1);
        gather(x, Math.max(r, 1), j < INNER_ROWS, cells, 4 * (j * COLUMNS + i));
      }
    }
    return cells;
  };

  /**
   * Éclairement d'une surface d'après ce que la table donne en ce point : la source est remplacée par une calotte de même flux et de même
   * concentration. `total` : flux ; `mean` : sa somme vectorielle ; `cos` : angle entre la surface et cette somme.
   */
  function capIrradiance(total: number, mean: number, cos: number): number {
    const spread = clamp(2 * mean / Math.max(total, 1e-9) - 1, 0, 1), edge = Math.max(Math.sqrt(1 - spread * spread), 1e-3);
    return mean * (cos >= edge ? cos : cos > -edge ? (cos + edge) ** 2 / (4 * edge) : 0);
  }
  /** Éclairement d'une surface à l'arrêt dans le référentiel fixe. `side` : -1 si la corolle est à la poupe, 1 à la proue. */
  function irradiance(point: Vec3, normal: Vec3, side: 1 | -1 = -1): number {
    const r = Math.max(Math.hypot(point[1], point[2]), 1), nx = -side * normal[0], nr = (normal[1] * point[1] + normal[2] * point[2]) / r;
    const behind = to - (-side * point[0] + LIFT * nx), lifted = r + LIFT * nr, low = lowAt(behind), high = highAt(behind), outside = lifted > high;
    // Devant le petit bord, dans le cône, ou devant la jupe : rien.
    if (behind <= 0 || behind > to - from || lifted < low || (outside && lifted > root + skirtSlope * behind)) return 0;
    const row = outside ? INNER_ROWS + (OUTER_ROWS - 1) * clamp((lifted - high) / depth, 0, 1) : (INNER_ROWS - 1) * clamp((lifted - low) / (high - low), 0, 1);
    const data = table(), u = (to - Math.max(behind, nearest) - from) / stepX, i = Math.min(COLUMNS - 2, Math.floor(u)), j = Math.min(ROWS - 2, Math.floor(row)), s = u - i, t = row - j;
    const at = (k: number): number => lerp(lerp(data[4 * (j * COLUMNS + i) + k], data[4 * (j * COLUMNS + i + 1) + k], s), lerp(data[4 * ((j + 1) * COLUMNS + i) + k], data[4 * ((j + 1) * COLUMNS + i + 1) + k], s), t);
    const along = at(1), out = at(2), mean = Math.hypot(along, out);
    // Derrière les pétales, toute la lumière vient d'entre eux : leur dos, et ce qui regarde comme lui, n'en reçoit pas.
    const gate = outside ? clamp(-2 * (nx * back[0] + nr * back[1]), 0, 1) : 1;
    return gate * capIrradiance(at(0), mean, (nx * along + nr * out) / Math.max(mean, 1e-9));
  }
  return { table, irradiance, direct: directIrradiance, columns: COLUMNS, rows: ROWS, innerRows: INNER_ROWS, from, to, root, lift: LIFT, nearest, petalSlope, coneSlope, skirtSlope, depth, back, coneEnd: to - size.coneX, coneRoot: size.corollaRadius };

  /** Éclairement calculé carreau par carreau, sans la table ni l'hypothèse d'une corolle ronde : pour juger les deux. */
  function directIrradiance(point: Vec3, normal: Vec3): number {
    let sum = 0;
    for (const tile of tiles) {
      const offset = sub(tile.center, point), d2 = dot(offset, offset), d = Math.sqrt(d2), direction = scale(offset, 1 / d), cos = -dot(direction, tile.normal), facing = dot(direction, normal);
      if (cos <= 0 || facing <= 0 || shells.some((shell) => crossesShell(point, direction, d, shell)) || petals.some((petal) => crossesPetal(point, direction, d, petal))) continue;
      sum += cos * facing * tile.area / (Math.PI * d2 + tile.area);
    }
    return sum;
  }
}
export type CorollaGlow = ReturnType<typeof createCorollaGlow>;

// Distance au plus proche obstacle et région d'un point : règle la vitesse du vol libre et garde les trajets hors des parois.
import type { ArkState, Frame, Vec3 } from '../app/contracts.ts';
import { DEG, distance, lerp, wrapDegrees } from './math.ts';
import { convertFrame, toPolar } from './frames.ts';
import type { Flip } from './flip.ts';
import type { Geometry } from './geometry.ts';
import type { Ice } from './ice.ts';
import type { HullSurface } from './hull-surface.ts';
import type { ProfilePoint } from './mesh.ts';
import type { MastProfile } from './parts/mast-shapes.ts';

/** `habitat` : volume d'air ; `tunnel` : col, entre les deux creux ; `wall` : dans l'épaisseur du corps ; `outside` : l'espace. */
export type Region = 'habitat' | 'tunnel' | 'wall' | 'outside';
type Point = readonly [number, number];
type Segment = readonly [Point, Point];

const PROFILE_STRIDE = 20, SOURCE_SEGMENTS = 8, MAST_SEGMENTS = 16;
/** Écart (m) admis entre un fond et ses segments : moins que la distance de garde de la caméra. */
const CHORD = 1;
/** États gardés en mémoire pour les pièces qui bougent. */
const REMEMBERED = 8;
/** Jamais moins, pour que la vitesse ne tombe pas à zéro. */
const CLOSEST = 0.05;
/** Silhouette : sphère qui entoure le buste. */
const PERSON_RADIUS = 0.35;

/** Segments mis à plat, cinq nombres chacun : départ, vecteur, inverse du carré de la longueur. */
type Packed = Float64Array;
const pack = (segments: readonly Segment[]): Packed => Float64Array.from(segments.flatMap(([[x, r], [x1, r1]]) => [x, r, x1 - x, r1 - r, 1 / ((x1 - x) ** 2 + (r1 - r) ** 2 || 1)]));
/** Carré de la distance au plus proche segment, ou `best` s'il est plus petit. Appelée des milliers de fois par trajet de caméra. */
function nearestSquared(px: number, pr: number, s: Packed, best: number): number {
  for (let i = 0; i < s.length; i += 5) {
    const ox = px - s[i], or = pr - s[i + 1], dx = s[i + 2], dr = s[i + 3], raw = (ox * dx + or * dr) * s[i + 4], t = raw < 0 ? 0 : raw > 1 ? 1 : raw;
    const ex = ox - t * dx, er = or - t * dr, d = ex * ex + er * er;
    if (d < best) best = d;
  }
  return best;
}

/** Un profil réduit aux points qu'il faut pour que ses cordes ne s'en écartent pas de plus de `CHORD`. */
function thinned(profile: readonly ProfilePoint[]): ProfilePoint[] {
  const kept = [profile[0]];
  for (let i = 0; i + 1 < profile.length;) {
    let j = i + 1;
    const follows = (end: number): boolean => { const chord = pack([[[profile[i].x, profile[i].r], [profile[end].x, profile[end].r]]]); return profile.slice(i + 1, end).every((q) => nearestSquared(q.x, q.r, chord, Infinity) < CHORD ** 2); };
    while (j + 1 < profile.length && follows(j + 1)) j++;
    kept.push(profile[j]); i = j;
  }
  return kept;
}

/** `skin`, `spine` : la surface du corps et le profil du mât, tels que leurs pièces les dessinent. */
export function createObstacles(geometry: Geometry, ice: Ice, flip: Flip, skin: HullSurface, spine: MastProfile) {
  const { size, capAir, capAirAt, sourceRadius, terrainAltitude, settings, cellPoint, cell } = geometry;
  const L = size.halfLength;

  // Ce qui ne change pas avec l'état. Les fonds sont à part : le secteur ouvert les coupe aussi.
  const caps: Segment[] = [], core: Segment[] = [[[-size.neckHalf, size.neckRadius], [size.neckHalf, size.neckRadius]], [[-size.neckHalf, size.neckAirRadius], [size.neckHalf, size.neckAirRadius]],
    [[-size.hubHalf, size.hubInner], [size.hubHalf, size.hubInner]], [[-size.hubHalf, size.hubOuter], [size.hubHalf, size.hubOuter]]];
  for (const sign of [1, -1]) for (const profile of [thinned(skin.capProfile.slice(1)), capAir.filter((_, i) => i % PROFILE_STRIDE === 0 || i === capAir.length - 1)]) {
    for (let i = 0; i + 1 < profile.length; i++) caps.push([[sign * profile[i].x, profile[i].r], [sign * profile[i + 1].x, profile[i + 1].r]]);
  }
  for (let i = 0; i < SOURCE_SEGMENTS; i++) {
    const at = (k: number): Point => { const x = lerp(-size.sourceHalf, size.sourceHalf, k / SOURCE_SEGMENTS); return [x, sourceRadius(x)]; };
    core.push([at(i), at(i + 1)]);
  }
  for (const sign of [1, -1]) caps.push([[sign * skin.ledgeX, size.radius], [sign * skin.ledgeX, size.radius - skin.ledgeDepth]], [[sign * skin.ledgeX, size.radius - skin.ledgeDepth], [sign * skin.capProfile[1].x, skin.capProfile[1].r]]);
  const walls: Segment[] = [[[-skin.ledgeX, size.radius], [skin.ledgeX, size.radius]], [[-L, size.seaRadius], [L, size.seaRadius]]];
  // Le mât : ses tubes, puis ce qui en dépasse, colliers, boules des pointes, disques et bagues du palier.
  const { knots, sample, collars, collarHalf, collarLength, nodeRadius, bearing } = spine, middle = geometry.parameters.number('arche.position_palier'), mast: Segment[] = [];
  for (const sign of [1, -1]) {
    for (let bay = 0; bay + 1 < knots.length; bay++) {
      // Seule la longue travée est courbe.
      const pieces = bay === 2 ? MAST_SEGMENTS / 2 : 1, at = (k: number): Point => { const a = lerp(knots[bay].at, knots[bay + 1].at, k / pieces), { axis, tube } = sample(a, bay); return [sign * a, axis + tube]; };
      for (let i = 0; i < pieces; i++) mast.push([at(i), at(i + 1)]);
    }
    for (const c of collars) mast.push([[sign * (c.at - collarLength / 2), c.radius + collarHalf], [sign * (c.at + collarLength / 2), c.radius + collarHalf]]);
    const tip = sign * size.mastLength, far = sign * spine.reach, ring = middle + sign * bearing.ringAt, side = middle + sign * bearing.halfLength;
    mast.push([[tip, nodeRadius], [far, nodeRadius]], [[far, nodeRadius], [far, 0]], [[side, 0], [side, bearing.saddleTop]], [[middle, bearing.saddleTop], [side, bearing.saddleTop]], [[ring, bearing.ringRadius - bearing.ringThickness], [ring, bearing.ringTop]]);
  }
  const person = cellPoint(cell(settings.silhouetteCell), 0, 0, settings.silhouetteHeight / 2);

  /** Pièces fixes qui bougent avec l'état, en profil autour de l'axe. Les pétales comptent comme un cône plein. */
  function movingSegments(state: ArkState): Segment[] {
    const list: Segment[] = [], c = flip.corolla(state.flip), water = flip.waterShield(state.flip), attach = L + size.corollaClearance;
    list.push([[c.x, c.r], [c.x - size.petalLength * Math.cos(c.angle), c.r + size.petalLength * Math.sin(c.angle)]]);
    if (water.extent > 0) for (const [x, r] of [[size.coneX, size.coneRadius], [size.skirtX, size.skirtRadius]]) {
      // Comme la pièce : il se vide à partir de son attache, et son bout libre reste en place.
      const length = Math.abs(x) - L;
      list.push([[water.side * (attach + length * (1 - water.extent)), lerp(size.corollaRadius, r, 1 - water.extent)], [water.side * (attach + length), r]]);
    }
    const mass = ice.mass * (1 - state.ice), moved = flip.iceTransfer(state.flip);
    for (const [side, part] of [[1, 1 - moved], [-1, moved]]) {
      const { thickness, depth } = ice.shape(mass * part);
      if (thickness <= 0) continue;
      const edge = L + size.iceClearance, back: Point = [side * (edge - depth), ice.innerRadius(depth)], rim: Point = [side * edge, ice.base], front: Point = [side * (edge + thickness), ice.frontRadius(thickness)];
      list.push([back, rim], [rim, front], [front, [front[0], ice.bore]], [[front[0], ice.bore], [back[0], ice.bore]]);
    }
    return list;
  }
  const packed = { caps: pack(caps), core: pack(core), mast: pack(mast), walls: pack(walls) };
  /** Dernières pièces mobiles calculées : un trajet interroge des centaines de fois les mêmes états. */
  const recent = new Map<string, Packed>();
  function movingPacked(state: ArkState): Packed {
    const key = `${state.ice} ${state.flip}`, known = recent.get(key);
    if (known) return known;
    if (recent.size >= REMEMBERED) recent.delete(recent.keys().next().value!);
    const made = pack(movingSegments(state));
    recent.set(key, made);
    return made;
  }

  /** Le secteur ouvert laisse-t-il passer à cette longitude du corps ? margin : degrés gardés de chaque côté. */
  const inOpening = (lon: number, state: ArkState, margin = 0): boolean => state.opening.width > 0 && Math.abs(wrapDegrees(lon - state.opening.longitude)) < state.opening.width / 2 - margin;

  /** Où est un point, sans tenir compte du secteur ouvert ni des pièces fixes. Le même dans les deux repères. */
  function region(point: Vec3): Region {
    const { x, r } = toPolar(point), along = Math.abs(x);
    if (r >= size.radius || along >= L || (r >= size.neckRadius && along >= skin.faceAt(r))) return 'outside';
    if (r < size.neckRadius) return along < size.neckHalf ? 'tunnel' : 'outside';
    return r <= size.seaRadius && r >= size.neckAirRadius && along <= capAirAt(r).x ? 'habitat' : 'wall';
  }

  /** Distance approchée (m) au plus proche obstacle, jamais nulle. */
  function obstacleDistance(point: Vec3, frame: Frame, state: ArkState): number {
    const body = convertFrame(point, frame, 'body', state.rotation), q = toPolar(body);
    const use = (segments: Packed, from: number): number => nearestSquared(q.x, q.r, segments, from);
    let square = use(movingPacked(state), use(packed.mast, use(packed.core, Infinity)));
    const closed = !inOpening(q.lon, state);
    if (closed) square = use(packed.walls, use(packed.caps, square));
    let best = Math.sqrt(square);
    if (!closed) {
      // Dans l'ouverture, la paroi la plus proche est au bord du secteur.
      const edge = (state.opening.width / 2 - Math.abs(wrapDegrees(q.lon - state.opening.longitude))) * DEG;
      best = Math.min(best, Math.hypot(Math.sin(Math.min(edge, Math.PI / 2)) * q.r, Math.max(0, q.r - size.radius), Math.max(0, Math.abs(q.x) - L)));
    }
    if (region(body) === 'habitat') {
      if (!inOpening(q.lon, state)) best = Math.min(best, size.seaRadius - q.r - terrainAltitude(q.lon, q.x));
      best = Math.min(best, Math.abs(distance(body, person) - PERSON_RADIUS));
    }
    best = Math.min(best, Math.abs(distance(body, flip.spherePosition(state.flip)) - size.sphereRadius));
    return Math.max(best, CLOSEST);
  }

  /** Un trajet en ligne droite traverse-t-il la paroi du corps fermé ? Le secteur ouvert et le tunnel sont des passages. Pas de `step` mètres. */
  function crossesShell(from: Vec3, to: Vec3, frame: Frame, state: ArkState, step = 10): boolean {
    const n = Math.max(1, Math.ceil(distance(from, to) / step));
    for (let k = 0; k <= n; k++) {
      const p = convertFrame([lerp(from[0], to[0], k / n), lerp(from[1], to[1], k / n), lerp(from[2], to[2], k / n)], frame, 'body', state.rotation);
      if (region(p) === 'wall' && !inOpening(toPolar(p).lon, state)) return true;
    }
    return false;
  }

  return { region, inOpening, obstacleDistance, crossesShell, /** Face du corps côté espace, et rayon hors tout du mât : formules exactes, là où les segments n'ont que des cordes. */ hullFaceAt: skin.faceAt, mastOuterAt: spine.outerAt, mastReach: spine.reach };
}
export type Obstacles = ReturnType<typeof createObstacles>;

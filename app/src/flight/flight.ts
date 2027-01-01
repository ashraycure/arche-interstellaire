// Vol libre : des commandes → une caméra. Logique pure, sans page ni moteur ; les touches et la souris sont dans controls.ts.
import type { ArkState, Frame, Pose, Vec3 } from '../app/contracts.ts';
import {
  add, addScaled, type Ark, bodyToFixed, clamp, convertFrame, convertPose, cross, dot, length, normalize, polarPoint, poseBasis, radial, rotateAround, scale, toPolar,
} from '../model/index.ts';
import { allowedShare, createRoom, MARGIN } from '../tour/room.ts';

/** Réglages du pilotage. Vitesses en m/s, angles en radians. */
const RULE = {
  /** Vitesse par mètre de distance au plus proche obstacle, et bornes : près du sol on marche, au large on file. */
  perMetre: 0.6, slowest: { body: 1.5, fixed: 25 }, fastest: 9000,
  smoothing: 0.18, boost: 4, mouse: 0.0022, yaw: 1.2, pitch: 0.9, roll: 2.5,
  /** Œil au-dessus du sol, et distance gardée à une paroi, en mètres. */
  eye: 1.7, wall: 2,
  /** Temps que met la caméra à prendre ou quitter la rotation du corps, en secondes ; distance à la coque où un corps ouvert l'entraîne. */
  grip: 1.2, near: 1500,
  /** « Se déplacer » : un élan parcourt une part de la place libre, entre deux bornes en mètres ; part parcourue par seconde au clavier ; retard sur le geste. */
  stride: 0.3, strides: [0.6, 6000], keyStride: 1.1, strideLag: 0.14,
  /** Largeur d'un déplacement de côté d'une hauteur d'image, en parts de la place libre, et bornes en mètres. */
  sidestep: 2, sidesteps: [4, 20000] as const,
};
/** Commandes, chacune de -1 à 1 ; `look` : déplacement de la souris en pixels depuis le dernier appel. */
export interface FlightInput {
  readonly forward: number; readonly right: number; readonly rise: number; readonly yaw: number; readonly pitch: number;
  readonly look: readonly [number, number]; readonly boost: boolean; readonly factor: number;
  /** « Se déplacer » : élans donnés par la molette depuis le dernier appel, positifs vers l'avant. */
  readonly advance: number;
  /** « Se déplacer » : déplacement de côté, en hauteurs d'image (vers la droite, vers le bas : l'image suit la main). */
  readonly pan: readonly [number, number];
}
/** `ship` : piloter, avec une allure. `stroll` : se déplacer, par élans ; la caméra freine et s'arrête devant un obstacle, sans glisser. */
export type FlightMode = 'ship' | 'stroll';
export const REST: FlightInput = { forward: 0, right: 0, rise: 0, yaw: 0, pitch: 0, look: [0, 0], boost: false, factor: 1, advance: 0, pan: [0, 0] };

export interface Flight {
  /** Avance de `seconds` secondes. `state` : l'état du moment, rotation comprise. */
  update(seconds: number, input: FlightInput, state: ArkState): Pose;
  /** Allure atteinte, en m/s, dans le référentiel qui porte la caméra. */
  readonly speed: number;
  /** Référentiel qui porte la caméra. */
  readonly frame: Frame;
}

export function createFlight(ark: Ark, pose: Pose, state: ArkState, mode: FlightMode = 'ship'): Flight {
  const { size, sourceRadius, capAirAt, terrainAltitude } = ark.geometry;
  // La caméra est tenue dans le repère fixe et entraînée par le corps d'une part `grip` : entrer dans l'arche ou en sortir ne donne aucun à-coup.
  const start = convertPose(pose, 'fixed', state.rotation), basis = poseBasis(start);
  let position = start.position, forward = basis.forward, up = basis.up, velocity: Vec3 = [0, 0, 0], rotation = state.rotation, grip = pose.frame === 'body' ? 1 : 0;

  const roomAt = createRoom(ark), margin = Math.min(MARGIN, Math.max(roomAt(pose.position, pose.frame, state), 0.2) / 2);
  /** « Se déplacer » : ce qu'il reste à parcourir, en mètres, et arrêt contre un obstacle. */
  let pending: Vec3 = [0, 0, 0], resting = false;

  /** Avance par élans, tout droit, en freinant devant un obstacle. */
  function stride(seconds: number, { advance, forward: held, pan }: FlightInput, s: ArkState): void {
    const free = roomAt(position, 'fixed', s), reach = clamp(free, RULE.strides[0] / RULE.stride, RULE.strides[1] / RULE.stride), side = clamp(free * RULE.sidestep, ...RULE.sidesteps);
    const ahead = reach * (advance * RULE.stride + held * RULE.keyStride * seconds);
    velocity = [0, 0, 0];
    if (ahead !== 0 || pan[0] !== 0 || pan[1] !== 0) { const right = normalize(cross(forward, up)); pending = add(pending, add(scale(forward, ahead), add(scale(right, -pan[0] * side), scale(up, pan[1] * side)))); }
    const left = length(pending);
    if (left === 0) return;
    const move = scale(pending, left < 1e-3 ? 1 : 1 - Math.exp(-seconds / RULE.strideLag)), start = position;
    const part = allowedShare((t) => roomAt(addScaled(start, move, t), 'fixed', s), length(move), margin, resting);
    resting = part === 0;
    position = addScaled(start, move, part);
    velocity = scale(move, seconds > 0 ? part / seconds : 0);
    pending = scale(addScaled(pending, move, -part), part === 1 ? 1 : part);
  }

  const bodyPoint = (p: Vec3, s: ArkState): Vec3 => convertFrame(p, 'fixed', 'body', s.rotation);
  const inHabitat = (s: ArkState): boolean => ark.region(bodyPoint(position, s)) === 'habitat';
  /** Le corps porte la caméra dedans, dans l'épaisseur ouverte, et près de l'ouverture. */
  function carried(s: ArkState): boolean {
    const region = ark.region(bodyPoint(position, s));
    if (region !== 'outside') return true;
    return s.opening.width > 0 && Math.abs(position[0]) < size.halfLength && Math.hypot(position[1], position[2]) < size.radius + RULE.near;
  }

  /** Ramène un point du volume habité au-dessus du sol, hors du soleil et des fonds. */
  function keepInside(p: Vec3, s: ArkState): Vec3 {
    const body = bodyPoint(p, s), q = toPolar(body);
    if (ark.inOpening(q.lon, s)) return p;
    const r0 = clamp(q.r, size.neckAirRadius + RULE.wall, size.seaRadius - terrainAltitude(q.lon, q.x) - RULE.eye);
    const end = capAirAt(r0).x - RULE.wall, x = clamp(q.x, -end, end), r = Math.abs(x) < size.sourceHalf ? Math.max(r0, sourceRadius(x) + RULE.wall) : r0;
    return r === q.r && x === q.x ? p : bodyToFixed(polarPoint(x, r, q.lon), s.rotation);
  }

  const carriedPose = (s: ArkState): Pose => convertPose({ position, target: add(position, forward), up, fov: pose.fov, frame: 'fixed' }, grip > 0.5 ? 'body' : 'fixed', s.rotation);

  return {
    get speed() { return length(velocity); },
    get frame() { return grip > 0.5 ? 'body' : 'fixed'; },
    update(seconds, input, s) {
      const step = Math.min(seconds, 0.1), turned = s.rotation - rotation;
      rotation = s.rotation;
      grip += ((carried(s) ? 1 : 0) - grip) * (1 - Math.exp(-step / RULE.grip));
      if (inHabitat(s) && grip > 0.999) grip = 1;
      const drag = (v: Vec3): Vec3 => bodyToFixed(v, turned * grip);
      position = drag(position); forward = drag(forward); up = drag(up); velocity = drag(velocity); pending = drag(pending);

      // Regard. Dedans, la verticale du lieu va vers l'axe ; dehors, le haut est celui de la caméra, l'horizon étant l'axe de l'arche.
      const inside = inHabitat(s), vertical: Vec3 | null = inside ? scale(radial(toPolar(position).lon), -1) : null;
      const yaw = -input.look[0] * RULE.mouse + input.yaw * step * RULE.yaw, pitch = -input.look[1] * RULE.mouse + input.pitch * step * RULE.pitch;
      const pole = vertical && Math.abs(dot(vertical, up)) > 0.1 ? scale(vertical, Math.sign(dot(vertical, up))) : up;
      if (yaw) { forward = rotateAround(forward, pole, yaw); up = rotateAround(up, pole, yaw); }
      let right = normalize(cross(forward, up));
      if (pitch) {
        const next = rotateAround(forward, right, pitch);
        if (!vertical || Math.abs(dot(next, vertical)) < 0.995 || Math.abs(dot(next, vertical)) < Math.abs(dot(forward, vertical))) forward = next;
      }
      // Roulis ramené en douceur : la tête vers l'axe dedans ; dehors, l'axe de l'arche à l'horizontale.
      const level = vertical ?? levelUp(forward, up);
      if (level) up = normalize(addScaled(up, level, 1 - Math.exp(-RULE.roll * step)));
      right = normalize(cross(forward, up)); up = cross(right, forward); forward = normalize(forward);

      if (mode === 'stroll') { stride(step, input, s); return carriedPose(s); }
      const clearance = ark.obstacleDistance(position, 'fixed', s), slowest = RULE.slowest[inside ? 'body' : 'fixed'];
      const pace = clamp(clearance * RULE.perMetre, slowest, RULE.fastest) * input.factor * (input.boost ? RULE.boost : 1);
      let wish = add(add(scale(forward, input.forward), scale(right, input.right)), scale(vertical ?? up, input.rise));
      if (length(wish) > 1) wish = normalize(wish);
      velocity = add(velocity, scale(add(scale(wish, pace), scale(velocity, -1)), 1 - Math.exp(-step / RULE.smoothing)));

      // On ne traverse pas une paroi fermée : on glisse le long, sinon on s'arrête.
      const q = toPolar(position), out = radial(q.lon), along: Vec3 = [1, 0, 0], tries: Vec3[] = [
        velocity, addScaled(velocity, out, -dot(velocity, out)), addScaled(velocity, along, -velocity[0]), [0, 0, 0],
      ];
      // Pris dans l'épaisseur quand le corps se referme : on laisse sortir.
      const here = bodyPoint(position, s), trapped = ark.region(here) === 'wall' && !ark.inOpening(toPolar(here).lon, s);
      for (const v of tries) {
        let next = addScaled(position, v, step);
        if (inside) next = keepInside(next, s);
        if (!trapped && length(v) > 0 && ark.crossesShell(position, next, 'fixed', s, 5)) continue;
        position = next; velocity = v;
        break;
      }
      return carriedPose(s);
    },
  };
}

/** Haut qui rend l'axe de l'arche horizontal à l'écran, du côté du haut actuel ; `null` si l'on regarde le long de l'axe. */
function levelUp(forward: Vec3, up: Vec3): Vec3 | null {
  const level = cross(forward, [1, 0, 0]);
  if (length(level) < 0.15) return null;
  const unit = normalize(level);
  return dot(unit, up) < 0 ? scale(unit, -1) : unit;
}

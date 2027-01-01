// Regarder autour de soi sans quitter une vue : tourner autour du sujet, déplacer la vue, approcher, tourner la tête, sans rien traverser.
// Logique pure. La caméra est tenue dans le référentiel de la vue : le corps qui tourne l'emporte avec lui.
import type { ArkState, Pose, Vec3 } from '../app/contracts.ts';
import { add, addScaled, bodyToFixed, clamp, cross, DEG, distance, dot, length, normalize, radial, rotateAround, scale, smoothstep, sub, toPolar, type Ark } from '../model/index.ts';
import { allowedShare, createRoom, MARGIN } from './room.ts';

/**
 * Geste du visiteur. `yaw`, `pitch` : tourner autour du sujet, en radians (vers la droite, vers le haut). `zoom` : logarithme de la distance,
 * positif en s'éloignant. `panX`, `panY` : déplacer la vue, en hauteurs d'image (vers la droite, vers le bas : l'image suit la main).
 * `lookYaw`, `lookPitch` : tourner la tête sans bouger, en radians (vers la gauche, vers le haut).
 */
export interface OrbitInput {
  readonly yaw: number; readonly pitch: number; readonly zoom: number;
  readonly panX?: number; readonly panY?: number; readonly lookYaw?: number; readonly lookPitch?: number;
  /** Un nouveau geste commence : bouton ou touche qu'on vient d'enfoncer. */
  readonly fresh?: boolean;
}
/** La caméra : où elle est, le point autour duquel elle tourne, droit devant elle, et la verticale qu'elle garde. */
interface Rig { readonly position: Vec3; readonly pivot: Vec3; readonly pole: Vec3 }
/** Gestes en attente, dans l'ordre : autour du sujet (deux angles), distance, déplacement (deux axes), tête (deux angles). */
type Pending = [number, number, number, number, number, number, number];

const RULE = {
  /** Distance au point autour duquel on tourne, en mètres. */
  nearest: 0.4, farthest: 2e5,
  /** Jusqu'où s'éloigner du centre de l'arche, en mètres. */
  world: 1.6e5,
  /** Angle gardé avec la verticale, en radians : au-delà, la caméra se retournerait. */
  pole: 2 * DEG,
  /** Retard de la caméra sur le geste, et durée du rappel quand un obstacle est venu sur elle, en secondes. */
  smoothing: 0.09, rescue: 0.6,
  /** Rotation au plus en une image, en radians. */
  turn: 0.1,
  /** Recherche de ce qu'on regarde : part de la place libre franchie à chaque pas, et distance à laquelle on l'a atteint. */
  sight: 0.7, touch: 0.5,
};
/** Pas de la recherche de ce qu'on regarde ; d'un point libre, et sur quelle longueur (m) ; écart négligeable. */
const SIGHTS = 120, ESCAPES = 60, ESCAPE_REACH = 4000, NOTHING = 1e-5;

const forwardOf = ({ position, pivot }: Rig): Vec3 => normalize(sub(pivot, position));
const rightOf = (forward: Vec3, pole: Vec3): Vec3 => normalize(cross(forward, pole));
/** Inclinaison permise, pour que le regard n'atteigne pas la verticale. */
const tiltLimit = (forward: Vec3, pole: Vec3, pitch: number): number => { const tilt = Math.acos(clamp(dot(forward, pole), -1, 1)); return clamp(pitch, Math.min(0, tilt - Math.PI + RULE.pole), Math.max(0, tilt - RULE.pole)); };

/** Tourne la tête : la caméra ne bouge pas. */
function turned(rig: Rig, yaw: number, pitch: number): Rig {
  if (yaw === 0 && pitch === 0) return rig;
  const reach = distance(rig.position, rig.pivot), flat = rotateAround(forwardOf(rig), rig.pole, yaw), forward = rotateAround(flat, rightOf(flat, rig.pole), tiltLimit(flat, rig.pole, pitch));
  return { ...rig, pivot: addScaled(rig.position, forward, reach) };
}
/** Déplace la caméra de la part `t` d'un geste : autour du sujet, puis de côté, puis en distance. */
function moved(rig: Rig, [yaw, pitch, zoom, panX, panY]: Readonly<Pending>, t: number, slope: number): Rig {
  let { position, pivot } = rig;
  const { pole } = rig;
  if (yaw !== 0 || pitch !== 0) {
    const around = rotateAround(sub(position, pivot), pole, yaw * t), forward = normalize(scale(around, -1));
    position = add(pivot, rotateAround(around, rightOf(forward, pole), tiltLimit(forward, pole, pitch * t)));
  }
  const reach = distance(position, pivot), forward = normalize(sub(pivot, position));
  if (panX !== 0 || panY !== 0) {
    const right = rightOf(forward, pole), up = cross(right, forward), size = 2 * slope * reach * t, shift = add(scale(right, -panX * size), scale(up, panY * size));
    position = add(position, shift); pivot = add(pivot, shift);
  }
  if (zoom !== 0) position = addScaled(pivot, forward, -clamp(reach * Math.exp(zoom * t), RULE.nearest, RULE.farthest));
  return { position, pivot, pole };
}

export function createOrbit(ark: Ark) {
  const room = createRoom(ark);
  /** Nul tant que le visiteur n'a rien touché : la caméra est alors exactement au cadrage. */
  let rig: Rig | null = null, touched = false;
  const pending: Pending = [0, 0, 0, 0, 0, 0, 0];
  /** Arrêtée par un obstacle : tant qu'un geste ne l'en éloigne pas, elle ne bouge plus du tout. */
  let resting = false;
  /** La tête a tourné : le point autour duquel tourner est à retrouver. */
  let astray = false;
  /**
   * Tourner autour du sujet bute sur une paroi : le même geste continue alors en tournant la tête, du même côté. `lean` : de combien, depuis la
   * butée ; `way` : le sens du geste. Revenir en arrière ramène d'abord la tête, puis la caméra repart autour du sujet.
   */
  let lean: readonly [number, number] | null = null, way: readonly [number, number] = [0, 0];
  let rescue: { readonly from: Rig; readonly shift: Vec3; time: number } | null = null;

  const roomAt = (position: Vec3, { frame }: Pose, state: ArkState): number => Math.min(room(position, frame, state), RULE.world - length(position));
  const idle = (): boolean => pending.every((v) => v === 0);

  /** Prend pour centre ce qui est droit devant : on tourne autour de ce qu'on regarde, et l'on s'en approche. */
  function focus(held: Rig, base: Pose, state: ArkState): Rig {
    const forward = forwardOf(held);
    let t = 0;
    for (let i = 0; i < SIGHTS && t < RULE.world; i++) {
      const free = room(addScaled(held.position, forward, t), base.frame, state);
      if (free < RULE.touch + t * 1e-3 && t > RULE.touch) return { ...held, pivot: addScaled(held.position, forward, Math.max(t, RULE.nearest * 2)) };
      t += Math.max(free * RULE.sight, RULE.touch / 2);
    }
    // Rien devant : on garde son centre, ou l'on en prend un plus loin si on l'a rejoint.
    return distance(held.position, held.pivot) < RULE.nearest * 2 ? { ...held, pivot: addScaled(held.position, forward, Math.max(1, room(held.position, base.frame, state))) } : held;
  }

  /** Un obstacle est venu sur la caméra : de combien la déplacer pour la mettre au point libre le plus proche. Rien si elle est libre. */
  function refuge(held: Rig, base: Pose, state: ArkState, margin: number): Vec3 | null {
    if (roomAt(held.position, base, state) > margin / 4) return null;
    const { position } = held, forward = forwardOf(held), q = toPolar(base.frame === 'fixed' ? bodyToFixed(position, -state.rotation) : position), out = base.frame === 'fixed' ? bodyToFixed(radial(q.lon), state.rotation) : radial(q.lon), home = sub(base.position, position);
    let best = home, least = length(home);
    for (const way of [home, scale(forward, ESCAPE_REACH), scale(forward, -ESCAPE_REACH), scale(out, ESCAPE_REACH), scale(out, -ESCAPE_REACH)]) for (let i = 1; i <= ESCAPES; i++) {
      const shift = scale(way, (i / ESCAPES) ** 2), away = length(shift);
      if (away >= least) break;
      if (roomAt(add(position, shift), base, state) >= margin * 1.1) { best = shift; least = away; break; }
    }
    return best;
  }

  return {
    /** La caméra n'est pas au cadrage de la vue. */
    get moved() { return touched; },
    /** Elle est en train de bouger. */
    get moving() { return rescue !== null || !idle(); },
    add({ yaw, pitch, zoom, panX = 0, panY = 0, lookYaw = 0, lookPitch = 0, fresh = false }: OrbitInput): void {
      // Geste suivant : on tourne autour de ce qu'on a maintenant devant soi.
      if (fresh && lean) { lean = null; astray = true; }
      // Pendant un rappel, rien : la caméra serait encore dans la paroi.
      if (rescue || (yaw === 0 && pitch === 0 && zoom === 0 && panX === 0 && panY === 0 && lookYaw === 0 && lookPitch === 0)) return;
      touched = true;
      pending[0] += yaw; pending[1] += pitch; pending[2] += zoom; pending[3] += panX; pending[4] += panY; pending[5] += lookYaw; pending[6] += lookPitch;
    },
    clear(): void { rig = null; touched = false; pending.fill(0); rescue = null; resting = false; astray = false; lean = null; },
    /** Avance de `seconds` secondes ; `base` : le cadrage de la vue à cet instant. */
    update(seconds: number, base: Pose, state: ArkState): Pose {
      if (!touched) return base;
      let held: Rig = rig ?? { position: base.position, pivot: base.target, pole: normalize(base.up) };
      const margin = Math.min(MARGIN, Math.max(0.1, roomAt(base.position, base, state)) / 2), pose = (): Pose => ({ ...base, position: held.position, target: held.pivot, up: held.pole });
      if (!rescue && rig) { const shift = refuge(held, base, state, margin); if (shift) { rescue = { from: held, shift, time: 0 }; pending.fill(0); } }
      if (rescue) {
        rescue.time += seconds;
        const { from, shift } = rescue, done = smoothstep(0, RULE.rescue, rescue.time);
        held = rig = { ...from, position: addScaled(from.position, shift, done), pivot: addScaled(from.pivot, shift, done) };
        resting = false;
        if (rescue.time >= RULE.rescue) rescue = null;
        return pose();
      }
      if (idle()) return pose();
      // Ce qui pousserait le regard au-delà de la verticale est oublié : le geste inverse agit tout de suite.
      const ahead = forwardOf(held);
      pending[1] = tiltLimit(ahead, held.pole, pending[1]); pending[6] = tiltLimit(ahead, held.pole, pending[6]);
      const share = 1 - Math.exp(-seconds / RULE.smoothing), fastest = Math.max(Math.abs(pending[0]), Math.abs(pending[1]), Math.abs(pending[5]), Math.abs(pending[6])) * share;
      const step = pending.every((v) => Math.abs(v) < NOTHING) ? 1 : share * Math.min(1, RULE.turn / Math.max(fastest, 1e-9));
      // La tête d'abord : elle tourne toujours librement, même contre une paroi.
      if (pending[5] !== 0 || pending[6] !== 0) {
        held = turned(held, pending[5] * step, pending[6] * step); astray = true;
        pending[5] *= 1 - step; pending[6] *= 1 - step;
      }
      if (lean && (pending[0] !== 0 || pending[1] !== 0)) {
        const yaw = pending[0] * step, pitch = pending[1] * step;
        held = turned(held, yaw, pitch); lean = [lean[0] + yaw, lean[1] + pitch];
        pending[0] *= 1 - step; pending[1] *= 1 - step;
        if (lean[0] * way[0] + lean[1] * way[1] <= 0) { lean = null; resting = false; }
      } else if (pending[0] !== 0 || pending[1] !== 0 || pending[2] !== 0 || pending[3] !== 0 || pending[4] !== 0) {
        if (astray || (pending[2] < 0 && distance(held.position, held.pivot) < RULE.nearest * 1.5)) { held = focus(held, base, state); astray = false; }
        const near = distance(held.position, held.pivot);
        pending[2] = clamp(pending[2], Math.min(0, Math.log(RULE.nearest / near)), Math.max(0, Math.log(RULE.farthest / near)));
        const from = held, gesture: Pending = [pending[0] * step, pending[1] * step, pending[2] * step, pending[3] * step, pending[4] * step, 0, 0], slope = Math.tan(base.fov * DEG / 2), reach = distance(from.position, from.pivot);
        const whole = Math.max(reach * (Math.abs(gesture[0]) + Math.abs(gesture[1]) + Math.abs(Math.exp(gesture[2]) - 1) + 2 * slope * Math.hypot(gesture[3], gesture[4])), 1e-9) * 1.5;
        const part = allowedShare((t) => roomAt(t <= 0 ? from.position : moved(from, gesture, t, slope).position, base, state), whole, margin, resting);
        // Le retard du geste diminue d'autant que la caméra freine : elle ralentit d'un seul mouvement, et le geste inverse agit tout de suite.
        resting = part === 0;
        if (part > 0) held = moved(from, gesture, part, slope);
        const left = part === 1 ? 1 - step : (1 - step * part) * part, turning = gesture[0] !== 0 || gesture[1] !== 0;
        // La rotation, elle, garde son allure : ce que la caméra ne fait plus autour du sujet, la tête le fait.
        if (turning && part < 1) held = turned(held, gesture[0] * (1 - part), gesture[1] * (1 - part));
        if (turning && resting) { lean = [gesture[0], gesture[1]]; way = lean; }
        for (let i = 0; i < 5; i++) pending[i] *= i < 2 ? 1 - step : left;
      }
      for (let i = 0; i < pending.length; i++) if (Math.abs(pending[i]) < 1e-9) pending[i] = 0;
      rig = held;
      return pose();
    },
  };
}
export type Orbit = ReturnType<typeof createOrbit>;

// Transition d'une vue à une autre : la caméra suit un trajet libre d'obstacle, l'état s'interpole, le corps continue de tourner.
// Fonction pure du temps : au même instant, toujours la même pose et le même état.
import type { ArkState, PointSpec, Pose, Quat, Route, Vec3, ViewSpec } from '../app/contracts.ts';
import type { Ark } from '../model/index.ts';
import {
  add, addScaled, clamp, convertFrame, convertPose, distance, dot, easeTravel, east, interpolateState, lerp, poseBasis, quaternionFromBasis,
  radial, rotateByQuaternion, scale, smoothstep, sub, toPolar, wrapDegrees,
} from '../model/index.ts';
import { blendPosition, createPlanner, type Anchor, type Path, type Planner } from './path.ts';

/** Ce que l'on montre à un instant : une caméra et un état. */
export interface Shot { readonly pose: Pose; readonly state: ArkState }
/** Où l'on va : une vue, ou une pose toute faite. */
export interface Destination {
  readonly view: ViewSpec | Pose;
  /** État d'arrivée ; sa rotation ne compte que si `holdsRotation`. */
  readonly state: ArkState;
  /** La vue fige le corps à l'angle de son état. */
  readonly holdsRotation: boolean;
}
export interface TransitionOptions {
  /** Secondes. */
  readonly duration: number;
  readonly route: Route;
  readonly through?: readonly PointSpec[];
  /** Vitesse de la caméra au départ, dans son référentiel, à amortir (m/s) : transition lancée en plein mouvement. */
  readonly velocity?: Vec3;
  /** Pas de déplacement : un fondu (animations réduites). */
  readonly still?: boolean;
}
export interface Transition {
  readonly duration: number;
  /** `path` : la caméra se déplace. `fade` : elle change de place d'un coup, à mi-durée, sous un fondu que l'interface dessine. */
  readonly kind: 'path' | 'fade';
  /** Longueurs et passages du trajet retenu, pour les contrôles ; `null` pour un fondu. */
  readonly path: Path | null;
  /** État et pose à `time` secondes du départ. Au-delà de la durée : l'arrivée, le corps continuant de tourner. */
  at(time: number): Shot;
}

const RAMP = 0.3;
/** Amortissement de la vitesse de départ, en secondes. */
const SETTLE = 0.6;
/**
 * Une cible à plus de cette distance (m) reste visée pendant tout le trajet. Plus proche, on risquerait de passer à son ras et de faire
 * pivoter le regard d'un coup : la caméra garde alors la direction de sa vue, rapportée à l'axe de l'arche.
 */
const AIMED_FROM = 2500;
/** Part de cette direction gardée même en visant : si l'on frôle une cible lointaine, le regard ne bascule pas. */
const KEPT = 0.5;
/** Nombre d'instants vérifiés en volume, et distance tolérée au plus près (m) hors des bouts. */
const CHECKS = 160;
/** Au moins autant par seconde : sinon une crête de relief peut passer entre deux instants. */
const CHECKS_PER_SECOND = 60;
/** Instants où l'on suit le regard de départ et celui d'arrivée, pour tourner toujours du même côté de l'un à l'autre. */
const TURNS = 48;
const MIN_CLEARANCE = 4;

export const isPose = (view: ViewSpec | Pose): view is Pose => Array.isArray(view.position);

/** Base orthonormée de la caméra → quaternion ; l'axe Z est l'opposé du regard. */
const orientation = (position: Vec3, target: Vec3, up: Vec3): Quat => {
  const b = poseBasis({ position, target, up });
  return quaternionFromBasis(b.right, b.up, scale(b.forward, -1));
};
const agree = (a: Quat, b: Quat): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
const facing = (q: Quat, reference: Quat): Quat => (agree(q, reference) < 0 ? [-q[0], -q[1], -q[2], -q[3]] : q);
/** Interpolation sphérique, sans chercher le plus court : les signes donnés disent par où passer. */
function slerp(a: Quat, b: Quat, t: number): Quat {
  const d = Math.max(-1, Math.min(1, agree(a, b))), angle = Math.acos(d), s = Math.sin(angle);
  const ka = s < 1e-6 ? 1 - t : Math.sin((1 - t) * angle) / s, kb = s < 1e-6 ? t : Math.sin(t * angle) / s;
  const q = [0, 1, 2, 3].map((k) => a[k] * ka + b[k] * kb), l = Math.hypot(...q) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}

/** Un bout de la transition : caméra dans son référentiel, et son « haut » exprimé autour de l'axe, pour le transporter avec elle. */
function endOf(pose: Pose) {
  const q = toPolar(pose.position), out = radial(q.lon), along = east(q.lon), around = (v: Vec3): Vec3 => [v[0], dot(v, out), dot(v, along)];
  return { pose, at: [q.x, q.r] as const, lon: q.lon, up: around(pose.up), look: around(sub(pose.target, pose.position)), reach: Math.max(distance(pose.position, pose.target), 1e-3) };
}

export function createTransitions(ark: Ark) {
  const planner: Planner = createPlanner(ark);
  const turn = ark.degreesPerSecond;

  /** Pose d'arrivée pour un état : une vue se résout, une pose toute faite reste. */
  const poseFor = (view: ViewSpec | Pose, state: ArkState): Pose => (isPose(view) ? view : ark.resolveView(view, state));

  function create(from: Shot, to: Destination, options: TransitionOptions): Transition {
    const duration = Math.max(options.duration, 1e-3), start = from.state.rotation;
    // Rotation : elle avance seule ; une vue qui la fige l'attire vers l'angle voulu, par le plus court.
    const free = start + turn * duration, pull = to.holdsRotation ? wrapDegrees(to.state.rotation - free) : 0;
    const rotationAt = (time: number): number => {
      if (time >= duration) return to.holdsRotation ? free + pull : start + turn * time;
      return start + turn * time * (to.holdsRotation ? 1 - easeTravel(time / duration, RAMP) ** 4 : 1) + (to.holdsRotation ? (free + pull - start) * easeTravel(time / duration, RAMP) ** 4 : 0);
    };
    const arrival = { ...to.state, rotation: rotationAt(duration) };
    const after = (time: number): Shot => {
      const state = { ...arrival, rotation: rotationAt(time) };
      return { state, pose: poseFor(to.view, state) };
    };
    const end = after(duration).pose;
    const fade: Transition = { duration, kind: 'fade', path: null, at: (time) => (time < duration / 2 ? { pose: from.pose, state: { ...from.state, rotation: rotationAt(Math.max(0, time)) } } : after(time)) };
    if (options.still) return fade;

    const a = endOf(from.pose), b = endOf(end), middle = rotationAt(duration / 2);
    const stops: Anchor[] = [
      { at: a.at, lon: a.lon, frame: a.pose.frame },
      ...(options.through ?? []).map((point): Anchor => { const q = toPolar(ark.resolvePoint(point, end.frame, arrival)); return { at: [q.x, q.r], lon: q.lon, frame: end.frame }; }),
      { at: b.at, lon: b.lon, frame: b.pose.frame },
    ];
    /** Longitudes dans le repère fixe quand le corps a tourné de `rotation`, sans saut d'un tour : on choisit le tour au milieu du trajet. */
    const unwrapped = (anchors: readonly Anchor[]): ((rotation: number) => number[]) => {
      const fixed = (x: Anchor, rotation: number): number => x.lon + (x.frame === 'body' ? rotation : 0), turns = [0];
      for (let i = 1; i < anchors.length; i++) {
        const previous = fixed(anchors[i - 1], middle) + turns[i - 1], raw = fixed(anchors[i], middle);
        turns.push(previous + wrapDegrees(raw - previous) - raw);
      }
      return (rotation) => anchors.map((x, i) => fixed(x, rotation) + turns[i]);
    };

    // États à éviter tous à la fois : la glace ne fait que fondre ou revenir, mais la corolle balaie de la place en chemin.
    const states = from.state.flip !== arrival.flip ? [0, 0.25, 0.5, 0.75, 1].map((t) => interpolateState(from.state, { ...arrival, rotation: 0 }, t))
      : from.state.ice !== arrival.ice ? [from.state, arrival] : [arrival];
    const openLon = planner.openingLongitude([from.state, arrival]);

    const follow = (path: Path): Transition => {
      const longitudes = unwrapped(path.anchors), openFrom = from.state.opening.width > 0 ? from.state.opening.longitude : openLon;
      const stateAt = (time: number): ArkState => {
        const t = clamp(time / duration, 0, 1), base = interpolateState({ ...from.state, rotation: 0 }, { ...arrival, rotation: 0 }, easeTravel(t, RAMP));
        if (!path.door) return { ...base, rotation: rotationAt(time) };
        // Le corps s'ouvre le temps de passer, et se referme derrière.
        const opens = smoothstep(0, Math.max(inverseEase(path.door[0]) * 0.9, 1e-6), t), closes = smoothstep(Math.min(lerp(inverseEase(path.door[1]), 1, 0.1), 1 - 1e-6), 1, t);
        const width = lerp(lerp(from.state.opening.width, planner.doorWidth, opens), arrival.opening.width, closes);
        return { ...base, opening: { longitude: wrapDegrees(openFrom + wrapDegrees(openLon - openFrom) * opens), width }, rotation: rotationAt(time) };
      };
      const drift = options.velocity;
      const positionAt = (time: number, rotation: number): { position: Vec3; lon: number } => {
        const spot = blendPosition(path, path.blend(easeTravel(time / duration, RAMP)), longitudes(rotation));
        if (!drift || time >= SETTLE) return spot;
        const carried = convertFrame(scale(drift, time * (1 - time / SETTLE) ** 2), a.pose.frame, 'fixed', rotation);
        return { position: add(spot.position, carried), lon: spot.lon };
      };
      /** Regards de départ et d'arrivée à un instant, rapportés à la position du moment. */
      const looksAt = (rotation: number, position: Vec3, lon: number): readonly [Quat, Quat] => {
        const out = radial(lon), along = east(lon), carry = (v: Vec3): Vec3 => [v[0], out[1] * v[1] + along[1] * v[2], out[2] * v[1] + along[2] * v[2]];
        const look = (e: typeof a): Quat => {
          const own = carry(e.look), aim = e.reach > AIMED_FROM ? sub(convertFrame(e.pose.target, e.pose.frame, 'fixed', rotation), position) : own;
          return orientation(position, add(position, addScaled(aim, own, KEPT)), carry(e.up));
        };
        return [look(a), look(b)];
      };
      // Deux quaternions opposés sont la même orientation : on les suit d'un instant à l'autre, et l'on choisit le plus court chemin à mi-parcours.
      const tracks: (readonly [Quat, Quat])[] = [];
      for (let i = 0; i <= TURNS; i++) {
        const time = duration * i / TURNS, rotation = rotationAt(time), { position, lon } = positionAt(time, rotation), now = looksAt(rotation, position, lon), last = tracks[i - 1];
        tracks.push(last ? [facing(now[0], last[0]), facing(now[1], last[1])] : now);
      }
      const side = agree(...tracks[TURNS / 2]) < 0 ? -1 : 1;
      return {
        duration, kind: 'path', path,
        at(time) {
          if (time >= duration) return after(time);
          if (time <= 0) return { pose: from.pose, state: from.state };
          const state = stateAt(time), rotation = state.rotation, { position, lon } = positionAt(time, rotation), t = time / duration, w = smoothstep(0, 1, t);
          const [startLook, endLook] = looksAt(rotation, position, lon), known = tracks[Math.round(t * TURNS)], toward = facing(endLook, known[1]);
          const q = slerp(facing(startLook, known[0]), side < 0 ? [-toward[0], -toward[1], -toward[2], -toward[3]] : toward, w), reach = a.reach * (b.reach / a.reach) ** w;
          const fixed: Pose = {
            position, target: addScaled(position, rotateByQuaternion([0, 0, -1], q), reach), up: rotateByQuaternion([0, 1, 0], q),
            fov: 2 * Math.atan(lerp(Math.tan(from.pose.fov * Math.PI / 360), Math.tan(end.fov * Math.PI / 360), w)) * 180 / Math.PI, frame: 'fixed',
          };
          return { state, pose: convertPose(fixed, end.frame, rotation) };
        },
      };
    };

    // D'abord un trajet libre dans tous les états traversés ; à défaut, dans le seul état d'arrivée, si la place se fait à temps (la glace qui fond).
    for (const crossed of states.length > 1 ? [states, [arrival]] : [states]) {
      for (const path of planner.plans(stops, (anchors) => unwrapped(anchors)(middle).map((lon) => lon - middle), crossed, openLon, options.route)) {
        const candidate = follow(path);
        if (isSafe(candidate)) return candidate;
      }
    }
    return fade;
  }

  /** Vérification en volume, avec le relief, l'ouverture et les états réels : ni paroi traversée, ni sol, ni axe. */
  function isSafe(transition: Transition): boolean {
    let previous: Shot | null = null;
    const first = transition.at(0), last = transition.at(transition.duration);
    const nearest = Math.min(MIN_CLEARANCE, 0.5 * clearance(first), 0.5 * clearance(last));
    const checks = Math.max(CHECKS, Math.ceil(transition.duration * CHECKS_PER_SECOND));
    for (let i = 0; i <= checks; i++) {
      const shot = transition.at(transition.duration * i / checks), pose = convertPose(shot.pose, 'body', shot.state.rotation), here = { pose, state: shot.state };
      if (below(here) || (i > 0 && i < checks && clearance(here) < nearest)) return false;
      if (previous && ark.crossesShell(previous.pose.position, pose.position, 'body', shot.state)) return false;
      previous = here;
    }
    return true;
  }
  const clearance = ({ pose, state }: Shot): number => ark.obstacleDistance(pose.position, pose.frame, state);
  /** Sous le sol, ou dans le soleil intérieur. */
  function below({ pose, state }: Shot): boolean {
    const p = convertPose(pose, 'body', state.rotation).position, q = toPolar(p), { size, terrainAltitude, sourceRadius } = ark.geometry;
    if (ark.region(p) !== 'habitat') return false;
    return (!ark.inOpening(q.lon, state) && size.seaRadius - q.r < terrainAltitude(q.lon, q.x)) || (Math.abs(q.x) < size.sourceHalf && q.r < sourceRadius(q.x));
  }

  return { create, poseFor, clearance, planner };
}
export type Transitions = ReturnType<typeof createTransitions>;

/** Réciproque de `easeTravel` : instant où une part du trajet est faite. */
function inverseEase(v: number): number {
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (easeTravel(mid, RAMP) < v) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/** Vitesse de la caméra dans son référentiel, par différence, pour enchaîner sans à-coup. */
export function shotVelocity(before: Shot, after: Shot, seconds: number): Vec3 {
  if (seconds <= 0) return [0, 0, 0];
  const old = convertPose(before.pose, after.pose.frame, before.state.rotation);
  return scale(sub(after.pose.position, old.position), 1 / seconds);
}

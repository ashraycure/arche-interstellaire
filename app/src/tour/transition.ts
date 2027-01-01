// Transition d'une vue à une autre : la caméra suit un trajet libre d'obstacle, l'état s'interpole, le corps continue de tourner.
// Fonction pure du temps : au même instant, toujours la même pose et le même état.
import type { ArkState, Frame, PointSpec, Pose, Quat, Route, Vec3, ViewSpec } from '../app/contracts.ts';
import type { Ark } from '../model/index.ts';
import {
  add, addScaled, clamp, convertFrame, convertPose, cross, DEG, distance, dot, easeTravel, east, interpolateState, length, lerp, poseBasis, quaternionFromBasis,
  radial, rotateAround, rotateByQuaternion, scale, smoothstep, sub, toPolar, wrapDegrees,
} from '../model/index.ts';
import { createFraming } from './framing.ts';
import { blendPosition, createPlanner, FLOW, RAMP, type Anchor, type Path, type Planner } from './path.ts';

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
  /** Secondes ; la caméra en prend davantage s'il faut, pour que rien ne défile trop vite près d'elle (`FLOW`, path.ts). */
  readonly duration: number;
  /** Défilement admis, en fois l'ordinaire : vitesse des animations choisie par le visiteur. */
  readonly haste?: number;
  readonly route: Route;
  readonly through?: readonly PointSpec[];
  /** Ce que l'on montrait `seconds` secondes avant le départ : transition lancée en plein mouvement, dont elle prolonge l'élan. */
  readonly momentum?: { readonly before: Shot; readonly seconds: number };
  /** Pas de déplacement : un fondu (animations réduites). */
  readonly still?: boolean;
  /** Changement joué sous les yeux du visiteur ; sans lui, l'état s'interpole pendant tout le trajet. */
  readonly change?: Change | null;
}
/**
 * L'état garde sa valeur de départ jusqu'à `start` secondes après le départ, puis change en `seconds` secondes, au besoin après l'arrivée de la
 * caméra. `pending` : ce qu'un changement interrompu n'a pas fini ; il s'achève d'abord, pendant le trajet.
 */
export interface Change { readonly start: number; readonly seconds: number; readonly pending?: ArkState | null }
export interface Transition {
  /** Jusqu'à la fin du trajet et du changement d'état. */
  readonly duration: number;
  /** Jusqu'à l'arrivée de la caméra. */
  readonly travel: number;
  /** `path` : la caméra se déplace. `fade` : elle change de place d'un coup, à mi-durée, sous un fondu que l'interface dessine. */
  readonly kind: 'path' | 'fade';
  /** Longueurs et passages du trajet retenu, pour les contrôles ; `null` pour un fondu. */
  readonly path: Path | null;
  /** État et pose à `time` secondes du départ. Au-delà de la durée : l'arrivée, le corps continuant de tourner. */
  at(time: number): Shot;
}

/** Où est la caméra, dans le repère fixe, et à quelle longitude rapporter son regard. */
interface Place { readonly position: Vec3; readonly lon: number }
/** Un trajet minuté, sans le regard. */
interface Course {
  readonly duration: number;
  readonly path: Path;
  readonly settle: number;
  /** Part de la durée où la caméra avance ; le reste, elle attend à la porte. */
  readonly share: number;
  stateAt(time: number): ArkState;
  placeAt(time: number, rotation: number): Place;
}

/** Temps d'amortissement de l'élan, en secondes, du plus doux au plus sec : le premier qui ne mène dans aucun obstacle est gardé. */
const SETTLES = [0.5, 0.25, 0.1, 0.03];
/** Temps de résorption de l'écart laissé par l'élan : tant de fois le temps d'amortissement, et au moins tant de secondes. */
const RESORB = 8, RESORB_LEAST = 1.5;
/** Allure de départ au plus sur la nouvelle trajectoire, en trajets entiers par durée de transition ; le reste de l'élan s'amortit. */
const FASTEST_START = 3;
/** Pas des dérivées au départ, en secondes. */
const INSTANT = 1e-3;
/** Part de la durée où la caméra attend, posée à l'endroit qui s'ouvre, que le corps s'ouvre avant de partir ou se referme après l'arrivée. */
const DOOR_WAIT = 0.18;
/**
 * Une cible à plus de cette distance (m) reste visée pendant tout le trajet. Plus proche, on risquerait de passer à son ras et de faire
 * pivoter le regard d'un coup : la caméra garde alors la direction de sa vue, rapportée à l'axe de l'arche.
 */
const AIMED_FROM = 2500;
/**
 * Part de cette direction gardée même en visant : si l'on frôle une cible lointaine, le regard ne bascule pas. Essayées dans l'ordre : la
 * première où le regard tourne sans revenir en arrière ni fouetter est gardée. `Infinity` ne vise plus la cible. Pour le départ, puis l'arrivée.
 */
const KEPT = [[0.5, 0.5], [2, 2], [Infinity, Infinity], [Infinity, 0.5], [0.5, Infinity], [Infinity, 2], [2, Infinity]] as const;
/** Part de la durée où le regard passe de l'un à l'autre : tout le trajet, sinon au début, ou à la fin. */
const GAZE_SPANS = [[0, 1], [0, 0.6], [0.4, 1], [0.2, 0.8], [0, 0.4], [0.6, 1]] as const;
/** Regard qui fouette (degrés par seconde) ; rotation trop lente pour qu'un changement de sens se voie ; écart de temps où on le cherche (s). */
const WHIP = 68, SLOW_TURN = 1, TURN_WINDOW = 0.25;
/** Nombre d'instants vérifiés en volume, et distance tolérée au plus près (m) hors des bouts. */
const CHECKS = 160;
/** Au moins autant par seconde : sinon une crête de relief peut passer entre deux instants. */
const CHECKS_PER_SECOND = 60;
/** Instants où l'on suit le regard de départ et celui d'arrivée, pour tourner toujours du même côté de l'un à l'autre. */
const TURNS = 96;
/** Instants où l'on juge le regard, pour voir jusqu'aux mouvements brefs. */
const GAZE_CHECKS = 288;
const MIN_CLEARANCE = 4;
/** Un trajet n'est jamais allongé au-delà (s) ; et essais pour trouver sa durée, qui change un peu la place du corps à mi-parcours. */
const LONGEST = 18, LENGTHENINGS = 3;
/** En chemin, part du regard tournée vers l'arche, essayées dans l'ordre. */
const LEADS = [0, 0.5, 1, 0.25, 0.75] as const;
/** Ce que coûte un trajet entier passé à regarder le vide, à côté d'un retour en arrière (1000) ; et part du vide dont on s'accommode. */
const EMPTY_COST = 400, EMPTY_ALLOWED = 0.02;
/** Distances à l'axe (m) entre lesquelles le regard peut se tourner vers lui. */
const AXIS_FAR = [1000, 4000] as const;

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

/** `easeTravel` lancé : part du trajet faite à `u`, avec une allure de départ `speed`. */
function easeFrom(u: number, speed: number, ramp = RAMP): number {
  if (speed === 0) return easeTravel(u, ramp);
  const t = clamp(u, 0, 1), top = (1 - speed * ramp / 2) / (1 - ramp);
  if (t < ramp) return speed * t + (top - speed) * t * t / (2 * ramp);
  if (t > 1 - ramp) return 1 - top * (1 - t) ** 2 / (2 * ramp);
  return (speed + top) * ramp / 2 + top * (t - ramp);
}
/** Écart laissé par un élan amorti en `settle` secondes, par unité de vitesse : il part à la vitesse 1, se fige, puis se résorbe peu à peu jusqu'à l'arrivée. */
const glide = (time: number, settle: number, duration: number): number => settle * (1 - Math.exp(-time / settle)) * (1 - smoothstep(0, duration, time));
/** Valeur qui va de `from` à `to` en partant à la vitesse `rate` (par seconde) : sans retour si elle va déjà du bon côté, avec un seul sinon. */
function coast(from: number, to: number, rate: number, time: number, duration: number): number {
  if (rate === 0) return lerp(from, to, easeTravel(time / duration, RAMP));
  const pace = to === from ? 0 : rate / (to - from);
  if (pace <= 0) return lerp(from, to, easeTravel(time / duration, RAMP)) + rate * glide(time, SETTLES[1], duration);
  if (pace * duration <= FASTEST_START) return lerp(from, to, easeFrom(time / duration, pace * duration));
  return lerp(to, from, Math.exp(-pace * time) * (1 - smoothstep(0, duration, time)));
}
/** Rotation qui amène une base de caméra à une autre, en degrés le long de son axe ; exacte aux petits angles. */
function turnBetween(a: Pose, b: Pose): Vec3 {
  const from = poseBasis(a), to = poseBasis(b), sum = add(add(cross(from.right, to.right), cross(from.up, to.up)), cross(from.forward, to.forward));
  return scale(sum, 0.5 / DEG);
}
const turned = (v: Vec3, turn: Vec3): Vec3 => { const angle = length(turn); return angle < 1e-9 ? v : rotateAround(v, scale(turn, 1 / angle), angle * DEG); };

/** Un bout de la transition : caméra dans son référentiel, et son « haut » exprimé autour de l'axe, pour le transporter avec elle. */
function endOf(pose: Pose) {
  const q = toPolar(pose.position), out = radial(q.lon), along = east(q.lon), around = (v: Vec3): Vec3 => [v[0], dot(v, out), dot(v, along)];
  return { pose, at: [q.x, q.r] as const, lon: q.lon, up: around(pose.up), look: around(sub(pose.target, pose.position)), reach: Math.max(distance(pose.position, pose.target), 1e-3) };
}

export function createTransitions(ark: Ark) {
  const planner: Planner = createPlanner(ark);
  const turn = ark.degreesPerSecond, framing = createFraming(ark);

  /** Pose d'arrivée pour un état : une vue se résout, une pose toute faite reste. */
  const poseFor = (view: ViewSpec | Pose, state: ArkState): Pose => (isPose(view) ? view : ark.resolveView(view, state));

  function create(from: Shot, to: Destination, options: TransitionOptions, lengthenings = LENGTHENINGS): Transition {
    const duration = Math.max(options.duration, 1e-3), start = from.state.rotation, change = options.still ? null : options.change ?? null, total = change ? Math.max(duration, change.start + change.seconds) : duration;
    // Rotation : elle avance seule ; une vue qui la fige l'attire vers l'angle voulu, par le plus court.
    const free = start + turn * duration, pull = to.holdsRotation ? wrapDegrees(to.state.rotation - free) : 0;
    const rotationAt = (time: number): number => {
      if (time >= duration) return to.holdsRotation ? free + pull : start + turn * time;
      return start + turn * time * (to.holdsRotation ? 1 - easeTravel(time / duration, RAMP) ** 4 : 1) + (to.holdsRotation ? (free + pull - start) * easeTravel(time / duration, RAMP) ** 4 : 0);
    };
    const arrival = { ...to.state, rotation: rotationAt(duration) };
    // Élan de l'état à l'instant du départ.
    const { momentum } = options, live = momentum && momentum.seconds > 0 ? momentum : null;
    const rate = (f: (shot: Shot) => number): number => (live ? (f(from) - f(live.before)) / live.seconds : 0);
    const rates = { date: rate((s) => s.state.date), ice: rate((s) => s.state.ice), flip: rate((s) => s.state.flip), engines: rate((s) => s.state.engines) };
    /** De `first` à `last` en `seconds` secondes ; `moving` : en prolongeant l'élan du départ. */
    const blend = (first: ArkState, last: ArkState, time: number, seconds: number, moving: boolean): ArkState => {
      const eased = interpolateState({ ...first, rotation: 0 }, { ...last, rotation: 0 }, easeTravel(time / seconds, RAMP));
      if (!moving || time >= seconds) return eased;
      const go = (key: 'ice' | 'flip' | 'engines'): number => clamp(coast(first[key], last[key], rates[key], time, seconds), 0, 1);
      return { ...eased, date: coast(first.date, last.date, rates.date, time, seconds), ice: go('ice'), flip: go('flip'), engines: go('engines') };
    };
    /** État à un instant, rotation et passage de la coque à part. */
    const evolve = (time: number): ArkState => {
      if (!change) return blend(from.state, arrival, time, duration, live !== null);
      const first = change.pending ?? from.state, began = change.start <= 0;
      if (time < change.start) return blend(from.state, first, time, change.start, live !== null);
      return blend(began ? from.state : first, arrival, time - change.start, change.seconds, began && live !== null);
    };
    const after = (time: number): Shot => {
      const state = { ...(change && time < total ? evolve(time) : arrival), rotation: rotationAt(time) };
      return { state, pose: poseFor(to.view, state) };
    };
    const end = after(duration).pose;
    const fade: Transition = { duration, travel: duration, kind: 'fade', path: null, at: (time) => (time < duration / 2 ? { pose: from.pose, state: { ...from.state, rotation: rotationAt(Math.max(0, time)) } } : { state: { ...arrival, rotation: rotationAt(time) }, pose: poseFor(to.view, { ...arrival, rotation: rotationAt(time) }) }) };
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

    // Élan : vitesse de la caméra, de son regard et de son champ à l'instant du départ, dans le référentiel de la caméra.
    const frame = a.pose.frame;
    const held = live && convertPose(live.before.pose, frame, live.before.state.rotation);
    const speed: Vec3 = held && live ? scale(sub(from.pose.position, held.position), 1 / live.seconds) : [0, 0, 0];
    const spin: Vec3 = held && live ? scale(turnBetween(held, from.pose), 1 / live.seconds) : [0, 0, 0];
    const opened = (pose: Pose): number => Math.tan(pose.fov * DEG / 2), widening = rate((s) => opened(s.pose));

    /** Place de la caméra et état le long d'un trajet, l'élan s'amortissant en `settle` secondes. */
    const follow = (path: Path, settle: number): Course => {
      const longitudes = unwrapped(path.anchors), openFrom = from.state.opening.width > 0 ? from.state.opening.longitude : openLon;
      // Un bout pris dans le secteur à ouvrir : la caméra y attend que le passage soit libre.
      const wait = (width: number): number => DOOR_WAIT * clamp(1 - width / planner.doorWidth, 0, 1);
      const before = path.door && path.door[0] <= 0 ? wait(from.state.opening.width) : 0, after = path.door && path.door[1] >= 1 ? wait(arrival.opening.width) : 0, share = 1 - before - after;
      // À l'arrivée, l'élan est résorbé avant que le corps se referme autour de la caméra.
      // L'écart laissé par l'élan est résorbé en RESORB fois le temps d'amortissement, et au plus tard à l'arrivée : un élan doux ne doit pas
      // décaler tout le trajet, sans quoi une arrivée en lieu étroit (le tunnel) n'accepte plus que l'amortissement le plus sec, qui fait un à-coup.
      const settled = Math.min(duration * (1 - after), Math.max(RESORB_LEAST, RESORB * settle));
      const stateAt = (time: number): ArkState => {
        const t = clamp(time / duration, 0, 1), base = evolve(time);
        if (!path.door) return { ...base, rotation: rotationAt(time) };
        // Le corps s'ouvre le temps de passer, et se referme derrière.
        const ready = before > 0 ? before * 1.2 : Math.max(inverseEase(path.door[0], path.ramp) * 0.9, 1e-6), passed = after > 0 ? 1 - after * 1.2 : Math.min(lerp(before + share * inverseEase(path.door[1], path.ramp), 1, 0.1), 1 - 1e-6);
        const opens = smoothstep(0, ready, t), closes = smoothstep(passed, 1, t);
        // Au moins aussi large que l'ouverture d'un bout : une vue prise contre le bord d'un secteur large y reste libre tout du long.
        const passage = Math.max(planner.doorWidth, from.state.opening.width, arrival.opening.width);
        const width = lerp(lerp(from.state.opening.width, passage, opens), arrival.opening.width, closes);
        return { ...base, opening: { longitude: wrapDegrees(openFrom + wrapDegrees(openLon - openFrom) * opens), width }, rotation: rotationAt(time) };
      };
      const spotAt = (time: number, start: number) => blendPosition(path, path.blend(easeFrom((time / duration - before) / share, start, path.ramp)), longitudes(rotationAt(time)));
      /** Vitesse de départ de la trajectoire, dans le référentiel de la caméra. */
      const departure = (start: number): Vec3 => scale(sub(convertFrame(spotAt(INSTANT, start).position, 'fixed', frame, rotationAt(INSTANT)), convertFrame(spotAt(0, start).position, 'fixed', frame, rotationAt(0))), 1 / INSTANT);
      // La part de l'élan qui va dans le sens du trajet lance la caméra dessus ; le reste s'amortit à côté.
      let start = 0, drift: Vec3 | null = null;
      if (live && length(speed) > 0) {
        if (before === 0) {
          const still = departure(0), way = sub(departure(1), still), square = dot(way, way);
          if (square > 0) start = clamp(dot(sub(speed, still), way) / square, 0, FASTEST_START);
        }
        drift = sub(speed, departure(start));
      }
      return {
        duration, path, settle, share, stateAt,
        placeAt(time, rotation) {
          const spot = spotAt(time, start);
          return drift ? { position: add(spot.position, convertFrame(scale(drift, glide(time, settle, settled)), frame, 'fixed', rotation)), lon: spot.lon } : spot;
        },
      };
    };

    /** Regard le long d'un trajet ; `kept` : voir KEPT. */
    const look = ({ placeAt, settle }: Course, [keptStart, keptEnd]: readonly [number, number], [gazeFrom, gazeTo]: readonly [number, number], lead: number): (time: number, rotation: number, place: Place) => Pose => {
      /** Regards de départ et d'arrivée à un instant, rapportés à la position du moment. */
      const looksAt = (rotation: number, { position, lon }: Place): readonly [Quat, Quat] => {
        const out = radial(lon), along = east(lon), carry = (v: Vec3): Vec3 => [v[0], out[1] * v[1] + along[1] * v[2], out[2] * v[1] + along[2] * v[2]];
        const facingOf = (e: typeof a, kept: number): Quat => {
          const own = carry(e.look), aimed = e.reach > AIMED_FROM && kept < Infinity, aim = aimed ? sub(convertFrame(e.pose.target, e.pose.frame, 'fixed', rotation), position) : own;
          return orientation(position, add(position, aimed ? addScaled(aim, own, kept) : own), carry(e.up));
        };
        return [facingOf(a, keptStart), facingOf(b, keptEnd)];
      };
      // Deux quaternions opposés sont la même orientation : on les suit d'un instant à l'autre, et l'on choisit le plus court chemin à mi-parcours.
      const tracks: (readonly [Quat, Quat])[] = [];
      for (let i = 0; i <= TURNS; i++) {
        const time = duration * i / TURNS, rotation = rotationAt(time), now = looksAt(rotation, placeAt(time, rotation)), last = tracks[i - 1];
        tracks.push(last ? [facing(now[0], last[0]), facing(now[1], last[1])] : now);
      }
      const side = agree(...tracks[TURNS / 2]) < 0 ? -1 : 1;
      const plain = (time: number, rotation: number, place: Place): Pose => {
        const t = time / duration, w = smoothstep(0, 1, t), gaze = smoothstep(gazeFrom, gazeTo, t), { position } = place;
        const [startLook, endLook] = looksAt(rotation, place), known = tracks[Math.round(t * TURNS)], toward = facing(endLook, known[1]);
        let q = slerp(facing(startLook, known[0]), side < 0 ? [-toward[0], -toward[1], -toward[2], -toward[3]] : toward, gaze);
        // En chemin, le regard se tourne vers l'arche, puis s'en détourne pour l'arrivée.
        const aside = lead * smoothstep(0, 0.35, t) * (1 - smoothstep(0.6, 1, t)) * smoothstep(...AXIS_FAR, Math.hypot(position[1], position[2]));
        if (aside > 0) q = slerp(q, facing(orientation(position, framing.heart(position), rotateByQuaternion([0, 1, 0], q)), q), aside);
        const reach = a.reach * (b.reach / a.reach) ** w;
        return {
          position, target: addScaled(position, rotateByQuaternion([0, 0, -1], q), reach), up: rotateByQuaternion([0, 1, 0], q),
          fov: 2 * Math.atan(lerp(Math.tan(from.pose.fov * Math.PI / 360), Math.tan(end.fov * Math.PI / 360), w)) * 180 / Math.PI, frame: 'fixed',
        };
      };
      if (!live) return plain;
      const poseAt = (time: number): Pose => { const rotation = rotationAt(time); return convertPose(plain(time, rotation, placeAt(time, rotation)), frame, rotation); };
      const sway = sub(spin, scale(turnBetween(poseAt(0), poseAt(INSTANT)), 1 / INSTANT));
      return (time, rotation, place) => {
        const pose = plain(time, rotation, place), { position } = pose, left = glide(time, settle, duration), turn = convertFrame(scale(sway, left), frame, 'fixed', rotation);
        return { ...pose, target: add(position, turned(sub(pose.target, position), turn)), up: turned(pose.up, turn), fov: 2 * Math.atan(Math.max(0.01, opened(pose) + widening * left)) / DEG };
      };
    };
    type Look = ReturnType<typeof look>;
    /** L'arche, ou le sujet de l'un des deux bouts, est dans l'image ; dans le corps, toujours. */
    const seen = (pose: Pose, rotation: number): boolean => ark.region(convertFrame(pose.position, 'fixed', 'body', rotation)) !== 'outside'
      || framing.shows(pose.position, poseBasis(pose).forward, pose.fov, [a, b].map(({ pose: { target, frame: own } }) => convertFrame(target, own, 'fixed', rotation)));
    /** Défaut d'un regard : ses changements de sens d'abord, puis le temps passé à ne voir que le vide, et son plus vif mouvement. Nul s'il n'y a rien à redire. */
    const flaw = ({ placeAt }: Course, view: Look): number => {
      const span = Math.max(1, Math.round(TURN_WINDOW / duration * GAZE_CHECKS)), turns: Vec3[] = [];
      let previous: Pose | null = null, worst = 0, reversals = 0, empty = 0;
      for (let i = 0; i <= GAZE_CHECKS; i++) {
        const time = duration * i / GAZE_CHECKS, rotation = rotationAt(time), pose = view(time, rotation, placeAt(time, rotation));
        if (previous) { const turn = scale(turnBetween(previous, pose), GAZE_CHECKS / duration); turns.push(turn); worst = Math.max(worst, length(turn)); }
        if (i % 4 === 0 && !seen(convertPose(pose, 'fixed', rotation), rotation)) empty += 4 / GAZE_CHECKS;
        previous = pose;
      }
      for (let i = span; i < turns.length; i++) {
        const one = length(turns[i - span]), two = length(turns[i]);
        if (one > SLOW_TURN && two > SLOW_TURN && dot(turns[i - span], turns[i]) < -0.5 * one * two) reversals++;
      }
      return reversals * 1000 + Math.max(0, worst - WHIP) + (empty > EMPTY_ALLOWED ? empty * EMPTY_COST : 0);
    };

    const travelAlong = (course: Course): Transition => {
      let best: Look | null = null, least = Infinity;
      search: for (const lead of LEADS) for (const span of GAZE_SPANS) for (const kept of KEPT) {
        const candidate = look(course, kept, span, lead), defect = flaw(course, candidate);
        if (defect < least) { best = candidate; least = defect; }
        if (defect === 0) break search;
      }
      const view = best ?? look(course, KEPT[2], GAZE_SPANS[0], 0), { path, stateAt, placeAt } = course;
      return {
        duration: total, travel: duration, kind: 'path', path,
        at(time) {
          if (time >= duration) return after(time);
          if (time <= 0) return { pose: from.pose, state: from.state };
          const state = stateAt(time), { rotation } = state;
          return { state, pose: convertPose(view(time, rotation, placeAt(time, rotation)), end.frame, rotation) };
        },
      };
    };

    // D'abord un trajet libre dans tous les états traversés ; à défaut, dans le seul état d'arrivée, si la place se fait à temps (la glace qui fond).
    for (const crossed of states.length > 1 ? [states, [arrival]] : [states]) {
      for (const path of planner.plans(stops, (anchors) => unwrapped(anchors)(middle).map((lon) => lon - middle), crossed, [from.state, arrival], openLon, options.route, duration, FLOW * (options.haste ?? 1))) {
        for (const settle of live ? SETTLES : SETTLES.slice(0, 1)) {
          const course = follow(path, settle);
          if (!isSafe(course, from, after(duration))) continue;
          const needed = Math.min(Math.max(duration, LONGEST / (options.haste ?? 1)), path.needs / course.share);
          if (lengthenings === 0 || needed <= duration * 1.01) return travelAlong(course);
          return create(from, to, { ...options, duration: needed * 1.01, change: change && { ...change, start: change.start * needed * 1.01 / duration } }, lengthenings - 1);
        }
      }
    }
    return fade;
  }

  /** Vérification en volume, avec le relief, l'ouverture et les états réels : ni paroi traversée, ni sol, ni axe. */
  function isSafe({ stateAt, placeAt, duration }: Course, first: Shot, last: Shot): boolean {
    let previous: Vec3 | null = null;
    const nearest = Math.min(MIN_CLEARANCE, 0.5 * clearance(first), 0.5 * clearance(last));
    const checks = Math.max(CHECKS, Math.ceil(duration * CHECKS_PER_SECOND));
    for (let i = 0; i <= checks; i++) {
      const state = i === 0 ? first.state : i === checks ? last.state : stateAt(duration * i / checks), { rotation } = state;
      const here = i === 0 || i === checks ? convertPose((i ? last : first).pose, 'body', rotation).position : convertFrame(placeAt(duration * i / checks, rotation).position, 'fixed', 'body', rotation);
      if (below(here, state) || (i > 0 && i < checks && room(here, 'body', state) < nearest)) return false;
      if (previous && ark.crossesShell(previous, here, 'body', state)) return false;
      previous = here;
    }
    return true;
  }
  /**
   * Place libre autour d'un point. Face au secteur ouvert, le modèle mesure la distance à ses bords même là où il n'y a pas de paroi : loin du
   * sol, celle aux parois refermées est plus juste, et jamais trop grande puisque ouvrir ne fait qu'ôter de la matière.
   */
  function room(point: Vec3, at: Frame, state: ArkState): number {
    const found = ark.obstacleDistance(point, at, state);
    if (state.opening.width <= 0) return found;
    const body = convertFrame(point, at, 'body', state.rotation);
    if (!ark.inOpening(toPolar(body).lon, state) || ark.region(body) === 'wall') return found;
    return Math.max(found, ark.obstacleDistance(body, 'body', { ...state, opening: { ...state.opening, width: 0 } }));
  }
  const clearance = ({ pose, state }: Shot): number => room(pose.position, pose.frame, state);
  /** Sous le sol, ou dans le soleil intérieur. */
  function below(p: Vec3, state: ArkState): boolean {
    const q = toPolar(p), { size, terrainAltitude, sourceRadius } = ark.geometry;
    if (ark.region(p) !== 'habitat') return false;
    return (!ark.inOpening(q.lon, state) && size.seaRadius - q.r < terrainAltitude(q.lon, q.x)) || (Math.abs(q.x) < size.sourceHalf && q.r < sourceRadius(q.x));
  }

  return { create, poseFor, clearance, planner };
}
export type Transitions = ReturnType<typeof createTransitions>;

/** Réciproque de `easeTravel` : instant où une part du trajet est faite. */
function inverseEase(v: number, ramp: number): number {
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (easeTravel(mid, ramp) < v) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

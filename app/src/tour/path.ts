// Trajet de caméra en coordonnées de l'arche : une ligne brisée dans le demi-plan (x, r), aux coins arrondis, la longitude à part.
// Tous les obstacles du modèle étant de révolution, éviter une collision dans ce demi-plan suffit ; le relief, lui, est revérifié en volume.
import type { ArkState, Frame, Route, Vec3 } from '../app/contracts.ts';
import type { Ark } from '../model/index.ts';
import { clamp, distance, lerp, polarPoint, wrapDegrees } from '../model/index.ts';
import { createNearest } from './room.ts';

/** Point du demi-plan : position le long de l'axe, distance à l'axe. */
export type Flat = readonly [x: number, r: number];
/** Point de passage obligé, avec sa longitude dans son référentiel. */
export interface Anchor { readonly at: Flat; readonly lon: number; readonly frame: Frame }
/** Sommet de la ligne : sa longitude est prise entre celles de deux points de passage, `share` donnant la part du chemin. */
export interface Vertex { readonly at: Flat; readonly leg: number; readonly share: number }
/** Mélange d'au plus trois sommets consécutifs, à partir de `first` ; poids de somme 1. */
export interface Blend { readonly first: number; readonly weights: readonly number[] }
export interface Path {
  readonly anchors: readonly Anchor[];
  readonly vertices: readonly Vertex[];
  /** Point du trajet à la part `u` du temps de parcours, de 0 à 1. */
  blend(u: number): Blend;
  /** Part du temps où le trajet passe la porte ouverte dans la coque ; `null` s'il ne la traverse pas. */
  readonly door: readonly [number, number] | null;
  /** Durée (s) en deçà de laquelle ce qui est proche défilerait trop vite : voir `FLOW`. */
  readonly needs: number;
  /** Voir `RAMP`. */
  readonly ramp: number;
}

/** Distance gardée au plus près d'un obstacle, en mètres, loin des deux bouts du trajet. */
const MARGIN = 18;
/**
 * Défilement : vitesse de la caméra divisée par sa distance à la surface la plus proche, par seconde. À 2, ce qui passe devant elle à 45° du
 * regard tourne d'un radian par seconde, et met près d'une seconde à traverser un champ de 50° : l'œil le suit. Au-delà, tout file et l'on a la
 * nausée. `NEAREST` : en deçà de tant de mètres, la distance ne compte plus.
 */
export const FLOW = 2, NEAREST = 2;
/** Dans le tunnel, la paroi est tout autour et fuit vers le fond : au bord de l'image, elle défile bien moins vite qu'un sol que l'on survole. */
export const TUNNEL_FLOW = 2 * FLOW;
/** Part du temps où la caméra prend puis perd son allure. Près d'une surface, elle part et arrive déjà lentement : un trajet qu'il faut ralentir s'en contente de moins. */
export const RAMP = 0.3;
const SHORT_RAMP = 0.15;
/** Pas entre deux points où l'on règle l'allure : part de la distance à la surface, et bornes en parts du trajet. */
const KNOT = 0.1, SHORTEST = 1 / 4000, LONGEST = 1 / 150;
/** Pour choisir par où passer : au-delà de cette distance, être plus loin ne vaut plus un détour ; et ce que coûte un coude, en fois la distance à la surface. */
const WIDE = 3000, ELBOW = 0.5;
/** Un virage plus serré que cela (cosinus entre deux tronçons) ferait revenir la caméra sur ses pas : ce qu'il coûte alors, pour ne servir qu'en dernier recours. */
const SHARPEST = -0.3, BACKWARDS = 40;
/** Part de la porte que l'on tient pour ouverte en réglant l'allure : elle s'ouvre et se referme pendant que l'on passe. */
const AJAR = 0.7;
/** Prendre du champ avant d'avancer : tant de mètres au-dessus de la surface d'où l'on part, ou de celle où l'on va. */
const LIFTS = [150, 600, 2500, 6000];
/** Ces tronçons ne restent pas verticaux : on les penche vers l'autre bout, de tant de fois leur hauteur (du plus couché au plus droit), sans dépasser cette part du tronçon suivant, ni raser la surface plus de tant de fois ce que faisait la verticale. */
const LEANS = [1.5, 1, 0.6, 0.3], LEAN_SHARE = 0.45, LEAN_GRAZE = 2;
/** Au-delà de cette distance au cylindre qui contient l'arche, en mètres, inutile de connaître l'obstacle exact. */
const FAR = 2500;
/** Vitesse en racine de la distance à l'obstacle : lent près d'une paroi, rapide au large. Décalage en mètres. */
const SLOWEST = 6;
/** En chemin, l'allure ne retombe pas sous cette part de ce qu'elle a été avant et de ce qu'elle redevient après : ni la porte ouverte, ni une pièce que l'on frôle n'arrêtent la caméra. */
const STEADY = 0.85;
/** Et une fois ralentie pour de bon, elle ne reprend guère d'allure avant de ralentir encore : jamais plus que ce creux divisé par tant. */
const SETTLED = 0.62;
/** Part du changement de longitude faite pendant les premier et dernier tronçons, près du sol. */
const LOW_LEG_TURN = [0.3, 0.1, 0];
/** Dedans : au plus court, sinon au-dessus des reliefs, en restant à cette part de la demi-longueur : jusqu'à l'aplomb de la porte, ou plus loin des fonds. */
const CRUISES = [null, 0.5, 0.45];
/** Dedans, au-delà de tant de degrés à parcourir autour de l'axe, on passe d'abord au milieu de l'air, à cette part de la hauteur entre le soleil intérieur et les reliefs : de près, le sol défilerait tout du long. */
const LONG_TURN = 60, MID_AIR = 0.5;
/** Distance au bord du secteur ouvert, en degrés, en deçà de laquelle un bout du trajet passe par le milieu de la porte. */
const DOOR_EDGE = 8;

const flatDistance = (a: Flat, b: Flat): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a: Flat, b: Flat, t: number): Flat => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export function createPlanner(ark: Ark) {
  const { size, settings, sourceRadius } = ark.geometry, nearest = createNearest(ark);
  const L = size.halfLength, R = size.radius, gap = (size.hubOuter + size.neckRadius) / 2;
  const reach = size.flipRadius + size.petalLength, mouth = size.neckHalf + size.hubOuter, rim = L + size.corollaClearance / 2;
  /** Là où l'on a le plus de place autour du mât, à cet endroit de l'axe : par là on entre dans le Moyeu et l'on va au palier. */
  const still = ark.stateAt(0), middle = (x: number, outer: number): Flat => {
    const from = ark.mastOuterAt(x), tries = Array.from({ length: 24 }, (_, k): Flat => [x, lerp(from, outer, (k + 1) / 25)]), rooms = tries.map(([, r]) => nearest(polarPoint(x, r, 60), 'body', still));
    return tries[rooms.indexOf(rooms.reduce((a, b) => Math.max(a, b)))];
  };
  const bore = (size.hubInner + ark.mastOuterAt(size.hubHalf)) / 2;
  const air = size.seaRadius - size.reliefHeight, doorWidth = settings.defaultOpening.width;

  /** Lieux de passage connus : tour du vaisseau au large et au ras de la coque, creux des fonds, col, volume d'air. */
  const outsideNodes: Flat[] = [-1, 1].flatMap((s): Flat[] => [
    [s * size.mastLength * 1.25, reach * 1.08], [s * size.mastLength * 1.25, R], [s * L, reach * 1.08], [s * L * 0.9, R * 1.12],
    [s * rim, R * 1.02], [s * rim, R * 0.98], [s * L * 0.85, R * 0.7], [s * L * 0.6, R * 0.3], [s * mouth, size.neckRadius * 1.2], [s * size.neckHalf, gap], ...[1, 0.75, 0.5, 0.25].map((t) => middle(s * size.hubHalf * t, size.hubInner)), middle(s * mouth, size.neckRadius), [s * mouth, bore],
    // Dans le creux d'un bout, entre le mât et ce qui l'entoure.
    ...[0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map((t) => middle(s * size.mastLength * t, R / 2)).filter(([x]) => Math.abs(x) > mouth), middle(s * Math.abs(size.coneX), size.coneRadius),
    // Par le petit bout, ouvert, du cône du bouclier d'eau : il ferme le creux du corps de son côté, et la glace l'autre.
    [s * size.mastLength * 1.06, size.coneRadius * 0.6], [s * mouth, size.coneRadius * 0.6],
  ]).concat([[0, reach * 1.08], [0, R * 1.12]]);
  const insideNodes: Flat[] = [-1, 0, 1].flatMap((s): Flat[] => [
    [s * L * 0.3, lerp(sourceRadius(0), air, 0.5)], [s * L * 0.45, air * 0.93], [s * L * 0.64, air * 0.98], [s * L * 0.84, size.seaRadius * 0.97],
  ]);

  /** Distance au plus proche obstacle, corps fermé, au pire des états traversés. */
  function clearanceOf(states: readonly ArkState[]) {
    const closed = states.map((s) => ({ ...s, opening: { ...s.opening, width: 0 } }));
    return (p: Flat, lon: number): number => closed.reduce((best, s) => Math.min(best, ark.obstacleDistance(polarPoint(p[0], p[1], lon), 'body', s)), Infinity);
  }
  /** Au large, la distance au cylindre qui contient l'arche : moins qu'à l'obstacle, et sans calcul. Nulle dedans. */
  const offing = ([x, r]: Flat): number => Math.hypot(Math.max(0, Math.abs(x) - size.sphereX - 2 * size.sphereRadius), Math.max(0, r - reach));
  type Clearance = ReturnType<typeof clearanceOf>;

  /**
   * Un tronçon droit est-il libre ? On avance de la distance à l'obstacle : aucune paroi ne peut être sautée. `null` s'il ne l'est pas ; sinon ce
   * qu'il coûte, sa longueur comptée en distances à la surface : raser une paroi coûte cher, passer au large presque rien.
   */
  function crossing(a: Flat, b: Flat, lonA: number, lonB: number, clearance: Clearance, relaxed: number): number | null {
    const total = flatDistance(a, b), turn = Math.abs(lonB - lonA) * Math.PI / 180 * Math.max(a[1], b[1]), whole = total + turn;
    if (whole < 1e-6) return 0;
    for (let s = 0, cost = 0; ;) {
      const t = Math.min(1, s / whole), p = mix(a, b, t), wide = offing(p), d = wide > FAR ? wide : clearance(p, lerp(lonA, lonB, t));
      if (d < Math.min(MARGIN, relaxed + 0.25 * Math.min(s, whole - s))) return null;
      if (t >= 1) return cost;
      const step = Math.max(Math.min(Math.max(d * 0.8, 0.2), whole - s), 1e-6);
      s += step; cost += step / clamp(d, NEAREST, WIDE);
    }
  }

  /** Plus court chemin de a à b par les lieux connus ; `null` s'il n'y en a pas. Longitude fixe : le relief est vu plus tard. */
  function route(a: Flat, b: Flat, lon: number, inside: boolean, clearance: Clearance, calm: boolean, lean: readonly [boolean, boolean]): Flat[] | null {
    // Le prix d'un virage dépend du tronçon d'avant : la recherche est approchée, et l'on garde la meilleure des deux, prises par chaque bout.
    const there = search(a, b, lon, inside, clearance, calm, lean), back = search(b, a, lon, inside, clearance, calm, [lean[1], lean[0]]);
    return back && (!there || back.cost < there.cost) ? back.line.reverse() : there?.line ?? null;
  }
  function search(a: Flat, b: Flat, lon: number, inside: boolean, clearance: Clearance, calm: boolean, lean: readonly [boolean, boolean]): { readonly line: Flat[]; readonly cost: number } | null {
    const relaxed = Math.min(clearance(a, lon), clearance(b, lon)) * 0.6;
    const straight = crossing(a, b, lon, lon, clearance, relaxed);
    // Tout près, rien ne sert de prendre du champ.
    if (straight !== null && (!calm || straight < 2 * ELBOW)) return { line: [a, b], cost: straight };
    const lifted = (calm ? [a, b] : []).flatMap(([x, r]) => LIFTS.map((h): Flat => [x, inside ? r - h : r + h])).filter(([x, r]) => !inside || r > sourceRadius(clamp(x, -size.sourceHalf, size.sourceHalf)) + MARGIN);
    const nodes = [a, ...(inside ? insideNodes : outsideNodes), ...lifted, b], last = nodes.length - 1;
    const cost = nodes.map((_, i) => (i === 0 ? 0 : Infinity)), from = nodes.map(() => -1), done = nodes.map(() => false);
    while (true) {
      let best = -1;
      nodes.forEach((_, i) => { if (!done[i] && cost[i] < Infinity && (best < 0 || cost[i] < cost[best])) best = i; });
      if (best < 0) return null;
      if (best === last) break;
      done[best] = true;
      nodes.forEach((node, i) => {
        if (done[i] || cost[best] + (calm ? ELBOW : 0) + flatDistance(nodes[best], node) / WIDE >= cost[i]) return;
        const p = nodes[best], q = from[best] < 0 ? null : nodes[from[best]], turn = q ? ((p[0] - q[0]) * (node[0] - p[0]) + (p[1] - q[1]) * (node[1] - p[1])) / Math.max(1e-6, flatDistance(q, p) * flatDistance(p, node)) : 1;
        const free = crossing(p, node, lon, lon, clearance, relaxed);
        const bend = calm ? ELBOW * (2 - turn) + (turn < SHARPEST ? BACKWARDS : 0) : 0, leg = free === null || calm ? free : flatDistance(p, node) / WIDE;
        if (leg !== null && cost[best] + leg + bend < cost[i]) { cost[i] = cost[best] + leg + bend; from[i] = best; }
      });
    }
    const out: Flat[] = [];
    for (let i = last; i >= 0; i = from[i]) out.unshift(nodes[i]);
    // Partir ou arriver à la verticale fait deux angles droits que rien n'impose : on penche ces tronçons vers l'autre bout, tant que la voie
    // reste libre et ne rase pas plus la surface que LEAN_GRAZE fois la verticale. Le trajet devient une seule courbe. Au départ et à l'arrivée seulement, pas à une porte. Dehors seulement : dedans,
    // le relief change d'une longitude à l'autre, et le même trajet ne doit pas dépendre de l'instant où on le prend.
    if (calm && !inside && out.length > 2) {
      for (const start of [true, false]) {
        const k = start ? 1 : out.length - 2, end = out[start ? 0 : out.length - 1], v = out[k], next = out[start ? 2 : out.length - 3];
        if (!lean[start ? 0 : 1] || Math.abs(v[0] - end[0]) > 1e-6 || Math.abs(next[0] - v[0]) < 1e-6) continue;
        const upright = crossing(end, v, lon, lon, clearance, relaxed), height = Math.abs(v[1] - end[1]), room = Math.abs(next[0] - v[0]) * LEAN_SHARE;
        if (upright === null) continue;
        for (const slope of LEANS) {
          const leaned: Flat = [v[0] + Math.sign(next[0] - v[0]) * Math.min(height * slope, room), v[1]];
          const first = crossing(end, leaned, lon, lon, clearance, relaxed);
          if (first === null || first > LEAN_GRAZE * upright || crossing(leaned, next, lon, lon, clearance, relaxed) === null) continue;
          out[k] = leaned;
          break;
        }
      }
    }
    return { line: out, cost: cost[last] };
  }

  /** Porte : où franchir la coque quand un secteur est ouvert, de dehors vers dedans. */
  const door = (insideX: number): readonly [Flat, Flat] => {
    const x = clamp(insideX, -L / 2, L / 2);
    return [[x, R * 1.1], [x, air * 0.95]];
  };

  /** Arrondit les coins et règle l'allure. `lonAt` : longitude d'un sommet dans le repère du corps, pour juger des distances. */
  function shape(anchors: readonly Anchor[], vertices: readonly Vertex[], lonAt: (v: Vertex) => number, clearance: Clearance, doorVertex: number | null, near: (p: Flat, lon: number) => number, duration: number, flow: number): Path {
    const n = vertices.length, lengths = vertices.slice(1).map((v, i) => Math.max(flatDistance(vertices[i].at, v.at) + Math.abs(lonAt(v) - lonAt(vertices[i])) * Math.PI / 180 * Math.min(v.at[1], vertices[i].at[1]), 1e-6));
    // Chaque coin prend au plus la moitié des deux tronçons voisins, et reste près de la ligne quand la place manque.
    const cuts = vertices.map((v, i) => {
      if (i === 0 || i === n - 1) return 0;
      return Math.min(lengths[i - 1] / 2, lengths[i] / 2, Math.max(MARGIN, clearance(v.at, lonAt(v)) * 1.5));
    });
    interface Piece { readonly first: number; readonly length: number; readonly weights: (t: number) => number[] }
    const pieces: Piece[] = [];
    for (let i = 0; i < n - 1; i++) {
      const a = cuts[i] / lengths[i], b = 1 - cuts[i + 1] / lengths[i], from = i;
      if (b > a) pieces.push({ first: from, length: (b - a) * lengths[i], weights: (t) => { const s = lerp(a, b, t); return [1 - s, s]; } });
      if (i + 1 < n - 1) {
        const before = cuts[i + 1] / lengths[i], after = cuts[i + 1] / lengths[i + 1];
        pieces.push({
          first: from, length: 2 * cuts[i + 1],
          weights: (t) => { const p = (1 - t) ** 2, q = 2 * t * (1 - t), r = t * t; return [p * before, p * (1 - before) + q + r * (1 - after), r * after]; },
        });
      }
    }
    const total = pieces.reduce((sum, p) => sum + p.length, 0);
    const blendAt = (s: number): Blend => {
      let rest = clamp(s, 0, 1) * total, k = 0;
      while (k < pieces.length - 1 && rest > pieces[k].length) rest -= pieces[k++].length;
      return { first: pieces[k].first, weights: pieces[k].weights(pieces[k].length > 0 ? clamp(rest / pieces[k].length, 0, 1) : 0) };
    };
    const spot = (s: number): readonly [Flat, number] => {
      const b = blendAt(s);
      let x = 0, r = 0, lon = 0;
      b.weights.forEach((w, j) => { const v = vertices[b.first + j]; x += w * v.at[0]; r += w * v.at[1]; lon += w * lonAt(v); });
      return [[x, r], lon];
    };
    // Points serrés près des surfaces, lâches au large : place, distance à la surface, mètres depuis le point d'avant.
    const parts: number[] = [], away: number[] = [], steps: number[] = [0];
    for (let s = 0, before: Vec3 | null = null; ;) {
      const [at, lon] = spot(s), here = polarPoint(at[0], at[1], lon), d = Math.max(NEAREST, near(at, lon));
      if (before) steps.push(Math.max(distance(before, here), 1e-9));
      parts.push(s); away.push(d); before = here;
      if (s >= 1) break;
      s = Math.min(1, s + clamp(KNOT * d / total, SHORTEST, LONGEST));
    }
    // Une distance ne varie pas plus vite qu'on n'avance : là où celle du modèle saute (en entrant dans le corps), on ralentit avant.
    for (let i = 1; i < away.length; i++) away[i] = Math.min(away[i], away[i - 1] + steps[i]);
    for (let i = away.length - 2; i >= 0; i--) away[i] = Math.min(away[i], away[i + 1] + steps[i + 1]);
    // Allure : en racine de la distance à la surface, sans creux en chemin, et jamais plus de `steep` fois cette distance.
    const last = parts.length - 1, free = away.map((d) => Math.sqrt(d + SLOWEST)), ahead = [...free];
    for (let i = last - 1; i >= 0; i--) ahead[i] = Math.max(free[i], ahead[i + 1]);
    let fastest = 0;
    for (let i = 0; i <= last; i++) { fastest = Math.max(fastest, free[i]); free[i] = Math.max(free[i], STEADY * Math.min(fastest, ahead[i])); }
    /** Une seule pointe d'allure : de là vers chaque bout, ce qui dépasse trop le creux déjà passé est rabattu. */
    const settle = (v: number[]): number[] => {
      const top = v.indexOf(v.reduce((a, b) => Math.max(a, b)));
      for (const way of [1, -1]) for (let i = top, low = v[top]; i >= 0 && i <= last; i += way) { low = Math.min(low, v[i]); v[i] = Math.min(v[i], low / SETTLED); }
      return v;
    };
    const asks = (v: readonly number[], steep: number, ramp: number): number => steep / flow / (1 - ramp) * steps.reduce((sum, m, i) => (i ? sum + 2 * m / (v[i - 1] + v[i]) : 0), 0);
    let paces = free, needs = Infinity, ramp = RAMP;
    const ratios = free.map((v, i) => v / away[i]), least = ratios.reduce((a, b) => Math.min(a, b));
    for (let steep = ratios.reduce((a, b) => Math.max(a, b)); needs > duration; steep *= 0.7) {
      const tried = settle(free.map((v, i) => Math.min(v, steep * away[i]))), asked = asks(tried, steep, RAMP);
      if (asked < needs) { needs = asked; paces = tried; }
      if (steep < least) break;
    }
    if (needs > duration) { ramp = SHORT_RAMP; needs = Math.max(duration, needs * (1 - RAMP) / (1 - ramp)); }
    const time = [0];
    for (let i = 1; i <= last; i++) time.push(time[i - 1] + 2 * steps[i] / (paces[i - 1] + paces[i]));
    const whole = time[last];
    /** Allure en parts du trajet, à un de ces points. */
    const rates = paces.map((v, i) => { const a = Math.max(0, i - 1), b = Math.min(last, i + 1); return v * (parts[b] - parts[a]) / steps.slice(a + 1, b + 1).reduce((x, y) => x + y, 0); });
    const timeOf = (s: number): number => { const k = clamp(s, 0, 1); let i = 0; while (i < last - 1 && parts[i + 1] < k) i++; return lerp(time[i], time[i + 1], (k - parts[i]) / (parts[i + 1] - parts[i])) / whole; };
    let doorTimes: [number, number] | null = null;
    if (doorVertex !== null) {
      const along = (i: number): number => lengths.slice(0, i).reduce((sum, l) => sum + l, 0) / lengths.reduce((sum, l) => sum + l, 0);
      doorTimes = [timeOf(along(doorVertex) - 0.01), timeOf(along(doorVertex + 1) + 0.01)];
    }
    return {
      anchors, vertices, door: doorTimes, needs, ramp,
      blend(u) {
        if (u <= 0) return { first: 0, weights: [1] };
        if (u >= 1) return { first: n - 1, weights: [1] };
        const goal = u * whole;
        let lo = 0, hi = last;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (time[mid] <= goal) lo = mid; else hi = mid; }
        // Cubique d'Hermite sur la réciproque : la vitesse reste continue d'un échantillon à l'autre. Pentes bornées à 3, sans quoi elle reviendrait en arrière.
        const h = time[lo + 1] - time[lo], long = parts[lo + 1] - parts[lo], t = (goal - time[lo]) / h, a = Math.min(3, rates[lo] * h / long), b = Math.min(3, rates[lo + 1] * h / long);
        return blendAt(parts[lo] + long * ((t ** 3 - 2 * t * t + t) * a + (3 * t * t - 2 * t ** 3) + (t ** 3 - t * t) * b));
      },
    };
  }

  /**
   * Trajets possibles, du meilleur au pis-aller. L'appelant garde le premier qui passe sa vérification en volume.
   * `states` : états traversés, obstacles de tous à éviter ; `ends` : ceux des deux bouts. `duration` : celle que l'on voudrait ; `flow` : défilement admis. `lonBody` : longitude d'un point de passage dans le repère du corps, au milieu du trajet, sans saut d'un tour.
   */
  function* plans(stops: readonly Anchor[], lonBody: (anchors: readonly Anchor[]) => number[], states: readonly ArkState[], ends: readonly [ArkState, ArkState], openLon: number, mode: Route, duration: number, flow: number): Generator<Path> {
    if (yield* plansThrough(stops, lonBody, states, ends, openLon, mode, true, duration, flow)) yield* plansThrough(stops, lonBody, states, ends, openLon, mode, false, duration, flow);
  }
  /** `short` : un bout déjà dans l'embrasure tient lieu de porte ; sinon on passe toujours par les deux côtés. Rend vrai si cela s'est présenté. */
  function* plansThrough(stops: readonly Anchor[], lonBody: (anchors: readonly Anchor[]) => number[], states: readonly ArkState[], ends: readonly [ArkState, ArkState], openLon: number, mode: Route, short: boolean, duration: number, flow: number): Generator<Path, boolean> {
    const clearance = clearanceOf(states), sheltered = clearanceOf(states.slice(-1)), inHabitat = (a: Anchor): boolean => ark.region(polarPoint(a.at[0], a.at[1], 0)) === 'habitat';
    const inWall = (a: Anchor): boolean => ark.region(polarPoint(a.at[0], a.at[1], 0)) === 'wall';
    const stopLons = lonBody(stops);
    // Points de passage : ceux du contenu, plus la porte entre dehors et dedans, plus le col si on le demande.
    const anchors: Anchor[] = [stops[0]];
    let doorStart: number | null = null, shortened = false;
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i], aIn = inHabitat(a), bIn = inHabitat(b);
      const [outer, inner] = door((aIn ? a : b).at[0]);
      /** Un bout déjà dans le secteur à ouvrir, entre les deux côtés de la porte : il en tient lieu. Y passer ferait faire un aller-retour. */
      const atDoor = (k: number, [x, r]: Flat): boolean => {
        if (!short || r <= inner[1] || r >= outer[1] || Math.abs(x) >= L / 2) return false;
        // Une vue prise dans la place du secteur retiré (la paroi en coupe) est déjà dans l'ouverture, même tout près de son bord.
        const { width, longitude } = (k === 0 ? ends[0] : ends[1]).opening, within = (center: number, half: number): boolean => Math.abs(wrapDegrees(stopLons[k] - center)) < half;
        return within(openLon, doorWidth / 2 - DOOR_EDGE) || ((k === 0 || k === stops.length - 1) && width > 0 && within(longitude, width / 2));
      };
      const gate = (at: Flat): Anchor => ({ at, lon: openLon, frame: 'body' });
      // Un bout pris dans l'épaisseur de la coque ouverte en sort d'abord, du côté où l'on va.
      // Deux bouts dans la place du secteur retiré : rien entre eux.
      // Deux vues du dehors, corps fermé au départ comme à l'arrivée : aucune raison de l'ouvrir, même au droit du secteur.
      const needsDoor = aIn || bIn || ends[0].opening.width > 0 || ends[1].opening.width > 0;
      if (needsDoor && atDoor(i - 1, a.at) && atDoor(i, b.at)) { doorStart = anchors.length - 1; shortened = true; }
      else if (inWall(a)) { doorStart = anchors.length - 1; anchors.push({ at: bIn ? [a.at[0], inner[1]] : [a.at[0], outer[1]], lon: a.lon, frame: a.frame }); }
      else if (inWall(b)) { doorStart = anchors.length; anchors.push({ at: aIn ? [b.at[0], inner[1]] : [b.at[0], outer[1]], lon: b.lon, frame: b.frame }); }
      else if (aIn !== bIn) {
        const first = atDoor(i - 1, a.at), last = atDoor(i, b.at);
        shortened ||= first || last;
        doorStart = anchors.length - (first ? 1 : 0);
        anchors.push(...(first ? [] : [gate(aIn ? inner : outer)]), ...(last ? [] : [gate(aIn ? outer : inner)]));
      } else if (mode === 'axe' && !aIn && i === 1) {
        const side = a.at[0] <= b.at[0] ? 1 : -1;
        for (const s of [-side, side]) anchors.push({ at: [s * size.neckHalf, gap], lon: a.lon, frame: a.frame });
      }
      anchors.push(b);
    }
    // Ce que la caméra a près d'elle en chemin, dans l'état du bout le plus proche ; le corps ouvert, le temps de passer. Dans l'épaisseur de la paroi, seul compte l'état où elle est ouverte.
    const [wide, ajar] = [1, AJAR].map((part) => ends.map((s): ArkState => ({ ...s, rotation: 0, opening: doorStart === null ? s.opening : { longitude: openLon, width: Math.max(part * doorWidth, ...ends.map((e) => e.opening.width)) } })));
    // Ce qui est près d'un bout n'est jamais plus loin que lui : même quand l'ouverture l'a retiré, on y arrive, et l'on en part, doucement.
    const grounds = [0, stops.length - 1].map((k) => { const at = polarPoint(stops[k].at[0], stops[k].at[1], stopLons[k]); return { at, room: Math.max(NEAREST, nearest(at, 'body', { ...ends[k ? 1 : 0], rotation: 0 })) }; });
    const near = ([x, r]: Flat, lon: number): number => { const p = polarPoint(x, r, lon), place = ark.region(p), [a, b] = (place === 'wall' ? wide : ajar).map((s) => nearest(p, 'body', s)), [toA, toB] = grounds.map(({ at }) => distance(at, p)); return (place === 'tunnel' ? TUNNEL_FLOW / FLOW : 1) * Math.min(place === 'wall' ? Math.max(a, b) : toA < toB ? a : b, ...grounds.map(({ at, room }) => room + distance(at, p))); };
    const lons = lonBody(anchors), variants = anchors.some(inHabitat), known = new Map<number, Flat[] | null>();
    /** Chemin d'un tronçon, cherché une fois pour toutes les variantes. Dedans, ni la glace ni la corolle ne comptent. */
    const routeOf = (leg: number, inside: boolean, calm: boolean): Flat[] | null => {
      if (!known.has(leg)) known.set(leg, route(anchors[leg].at, anchors[leg + 1].at, lons[leg], inside, inside ? sheltered : clearance, calm, [leg === 0, leg === anchors.length - 2]));
      return known.get(leg) ?? null;
    };
    const around = anchors.some((a, i) => i > 0 && inHabitat(a) && inHabitat(anchors[i - 1]) && Math.abs(lons[i] - lons[i - 1]) > LONG_TURN);
    const cruises: readonly (readonly [cruise: number | null, height: number])[] = [...(around ? [[0.3, lerp(sourceRadius(0), air, MID_AIR)] as const] : []), ...CRUISES.map((c) => [c, air * 0.93] as const)];
    const mixed = LOW_LEG_TURN.flatMap((lowTurn) => cruises.slice(around ? 1 : 0).map((c) => [lowTurn, ...c] as const)), high = around ? [...LOW_LEG_TURN].reverse().map((lowTurn) => [lowTurn, ...cruises[0]] as const) : [];
    // Dehors, à défaut du chemin le plus calme, le plus court.
    for (const calm of [true, false]) {
    known.clear();
    for (const [lowTurn, cruise, height] of [...high, ...mixed]) {
      const vertices: Vertex[] = [{ at: anchors[0].at, leg: 0, share: 0 }];
      let doorVertex: number | null = null, blocked = false;
      for (let leg = 0; leg < anchors.length - 1 && !blocked; leg++) {
        const a = anchors[leg], b = anchors[leg + 1], inside = inHabitat(a) || inHabitat(b);
        let line: Flat[] | null;
        if (leg === doorStart) { doorVertex = vertices.length - 1; line = [a.at, b.at]; }
        else if (mode === 'axe' && anchors.length === 4 && leg === 1) line = [a.at, b.at]; // le col, d'un bout à l'autre
        else if (inside && cruise !== null) {
          // Monter au-dessus des reliefs, tourner, redescendre.
          const high = height < air * 0.9 ? height : Math.min(a.at[1], b.at[1], height), x = (v: Flat): number => clamp(v[0], -L * cruise, L * cruise);
          line = [a.at, [lerp(x(a.at), x(b.at), 0.2), high], [lerp(x(a.at), x(b.at), 0.8), high], b.at];
        } else line = routeOf(leg, inside, calm);
        if (!line) { blocked = true; break; }
        // Longitude : répartie selon la longueur, moins près du sol.
        const pieces = line.slice(1).map((p, i) => Math.max(flatDistance(line[i], p), 1e-3) * (line.length > 2 && inside && (i === 0 || i === line.length - 2) ? lowTurn : 1));
        const sum = pieces.reduce((s, v) => s + v, 0) || 1;
        let run = 0;
        line.slice(1).forEach((at, i) => { run += pieces[i]; vertices.push({ at, leg, share: i === line.length - 2 ? 1 : run / sum }); });
      }
      if (!blocked) yield shape(anchors, vertices, (v) => lerp(lons[v.leg], lons[Math.min(v.leg + 1, lons.length - 1)], v.share), clearance, doorVertex, near, duration, flow);
      if (!variants) break;
    }
    }
    return shortened;
  }

  /** Longitude du secteur à ouvrir : celui de l'arrivée, sinon celui du départ, sinon celui par défaut. */
  function openingLongitude(states: readonly ArkState[]): number {
    const open = [...states].reverse().find((s) => s.opening.width > 0);
    return (open ?? { opening: settings.defaultOpening }).opening.longitude;
  }

  return { plans, openingLongitude, doorWidth };
}
export type Planner = ReturnType<typeof createPlanner>;

/** Position d'un mélange de sommets, longitudes données dans le repère fixe pour chaque point de passage. */
export function blendPosition(path: Path, { first, weights }: Blend, longitudes: readonly number[]): { readonly position: Vec3; readonly lon: number } {
  let x = 0, r = 0, lon = 0;
  weights.forEach((w, i) => {
    const v = path.vertices[first + i];
    x += w * v.at[0]; r += w * v.at[1];
    lon += w * lerp(longitudes[v.leg], longitudes[Math.min(v.leg + 1, longitudes.length - 1)], v.share);
  });
  return { position: polarPoint(x, r, lon), lon };
}

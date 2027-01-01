// Trajet de caméra en coordonnées de l'arche : une ligne brisée dans le demi-plan (x, r), aux coins arrondis, la longitude à part.
// Tous les obstacles du modèle étant de révolution, éviter une collision dans ce demi-plan suffit ; le relief, lui, est revérifié en volume.
import type { ArkState, Frame, Route, Vec3 } from '../app/contracts.ts';
import type { Ark } from '../model/index.ts';
import { clamp, lerp, polarPoint, wrapDegrees } from '../model/index.ts';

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
}

/** Distance gardée au plus près d'un obstacle, en mètres, loin des deux bouts du trajet. */
const MARGIN = 18;
const SAMPLES = 160;
/** Au-delà de cette distance au cylindre qui contient l'arche, en mètres, inutile de connaître l'obstacle exact. */
const FAR = 2500;
/** Vitesse en racine de la distance à l'obstacle : lent près d'une paroi, rapide au large. Décalage en mètres. */
const SLOWEST = 6;
/** En chemin, l'allure ne retombe pas sous cette part de ce qu'elle a été avant et de ce qu'elle redevient après : ni la porte ouverte, ni une pièce que l'on frôle n'arrêtent la caméra. */
const STEADY = 0.85;
/** Part du changement de longitude faite pendant les premier et dernier tronçons, près du sol. */
const LOW_LEG_TURN = [0.3, 0.1, 0];
/** Dedans : au plus court, sinon au-dessus des reliefs, en restant à cette part de la demi-longueur : jusqu'à l'aplomb de la porte, ou plus loin des fonds. */
const CRUISES = [null, 0.5, 0.45];
/** Distance au bord du secteur ouvert, en degrés, en deçà de laquelle un bout du trajet passe par le milieu de la porte. */
const DOOR_EDGE = 8;

const flatDistance = (a: Flat, b: Flat): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a: Flat, b: Flat, t: number): Flat => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export function createPlanner(ark: Ark) {
  const { size, settings, sourceRadius } = ark.geometry;
  const L = size.halfLength, R = size.radius, gap = (size.hubOuter + size.neckRadius) / 2;
  const reach = size.flipRadius + size.petalLength, mouth = size.neckHalf + size.hubOuter, rim = L + size.corollaClearance / 2;
  /** Dans le Moyeu, entre le mât et lui : par là on va au palier. */
  const bore = (size.hubInner + ark.mastOuterAt(size.hubHalf)) / 2;
  const air = size.seaRadius - size.reliefHeight, doorWidth = settings.defaultOpening.width;

  /** Lieux de passage connus : tour du vaisseau au large et au ras de la coque, creux des fonds, col, volume d'air. */
  const outsideNodes: Flat[] = [-1, 1].flatMap((s): Flat[] => [
    [s * size.mastLength * 1.25, reach * 1.08], [s * size.mastLength * 1.25, R], [s * L, reach * 1.08], [s * L * 0.9, R * 1.12],
    [s * rim, R * 1.02], [s * rim, R * 0.98], [s * L * 0.85, R * 0.7], [s * L * 0.6, R * 0.3], [s * mouth, size.neckRadius * 1.2], [s * size.neckHalf, gap], [s * mouth, bore],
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

  /** Un tronçon droit est-il libre ? On avance de la distance à l'obstacle : aucune paroi ne peut être sautée. */
  function isFree(a: Flat, b: Flat, lonA: number, lonB: number, clearance: Clearance, relaxed: number): boolean {
    const total = flatDistance(a, b), turn = Math.abs(lonB - lonA) * Math.PI / 180 * Math.max(a[1], b[1]), whole = total + turn;
    if (whole < 1e-6) return true;
    for (let s = 0; ;) {
      const t = Math.min(1, s / whole), p = mix(a, b, t), wide = offing(p), d = wide > FAR ? wide : clearance(p, lerp(lonA, lonB, t));
      if (d < Math.min(MARGIN, relaxed + 0.25 * Math.min(s, whole - s))) return false;
      if (t >= 1) return true;
      s += Math.max(d * 0.8, 0.2);
    }
  }

  /** Plus court chemin de a à b par les lieux connus ; `null` s'il n'y en a pas. Longitude fixe : le relief est vu plus tard. */
  function route(a: Flat, b: Flat, lon: number, inside: boolean, clearance: Clearance): Flat[] | null {
    const relaxed = Math.min(clearance(a, lon), clearance(b, lon)) * 0.6;
    if (isFree(a, b, lon, lon, clearance, relaxed)) return [a, b];
    const nodes = [a, ...(inside ? insideNodes : outsideNodes), b], last = nodes.length - 1;
    const cost = nodes.map((_, i) => (i === 0 ? 0 : Infinity)), from = nodes.map(() => -1), done = nodes.map(() => false);
    while (true) {
      let best = -1;
      nodes.forEach((_, i) => { if (!done[i] && cost[i] < Infinity && (best < 0 || cost[i] < cost[best])) best = i; });
      if (best < 0) return null;
      if (best === last) break;
      done[best] = true;
      nodes.forEach((node, i) => {
        const next = cost[best] + flatDistance(nodes[best], node);
        if (!done[i] && next < cost[i] && isFree(nodes[best], node, lon, lon, clearance, relaxed)) { cost[i] = next; from[i] = best; }
      });
    }
    const out: Flat[] = [];
    for (let i = last; i >= 0; i = from[i]) out.unshift(nodes[i]);
    return out;
  }

  /** Porte : où franchir la coque quand un secteur est ouvert, de dehors vers dedans. */
  const door = (insideX: number): readonly [Flat, Flat] => {
    const x = clamp(insideX, -L / 2, L / 2);
    return [[x, R * 1.1], [x, air * 0.95]];
  };

  /** Arrondit les coins et règle l'allure. `lonAt` : longitude d'un sommet dans le repère du corps, pour juger des distances. */
  function shape(anchors: readonly Anchor[], vertices: readonly Vertex[], lonAt: (v: Vertex) => number, clearance: Clearance, doorVertex: number | null): Path {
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
    // Temps passé : inverse de la vitesse, elle-même en racine de la distance à l'obstacle.
    const pace = Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const b = blendAt(i / SAMPLES);
      let x = 0, r = 0, lon = 0;
      b.weights.forEach((w, j) => { const v = vertices[b.first + j]; x += w * v.at[0]; r += w * v.at[1]; lon += w * lonAt(v); });
      return Math.sqrt(clearance([x, r], lon) + SLOWEST);
    });
    const ahead = [...pace];
    for (let i = SAMPLES - 1; i >= 0; i--) ahead[i] = Math.max(pace[i], ahead[i + 1]);
    let fastest = 0;
    const slowness = pace.map((v, i) => { fastest = Math.max(fastest, v); return 1 / Math.max(v, STEADY * Math.min(fastest, ahead[i])); });
    const time = [0];
    for (let i = 0; i < SAMPLES; i++) time.push(time[i] + (slowness[i] + slowness[i + 1]) / 2);
    const whole = time[SAMPLES];
    const timeOf = (s: number): number => { const k = clamp(s, 0, 1) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(k)); return lerp(time[i], time[i + 1], k - i) / whole; };
    let doorTimes: [number, number] | null = null;
    if (doorVertex !== null) {
      const along = (i: number): number => lengths.slice(0, i).reduce((sum, l) => sum + l, 0) / lengths.reduce((sum, l) => sum + l, 0);
      doorTimes = [timeOf(along(doorVertex) - 0.01), timeOf(along(doorVertex + 1) + 0.01)];
    }
    return {
      anchors, vertices, door: doorTimes,
      blend(u) {
        if (u <= 0) return { first: 0, weights: [1] };
        if (u >= 1) return { first: n - 1, weights: [1] };
        const goal = u * whole;
        let lo = 0, hi = SAMPLES;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (time[mid] <= goal) lo = mid; else hi = mid; }
        // Cubique d'Hermite sur la réciproque : la vitesse reste continue d'un échantillon à l'autre. Pentes bornées à 3, sans quoi elle reviendrait en arrière.
        const h = time[lo + 1] - time[lo], t = (goal - time[lo]) / h, a = Math.min(3, h / slowness[lo]), b = Math.min(3, h / slowness[lo + 1]);
        return blendAt((lo + (t ** 3 - 2 * t * t + t) * a + (3 * t * t - 2 * t ** 3) + (t ** 3 - t * t) * b) / SAMPLES);
      },
    };
  }

  /**
   * Trajets possibles, du meilleur au pis-aller. L'appelant garde le premier qui passe sa vérification en volume.
   * `lonBody` : longitude d'un point de passage dans le repère du corps, au milieu du trajet, sans saut d'un tour.
   */
  function* plans(stops: readonly Anchor[], lonBody: (anchors: readonly Anchor[]) => number[], states: readonly ArkState[], openLon: number, mode: Route): Generator<Path> {
    if (yield* plansThrough(stops, lonBody, states, openLon, mode, true)) yield* plansThrough(stops, lonBody, states, openLon, mode, false);
  }
  /** `short` : un bout déjà dans l'embrasure tient lieu de porte ; sinon on passe toujours par les deux côtés. Rend vrai si cela s'est présenté. */
  function* plansThrough(stops: readonly Anchor[], lonBody: (anchors: readonly Anchor[]) => number[], states: readonly ArkState[], openLon: number, mode: Route, short: boolean): Generator<Path, boolean> {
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
      const atDoor = (k: number, [x, r]: Flat): boolean => short && r > inner[1] && r < outer[1] && Math.abs(x) < L / 2 && Math.abs(wrapDegrees(stopLons[k] - openLon)) < doorWidth / 2 - DOOR_EDGE;
      const gate = (at: Flat): Anchor => ({ at, lon: openLon, frame: 'body' });
      // Un bout pris dans l'épaisseur de la coque ouverte en sort d'abord, du côté où l'on va.
      if (inWall(a)) { doorStart = anchors.length - 1; anchors.push({ at: bIn ? [a.at[0], inner[1]] : [a.at[0], outer[1]], lon: a.lon, frame: a.frame }); }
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
    const lons = lonBody(anchors), variants = anchors.some(inHabitat), known = new Map<number, Flat[] | null>();
    /** Chemin d'un tronçon, cherché une fois pour toutes les variantes. Dedans, ni la glace ni la corolle ne comptent. */
    const routeOf = (leg: number, inside: boolean): Flat[] | null => {
      if (!known.has(leg)) known.set(leg, route(anchors[leg].at, anchors[leg + 1].at, lons[leg], inside, inside ? sheltered : clearance));
      return known.get(leg) ?? null;
    };
    for (const lowTurn of LOW_LEG_TURN) for (const cruise of CRUISES) {
      const vertices: Vertex[] = [{ at: anchors[0].at, leg: 0, share: 0 }];
      let doorVertex: number | null = null, blocked = false;
      for (let leg = 0; leg < anchors.length - 1 && !blocked; leg++) {
        const a = anchors[leg], b = anchors[leg + 1], inside = inHabitat(a) || inHabitat(b);
        let line: Flat[] | null;
        if (leg === doorStart) { doorVertex = vertices.length - 1; line = [a.at, b.at]; }
        else if (inside && cruise !== null) {
          // Monter au-dessus des reliefs, tourner, redescendre.
          const high = Math.min(a.at[1], b.at[1], air * 0.93), x = (v: Flat): number => clamp(v[0], -L * cruise, L * cruise);
          line = [a.at, [lerp(x(a.at), x(b.at), 0.2), high], [lerp(x(a.at), x(b.at), 0.8), high], b.at];
        } else line = routeOf(leg, inside);
        if (!line) { blocked = true; break; }
        // Longitude : répartie selon la longueur, moins près du sol.
        const pieces = line.slice(1).map((p, i) => Math.max(flatDistance(line[i], p), 1e-3) * (line.length > 2 && inside && (i === 0 || i === line.length - 2) ? lowTurn : 1));
        const sum = pieces.reduce((s, v) => s + v, 0) || 1;
        let run = 0;
        line.slice(1).forEach((at, i) => { run += pieces[i]; vertices.push({ at, leg, share: i === line.length - 2 ? 1 : run / sum }); });
      }
      if (!blocked) yield shape(anchors, vertices, (v) => lerp(lons[v.leg], lons[Math.min(v.leg + 1, lons.length - 1)], v.share), clearance, doorVertex);
      if (!variants) return shortened;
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

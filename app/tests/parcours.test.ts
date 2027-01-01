// Parcours guidé : trajets continus, sans paroi traversée, toujours les mêmes au même instant ; et la logique de navigation.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ArkState, Pose, Vec3 } from '../src/app/contracts.ts';
import { add, convertPose, createRandom, cross, distance, dot, hashString, length, polarPoint, poseBasis, scale, sub, toPolar } from '../src/model/index.ts';
import { createFraming } from '../src/tour/framing.ts';
import { changeOf, countWords, createAutoplay, createNearest, FLOW, NEAREST, TUNNEL_FLOW, createOrbit, createPlayer, createRoom, createTimeline, createTransitions, destinationOf, DWELL, PACES, pointState, readingTime, stepWait, type PlaybackSettings, type Shot, type Transition } from '../src/tour/index.ts';
import { dragOf, gestureOf } from '../src/app/view-controls.ts';
import { ark, dataset } from './outils.ts';

const { steps, pointsOfInterest: points } = dataset.content, { size, terrainAltitude } = ark.geometry;
const transitions = createTransitions(ark), timeline = createTimeline(ark, steps, transitions), FRAME = 1 / 60;

/** Ce qui ne va pas à un instant : dans une paroi, sous le sol, dans l'axe. */
function fault({ pose, state }: Shot): string | null {
  const p = convertPose(pose, 'body', state.rotation).position, q = toPolar(p), region = ark.region(p), open = ark.inOpening(q.lon, state);
  if (region === 'wall' && !open) return 'dans la paroi';
  if (region === 'habitat' && !open && size.seaRadius - q.r < terrainAltitude(q.lon, q.x)) return 'sous le sol';
  if (Math.abs(q.x) < ark.mastReach && q.r < ark.mastOuterAt(q.x)) return 'dans le mât';
  return null;
}
function checkRun(at: (time: number) => Shot, duration: number, frame: number, what: string): void {
  let before: Shot | null = null;
  for (let t = 0; t <= duration + 1e-9; t += frame) {
    const shot = at(t);
    expect(fault(shot), `${what}, ${t.toFixed(2)} s`).toBeNull();
    if (before) {
      const [a, b] = [before, shot].map((s) => convertPose(s.pose, 'body', s.state.rotation).position);
      expect(ark.crossesShell(a, b, 'body', shot.state), `${what} : paroi traversée à ${t.toFixed(2)} s`).toBe(false);
    }
    before = shot;
  }
}
const fixed = ({ pose, state }: Shot): Pose => convertPose(pose, 'fixed', state.rotation);

describe('contenu du parcours', () => {
  it('tient une douzaine d\'étapes en quatre chapitres, et une vingtaine de lieux, dehors et dedans', () => {
    expect(dataset.content.chapters).toHaveLength(4);
    expect(steps.length).toBeGreaterThanOrEqual(12);
    expect(points.length).toBeGreaterThanOrEqual(20);
    for (const zone of ['outside', 'inside']) expect(points.filter((p) => p.zone === zone).length).toBeGreaterThanOrEqual(8);
  });
  it.each([...steps, ...points])('$id : vue immobile dans son référentiel, libre d\'obstacle', (place) => {
    const state = pointState(ark, place.state, ark.stateAt(0)), a = ark.resolveView(place.view, state), b = ark.resolveView(place.view, { ...state, rotation: state.rotation + 77 });
    expect(distance(a.position, b.position)).toBeLessThan(1e-6);
    expect(distance(a.target, b.target)).toBeLessThan(1e-6);
    expect(fault({ pose: a, state })).toBeNull();
    expect(ark.obstacleDistance(a.position, a.frame, state)).toBeGreaterThan(0.9);
  });
  it('range chaque lieu du bon côté de la coque', () => {
    for (const p of points) {
      const state = pointState(ark, p.state, ark.stateAt(0)), pose = convertPose(ark.resolveView(p.view, state), 'body', state.rotation), region = ark.region(pose.position), removed = ark.inOpening(toPolar(pose.position).lon, state);
      // Du dehors aussi : le tunnel, et la paroi en coupe, que l'on regarde depuis la place du secteur retiré.
      if (p.zone === 'inside') expect(region, p.id).toBe('habitat'); else expect(removed ? ['outside', 'tunnel', 'wall'] : ['outside', 'tunnel'], p.id).toContain(region);
    }
  });
  it('n\'a aucune marque de source dans les textes, et des étapes assez courtes', () => {
    const texts = [...steps.flatMap((s) => [s.title, s.text]), ...points.flatMap((p) => [p.name, p.summary]), ...Object.values(dataset.content.elements).flatMap((e) => [e.name, e.summary])];
    for (const text of texts) if (text) for (const t of [text.fr, text.en]) expect(t).not.toMatch(/\[[SDE] |\b(t|fs-|sp-)\d{5,}/);
    for (const s of steps) for (const t of [s.text.fr, s.text.en]) expect(t.length, s.id).toBeLessThan(440);
  });
});

describe('parcours rejoué d\'une traite', () => {
  it.each(steps.slice(1).map((s, i) => [s.id, i + 1] as const))('%s : un vrai trajet, sans paroi ni sol traversés', (id, index) => {
    const run = timeline.transition(index) as Transition;
    expect(run.kind).toBe('path');
    checkRun((t) => run.at(t), run.duration, FRAME, id);
  });
  it('ne saute jamais : position, regard et état continus d\'une image à l\'autre', () => {
    let before = timeline.at(0), last: Vec3 = [0, 0, 0];
    for (let t = FRAME; t <= timeline.duration; t += FRAME) {
      const now = timeline.at(t), a = fixed(before), b = fixed(now), move = sub(b.position, a.position);
      const where = `${now.step} à ${t.toFixed(2)} s`;
      // Un saut se verrait comme un pas sans rapport avec le précédent.
      expect(distance(move, last), where).toBeLessThan(0.1 * length(last) + 4);
      expect(Math.acos(Math.min(1, dot(poseBasis(a).forward, poseBasis(b).forward))) * 180 / Math.PI, where).toBeLessThan(1.2);
      expect(Math.acos(Math.min(1, dot(poseBasis(a).up, poseBasis(b).up))) * 180 / Math.PI, where).toBeLessThan(1.2);
      for (const key of ['ice', 'flip', 'engines'] as const) expect(Math.abs(now.state[key] - before.state[key]), where).toBeLessThan(0.02);
      expect(now.state.rotation - before.state.rotation).toBeCloseTo(ark.degreesPerSecond * FRAME, 6);
      before = now; last = move;
    }
  });
  it('change de référentiel sans à-coup : la vitesse est continue au départ et à l\'arrivée', () => {
    const e = 1e-3, speed = (t: number): Vec3 => { const a = fixed(timeline.at(t - e)).position, b = fixed(timeline.at(t + e)).position; return [0, 1, 2].map((k) => (b[k] - a[k]) / (2 * e)) as unknown as Vec3; };
    timeline.steps.slice(1).forEach(({ id, time }, i) => {
      const { duration, travel } = timeline.transition(i + 1) as Transition;
      for (const moment of [time, time - duration + travel, time - duration]) {
        const before = speed(moment - 3 * e), after = speed(moment + 3 * e);
        expect(distance(before, after), id).toBeLessThan(0.02 * ark.obstacleDistance(timeline.at(moment).pose.position, timeline.at(moment).pose.frame, timeline.at(moment).state) + 4);
      }
    });
  });
  it('montre la même chose au même instant, quel que soit l\'ordre où on le demande', () => {
    const other = createTimeline(ark, steps), times = Array.from({ length: 60 }, (_, i) => (i * 37 % 60) / 60 * timeline.duration);
    for (const t of times) expect(other.at(t)).toEqual(timeline.at(t));
  });
  it('arrive à l\'instant annoncé, exactement sur la vue demandée', () => {
    timeline.steps.forEach(({ id, time }, i) => {
      const { pose, state, step, progress } = timeline.at(time), wanted = ark.resolveView(steps[i].view, state);
      expect([step, progress]).toEqual([id, 1]);
      expect(pose).toEqual(wanted);
      const { rotation: _, ...rest } = state, { rotation: __, ...expected } = ark.resolveState(steps[i].state);
      expect(rest).toEqual(expected);
    });
    expect(timeline.duration).toBeCloseTo(timeline.steps[steps.length - 1].time + DWELL);
  });
});

// ─── Ce que l'on voit d'une étape à la suivante ─────────────────────────────────────────────────────────────────
describe('enchaînement des étapes', () => {
  /** En chemin, creux admis de la vitesse : part de ce qu'elle était avant et de ce qu'elle redevient après. Et pas des mesures (s). */
  const HOLLOW = 0.6, STEP = 0.1;
  const moves = steps.slice(1).map((s, i) => [s.id, i + 1] as const);
  it.each(moves)('%s : la caméra ne s\'arrête pas en route, et ne s\'approche pas pour s\'éloigner ensuite', (id, index) => {
    const { at, travel } = timeline.transition(index) as Transition, count = Math.round(travel / STEP);
    // Entre deux vues du corps, c'est par rapport à lui, qui tourne, que l'on avance.
    const frame = [steps[index - 1], steps[index]].every((s) => s.view.frame === 'body') ? 'body' : 'fixed', places = Array.from({ length: count + 1 }, (_, k) => { const shot = at(travel * k / count); return convertPose(shot.pose, frame, shot.state.rotation).position; });
    const speeds = places.slice(1).map((p, k) => distance(p, places[k]) * count / travel), most = (v: readonly number[]): number => v.reduce((a, b) => Math.max(a, b), 0);
    speeds.forEach((v, k) => expect(v, `${id} à ${(k * travel / count).toFixed(1)} s`).toBeGreaterThan(HOLLOW * Math.min(most(speeds.slice(0, k)), most(speeds.slice(k + 1))) - 1e-6));
    // Au plus un détour au départ, pour sortir ou contourner ; ensuite, la destination ne fait que se rapprocher.
    const left = places.map((p) => distance(p, places[count])), farthest = left.indexOf(most(left));
    for (let k = 1; k <= count; k++) expect((left[k] - left[k - 1]) * (k <= farthest ? -1 : 1), `${id} à ${(k * travel / count).toFixed(1)} s`).toBeLessThan(0.002 * left[farthest] + 1);
  });
  /** Défilement d'un trajet : vitesse divisée par la distance à la surface la plus proche, dans le repère où elle va le moins vite ; et part du temps où l'on voit l'arche ou un sujet. */
  const nearest = createNearest(ark), framing = createFraming(ark);
  function ride({ at, travel }: Transition): { readonly flow: number; readonly framed: number } {
    const count = Math.round(travel * 30), ends = [at(0), at(travel)].map(({ pose }) => pose);
    let flow = 0, framed = 0, before: readonly Vec3[] | null = null;
    for (let k = 0; k <= count; k++) {
      const shot = at(travel * k / count), { rotation } = shot.state, body = convertPose(shot.pose, 'body', rotation), own = fixed(shot), places = [own.position, body.position], region = ark.region(body.position);
      if (before) flow = Math.max(flow, Math.min(...places.map((p, i) => distance(p, before![i]))) * count / travel / Math.max(NEAREST, nearest(shot.pose.position, shot.pose.frame, shot.state)) / (region === 'tunnel' ? TUNNEL_FLOW / FLOW : 1));
      if (region !== 'outside' || framing.shows(own.position, poseBasis(own).forward, own.fov, ends.map((p) => convertPose(p, 'fixed', rotation).target))) framed++;
      before = places;
    }
    return { flow, framed: framed / (count + 1) };
  }
  it.each(moves)('%s : rien ne défile trop vite, et l\'on ne regarde pas le vide', (id, index) => {
    const run = timeline.transition(index) as Transition, { flow, framed } = ride(run);
    expect(flow, `${id}, défilement ; durée nécessaire : ${run.path?.needs.toFixed(1)} s`).toBeLessThan(1.1 * FLOW);
    expect(framed, `${id}, part du trajet`).toBeGreaterThan(0.75);
  });
  /** Dehors, un trajet que rien ne gêne est une seule courbe : de combien la caméra change de direction, au plus, en TURN_SPAN secondes (degrés). */
  const TURN_SPAN = 1.5, SHARPEST_TURN = 70;
  /** Virages imposés : la sortie du tunnel du Moyeu, et le saut de 300 m qui passe sous la passerelle. */
  const FORCED_TURNS = ['bouclier-d-eau', 'tete-en-bas'];
  const isOutside = (k: number): boolean => { const state = ark.resolveState(steps[k].state); return state.opening.width === 0 && ark.region(convertPose(ark.resolveView(steps[k].view, state), 'body', state.rotation).position) === 'outside'; };
  it('dehors, aucun trajet ne change brutalement de direction sans y être obligé', () => {
    const free = moves.filter(([id, index]) => !FORCED_TURNS.includes(id) && isOutside(index - 1) && isOutside(index));
    expect(free.length).toBeGreaterThanOrEqual(6);
    for (const [id, index] of free) {
      const { at, travel } = timeline.transition(index) as Transition, count = 120, frame = steps[index - 1].view.frame === steps[index].view.frame ? steps[index].view.frame : 'body';
      const places = Array.from({ length: count + 1 }, (_, k) => { const shot = at(travel * k / count); return convertPose(shot.pose, frame, shot.state.rotation).position; });
      const whole = places.slice(1).reduce((sum, p, k) => sum + distance(p, places[k]), 0), turned: number[] = [];
      let total = 0, last: Vec3 | null = null;
      for (let k = 1; k <= count; k++) {
        const step = sub(places[k], places[k - 1]), far = length(step);
        // Au départ et à l'arrivée, la caméra bouge à peine : sa direction n'y veut rien dire.
        if (far > whole / count / 20) { const toward = scale(step, 1 / far); if (last) total += Math.acos(Math.min(1, Math.max(-1, dot(last, toward)))) * 180 / Math.PI; last = toward; }
        turned.push(total);
      }
      const span = Math.round(TURN_SPAN / travel * count);
      for (let k = span; k < turned.length; k++) expect(turned[k] - turned[k - span], `${id} vers ${((k - span / 2) * travel / count).toFixed(1)} s`).toBeLessThan(SHARPEST_TURN);
    }
  });
  it('de même vers les lieux, sur un échantillon', () => {
    const rides = points.flatMap((p, k) => [5 * k, 5 * k + 9].map((i) => {
      const step = steps[i % steps.length], state = ark.resolveState(step.state), run = transitions.create({ state, pose: ark.resolveView(step.view, state) }, { view: p.view, state: pointState(ark, p.state, state), holdsRotation: false }, { duration: 6, route: 'tour' });
      return { name: `${step.id} → ${p.id}`, ...(run.kind === 'path' ? ride(run) : { flow: 0, framed: 1 }) };
    }));
    expect(rides.reduce((sum, r) => sum + r.framed, 0) / rides.length).toBeGreaterThan(0.97);
    // Du fond du tunnel au monde intérieur, tout le chemin est étroit : la durée, bornée, n'y suffit pas.
    for (const { name, flow, framed } of rides) { expect(flow, name).toBeLessThan((name.startsWith('palier') ? 2.3 : 2) * FLOW); expect(framed, name).toBeGreaterThan(0.75); }
    expect(rides.filter(({ flow }) => flow > 1.3 * FLOW).length).toBeLessThanOrEqual(4);
  });
  const KEYS_SEEN = ['ice', 'flip', 'engines'] as const, changing = moves.filter(([, i]) => changeOf(ark, steps, i));
  it('joue sous les yeux la glace, la corolle et les moteurs : le changement ne se fait pas en chemin', () => {
    expect(changing.length).toBeGreaterThanOrEqual(4);
    for (const [id, index] of moves) {
      const { at, travel, duration } = timeline.transition(index) as Transition, a = at(0).state, b = at(duration).state;
      for (const key of KEYS_SEEN) if (a[key] !== b[key]) {
        expect((at(travel * 0.7).state[key] - a[key]) / (b[key] - a[key]), `${id}, ${key}`).toBeLessThan(0.01);
        expect((at(travel).state[key] - a[key]) / (b[key] - a[key]), `${id}, ${key}`).toBeLessThan(0.2);
        expect(duration - travel, id).toBeGreaterThan(4);
      }
    }
  });
  it('à défaut d\'indication, attend l\'arrivée de la caméra ; sans rien à changer, n\'attend pas', () => {
    const silent = steps.map((s) => ({ ...s, transition: { ...s.transition, change: null } }));
    const at = steps.findIndex((s) => s.id === 'deuxieme-acceleration');
    expect(changeOf(ark, silent, at)).toEqual({ start: steps[at].transition.duration, seconds: 6 });
    expect(changeOf(ark, silent, steps.findIndex((s) => s.id === 'au-sol'))).toBeNull();
  });
  it('enchaîne quand on demande la suite en plein changement : rien ne revient en arrière, ni ne saute', () => {
    for (const [id, index] of changing) for (const share of [0.2, 0.6, 0.9]) {
      if (index + 1 >= steps.length) continue;
      const player = playerAt(index - 1), { travel, duration } = timeline.transition(index) as Transition;
      player.goToStep(index);
      const shots = record(player, Math.round((Math.max(travel, 0.5 * duration) * (1 - share) + duration * share) / FRAME));
      expect(player.moving, id).toBe(true);
      player.goToStep(index + 1);
      shots.push(...record(player).slice(1));
      for (const key of ['date', 'ice', 'flip'] as const) expect(wavers(shots, key), `${id}, ${key}, ${share}`).toBe(0);
      for (let k = 1; k < shots.length; k++) for (const key of KEYS_SEEN) expect(Math.abs(shots[k].state[key] - shots[k - 1].state[key]), `${id}, ${key}`).toBeLessThan(0.02);
    }
  });
  it('laisse tourner autour du sujet pendant que l\'état change, et le changement va à son terme', () => {
    const [, index] = changing.at(-1)!, player = playerAt(index - 1), { travel } = timeline.transition(index) as Transition;
    player.goToStep(index); record(player, Math.ceil(travel / FRAME) + 20);
    const before = player.frame();
    for (let k = 0; k < 20; k++) { player.orbit({ yaw: 0.01, pitch: 0, zoom: 0 }); player.update(FRAME); }
    expect(distance(fixed(before).position, fixed(player.frame()).position)).toBeGreaterThan(10);
    expect(player.frame().adjusted).toBe(true);
    player.recenter(); record(player);
    expect(player.frame().state.engines).toBe(ark.resolveState(steps[index].state).engines);
    expect(player.frame().adjusted).toBe(false);
  });
  it('arrêté en plein changement, le reprend d\'où il en était', () => {
    const [id, index] = changing.find(([name]) => name === 'deuxieme-acceleration')!, player = playerAt(index - 1), { travel } = timeline.transition(index) as Transition;
    player.goToStep(index); record(player, Math.round((travel + 3) / FRAME)); player.halt();
    const { ice } = player.frame().state;
    for (let k = 0; k < 30; k++) player.update(FRAME);
    expect(player.frame().state.ice, id).toBe(ice);
    player.goToStep(index);
    const shots = record(player);
    expect(wavers(shots, 'ice')).toBe(0);
    expect(player.frame().state.ice).toBe(ark.resolveState(steps[index].state).ice);
  });
});

describe('sauts d\'un lieu à l\'autre', () => {
  const places = [...steps.map((s) => ({ id: s.id, to: destinationOf(ark, s) })), ...points.map((p) => ({ id: p.id, to: { view: p.view, state: pointState(ark, p.state, ark.stateAt(0)), holdsRotation: false } }))];
  it('ne traversent rien, et se font presque tous par un trajet', () => {
    let fades = 0, count = 0;
    places.forEach((a, i) => places.forEach((b, j) => {
      if (i === j || (i + j) % 3) return;
      const state: ArkState = { ...a.to.state, rotation: 40 * i }, run = transitions.create({ state, pose: transitions.poseFor(a.to.view, state) }, b.to, { duration: 5, route: 'tour' });
      count++;
      if (run.kind === 'fade') fades++; else checkRun((t) => run.at(t), run.duration, 1 / 15, `${a.id} → ${b.id}`);
    }));
    expect(fades / count).toBeLessThan(0.05);
  });
  it('empruntent le col, entre le Moyeu et sa paroi, quand l\'étape le demande', () => {
    const state = ark.stateAt(670), crater = (x: number): Pose => ({ position: [x, 0, -1100], target: [0, 0, -400], up: [0, 1, 0], fov: 50, frame: 'fixed' });
    const run = transitions.create({ state, pose: crater(-3000) }, { view: crater(3000), state, holdsRotation: false }, { duration: 8, route: 'axe' });
    expect(run.kind).toBe('path');
    checkRun((t) => run.at(t), run.duration, FRAME, 'col');
    for (let t = 0; t < 8; t += FRAME) { const q = toPolar(run.at(t).pose.position); if (Math.abs(q.x) < size.hubHalf) expect(q.r > size.hubOuter && q.r < size.neckRadius).toBe(true); }
  });
  it('savent figer le corps à l\'angle qu\'une vue demande', () => {
    const view = steps[0].view, state = { ...ark.stateAt(0), rotation: 123 };
    const run = transitions.create({ state: ark.stateAt(0), pose: ark.resolveView(view, ark.stateAt(0)) }, { view, state, holdsRotation: true }, { duration: 6, route: 'direct' });
    expect(run.at(6).state.rotation % 360).toBeCloseTo(123);
    expect(run.at(60).state.rotation).toBe(run.at(6).state.rotation);
  });
});

describe('navigation en direct', () => {
  const settle = (player: ReturnType<typeof createPlayer>): void => { for (let i = 0; i < 2400 && player.moving; i++) player.update(FRAME); };
  it('avance, recule, va à un lieu et reprend l\'étape quittée', () => {
    const player = createPlayer(ark, steps, points, transitions);
    player.goToStep(1); expect(player.moving).toBe(true); settle(player);
    expect(player.frame().pose).toEqual(ark.resolveView(steps[1].view, player.frame().state));
    player.goToPoint('ville'); settle(player);
    expect(player.place).toEqual({ kind: 'point', id: 'ville' });
    player.goToStep(1); settle(player); expect(player.place).toEqual({ kind: 'step', index: 1 });
    player.goToStep(0); settle(player); player.goToStep(99); settle(player);
    expect(player.place).toEqual({ kind: 'step', index: steps.length - 1 });
  });
  it('s\'ouvre par un lien direct exactement sur l\'étape, sans trajet', () => {
    steps.forEach((step, index) => {
      const player = createPlayer(ark, steps, points, transitions);
      player.jumpTo(index);
      const { pose, state, progress } = player.update(0);
      expect([player.moving, progress], step.id).toEqual([false, 1]);
      expect(pose, step.id).toEqual(ark.resolveView(step.view, state));
    });
  });
  it('garde l\'état du voyage en allant à un lieu qui n\'en demande pas', () => {
    const braking = ark.stateAt(1100), kept = pointState(ark, points.find((p) => p.id === 'ville')?.state ?? {}, { ...braking, rotation: 55, opening: { longitude: 0, width: 80 } });
    expect(kept).toMatchObject({ flip: 1, ice: braking.ice, rotation: 55 });
    expect(kept.opening.width).toBe(0);
  });
  it('repart en douceur quand on change d\'avis en plein trajet', () => {
    const player = createPlayer(ark, steps, points, transitions);
    player.goToStep(1);
    for (let i = 0; i < 200; i++) player.update(FRAME);
    const a = fixed(player.frame()).position, b = fixed(player.update(FRAME)).position;
    player.goToStep(2);
    const c = fixed(player.update(FRAME)).position;
    expect(distance(b, c)).toBeGreaterThan(0.6 * distance(a, b));
    expect(distance(b, c)).toBeLessThan(1.4 * distance(a, b));
  });
  it('remplace le trajet par un fondu si les animations sont réduites', () => {
    const player = createPlayer(ark, steps, points, transitions);
    player.still = true;
    player.goToStep(4);
    const veils = Array.from({ length: 60 }, () => player.update(FRAME).veil);
    expect(Math.max(...veils)).toBeGreaterThan(0.9);
    expect(veils[59]).toBe(0);
    expect(player.frame().pose).toEqual(ark.resolveView(steps[4].view, player.frame().state));
  });
});

// ─── Sens du mouvement ──────────────────────────────────────────────────────────────────────────────────────────
// Un aller-retour, c'est une vitesse qui s'inverse : plus de 120° entre deux instants distants d'un quart de seconde, allures sensibles.
// On le cherche dans le repère fixe et dans celui du corps : vu d'un seul des deux, c'est le corps qui tourne, pas la caméra qui recule.
const WINDOW = 15, OPPOSED = -0.5;
interface Motion { readonly moves: readonly Vec3[]; readonly turns: readonly Vec3[] }
function motionOf(shots: readonly Shot[], frame: Pose['frame']): Motion {
  const poses = shots.map((s) => convertPose(s.pose, frame, s.state.rotation)), bases = poses.map(poseBasis), moves: Vec3[] = [], turns: Vec3[] = [];
  for (let i = 1; i < shots.length; i++) {
    const a = bases[i - 1], b = bases[i];
    moves.push(scale(sub(poses[i].position, poses[i - 1].position), 1 / FRAME));
    turns.push(scale(add(add(cross(a.right, b.right), cross(a.up, b.up)), cross(a.forward, b.forward)), 90 / Math.PI / FRAME));
  }
  return { moves, turns };
}
/** Instants où la vitesse s'inverse, en secondes ; une inversion qui dure ne compte qu'une fois. */
function reversals(speeds: readonly Vec3[], least: number): number[] {
  const found: number[] = [];
  let during = false;
  for (let i = 0; i + WINDOW < speeds.length; i++) {
    const a = speeds[i], b = speeds[i + WINDOW], la = length(a), lb = length(b), now = la > least && lb > least && dot(a, b) < OPPOSED * la * lb;
    if (now && !during) found.push(i * FRAME);
    during = now;
  }
  return found;
}
/** Inversions de la caméra et du regard, au moins visibles des deux repères. */
function backtracks(shots: readonly Shot[]): { readonly camera: number[]; readonly gaze: number[] } {
  const [fixedMotion, bodyMotion] = (['fixed', 'body'] as const).map((frame) => motionOf(shots, frame));
  // Le même événement, vu des deux repères à la fois : au même moment, à la fenêtre de mesure près.
  const both = (a: number[], b: number[]): number[] => a.filter((t) => b.some((u) => Math.abs(t - u) < 2 * WINDOW * FRAME));
  const least = Math.max(2, 0.002 * fixedMotion.moves.reduce((m, v) => Math.max(m, length(v)), 0));
  return { camera: both(reversals(fixedMotion.moves, least), reversals(bodyMotion.moves, least)), gaze: both(reversals(fixedMotion.turns, 0.7), reversals(bodyMotion.turns, 0.7)) };
}
/** Changements de sens d'une variable de l'état. */
function wavers(shots: readonly Shot[], key: 'date' | 'ice' | 'flip' | 'engines'): number {
  let way = 0, count = 0;
  for (let i = 1; i < shots.length; i++) { const d = Math.sign(shots[i].state[key] - shots[i - 1].state[key]); if (d && way && d !== way) count++; if (d) way = d; }
  return count;
}
/** Joue jusqu'à l'arrivée, ou pendant `frames` images ; un fondu serait un saut. */
function record(player: ReturnType<typeof createPlayer>, frames = Infinity): Shot[] {
  const shots: Shot[] = [player.frame()];
  for (let i = 0; i < frames && player.moving; i++) { const frame = player.update(FRAME); expect(frame.veil).toBe(0); shots.push(frame); }
  return shots;
}
const KEYS = ['date', 'ice', 'flip', 'engines'] as const;
const playerAt = (index: number): ReturnType<typeof createPlayer> => { const player = createPlayer(ark, steps, points, transitions); player.jumpTo(index); for (let i = 0; i < 30; i++) player.update(FRAME); return player; };

/** La vue de cette étape est dans le tunnel, près de l'axe. */
const inTunnel = (step: (typeof steps)[number]): boolean => ark.region(ark.resolveView(step.view, ark.resolveState(step.state)).position) === 'tunnel';

describe('aucun aller-retour', () => {
  it.each(steps.map((s, i) => [s.id, i] as const))('depuis l\'arrêt à %s, vers toutes les autres étapes', (id, from) => {
    const turned: string[] = [];
    steps.forEach((to, index) => {
      if (index === from) return;
      const player = playerAt(from);
      player.goToStep(index);
      const shots = record(player), what = `${id} → ${to.id}`, { camera, gaze } = backtracks(shots);
      expect(camera, what).toEqual([]);
      // Entre le tunnel et une autre vue, le regard peut changer de côté une fois ; c'est l'exception, une destination au plus par départ.
      expect(gaze.length, what).toBeLessThanOrEqual(inTunnel(steps[from]) || inTunnel(to) ? 1 : 0);
      if (gaze.length) turned.push(what);
      for (const key of KEYS) expect(wavers(shots, key), `${what}, ${key}`).toBe(0);
    });
    expect(turned.length, turned.join(', ')).toBeLessThanOrEqual(1);
  });

  /**
   * Exception connue, à reprendre avec les trajets de l'intérieur (étape P4, décision D116) : entrée par la porte, la caméra fait plus de
   * soixante degrés autour de l'axe au milieu de l'air avant de redescendre sur la ville, et son regard change deux fois de côté.
   */
  const KNOWN_GLANCES = ['mosaique-de-moteurs → ville'];
  /** Fondus connus : pendant le passage de la corolle à la proue, les pétales barrent ces deux chemins, et aucun trajet sûr n'est trouvé. */
  const KNOWN_FADES = ['bascule → quai-des-navettes', 'corde-de-bois → bascule'];
  /**
   * Demi-tours connus, imposés par un obstacle : le quai et la station des navettes sont sous la jupe du bouclier d'eau. Depuis la vue du
   * freinage, à l'avant, corolle à la proue, la caméra doit contourner la jupe par l'arrière ; le virage est plus serré qu'il ne faudrait.
   */
  const KNOWN_TURNS = ['freinage → quai-des-navettes', 'freinage → station-du-bord', 'station-du-bord → freinage'];
  it('entre une étape et un lieu, dans les deux sens', () => {
    // Tous les défauts sont relevés avant de juger : un premier échec ne doit pas cacher les suivants.
    const glances: string[] = [], fromTunnel: string[] = [], faults: string[] = [];
    let count = 0, tunnel = 0;
    steps.forEach((step, index) => points.forEach((point) => {
      const player = playerAt(index);
      for (const [what, go] of [[`${step.id} → ${point.id}`, () => player.goToPoint(point.id)], [`${point.id} → ${step.id}`, () => player.goToStep(index)]] as const) {
        go();
        const shots: Shot[] = [player.frame()];
        let faded = false;
        while (player.moving) { const frame = player.update(FRAME); faded ||= frame.veil > 0; shots.push(frame); }
        if (faded) { if (!KNOWN_FADES.includes(what)) faults.push(`${what} : fondu`); continue; }
        if (inTunnel(step)) tunnel++; else count++;
        const { camera, gaze } = backtracks(shots);
        if (camera.length && !KNOWN_TURNS.includes(what)) faults.push(`${what} : la caméra revient sur ses pas à ${camera.map((t) => t.toFixed(1)).join(' et ')} s`);
        // Un aller-retour en compterait deux. Un seul : le regard change de côté en sortant tout près de l'axe, où la longitude défile.
        if (gaze.length > (KNOWN_GLANCES.includes(what) ? 2 : 1)) faults.push(`${what} : le regard change ${gaze.length} fois de côté`);
        if (gaze.length) (inTunnel(step) ? fromTunnel : glances).push(what);
      }
    }));
    expect(faults).toEqual([]);
    expect(glances.length / count, glances.join(', ')).toBeLessThan(0.01);
    // Une vue du tunnel est à part : il faut en sortir, puis se retourner vers le lieu. Cela reste rare.
    expect(fromTunnel.length / tunnel, fromTunnel.join(', ')).toBeLessThan(0.1);
  });

  // Étapes numérotées à partir de 1, comme à l'écran : aller de a vers b, puis demander c en chemin.
  const reported = [[1, 2, 5], [2, 3, 1], [4, 5, 8], [5, 6, 3], [9, 10, 13], [3, 4, 3]] as const;
  const others = steps.slice(1).flatMap((_, i) => [1, 4, 7, 10].map((jump) => [i + 1, i + 2, (i + 1 + jump) % steps.length + 1] as const)), all = [...reported, ...others];
  it.each([0.1, 0.4, 0.8])('en changeant d\'avis à %f du trajet : au plus un virage, pris tout de suite, sans à-coup', (share) => {
    const late: string[] = [];
    for (const [a, b, c] of all) {
      const player = playerAt(a - 1), what = `${a} → ${b} puis ${c}`;
      player.goToStep(b - 1);
      const before = record(player, Math.round(share * steps[b - 1].transition.duration / FRAME));
      player.goToStep(c - 1);
      const after = record(player), shots = [...before.slice(-WINDOW - 1, -1), ...after], { camera, gaze } = backtracks(shots);
      for (const [name, times] of [['caméra', camera], ['regard', gaze]] as const) {
        expect(times.length, `${what} : ${name}, à ${times.map((t) => t.toFixed(2)).join(' et ')} s`).toBeLessThanOrEqual(1);
        // Quand le trajet touche au tunnel, le regard seul peut virer plus tard, une fois le tunnel quitté : un cas au plus sur tous ceux essayés.
        if (times.length && times[0] >= 1.5 && name === 'regard' && [a, b, c].some((k) => inTunnel(steps[k - 1]))) late.push(what); else if (times.length) expect(times[0], `${what} : ${name}`).toBeLessThan(1.5);
      }
      for (const key of KEYS) expect(wavers(shots, key), `${what}, ${key}`).toBeLessThanOrEqual(1);
      // La première image prolonge le mouvement : ni arrêt, ni bond.
      const { moves, turns } = motionOf([...before.slice(-2), after[1]], 'fixed');
      expect(distance(moves[0], moves[1]), what).toBeLessThan(0.25 * length(moves[0]) + 200);
      expect(distance(turns[0], turns[1]), what).toBeLessThan(0.25 * length(turns[0]) + 2);
    }
    expect(late.length, late.join(', ')).toBeLessThanOrEqual(1);
  });
  it('ne relance pas un trajet demandé deux fois : un double clic vaut un clic', () => {
    const once = playerAt(3), twice = playerAt(3);
    once.goToStep(4); twice.goToStep(4); twice.goToStep(4);
    for (let i = 0; i < 60; i++) { if (i === 12) twice.goToStep(4); expect(twice.update(FRAME)).toEqual(once.update(FRAME)); }
    const still = playerAt(3);
    still.goToStep(3);
    expect(still.moving).toBe(false);
  });
});

// ─── Regarder autour de soi dans une vue ────────────────────────────────────────────────────────────────────────
describe('caméra déplacée dans une vue', () => {
  const views = [...steps.map((s, i) => [s.id, (p: ReturnType<typeof createPlayer>) => p.jumpTo(i)] as const), ...points.map((p) => [p.id, (player: ReturnType<typeof createPlayer>) => { player.still = true; player.goToPoint(p.id); for (let i = 0; i < 60; i++) player.update(FRAME); player.still = false; }] as const)];
  const arrive = (go: (p: ReturnType<typeof createPlayer>) => void): ReturnType<typeof createPlayer> => { const player = createPlayer(ark, steps, points, transitions); go(player); player.update(FRAME); return player; };
  const gestures = [[0.03, 0, 0], [-0.03, 0, 0], [0, 0.03, 0], [0, -0.03, 0], [0, 0, 0.03], [0, 0, -0.03], [0.05, -0.02, -0.02], [0.4, 0.3, 0.1]] as const;

  it.each(views)('%s : ne traverse ni paroi, ni sol, ni axe, quel que soit le geste', (id, go) => {
    for (const [yaw, pitch, zoom] of gestures) {
      const player = arrive(go), first = player.frame(), nearest = Math.min(0.8, 0.4 * ark.obstacleDistance(first.pose.position, first.pose.frame, first.state));
      let before: Shot = first;
      for (let i = 0; i < 150; i++) {
        if (i < 120) player.orbit({ yaw, pitch, zoom });
        const shot = player.update(FRAME), what = `${id}, geste ${yaw} ${pitch} ${zoom}, image ${i}`;
        expect(fault(shot), what).toBeNull();
        expect(ark.obstacleDistance(shot.pose.position, shot.pose.frame, shot.state), what).toBeGreaterThan(nearest);
        // Le long d'un fond bombé, la corde entre deux images peut mordre la paroi ; traverser, ce serait changer de côté hors de l'ouverture.
        const [a, b] = [before, shot].map((s) => convertPose(s.pose, 'body', s.state.rotation).position), lon = toPolar(b).lon;
        if (!ark.inOpening(lon, shot.state)) expect(ark.region(b) === 'habitat', what).toBe(ark.region(a) === 'habitat');
        before = shot;
      }
    }
  });
  /** Profils des pièces fixes, dans le demi-plan (x, r) : pétales, bouclier d'eau, face et flanc de la glace. */
  function fixedProfiles(state: ArkState): readonly (readonly [readonly [number, number], readonly [number, number]])[] {
    const at = (named: string): readonly [number, number] => { const q = toPolar(ark.resolvePoint({ named, offset: [0, 0, 0] }, 'fixed', state)); return [q.x, q.r]; };
    const root = at('attache_petale'), edge = at('bord_glace'), side = Math.sign(edge[0]), ends = [at('bord_jupe'), at('bord_cone')];
    return [[root, at('bord_petale')], ...ends.map((end) => [[Math.sign(end[0]) * (size.halfLength + size.corollaClearance), size.corollaRadius], end] as const), [[edge[0], edge[1] * 0.5], edge], [[side * size.halfLength * 1.02, edge[1]], edge]];
  }
  const crosses = (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]): boolean => {
    const side = (p: readonly number[], q: readonly number[], s: readonly number[]): number => Math.sign((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]));
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  };
  /** Le plus grand déplacement, en part de la distance au sujet, qu'obtient l'un des gestes ordinaires, essayés l'un après l'autre. */
  function leeway(player: ReturnType<typeof createPlayer>): number {
    const moves = [[0.02, 0, 0, 0, 0], [-0.02, 0, 0, 0, 0], [0, 0.02, 0, 0, 0], [0, -0.02, 0, 0, 0], [0, 0, 0.02, 0, 0], [0, 0, -0.02, 0, 0], [0, 0, 0, 0.02, 0], [0, 0, 0, -0.02, 0], [0, 0, 0, 0, 0.02], [0, 0, 0, 0, -0.02]];
    return Math.max(...moves.map(([yaw, pitch, zoom, panX, panY]) => {
      const { pose } = player.frame();
      for (let i = 0; i < 10; i++) { player.orbit({ yaw, pitch, zoom, panX, panY, fresh: i === 0 }); player.update(FRAME); }
      return distance(player.frame().pose.position, pose.position) / distance(pose.position, pose.target);
    }));
  }
  it.each(views)('%s : poussée contre un obstacle, par rotation ou par zoom, n\'entre dans aucune pièce et s\'en dégage toujours', (id, go) => {
    const pushes = [[0.03, 0, 0], [-0.03, 0, 0], [0, 0.03, 0], [0, -0.03, 0], [0, 0, 0.05], [0, 0, -0.05], [0.02, 0.02, 0.03], [-0.02, -0.02, 0.03]] as const;
    for (const [yaw, pitch, zoom] of pushes) {
      const player = arrive(go), start = player.frame(), profiles = fixedProfiles(start.state);
      let last = toPolar(start.pose.position);
      const step = (factor: number): void => {
        player.orbit({ yaw: yaw * factor, pitch: pitch * factor, zoom: zoom * factor });
        const shot = player.update(FRAME), now = toPolar(shot.pose.position);
        expect(fault(shot), id).toBeNull();
        for (const [c, d] of profiles) expect(crosses([last.x, last.r], [now.x, now.r], c, d), `${id}, geste ${yaw} ${pitch} ${zoom} : pièce traversée`).toBe(false);
        last = now;
      };
      for (let i = 0; i < 200; i++) step(1);
      const stuck = player.frame().pose, reach = distance(stuck.position, stuck.target);
      // Le geste inverse ramène d'abord la tête, qui a continué de tourner contre l'obstacle ; et la caméra peut toujours s'en aller.
      for (let i = 0; i < 20; i++) step(-1);
      for (let i = 0; i < 30; i++) step(0);
      const { pose } = player.frame();
      expect(distance(pose.position, stuck.position) / reach + distance(poseBasis(pose).forward, poseBasis(stuck).forward), `${id}, geste ${yaw} ${pitch} ${zoom} : sans effet`).toBeGreaterThan(0.01);
      expect(leeway(player), `${id}, geste ${yaw} ${pitch} ${zoom} : coincée`).toBeGreaterThan(0.01);
    }
  });
  it.each(views)('%s : un geste maintenu avance sans jamais revenir, freine, puis s\'arrête tout à fait', (id, go) => {
    const holds = [[0.03, 0, 0], [-0.03, 0, 0], [0, 0.03, 0], [0, -0.03, 0], [0, 0, 0.05], [0, 0, -0.05], [0.02, 0.02, 0.03], [-0.02, -0.02, 0.03], [0.02, -0.02, -0.02], [-0.004, 0.006, 0.01]] as const;
    for (const [yaw, pitch, zoom] of holds) {
      const player = arrive(go), { state } = player.frame(), margin = Math.min(1.5, ark.obstacleDistance(player.frame().pose.position, player.frame().pose.frame, state) / 2), what = `${id}, geste ${yaw} ${pitch} ${zoom}`;
      let { position } = player.frame().pose, before: Vec3 = [0, 0, 0], stopped = false, fastest = 0;
      for (let i = 0; i < 500; i++) {
        player.orbit({ yaw, pitch, zoom });
        const { pose } = player.update(FRAME), move = sub(pose.position, position), step = length(move);
        // Dans le référentiel de la vue : celui du corps qui tourne, s'il porte la caméra.
        if (stopped) expect(pose.position, `${what}, image ${i} : repartie après l'arrêt`).toEqual(position);
        expect(dot(move, before), `${what}, image ${i} : revenue en arrière`).toBeGreaterThanOrEqual(-1e-9);
        if (zoom && !yaw) expect(-Math.sign(zoom) * dot(move, poseBasis(pose).forward), what).toBeGreaterThanOrEqual(-1e-6);
        if (step === 0 && i > 0) {
          stopped = true;
          // Contre un obstacle, ou au bout de la course du zoom ou de l'inclinaison ; jamais d'arrêt brutal à pleine allure contre une paroi.
          if (ark.obstacleDistance(pose.position, pose.frame, state) < 2 * margin) expect(length(before), `${what} : arrêt brutal`).toBeLessThan(0.3 * fastest + 1);
        } else before = move;
        fastest = Math.max(fastest, step); position = pose.position;
      }
      // Le geste inverse agit dès l'image suivante : il ramène la tête, ou fait repartir la caméra.
      if (stopped) {
        const { forward } = poseBasis(player.frame().pose);
        player.orbit({ yaw: -yaw, pitch: -pitch, zoom: -zoom });
        const { pose } = player.update(FRAME);
        expect(distance(pose.position, position) + distance(poseBasis(pose).forward, forward), `${what} : geste inverse`).toBeGreaterThan(0);
      }
    }
  });
  it.each(views)('%s : après cent gestes au hasard, la caméra peut toujours bouger', (id, go) => {
    const random = createRandom(hashString(id)), player = arrive(go);
    for (let k = 0; k < 100; k++) {
      const [yaw, pitch, zoom] = [0, 1, 2].map(() => 0.08 * (random() - 0.5));
      for (let i = 0; i < 20; i++) { player.orbit({ yaw, pitch, zoom, fresh: i === 0 }); expect(fault(player.update(FRAME)), id).toBeNull(); }
      if (k % 10) continue;
      expect(leeway(player), `${id}, après ${k + 1} gestes`).toBeGreaterThan(0.01);
    }
  });
  it('ramène au point libre le plus proche une caméra que l\'état a mise du mauvais côté', () => {
    const wall = (base: Pose, zoom: number, state: ArkState): void => {
      const orbit = createOrbit(ark), open: ArkState = { ...state, opening: { longitude: 60, width: 110 } };
      orbit.add({ yaw: 0, pitch: 0, zoom });
      // Corps ouvert : la caméra passe dans l'épaisseur. Il se referme : elle doit en sortir, et rester libre.
      let pose = base;
      for (let i = 0; i < 300; i++) pose = orbit.update(FRAME, base, open);
      expect(ark.region(pose.position)).toBe('wall');
      // En douceur : aucun bond d'une image à l'autre, et dans un seul sens.
      const inWall = pose.position;
      let last = inWall, way: Vec3 = [0, 0, 0];
      for (let i = 0; i < 60; i++) {
        pose = orbit.update(FRAME, base, state);
        const move = sub(pose.position, last), whole = distance(pose.position, inWall);
        expect(length(move)).toBeLessThan(5);
        expect(dot(move, way)).toBeGreaterThanOrEqual(0);
        last = pose.position; if (whole > 0) way = move;
      }
      expect(orbit.moving).toBe(false);
      expect(ark.region(pose.position)).not.toBe('wall');
      const before = pose.position;
      orbit.add({ yaw: 0.2, pitch: 0, zoom: -zoom / 4 });
      for (let i = 0; i < 60; i++) pose = orbit.update(FRAME, base, state);
      expect(ark.region(pose.position)).not.toBe('wall');
      expect(distance(pose.position, before)).toBeGreaterThan(10);
    };
    const middle = (size.seaRadius + size.radius) / 2, at = (r: number): Vec3 => polarPoint(0, r, 60);
    wall({ position: at(4000), target: at(3000), up: [1, 0, 0], fov: 50, frame: 'body' }, Math.log((middle - 3000) / 1000), ark.stateAt(0));
    wall({ position: at(6000), target: at(4000), up: [1, 0, 0], fov: 50, frame: 'body' }, Math.log((middle - 4000) / 2000), ark.stateAt(0));
  });
  const inside = [...steps.map((s, i) => [s.id, (p: ReturnType<typeof createPlayer>) => p.jumpTo(i), s.view] as const), ...points.map((p, i) => [p.id, views[steps.length + i][1], p.view] as const)].filter(([, , view]) => ark.region(ark.resolveView(view, ark.stateAt(0)).position) === 'habitat');
  it.each(inside)('%s : le regard atteint le soleil intérieur, le sol d\'en face et ses pieds, sans que la caméra bouge', (id, go) => {
    const player = arrive(go), { position } = player.frame().pose, q = toPolar(position);
    const goals: readonly (readonly [string, Vec3])[] = [['soleil', [0, 0, 0]], ['sol d\'en face', polarPoint(q.x, size.seaRadius, q.lon + 180)], ['pieds', polarPoint(q.x, size.seaRadius, q.lon)]];
    for (const [name, goal] of goals) {
      // Comme le ferait une main : tourner la tête du côté du but, jusqu'à l'avoir au milieu de l'image.
      for (let i = 0; i < 900; i++) {
        const { forward, right, up } = poseBasis(player.frame().pose), to = sub(goal, position), ahead = dot(to, forward), yaw = Math.atan2(-dot(to, right), ahead), pitch = Math.atan2(dot(to, up), Math.hypot(ahead, dot(to, right)));
        player.orbit({ yaw: 0, pitch: 0, zoom: 0, lookYaw: 0.1 * yaw, lookPitch: 0.1 * pitch }); player.update(FRAME);
      }
      const { pose } = player.frame(), to = sub(goal, pose.position);
      expect(Math.acos(Math.min(1, dot(to, poseBasis(pose).forward) / length(to))) * 180 / Math.PI, `${id}, ${name}`).toBeLessThan(4);
      expect(distance(pose.position, position), id).toBeLessThan(1e-9);
    }
  });
  /** Comme le ferait une main, du seul bouton gauche : des glissers de quelques images, relâchés puis repris, vers une direction. Rend l'écart qui reste, en degrés. */
  function dragTowards(player: ReturnType<typeof createPlayer>, goal: () => Vec3, drags = 60): number {
    const height = 900, off = (): number => { const { forward } = poseBasis(player.frame().pose), to = goal(); return Math.acos(Math.min(1, dot(to, forward) / length(to))) * 180 / Math.PI; };
    const wrap = (v: number): number => Math.max(-50, Math.min(50, v));
    for (let k = 0; k < drags && off() > 2; k++) {
      const { pose, state } = player.frame(), within = ark.region(convertPose(pose, 'body', state.rotation).position) === 'habitat', gesture = gestureOf(0, false, within), unit = dragOf(gesture, 1, 1, height);
      const perX = gesture === 'look' ? unit.lookYaw ?? 0 : unit.yaw, perY = gesture === 'look' ? unit.lookPitch ?? 0 : unit.pitch;
      for (let i = 0; i < 12; i++) {
        const now = player.frame().pose, { forward } = poseBasis(now), pole = scale(now.up, 1 / length(now.up)), to = scale(goal(), 1 / length(goal())), flat = (v: Vec3): Vec3 => sub(v, scale(pole, dot(v, pole)));
        const a = flat(forward), b = flat(to), yaw = length(b) < 0.03 ? 0 : Math.atan2(dot(cross(a, b), pole), dot(a, b)), pitch = Math.acos(Math.max(-1, Math.min(1, dot(forward, pole)))) - Math.acos(Math.max(-1, Math.min(1, dot(to, pole))));
        player.orbit({ ...dragOf(gesture, wrap(0.25 * yaw / perX), wrap(0.25 * pitch / perY), height), fresh: i === 0 });
        expect(fault(player.update(FRAME))).toBeNull();
      }
      for (let i = 0; i < 20; i++) player.update(FRAME);
    }
    return off();
  }
  it('le bouton gauche fait le tour du sujet dehors et tourne la tête dedans, l\'image suivant la main ; Maj ou le milieu font l\'inverse', () => {
    expect([gestureOf(0, false, false), gestureOf(0, false, true), gestureOf(0, true, false), gestureOf(1, false, true), gestureOf(2, false, true)]).toEqual(['orbit', 'look', 'look', 'orbit', 'pan']);
    const { lookYaw = 0, lookPitch = 0 } = dragOf('look', 10, 10, 900), { yaw, pitch } = dragOf('orbit', 10, 10, 900);
    expect(lookYaw > 0 && lookPitch > 0 && yaw < 0 && pitch < 0).toBe(true);
  });
  it.each(inside)('%s : le seul bouton gauche amène le soleil intérieur, le sol d\'en face et les pieds au milieu de l\'image', (id, go) => {
    const player = arrive(go), { position } = player.frame().pose, q = toPolar(position);
    for (const [name, goal] of [['soleil', [0, 0, 0]], ['sol d\'en face', polarPoint(q.x, size.seaRadius, q.lon + 180)], ['pieds', polarPoint(q.x, size.seaRadius, q.lon)]] as const) expect(dragTowards(player, () => sub(goal, player.frame().pose.position)), `${id}, ${name}`).toBeLessThan(4);
  });
  it.each(views.filter(([id]) => !inside.some(([other]) => other === id)))('%s : dehors, le seul bouton gauche montre toutes les directions, et l\'arche sous tous ses côtés', (id, go) => {
    for (const way of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const) {
      const player = arrive(go), far = length(player.frame().pose.position) > 25000 && length(player.frame().pose.target) < 12000;
      expect(dragTowards(player, () => way), `${id}, vers ${way}`).toBeLessThan(4);
      // Vue d'ensemble, dont le sujet est l'arche et non un de ses bouts : regarder vers une direction, c'est voir l'arche depuis le côté opposé : elle reste devant.
      const { pose } = player.frame();
      if (far) expect(dot(scale(pose.position, -1 / length(pose.position)), way), `${id}, vers ${way}`).toBeGreaterThan(0.6);
    }
  });
  it('bute sur le sol sans à-coup : la rotation de l\'image garde son allure, puis revient par le même chemin', () => {
    const player = arrive((p) => p.jumpTo(steps.findIndex((s) => s.id === 'coque'))), turn: number[] = [];
    const go = (pitch: number, frames: number): void => { for (let i = 0; i < frames; i++) { const a = poseBasis(player.frame().pose).forward; player.orbit({ yaw: 0, pitch, zoom: 0 }); const b = poseBasis(player.update(FRAME).pose).forward; turn.push(distance(a, b)); } };
    const start = player.frame().pose;
    go(0.01, 90);
    for (let i = 30; i < turn.length; i++) expect(Math.abs(turn[i] - turn[i - 1]), `image ${i}`).toBeLessThan(0.002);
    go(-0.01, 90); for (let i = 0; i < 60; i++) player.update(FRAME);
    expect(distance(player.frame().pose.position, start.position)).toBeLessThan(0.1 * distance(start.position, start.target));
  });
  it.each(inside)('%s : on peut s\'éloigner assez pour voir le pays entier', (id, go) => {
    const player = arrive(go), start = player.frame().pose;
    // Lever la tête vers l'axe, puis s'en approcher : du sol jusqu'au milieu de l'arche.
    for (let i = 0; i < 300; i++) { player.orbit({ yaw: 0, pitch: 0, zoom: 0, lookPitch: 0.03 }); player.update(FRAME); }
    for (let i = 0; i < 400; i++) { player.orbit({ yaw: 0, pitch: 0, zoom: -0.03 }); expect(fault(player.update(FRAME)), id).toBeNull(); }
    // Jusqu'au milieu, ou jusqu'à ce qui s'y trouve au-dessus de lui : soleil, fond du corps.
    const { pose, state } = player.frame(), high = toPolar(pose.position).r;
    expect(high < 3600 || createRoom(ark)(pose.position, pose.frame, state) < 4, `${id}, à ${high.toFixed(0)} m de l'axe`).toBe(true);
    expect(high, id).toBeLessThan(toPolar(start.position).r);
  });
  it.each(views)('%s : se déplace de côté comme la main, sans rien traverser', (id, go) => {
    for (const [x, y] of [[0.02, 0], [-0.02, 0], [0, 0.02], [0, -0.02]] as const) {
      const player = arrive(go), start = player.frame().pose, { right, up } = poseBasis(start);
      player.orbit({ yaw: 0, pitch: 0, zoom: 0, panX: x, panY: y });
      const first = player.update(FRAME), move = sub(first.pose.position, start.position);
      if (length(move) > 0) expect(dot(move, right) * -x + dot(move, up) * y, id).toBeGreaterThan(0);
      expect(distance(sub(first.pose.target, first.pose.position), sub(start.target, start.position)), id).toBeLessThan(1e-6);
      for (let i = 0; i < 200; i++) { player.orbit({ yaw: 0, pitch: 0, zoom: 0, panX: x, panY: y }); expect(fault(player.update(FRAME)), id).toBeNull(); }
    }
  });
  it('tourne autour du sujet, à la même distance, et s\'en approche', () => {
    const player = arrive((p) => p.jumpTo(0)), { pose } = player.frame(), away = distance(pose.position, pose.target);
    player.orbit({ yaw: 0.5, pitch: 0, zoom: 0 }); for (let i = 0; i < 90; i++) player.update(FRAME);
    const turned = player.frame().pose;
    expect(turned.target).toEqual(pose.target);
    expect(distance(turned.position, turned.target)).toBeCloseTo(away, 3);
    expect(Math.acos(dot(sub(turned.position, pose.target), sub(pose.position, pose.target)) / away ** 2)).toBeCloseTo(0.5, 2);
    player.orbit({ yaw: 0, pitch: 0, zoom: -0.5 }); for (let i = 0; i < 90; i++) player.update(FRAME);
    expect(distance(player.frame().pose.position, pose.target)).toBeCloseTo(away * Math.exp(-0.5), 1);
    player.orbit({ yaw: 0, pitch: 0, zoom: 50 }); for (let i = 0; i < 400; i++) player.update(FRAME);
    expect(length(player.frame().pose.position)).toBeLessThan(1.7e5);
  });
  it('reste emportée par le corps qui tourne', () => {
    const index = steps.findIndex((s) => s.view.frame === 'body'), player = arrive((p) => p.jumpTo(index));
    player.orbit({ yaw: 0.2, pitch: 0, zoom: 0.1 }); for (let i = 0; i < 90; i++) player.update(FRAME);
    const a = player.frame(); for (let i = 0; i < 120; i++) player.update(FRAME);
    const b = player.frame();
    expect(b.pose.frame).toBe('body');
    expect(b.pose).toEqual(a.pose);
    expect(b.state.rotation).toBeGreaterThan(a.state.rotation);
  });
  it('sans geste, rend la pose de la vue, à l\'identique', () => {
    const player = arrive((p) => p.jumpTo(2));
    player.orbit({ yaw: 0, pitch: 0, zoom: 0 }); player.recenter();
    const { pose, state, adjusted } = player.update(FRAME);
    expect(adjusted).toBe(false);
    expect(pose).toEqual(ark.resolveView(steps[2].view, state));
  });
  it.each(views)('%s : revient au cadrage exact, sans saut ni obstacle', (id, go) => {
    const player = arrive(go), wanted = player.frame().pose;
    for (let i = 0; i < 40; i++) { player.orbit({ yaw: 0.04, pitch: -0.01, zoom: 0.01 }); player.update(FRAME); }
    for (let i = 0; i < 60; i++) player.update(FRAME);
    expect(player.frame().adjusted, id).toBe(true);
    player.recenter();
    for (let i = 0; i < 400 && (player.moving || player.adjusting); i++) expect(fault(player.update(FRAME)), id).toBeNull();
    const { pose, adjusted } = player.update(FRAME);
    expect(adjusted).toBe(false);
    expect(distance(pose.position, wanted.position), id).toBeLessThan(1e-6);
  });
  it('part de la pose où l\'on est, sans à-coup, même en plein geste ; et revenir à l\'étape en cours recadre', () => {
    const player = arrive((p) => p.jumpTo(1));
    for (let i = 0; i < 30; i++) { player.orbit({ yaw: 0.02, pitch: 0, zoom: 0 }); player.update(FRAME); }
    const a = fixed(player.frame()).position, b = fixed(player.update(FRAME)).position;
    player.goToStep(2);
    const c = fixed(player.update(FRAME)).position;
    expect(distance(sub(c, b), sub(b, a))).toBeLessThan(0.3 * distance(a, b) + 4);
    while (player.moving) player.update(FRAME);
    expect(player.frame().pose).toEqual(ark.resolveView(steps[2].view, player.frame().state));
    player.orbit({ yaw: 0.3, pitch: 0, zoom: 0 }); for (let i = 0; i < 60; i++) player.update(FRAME);
    player.goToStep(2); for (let i = 0; i < 400 && (player.moving || player.adjusting); i++) player.update(FRAME);
    expect(player.frame().pose).toEqual(ark.resolveView(steps[2].view, player.frame().state));
  });
  it('ignore les gestes pendant un trajet', () => {
    const moved = playerAt(0), plain = playerAt(0);
    moved.goToStep(1); plain.goToStep(1);
    for (let i = 0; i < 60; i++) { moved.orbit({ yaw: 0.1, pitch: 0.1, zoom: 0.1 }); expect(moved.update(FRAME)).toEqual(plain.update(FRAME)); }
  });
});

// ─── Rythme ─────────────────────────────────────────────────────────────────────────────────────────────────────
const playback = JSON.parse(readFileSync(new URL('../genere/lecture.json', import.meta.url), 'utf8')) as PlaybackSettings;

describe('temps de lecture', () => {
  const rule: PlaybackSettings = { ...playback, wordsPerMinute: 120, margin: 3, minimum: 7 };
  it('compte les mots comme on les lit', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('Un pays enroulé : trente et un kilomètres !')).toBe(7);
    expect(countWords('Il pèse 25 000 tonnes')).toBe(4);
    expect(countWords('en 2005 800 personnes')).toBe(4);
  });
  it('suit la longueur du texte, avec une marge et un minimum', () => {
    expect(readingTime('mot '.repeat(60), rule)).toBe(33);
    expect(readingTime('mot '.repeat(120), rule)).toBe(63);
    expect(readingTime('mot', rule)).toBe(7);
  });
  it('donne à chaque étape, dans chaque langue, une attente raisonnable', () => {
    for (const step of steps) for (const language of ['fr', 'en'] as const) {
      const wait = stepWait(step, language, playback);
      expect(wait, `${step.id}, ${language}`).toBeGreaterThanOrEqual(playback.minimum);
      expect(wait, `${step.id}, ${language}`).toBeLessThan(45);
    }
  });
});

describe('lecture automatique', () => {
  const at = (step: number, more: Partial<{ arrived: boolean; reading: boolean; wait: number }> = {}) => ({ step, arrived: true, reading: false, wait: 2, ...more });
  const run = (auto: ReturnType<typeof createAutoplay>, seconds: number, now: ReturnType<typeof at>): boolean => { for (let t = 0; t < seconds - 1e-9; t += 0.25) if (auto.update(0.25, now)) return true; return false; };
  it('attend d\'être arrivée, puis le temps de lecture, et demande la suite une seule fois', () => {
    const auto = createAutoplay(3);
    expect(run(auto, 60, at(0, { arrived: false }))).toBe(false);
    expect(auto.waiting).toBe(false);
    expect(run(auto, 1.75, at(0))).toBe(false);
    expect([auto.waiting, auto.spent, auto.wait]).toEqual([true, 1.75, 2]);
    expect(auto.update(0.25, at(0))).toBe(true);
    expect(auto.update(0.25, at(1, { arrived: false }))).toBe(false);
    expect(auto.spent).toBe(0);
  });
  it('suspend le compte pendant la lecture, et le reprend où il en était', () => {
    const auto = createAutoplay(3);
    run(auto, 1, at(0));
    expect(run(auto, 60, at(0, { reading: true }))).toBe(false);
    expect([auto.playing, auto.held, auto.spent]).toEqual([true, true, 1]);
    expect(run(auto, 1, at(0))).toBe(true);
  });
  it('en pause, ne repart que si on le demande, et reprend alors où elle en était', () => {
    const auto = createAutoplay(3);
    run(auto, 1.5, at(0)); auto.pause();
    expect(run(auto, 60, at(0))).toBe(false);
    expect(run(auto, 60, at(1))).toBe(false);
    auto.toggle();
    expect(run(auto, 1.75, at(1))).toBe(false);
    auto.pause(); expect(run(auto, 60, at(1))).toBe(false); auto.play();
    expect(run(auto, 0.25, at(1))).toBe(true);
    expect(createAutoplay(3, false).playing).toBe(false);
  });
  it('remplit le trait de l\'étape une seule fois, dans un seul sens, quoi qu\'il arrive en chemin', () => {
    const auto = createAutoplay(3), seen: number[] = [], play = (seconds: number, now: ReturnType<typeof at>): boolean => { let done = false; for (let t = 0; t < seconds - 1e-9 && !done; t += 0.05) { done = auto.update(0.05, now); seen.push(auto.filled); } return done; };
    play(3, at(0, { arrived: false, wait: 4 })); expect(auto.filled).toBe(0);
    play(1, at(0, { wait: 4 })); expect(auto.filled).toBeCloseTo(0.25);
    play(2, at(0, { wait: 4, reading: true }));
    auto.pause(); play(2, at(0, { wait: 4 })); auto.play();
    play(1, at(0, { arrived: false, wait: 4 })); // retour au cadrage
    play(1, at(0, { wait: 4 })); play(0.5, at(0, { wait: 8 })); // une langue plus longue à lire
    expect(play(60, at(0, { wait: 8 }))).toBe(true);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
    expect(seen.filter((v) => v === 1)).toHaveLength(1);
    expect(seen[seen.length - 1]).toBe(1);
    expect(auto.step).toBe(0); // l'image qui montre déjà l'étape suivante ne prend pas ce plein pour elle
    auto.update(0.05, at(1, { arrived: false })); expect([auto.step, auto.filled]).toEqual([1, 0]);
    auto.update(0.05, at(0)); expect(auto.filled).toBeLessThan(0.05);
    auto.update(0.05, at(2, { arrived: false })); expect(auto.filled).toBe(0);
    auto.update(0.05, at(2)); expect([auto.ended, auto.filled]).toEqual([true, 1]);
  });
  it('s\'arrête à la dernière étape', () => {
    const auto = createAutoplay(2);
    expect(run(auto, 60, at(1, { arrived: false }))).toBe(false);
    expect(auto.playing).toBe(true);
    expect(run(auto, 60, at(1))).toBe(false);
    expect([auto.playing, auto.ended]).toEqual([false, true]);
    auto.play();
    expect(run(auto, 2, at(0))).toBe(true);
  });
  it('enchaîne tout le parcours, dans l\'ordre, chaque texte affiché le temps prévu', () => {
    const player = createPlayer(ark, steps, points, transitions), auto = createAutoplay(steps.length), rested: number[] = [];
    let index = 0, rest = 0;
    for (let t = 0; t < 900 && !auto.ended; t += 0.05) {
      player.update(0.05);
      if (!player.moving && auto.playing) rest += 0.05;
      if (auto.update(0.05, { step: index, arrived: !player.moving, reading: false, wait: stepWait(steps[index], 'fr', playback) })) { rested.push(rest); rest = 0; player.goToStep(++index); }
    }
    expect([index, auto.ended]).toEqual([steps.length - 1, true]);
    rested.forEach((seconds, i) => expect(Math.abs(seconds - stepWait(steps[i], 'fr', playback)), steps[i].id).toBeLessThan(0.11));
  });
});

describe('vitesse des animations', () => {
  it.each(PACES)('%s : durée des trajets divisée d\'autant, sans obstacle ni aller-retour, le corps à sa vitesse', (pace) => {
    const factor = playback.paces[pace];
    for (let index = 1; index < steps.length; index++) {
      const player = playerAt(index - 1), from = player.frame().state.rotation;
      player.pace = factor; player.goToStep(index);
      const shots = record(player), what = `${steps[index].id}, ${pace}`, seconds = (shots.length - 1) * FRAME;
      expect(Math.abs(seconds - (timeline.transition(index) as Transition).duration / factor), what).toBeLessThan(2 * FRAME);
      expect(shots[shots.length - 1].state.rotation - from, what).toBeCloseTo(ark.degreesPerSecond * seconds, 3);
      for (const shot of shots) expect(fault(shot), what).toBeNull();
      expect(backtracks(shots), what).toEqual({ camera: [], gaze: [] });
    }
  });
});

describe('trajet arrêté en chemin', () => {
  it.each([0.1, 0.35, 0.6, 0.9])('à %f du trajet : tout s\'arrête sauf le corps, sans paroi sur la caméra, et la reprise arrive au cadrage', (share) => {
    for (let index = 1; index < steps.length; index++) {
      const player = playerAt(index - 1), { id, transition } = steps[index];
      player.goToStep(index);
      record(player, Math.round(share * transition.duration / FRAME));
      player.halt();
      expect([player.moving, player.halted], id).toEqual([false, true]);
      const stopped = player.frame();
      for (let i = 0; i < 600; i++) expect(fault(player.update(FRAME)), id).toBeNull();
      const { pose, state } = player.frame();
      expect(pose, id).toEqual(stopped.pose);
      expect({ ...state, rotation: 0 }, id).toEqual({ ...stopped.state, rotation: 0 });
      expect(state.rotation - stopped.state.rotation, id).toBeCloseTo(ark.degreesPerSecond * 10, 3);
      player.goToStep(index);
      expect(player.moving, id).toBe(true);
      for (const shot of record(player)) expect(fault(shot), id).toBeNull();
      expect(player.frame().pose, id).toEqual(ark.resolveView(steps[index].view, player.frame().state));
      expect(player.halted).toBe(false);
    }
  });
  it('n\'a pas d\'effet à l\'arrêt ; Suivant repart de là', () => {
    const player = playerAt(1);
    player.halt();
    expect(player.halted).toBe(false);
    player.goToStep(2); record(player, 120); player.halt(); player.goToStep(3);
    record(player);
    expect(player.place).toEqual({ kind: 'step', index: 3 });
    expect(player.frame().pose).toEqual(ark.resolveView(steps[3].view, player.frame().state));
  });
});

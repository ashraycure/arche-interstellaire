// Parcours guidé : trajets continus, sans paroi traversée, toujours les mêmes au même instant ; et la logique de navigation.
import { describe, expect, it } from 'vitest';
import type { ArkState, Pose, Vec3 } from '../src/app/contracts.ts';
import { convertPose, distance, dot, length, poseBasis, sub, toPolar } from '../src/model/index.ts';
import { createPlayer, createTimeline, createTransitions, destinationOf, DWELL, pointState, type Shot, type Transition } from '../src/tour/index.ts';
import { ark, dataset } from './outils.ts';

const { steps, pointsOfInterest: points } = dataset.content, { size, mastRadius, terrainAltitude } = ark.geometry;
const transitions = createTransitions(ark), timeline = createTimeline(ark, steps, transitions), FRAME = 1 / 60;

/** Ce qui ne va pas à un instant : dans une paroi, sous le sol, dans l'axe. */
function fault({ pose, state }: Shot): string | null {
  const p = convertPose(pose, 'body', state.rotation).position, q = toPolar(p), region = ark.region(p), open = ark.inOpening(q.lon, state);
  if (region === 'wall' && !open) return 'dans la paroi';
  if (region === 'habitat' && !open && size.seaRadius - q.r < terrainAltitude(q.lon, q.x)) return 'sous le sol';
  if (Math.abs(q.x) < size.mastLength && q.r < mastRadius(q.x) + size.mastTube) return 'dans le mât';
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
    for (const p of points) expect(ark.region(ark.resolveView(p.view, ark.stateAt(0)).position), p.id).toBe(p.zone === 'inside' ? 'habitat' : 'outside');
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
      for (const moment of [time, time - steps[i + 1].transition.duration]) {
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
  }, 60000);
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

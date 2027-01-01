// Vol libre : le haut du lieu, l'allure, et les parois qu'on ne traverse pas.
import { describe, expect, it } from 'vitest';
import type { ArkState, Pose } from '../src/app/contracts.ts';
import { createFlight, REST, type FlightInput } from '../src/flight/index.ts';
import { convertPose, createRandom, distance, dot, hashString, length, polarPoint, poseBasis, radial, sub, toPolar } from '../src/model/index.ts';
import { createRoom } from '../src/tour/index.ts';
import { ark } from './outils.ts';

const FRAME = 1 / 60, { size, terrainAltitude, settings } = ark.geometry, { longitude } = settings.defaultOpening;
/** Vole `seconds` secondes avec les mêmes commandes ; rend la dernière pose et le dernier état. */
function fly(pose: Pose, start: ArkState, input: Partial<FlightInput>, seconds: number, each?: (pose: Pose, state: ArkState) => void) {
  const flight = createFlight(ark, pose, start);
  let state = start, last = pose;
  for (let t = 0; t < seconds; t += FRAME) { state = ark.advanceRotation(state, FRAME); last = flight.update(FRAME, { ...REST, ...input }, state); each?.(last, state); }
  return { pose: last, state, flight };
}
const inBody = (pose: Pose, state: ArkState) => toPolar(convertPose(pose, 'body', state.rotation).position);
const aimed = (from: readonly [number, number, number], to: readonly [number, number, number], frame: Pose['frame'] = 'body'): Pose =>
  ({ position: polarPoint(...from), target: polarPoint(...to), up: [0.1, 1, 0.2], fov: 55, frame });

describe('vol libre', () => {
  it('reste immobile sans commande : dedans avec le corps, dehors avec les étoiles', () => {
    const inside = aimed([0, 4000, 50], [1000, 4000, 60]), a = fly(inside, ark.stateAt(0), {}, 3);
    expect(a.pose.frame).toBe('body');
    expect(distance(a.pose.position, inside.position)).toBeLessThan(1e-3);
    const outside = aimed([-20000, 20000, -60], [0, 0, 0], 'fixed'), b = fly(outside, ark.stateAt(0), {}, 3);
    expect(b.pose.frame).toBe('fixed');
    expect(distance(b.pose.position, outside.position)).toBeLessThan(1e-3);
  });
  it('met la tête vers l\'axe dedans, et l\'axe à l\'horizontale dehors', () => {
    const { pose, state } = fly(aimed([0, 4000, 50], [1500, 4300, 60]), ark.stateAt(0), {}, 4), body = convertPose(pose, 'body', state.rotation);
    const out = radial(toPolar(body.position).lon), { right, up } = poseBasis(body);
    expect(Math.abs(dot(right, out))).toBeLessThan(0.02);
    expect(dot(up, out)).toBeLessThan(-0.5);
    const outside = poseBasis(fly(aimed([-20000, 20000, -60], [0, 0, 0], 'fixed'), ark.stateAt(0), {}, 4).pose);
    expect(Math.abs(outside.up[0])).toBeLessThan(0.75);
    expect(Math.abs(dot(outside.up, [1, 0, 0]) - 0)).toBeLessThan(Math.abs(dot(outside.right, [1, 0, 0])));
  });
  it('ralentit près d\'un obstacle', () => {
    const far = fly(aimed([0, 30000, -60], [0, 0, 0], 'fixed'), ark.stateAt(0), { forward: 1 }, 1).flight.speed;
    const near = fly(aimed([0, 5060, -60], [4000, 5060, -60], 'fixed'), ark.stateAt(0), { forward: 1 }, 1).flight.speed;
    expect(far).toBeGreaterThan(20 * near);
  });
  it('ne passe ni sous le sol ni à travers la coque fermée', () => {
    fly(aimed([0, 4500, 56], [0, 5000, 56]), ark.stateAt(0), { forward: 1, boost: true, factor: 20 }, 6, (pose, state) => {
      const q = inBody(pose, state);
      expect(size.seaRadius - q.r).toBeGreaterThan(terrainAltitude(q.lon, q.x) + 1);
    });
    fly(aimed([0, 9000, -60], [0, 0, 0], 'fixed'), ark.stateAt(0), { forward: 1, boost: true, factor: 20 }, 6, (pose, state) => expect(inBody(pose, state).r).toBeGreaterThanOrEqual(size.radius - 1e-6));
  });
  it('entre par le secteur ouvert, et le corps l\'emporte alors avec lui', () => {
    const state: ArkState = { ...ark.stateAt(0), opening: settings.defaultOpening }, { pose, state: end, flight } = fly(aimed([0, 6200, longitude], [0, 0, 0]), state, { forward: 1 }, 12);
    const q = inBody(pose, end);
    expect(q.r).toBeLessThan(size.seaRadius);
    expect(Math.abs(q.lon - longitude)).toBeLessThan(5);
    expect(flight.frame).toBe('body');
  });
  it('prend et quitte la rotation du corps sans à-coup', () => {
    const state: ArkState = { ...ark.stateAt(0), opening: settings.defaultOpening };
    let before: Pose | null = null, speed: number | null = null, fastest = 0;
    fly(aimed([0, 6000, longitude], [0, 0, 0], 'fixed'), state, {}, 6, (pose, s) => {
      const now = convertPose(pose, 'fixed', s.rotation);
      if (before) {
        const step = length(sub(now.position, before.position)) / FRAME;
        if (speed !== null) expect(Math.abs(step - speed)).toBeLessThan(8);
        speed = step; fastest = Math.max(fastest, step);
      }
      before = now;
    });
    expect(fastest).toBeGreaterThan(200);
  });
});

describe('se déplacer', () => {
  const roomAt = createRoom(ark);
  /** Joue des gestes ; `each` reçoit la pose, l'état et l'image. */
  function stroll(pose: Pose, state: ArkState, gesture: (i: number) => Partial<FlightInput>, frames: number, each?: (pose: Pose, state: ArkState, i: number) => void) {
    const flight = createFlight(ark, pose, state, 'stroll');
    let now = state, last = pose;
    for (let i = 0; i < frames; i++) { now = ark.advanceRotation(now, FRAME); last = flight.update(FRAME, { ...REST, ...gesture(i) }, now); each?.(last, now, i); }
    return { pose: last, state: now, flight };
  }
  const open: ArkState = { ...ark.stateAt(0), opening: settings.defaultOpening };
  const scenes: readonly (readonly [string, Pose, ArkState])[] = [
    ['le sol', aimed([0, 4300, 50], [800, 4900, 52]), ark.stateAt(0)], ['le soleil intérieur', aimed([0, 3000, 50], [0, 100, 50]), ark.stateAt(0)], ['un fond, du dedans', aimed([2000, 3000, 50], [9000, 3000, 50]), ark.stateAt(0)],
    ['la coque', aimed([0, 9000, 60], [0, 0, 0], 'fixed'), ark.stateAt(0)], ['la glace', aimed([20000, 2500, 60], [0, 2500, 60], 'fixed'), ark.stateAt(0)], ['les pétales', aimed([-22000, 6000, 60], [0, 6000, 60], 'fixed'), ark.stateAt(0)],
    ['le mât', aimed([-16000, 3000, 60], [-11500, 0, 60], 'fixed'), ark.stateAt(0)], ['le soleil, par le corps ouvert', aimed([0, 9000, longitude], [0, 0, 0]), open],
  ];
  it.each(scenes)('vers %s : avance sans jamais reculer, freine, s\'arrête tout à fait, et repart en arrière', (_, pose, state) => {
    let at = pose.position, way = [0, 0, 0] as readonly number[], stopped = false, fastest = 0;
    const { pose: last, state: end, flight } = stroll(pose, state, () => ({ advance: 0.5 }), 900, (now, s, i) => {
      const before = convertPose({ ...now, position: at }, now.frame, 0).position, move = sub(now.position, before), step = length(move);
      expect(roomAt(now.position, now.frame, s), `image ${i}`).toBeGreaterThan(0.5);
      if (stopped) expect(step, `image ${i} : repartie`).toBeLessThan(1e-6);
      expect(move[0] * way[0] + move[1] * way[1] + move[2] * way[2], `image ${i} : recul`).toBeGreaterThan(-1e-9);
      if (i > 5 && step < 1e-9) { if (!stopped) expect(length(way as [number, number, number]), 'arrêt brutal').toBeLessThan(0.1 * fastest + 1); stopped = true; } else if (!stopped) way = move;
      fastest = Math.max(fastest, step); at = now.position;
    });
    expect(stopped).toBe(true);
    const back = flight.update(FRAME, { ...REST, advance: -1 }, end);
    expect(distance(back.position, last.position)).toBeGreaterThan(0);
  });
  it('ne se coince pas et ne traverse rien, quels que soient les gestes', () => {
    for (const [name, pose, state] of scenes) {
      const random = createRandom(hashString(name)); let gesture: Partial<FlightInput> = {};
      const { pose: last, state: end, flight } = stroll(pose, state, (i) => { if (i % 15 === 0) gesture = { look: [60 * (random() - 0.5), 60 * (random() - 0.5)], advance: random() - 0.35, forward: Math.round(2 * random() - 1) }; return gesture; }, 2400, (now, s) => expect(roomAt(now.position, now.frame, s), name).toBeGreaterThan(0));
      const ways = [1, -1].map((advance) => { let at = last; for (let i = 0; i < 20; i++) at = flight.update(FRAME, { ...REST, advance }, end); return distance(at.position, last.position); });
      expect(Math.max(...ways), name).toBeGreaterThan(0.2);
    }
  });
  it('tourne au clavier, reste immobile sans geste, et garde le pilotage d\'un vaisseau tel qu\'il était', () => {
    const start = aimed([0, 4000, 50], [1000, 4000, 60]), still = stroll(start, ark.stateAt(0), () => ({}), 120).pose;
    expect(distance(still.position, start.position)).toBeLessThan(1e-3);
    const turned = stroll(start, ark.stateAt(0), () => ({ yaw: 1 }), 60).pose;
    expect(dot(poseBasis(turned).forward, poseBasis(still).forward)).toBeLessThan(0.6);
    expect(fly(start, ark.stateAt(0), { advance: 5 }, 1).pose).toEqual(fly(start, ark.stateAt(0), {}, 1).pose);
  });
});

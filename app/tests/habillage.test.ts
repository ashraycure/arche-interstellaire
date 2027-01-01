// Ce que le rendu doit à l'habillage, sans le moteur : cadrage dans la zone libre, et ancrage des étiquettes.
import { describe, expect, it } from 'vitest';
import type { ArkState, LabelPlacement, Pose } from '../src/app/contracts.ts';
import { convertPose, interpolateState, poseBasis } from '../src/model/index.ts';
import { AnchorTracker, type PlacedPart } from '../src/render/anchors.ts';
import { instanceSpheres } from '../src/render/bounds.ts';
import { Screen } from '../src/render/screen.ts';
import { ark, dataset } from './outils.ts';

const PANEL = { left: 360, top: 0, right: 0, bottom: 84 }, shown = Object.keys(dataset.content.elements);

function placed(state: ArkState): PlacedPart[] {
  return ark.parts.map((part) => {
    const source = part.shape(state, 'bas')[0].mesh, instances = part.placement(state), spheres = instanceSpheres(instances, source, new Float64Array(0));
    return { part, source, instances, spheres, empty: !source.triangleCount || !instances.count, center: [0, 0, 0], radius: 1e6, material: ark.materials[part.material] };
  });
}
function screenFor(pose: Pose, state: ArkState, insets = PANEL): Screen {
  const screen = new Screen(), fixed = convertPose(pose, 'fixed', state.rotation), { right, up, forward } = poseBasis(fixed);
  screen.width = 1920; screen.height = 1080; screen.insets = insets; screen.layout();
  screen.aim(fixed.position, right, up, forward, fixed.fov);
  return screen;
}
const hiddenFrom = (pose: Pose, state: ArkState): 'interior' | 'exterior' | null => {
  const place = state.opening.width > 0 ? 'wall' : ark.region(convertPose(pose, 'body', state.rotation).position);
  return place === 'habitat' ? 'exterior' : place === 'wall' ? null : 'interior';
};

describe('cadrage dans la zone libre', () => {
  const pose: Pose = { position: [0, -30000, 2000], target: [1000, 0, 0], up: [1, 0, 0], fov: 40, frame: 'fixed' }, state = ark.stateAt(0), out = new Float64Array(3);
  it('met la cible au milieu de la zone, et sans marges au milieu de l\'écran', () => {
    for (const [insets, x, y] of [[PANEL, 1140, 498], [{ left: 0, top: 0, right: 0, bottom: 0 }, 960, 540]] as const) {
      const screen = screenFor(pose, state, insets);
      screen.project(...pose.target, out);
      expect(out[0]).toBeCloseTo(x, 6); expect(out[1]).toBeCloseTo(y, 6);
    }
    const plain = screenFor(pose, state, { left: 0, top: 0, right: 0, bottom: 0 });
    expect([plain.zoom, plain.shiftX, plain.shiftY]).toEqual([1, 0, 0]);
  });
  it('garde dans la zone libre tout ce que montrait l\'écran entier', () => {
    const whole = screenFor(pose, state, { left: 0, top: 0, right: 0, bottom: 0 }), screen = screenFor(pose, state);
    for (const [x, y] of [[0, 0], [1920, 0], [0, 1080], [1920, 1080]]) {
      const u = whole.across(x), v = whole.along(y), { eye, right, up, forward } = whole;
      screen.project(...([0, 1, 2].map((k) => eye[k] + 1000 * (forward[k] + right[k] * u + up[k] * v)) as [number, number, number]), out);
      expect(out[0]).toBeGreaterThanOrEqual(360 - 1e-6); expect(out[0]).toBeLessThanOrEqual(1920 + 1e-6); expect(out[1]).toBeGreaterThanOrEqual(-1e-6); expect(out[1]).toBeLessThanOrEqual(1080 - 84 + 1e-6);
    }
  });
  it('revient du pixel au rayon', () => {
    const screen = screenFor(pose, state), x = 700, y = 200, u = screen.across(x), v = screen.along(y), { eye, right, up, forward } = screen;
    const p = [0, 1, 2].map((k) => eye[k] + 5000 * (forward[k] + right[k] * u + up[k] * v));
    screen.project(p[0], p[1], p[2], out);
    expect(out[0]).toBeCloseTo(x, 6); expect(out[1]).toBeCloseTo(y, 6);
  });
  it('garde une image même si l\'habillage couvre tout', () => {
    const screen = screenFor(pose, state, { left: 5000, top: 900, right: 0, bottom: 900 });
    for (const n of [screen.zoom, screen.shiftX, screen.shiftY]) expect(Number.isFinite(n)).toBe(true);
    expect(screen.zoom).toBeGreaterThan(0.1);
  });
});

/** Ce que l'étape montre de ces éléments. */
function look(step: (typeof dataset.content.steps)[number], names: readonly string[]): LabelPlacement[] {
  const state = ark.resolveState(step.state), pose = ark.resolveView(step.view, state), screen = screenFor(pose, state), tracker = new AnchorTracker(ark, screen, placed(state)), out: LabelPlacement[] = [];
  tracker.hidden = hiddenFrom(pose, state); tracker.follow(state, true); tracker.place(names, out);
  return out;
}

it('a de quoi répondre à chaque mot lié du parcours : des pièces à mettre en avant, et un point d\'ancrage', () => {
  const missing: string[] = [], away: string[] = [], behind: string[] = [], stateless: string[] = [];
  for (const step of dataset.content.steps) {
    const names = step.links.map((l) => l.element), state = ark.resolveState(step.state);
    look(step, names).forEach((o) => {
      const { parts, candidates } = ark.anchorsOf(o.element), where = `${step.id} : ${o.element}`;
      if (!parts.size || !candidates.length) { missing.push(where); return; }
      if (!ark.parts.some((p) => parts.has(p.id) && p.placement(state).count > 0 && p.shape(state, 'bas')[0].mesh.triangleCount > 0)) stateless.push(where);
      if (!o.visible) away.push(where); else if (o.occluded) behind.push(where);
    });
  }
  // Se lit dans la sortie de la commande : à corriger dans le contenu, ce n'est pas une faute du rendu.
  process.stdout.write(`\nMots liés hors champ dans la vue de leur étape : ${away.join(' ; ') || 'aucun'}\nMots liés cachés par une autre pièce : ${behind.join(' ; ') || 'aucun'}\n`);
  expect(missing).toEqual([]);
  expect(stateless).toEqual([]);
});

describe('ancrage des étiquettes', () => {
  it('a des points pour chaque élément présenté, et des pièces qui existent', () => {
    const ids = new Set(ark.parts.map((p) => p.id));
    for (const element of shown) {
      const { candidates, parts } = ark.anchorsOf(element);
      expect(candidates.length, element).toBeGreaterThan(0);
      expect(parts.size, element).toBeGreaterThan(0);
      for (const c of candidates) expect(ids.has(c.part), `${element} : ${c.part}`).toBe(true);
      for (const id of parts) expect(ids.has(id), id).toBe(true);
    }
    expect(ark.anchorsOf('sonde').candidates).toEqual([]);
  });
  it.each(dataset.content.steps.map((s) => [s.id, s] as const))('%s : ne montre que des points de la zone libre, et voit l\'élément de l\'étape', (_, step) => {
    const state = ark.resolveState(step.state), pose = ark.resolveView(step.view, state), screen = screenFor(pose, state), tracker = new AnchorTracker(ark, screen, placed(state)), out: LabelPlacement[] = [];
    tracker.hidden = hiddenFrom(pose, state);
    tracker.follow(state, true);
    tracker.place([...shown, 'sonde'], out);
    expect(out.map((o) => o.element)).toEqual([...shown, 'sonde']);
    for (const o of out) if (o.visible) expect(screen.isFree(o.x, o.y), `${o.element} ${o.x} ${o.y}`).toBe(true);
    expect(out.at(-1)!.visible).toBe(false);
    expect(out.find((o) => o.element === step.element)!.visible, step.element ?? '').toBe(true);
    // Corps fermé, vu du dehors : rien du monde intérieur.
    if (tracker.hidden === 'interior') for (const element of ['ocean', 'relief', 'ville', 'source_lumineuse']) { const o = out.find((p) => p.element === element)!; expect(o.visible && !o.occluded, element).toBe(false); }
    for (const o of out) if (!o.visible) expect(o.occluded, o.element).toBe(false);
  });
  it('suit une caméra qui avance sans sauter, avec un seul rayon par image', () => {
    const steps = dataset.content.steps, a = ark.resolveState(steps[0].state), pose = ark.resolveView(steps[0].view, a), state = interpolateState(a, a, 0), objects = placed(state), screen = screenFor(pose, state), tracker = new AnchorTracker(ark, screen, objects);
    const names = ['corolle', 'paroi_perimetrique', 'bouclier_carburant', 'jupe', 'mat'], out: LabelPlacement[] = [], last = new Map<string, readonly [number, number]>();
    tracker.hidden = 'interior'; tracker.follow(state, true); tracker.place(names, out);
    const seen = out.filter((o) => o.visible).length;
    expect(seen).toBeGreaterThanOrEqual(3);
    for (let k = 0; k < 200; k++) {
      const rays = tracker.rays, p: Pose = { ...pose, position: [pose.position[0] + 20 * k, pose.position[1], pose.position[2]] }, { right, up, forward } = poseBasis(p);
      screen.aim(p.position, right, up, forward, p.fov);
      tracker.follow(state, false); tracker.place(names, out);
      expect(tracker.rays - rays).toBeLessThanOrEqual(1);
      for (const o of out) if (o.visible) { const before = last.get(o.element); if (before) expect(Math.hypot(o.x - before[0], o.y - before[1]), `${o.element}, image ${k}`).toBeLessThan(6); last.set(o.element, [o.x, o.y]); }
    }
  });
  it('ne clignote pas quand une pièce passe et repasse devant : il faut plusieurs réponses de suite', () => {
    const state = ark.stateAt(0), objects = placed(state), pose: Pose = { position: [0, -30000, 0], target: [0, 0, 0], up: [1, 0, 0], fov: 40, frame: 'fixed' }, screen = screenFor(pose, state), blocker = objects.find((o) => o.part.id === 'hull')!;
    const flickering = { ...blocker, empty: true }, tracker = new AnchorTracker(ark, screen, [...objects.filter((o) => o !== blocker), flickering]), out: LabelPlacement[] = [], seen = new Set<boolean>();
    tracker.hidden = null; tracker.follow(state, true); tracker.place(['ocean'], out);
    const first = out[0].occluded;
    for (let k = 0; k < 60; k++) { flickering.empty = k % 2 === 0; tracker.follow(state, false); tracker.place(['ocean'], out); seen.add(out[0].occluded); }
    expect([...seen]).toEqual([first]);
  });
  it('pose l\'étiquette de la coque à son rayon', () => {
    const state = ark.stateAt(0);
    const ring = ark.anchorsOf('paroi_perimetrique').candidates[0];
    if (ring.kind !== 'ring') throw new Error('ancre attendue autour de l\'axe');
    expect(Math.abs(ring.r(state) - ark.geometry.size.radius)).toBeLessThan(5);
  });
});

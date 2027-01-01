// Ce qui doit rester vrai quand une valeur de l'arche change. Chaque contrôle est général : il ne nomme aucune pièce, il mesure l'arche
// de la documentation, puis l'arche modifiée, et compare.
import type { ArkState, Instances, Mesh } from '../../src/app/contracts.ts';
import { evaluateFormula, parseFormula } from '../../src/data/formula.ts';
import type { Ark } from '../../src/model/index.ts';
import { crossing, enclosedVolume, isClosed, meeting, meshFaults, revolvedVolume, shapeOf, surfaceArea, touches, type Hit, type Shape } from './formes.ts';

export const CONTROLS = ['calcul', 'traversee', 'contact', 'jeu', 'cable_libre', 'cone_ombre', 'silhouette', 'encombrement', 'ordre_axial', 'masse_volumique', 'parts', 'symetrie', 'sans_effet'] as const;
export type Control = (typeof CONTROLS)[number];

/** Une pièce ne perce une autre que si elle dépasse d'autant, en mètres : les facettes de deux surfaces courbes collées s'écartent moins. */
const PIERCING = 1;
/** Deux pièces qui se percent par construction se touchent encore tant qu'elles se percent d'autant. */
const TOUCHING = 0.01;
/** Écart admis sur une cote de silhouette, en part du rayon du corps : celui que la compilation admet pour une liaison. Soit 50 m, la précision des mesures sur plan. */
const SILHOUETTE = 0.01;
/** Écart relatif admis sur une masse volumique. */
const DENSITY = 0.01;
/** Écart admis sur une somme de parts : l'arrondi au pour cent des valeurs de la documentation. */
const SHARE = 0.015;
/** Un câble est attaché si son bout est à moins de tant de mètres d'une autre surface, en plus de son rayon. */
const ATTACHED = 1;
/** Au-delà, deux pièces ne sont plus en vis-à-vis : le plus grand jeu de la règle, et un peu. */
const FACING = 160;

/** Règles de contenu/representation/balayage.yaml. */
export interface SweepRules {
  /** Matières : une masse de la documentation, et les pièces qui en donnent le volume. */
  readonly matters: readonly { readonly name: string; readonly mass: string; readonly volume: 'closed' | 'revolved' | 'surface'; readonly parts: readonly string[]; readonly thickness: string | null }[];
  /** Masses que le modèle lit sans qu'une pièce en donne le volume. */
  readonly massesWithoutPart: readonly { readonly mass: string; readonly reason: string }[];
  /** Parts dont la somme vaut un : expressions. */
  readonly shares: readonly { readonly name: string; readonly terms: readonly string[] }[];
  /** Pièces qui se percent par construction. */
  readonly joined: readonly { readonly part: string; readonly with: readonly string[]; readonly reason: string }[];
}

/** Ce qu'un contrôle trouve. `subject` : la pièce, la paire « a + b » (ordre alphabétique), ou la règle en défaut. */
export interface Fault { readonly control: Control; readonly subject: string; readonly text: string }

export const pairName = (a: string, b: string): string => [a, b].sort().join(' + ');
export const joinedPairs = (rules: SweepRules): ReadonlySet<string> => new Set(rules.joined.flatMap(({ part, with: others }) => others.map((other) => pairName(part, other))));
const meters = (v: number): string => `${Number(v.toPrecision(3))} m`;
const place = ({ x, r, lon }: Hit): string => `x ${Math.round(x)}, r ${Math.round(r)}${Number.isNaN(lon) ? '' : `, longitude ${Math.round(lon)}°`}`;

/** États où l'arche est mesurée : départ, début de A2, passage de la corolle à la proue, freinage. */
export function sweepStates(ark: Ark): readonly (readonly [string, ArkState])[] {
  const free = ark.voyageState('b');
  return [['départ', ark.stateAt(0)], ['début de A2', ark.voyageState('a2')], ...[0.05, 0.3, 0.5, 0.75, 0.9].map((flip) => [`bascule ${flip}`, { ...free, flip }] as const), ['freinage', ark.voyageState('a3')]];
}

const sameNumbers = (a: ArrayLike<number> | null, b: ArrayLike<number> | null): boolean => {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
};
const sameMesh = (a: Mesh, b: Mesh): boolean => a === b || (sameNumbers(a.positions, b.positions) && sameNumbers(a.indices, b.indices));
const sameInstances = (a: Instances, b: Instances): boolean => a === b || (a.count === b.count && sameNumbers(a.anchors, b.anchors) && sameNumbers(a.quaternions, b.quaternions) && sameNumbers(a.scales, b.scales));

/** L'arche mesurée à tous les états. Les formes égales à celles de la référence sont reprises d'elle, avec tout ce qu'on en sait déjà. */
export class Survey {
  readonly ark: Ark;
  readonly states: readonly (readonly [string, ArkState])[];
  /** Formes par état, dans l'ordre des états, puis par pièce. */
  readonly shapes: readonly ReadonlyMap<string, Shape>[];
  /** Pièces dont la forme ou la place diffère de la référence, à un état au moins. */
  readonly changed: ReadonlySet<string>;
  /** `states` : ceux du balayage, sauf demande ; les mêmes que la référence, s'il y en a une. */
  constructor(ark: Ark, reference: Survey | null, only: ReadonlySet<string> | null, states = sweepStates(ark)) {
    this.ark = ark;
    this.states = states;
    const changed = new Set<string>(), latest = new Map<string, Shape>();
    this.shapes = this.states.map(([, state], k) => {
      const shapes = new Map<string, Shape>();
      for (const part of ark.parts) {
        const mesh = part.shape(state, 'bas')[0].mesh, instances = part.placement(state), known = reference?.shapes[k].get(part.id), last = latest.get(part.id);
        let shape = last && sameMesh(last.mesh, mesh) && sameInstances(last.instances, instances) ? last : null;
        if (!shape && known && sameMesh(known.mesh, mesh) && sameInstances(known.instances, instances)) shape = known;
        shape ??= shapeOf(part, mesh, instances);
        if (shape !== known && !(known && sameMesh(known.mesh, mesh) && sameInstances(known.instances, instances))) changed.add(part.id);
        latest.set(part.id, shape);
        shapes.set(part.id, shape);
      }
      return shapes;
    });
    if (reference) for (const part of reference.ark.parts) if (!this.shapes[0].has(part.id)) changed.add(part.id);
    this.changed = changed;
    this.only = only;
  }
  /** Pièces auxquelles le balayage se limite, ou toutes. */
  readonly only: ReadonlySet<string> | null;
  watches(...ids: readonly string[]): boolean { return !this.only || ids.some((id) => this.only!.has(id)); }
  /** Formes distinctes d'un état à l'autre, chacune au premier état où elle paraît. */
  *each(): Generator<readonly [Shape, string, number]> {
    const seen = new Set<Shape>();
    for (const [k, shapes] of this.shapes.entries()) for (const shape of shapes.values()) if (!seen.has(shape)) { seen.add(shape); yield [shape, this.states[k][0], k]; }
  }
}

// ─── Mémoire des rencontres ─────────────────────────────────────────────────────────────────────────────────────────
// Une forme n'est refaite que si elle change : ce qu'on a mesuré entre deux formes vaut tant qu'elles existent.
const remember = <T>(make: (a: Shape, b: Shape) => T): ((a: Shape, b: Shape) => T) => {
  const known = new WeakMap<Shape, WeakMap<Shape, { value: T }>>();
  return (a, b) => {
    let row = known.get(a);
    if (!row) known.set(a, row = new WeakMap());
    let found = row.get(b);
    if (!found) row.set(b, found = { value: make(a, b) });
    return found.value;
  };
};
const closedShapes = new WeakMap<Mesh, boolean>();
const closed = ({ mesh }: Shape): boolean => { let known = closedShapes.get(mesh); if (known === undefined) closedShapes.set(mesh, known = isClosed(mesh)); return known; };
const crossOf = remember((a, b) => crossing(a, b, PIERCING, closed));
const contactOf = remember((a, b) => crossing(a, b, TOUCHING, closed));
const meetingOf = remember((fixed, body) => meeting(fixed, body, PIERCING, FACING));

// ─── Mesures ────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface Measures {
  /** Paires qui se percent : où, à quel état. */
  readonly crossings: ReadonlyMap<string, string>;
  /** Plus petit écart entre une pièce fixe et une pièce du corps. */
  readonly gaps: ReadonlyMap<string, number>;
  /** Bouts de câbles qui ne touchent rien, et bouts en tout, par pièce et par état (« pièce | état »). */
  readonly freeEnds: ReadonlyMap<string, readonly [free: number, all: number]>;
  /** Saillie de chaque pièce hors de la droite qui limite l'ombre, moteurs allumés, par pièce et par état ; négative si elle est dedans. */
  readonly shadow: ReadonlyMap<string, number>;
  /** De même, à chaque bout de la pièce le long de l'axe (« pièce | état | bout ») : c'est par ses arêtes qu'une pièce touche la droite. */
  readonly edges: ReadonlyMap<string, number>;
  /** Rayon hors tout au repos et pendant le passage, longueur d'une pointe à l'autre : mesuré, et ce que la documentation en dit. */
  readonly extents: ReadonlyMap<string, readonly [measured: number, stated: number]>;
  /** Extrémités des pièces du dehors le long de l'axe, au départ. */
  readonly ends: ReadonlyMap<string, readonly [number, number]>;
  readonly densities: ReadonlyMap<string, number>;
  readonly shares: ReadonlyMap<string, number>;
}

/** Une pièce est du dehors si rien ne l'éclaire de l'intérieur. */
const outsides = new WeakMap<Ark, ReadonlySet<string>>();
export function isOutside(ark: Ark, id: string): boolean {
  let known = outsides.get(ark);
  if (!known) outsides.set(ark, known = new Set(ark.parts.filter((p) => ark.materials[p.material].lighting === 'exterior').map((p) => p.id)));
  return known.has(id);
}

export function crossingsOf(survey: Survey, changed: ReadonlySet<string> | null): Map<string, string> {
  const found = new Map<string, string>(), { ark } = survey;
  survey.shapes.forEach((shapes, k) => {
    const list = [...shapes.values()].filter((s) => s.placed.length && !s.part.dependsOn.placement.includes('opening'));
    for (let i = 0; i < list.length; i++) for (let j = i; j < list.length; j++) {
      const [a, b] = [list[i], list[j]], name = pairName(a.id, b.id);
      if (found.has(name) || !survey.watches(a.id, b.id) || (changed && !changed.has(a.id) && !changed.has(b.id))) continue;
      // Ce qui est éclairé de l'intérieur est enfermé dans le corps : une pièce fixe ne l'atteint qu'en entrant d'abord dans la paroi.
      if (a.frame !== b.frame && !isOutside(ark, a.frame === 'body' ? a.id : b.id)) continue;
      const hit = a.frame === b.frame ? crossOf(a, b) : a.frame === 'fixed' ? meetingOf(a, b).hit : meetingOf(b, a).hit;
      if (hit) found.set(name, `${meters(hit.depth)}, ${survey.states[k][0]}, ${place(hit)}`);
    }
  });
  // Une pièce fixe enfermée dans la paroi ou dans le volume habité ne perce rien : on demande au modèle où sont ses sommets.
  const bodyChanged = !changed || ['hull', 'caps-outer', 'sky-veil'].some((id) => changed.has(id));
  for (const [shape, state] of survey.each()) {
    const name = pairName(shape.id, 'corps');
    if (shape.frame !== 'fixed' || found.has(name) || !survey.watches(shape.id) || (!bodyChanged && !changed!.has(shape.id))) continue;
    for (const { triangles: t } of shape.distinct) {
      for (let v = 0; v < t.length && !found.has(name); v += 3) { const region = ark.region([t[v], t[v + 1], t[v + 2]]); if (region === 'wall' || region === 'habitat') found.set(name, `${state}, x ${Math.round(t[v])}, r ${Math.round(Math.hypot(t[v + 1], t[v + 2]))}`); }
    }
  }
  return found;
}

function gapsOf(survey: Survey, changed: ReadonlySet<string> | null): Map<string, number> {
  const gaps = new Map<string, number>();
  for (const shapes of survey.shapes) for (const a of shapes.values()) if (a.frame === 'fixed') for (const b of shapes.values()) if (b.frame === 'body' && isOutside(survey.ark, b.id) && !b.part.dependsOn.placement.includes('opening')) {
    if (!survey.watches(a.id, b.id) || (changed && !changed.has(a.id) && !changed.has(b.id))) continue;
    const name = pairName(a.id, b.id), { gap } = meetingOf(a, b);
    if (gap < (gaps.get(name) ?? Infinity)) gaps.set(name, gap);
  }
  return gaps;
}

function freeEndsOf(survey: Survey, changed: ReadonlySet<string> | null): Map<string, readonly [number, number]> {
  const free = new Map<string, readonly [number, number]>();
  survey.shapes.forEach((shapes, k) => {
    const others = [...shapes.values()];
    for (const cable of others) {
      if (!cable.part.thin || !cable.placed.length || !survey.watches(cable.id)) continue;
      if (changed && !others.some((o) => o.frame === cable.frame && changed.has(o.id))) continue;
      const reach = ATTACHED + cable.part.thin.radius, around = others.filter((o) => o.frame === cable.frame && o !== cable);
      let loose = 0;
      for (const end of cable.placed) for (const at of [0, 1]) {
        const m = end.matrix, x = m[12] + at * m[0], y = m[13] + at * m[1], z = m[14] + at * m[2];
        if (!cable.placed.some((p) => p !== end && touches(p, x, y, z, reach)) && !around.some((o) => o.placed.some((p) => touches(p, x, y, z, reach)))) loose++;
      }
      free.set(`${cable.id} | ${survey.states[k][0]}`, [loose, 2 * cable.placed.length]);
    }
  });
  return free;
}

/**
 * Le cône d'ombre : la droite qui touche le bout de la corolle et le bord avant du corps, telle que la documentation la donne. Rien ne
 * doit en dépasser tant que les moteurs sont allumés (document 02, « La ligne qui fixe la silhouette »). Au freinage, elle est retournée.
 */
function shadowOf({ shapes, states, ark, only }: Survey): { shadow: Map<string, number>; edges: Map<string, number> } {
  const n = (id: string): number => ark.parameters.number(id), x0 = n('arche.position_bord_corolle'), r0 = n('arche.rayon_hors_tout'), x1 = n('corps.longueur') / 2, r1 = n('corps.rayon');
  const length = Math.hypot(x1 - x0, r1 - r0), nx = -(r1 - r0) / length, nr = (x1 - x0) / length, shadow = new Map<string, number>(), edges = new Map<string, number>();
  states.forEach(([name, state], k) => {
    if (state.engines < 1) return;
    const side = state.flip > 0.5 ? -1 : 1;
    for (const shape of shapes[k].values()) {
      if (only && !only.has(shape.id)) continue;
      if (!shape.distinct.length) continue;
      const low = Math.min(...shape.distinct.map((p) => p.box[0])) + PIERCING, high = Math.max(...shape.distinct.map((p) => p.box[1])) - PIERCING;
      let worst = -Infinity, stern = -Infinity, bow = -Infinity;
      for (const { triangles: t } of shape.distinct) for (let v = 0; v < t.length; v += 3) {
        const out = (side * t[v] - x0) * nx + (Math.sqrt(t[v + 1] * t[v + 1] + t[v + 2] * t[v + 2]) - r0) * nr;
        if (out > worst) worst = out;
        if (t[v] < low && out > stern) stern = out;
        if (t[v] > high && out > bow) bow = out;
      }
      shadow.set(`${shape.id} | ${name}`, worst); edges.set(`${shape.id} | ${name} | poupe`, stern); edges.set(`${shape.id} | ${name} | proue`, bow);
    }
  });
  return { shadow, edges };
}

function extentsOf({ shapes, states, ark }: Survey): { extents: Map<string, readonly [number, number]>; ends: Map<string, readonly [number, number]> } {
  const n = (id: string): number => ark.parameters.number(id), ends = new Map<string, readonly [number, number]>();
  let rest = 0, moving = 0, low = Infinity, high = -Infinity;
  states.forEach(([, state], k) => {
    for (const shape of shapes[k].values()) for (const placed of shape.distinct) {
      const outer = placed.reach[1];
      if (state.flip > 0 && state.flip < 1) moving = Math.max(moving, outer); else rest = Math.max(rest, outer);
      if (k > 0) continue;
      low = Math.min(low, placed.box[0]); high = Math.max(high, placed.box[1]);
      if (isOutside(ark, shape.id)) { const [a, b] = ends.get(shape.id) ?? [Infinity, -Infinity]; ends.set(shape.id, [Math.min(a, placed.box[0]), Math.max(b, placed.box[1])]); }
    }
  });
  return { ends, extents: new Map([['rayon hors tout', [rest, n('arche.rayon_hors_tout')]], ['rayon pendant le passage de la corolle', [moving, n('corolle.bascule_rayon_max')]], ["longueur d'une pointe à l'autre", [high - low, n('arche.longueur_tracee')]]]) };
}

function densitiesOf({ shapes, ark }: Survey, rules: SweepRules): Map<string, number> {
  const out = new Map<string, number>();
  for (const { name, mass, volume, parts, thickness } of rules.matters) {
    const meshes = parts.map((id) => shapes[0].get(id) ?? null);
    if (meshes.some((m) => !m)) { out.set(name, NaN); continue; }
    let total = 0;
    if (volume === 'closed') {
      // Plusieurs pièces peuvent fermer un volume à elles toutes.
      total = Math.abs(meshes.reduce((sum, shape) => sum + enclosedVolume(shape!.mesh), 0)) * meshes[0]!.placed.length;
    } else for (const shape of meshes) total += volume === 'revolved' ? revolvedVolume(shape!.mesh) : surfaceArea(shape!.mesh) * shape!.placed.length * ark.parameters.number(thickness!);
    out.set(name, ark.parameters.number(mass) / total);
  }
  return out;
}

export function measure(survey: Survey, rules: SweepRules, changed: ReadonlySet<string> | null): Measures {
  const scope = { parameter: (id: string) => survey.ark.parameters.number(id) };
  return {
    crossings: crossingsOf(survey, changed), gaps: gapsOf(survey, changed), freeEnds: freeEndsOf(survey, changed), ...shadowOf(survey), ...extentsOf(survey),
    densities: survey.only ? new Map() : densitiesOf(survey, rules), shares: survey.only ? new Map() : new Map(rules.shares.map(({ name, terms }) => [name, terms.reduce((sum, term) => sum + evaluateFormula(parseFormula(term), scope), 0)])),
  };
}

// ─── Comparaisons ───────────────────────────────────────────────────────────────────────────────────────────────────
/** Maillages et exemplaires sains, et rien qui ait disparu. */
export function calculable(survey: Survey, reference: Survey | null): Fault[] {
  const faults: Fault[] = [], seen = new Set<string>();
  const add = (subject: string, text: string): void => { if (!seen.has(subject)) { seen.add(subject); faults.push({ control: 'calcul', subject, text }); } };
  for (const [shape, state, k] of survey.each()) {
    const before = reference?.shapes[k].get(shape.id);
    if (shape === before || !survey.watches(shape.id)) continue;
    for (const fault of meshFaults(shape.mesh)) add(shape.id, `${fault}, ${state}`);
    const { anchors, quaternions, scales, ids, count } = shape.instances;
    if (![anchors, quaternions, scales].every((list) => list.every(Number.isFinite))) add(shape.id, `exemplaires non finis, ${state}`);
    if (ids.length < count || new Set(ids).size !== ids.length) add(shape.id, `noms d'exemplaires répétés, ${state}`);
    if (before?.placed.length && !shape.placed.length) add(shape.id, `n'a plus rien à montrer, ${state}`);
    if (before && count && scales.some((v) => v <= 0) && !before.instances.scales.some((v) => v <= 0)) add(shape.id, `échelle nulle ou négative, ${state}`);
  }
  if (reference) for (const { id } of reference.ark.parts) if (survey.watches(id) && !survey.ark.parts.some((p) => p.id === id)) add(id, 'la pièce a disparu');
  // Une grandeur recalculée garde son signe, une part ne dépasse pas un, les phases du voyage se suivent.
  if (reference && !survey.only) for (const id of survey.ark.parameters.changed) {
    const value = survey.ark.parameters.number(id), before = reference.ark.parameters.number(id), { unit } = survey.ark.parameters.entry(id);
    if (!Number.isFinite(value) || (before !== 0 && value * before <= 0)) add(id, `vaut ${value} au lieu de ${before}`);
    else if (unit === '%' && Math.abs(before) <= 1 && value > 1 + SHARE) add(id, `part de ${(100 * value).toFixed(0)} %`);
  }
  if (!survey.only) for (const [destination, v] of Object.entries(survey.ark.voyages)) if (!(v.endA1 > 0 && v.endA2 > v.endA1 && v.braking >= v.endA2 - 1 && v.arrival > v.braking)) add(`voyage ${destination}`, 'les phases ne se suivent plus');
  return faults;
}

const holds = (faults: readonly Fault[], control: Control, subject: string): boolean => faults.some((f) => f.control === control && f.subject === subject);

/** Ce qui est en défaut sans que rien ne soit déplacé. */
export function documented(survey: Survey, now: Measures, rules: SweepRules): Fault[] {
  const faults: Fault[] = [], joined = joinedPairs(rules), slack = SILHOUETTE * survey.ark.parameters.number('corps.rayon');
  for (const [subject, text] of now.crossings) if (!joined.has(subject)) faults.push({ control: 'traversee', subject, text });
  for (const [key, out] of now.shadow) { const [subject, state] = key.split(' | '); if (out > slack && !holds(faults, 'cone_ombre', subject)) faults.push({ control: 'cone_ombre', subject, text: `dépasse de ${meters(out)}, ${state}` }); }
  for (const [subject, [measured, stated]] of now.extents) if (Math.abs(measured - stated) > slack) faults.push({ control: 'encombrement', subject, text: `${meters(measured)} pour ${meters(stated)} annoncés` });
  for (const [subject, sum] of now.shares) if (Math.abs(sum - 1) > SHARE) faults.push({ control: 'parts', subject, text: `la somme vaut ${sum.toFixed(3)}` });
  return faults;
}

export function compare(before: Survey, old: Measures, after: Survey, now: Measures, rules: SweepRules): Fault[] {
  const faults: Fault[] = [], add = (control: Control, subject: string, text: string): void => { faults.push({ control, subject, text }); };
  const { parameters } = after.ark, slack = SILHOUETTE * before.ark.parameters.number('corps.rayon');
  const joined = joinedPairs(rules);
  for (const [pair, where] of now.crossings) if (!old.crossings.has(pair) && !joined.has(pair)) add('traversee', pair, where);
  // Ce qui se tient par construction se tient encore, à un état au moins.
  for (const { part, with: others } of rules.joined) for (const other of others) {
    const pair = pairName(part, other);
    if (!old.crossings.has(pair) || now.crossings.has(pair) || !after.watches(part, other) || (!after.changed.has(part) && !after.changed.has(other))) continue;
    const held = after.shapes.some((shapes) => { const a = shapes.get(part), b = shapes.get(other); return a !== undefined && b !== undefined && contactOf(a, b) !== null; });
    if (!held) add('contact', pair, 'ne se touchent plus');
  }
  // Le jeu entre pièces fixes et corps est une règle du document 02 : là où il vaut cette règle, il doit la garder.
  const clearances = [after.ark.geometry.size.corollaClearance, after.ark.geometry.size.iceClearance];
  for (const [pair, gap] of now.gaps) {
    const was = old.gaps.get(pair), rule = clearances.find((r) => was !== undefined && Math.abs(was - r) <= 1);
    if (rule !== undefined && gap < rule - 1 && !now.crossings.has(pair)) add('jeu', pair, `${meters(gap)} au lieu de ${rule} m`);
  }
  for (const [key, [free, all]] of now.freeEnds) {
    const [oldFree, oldAll] = old.freeEnds.get(key) ?? [0, 1], share = free / all, was = oldFree / oldAll, [id, state] = key.split(' | ');
    if (free > oldFree && share > was + 1e-9 && !holds(faults, 'cable_libre', id)) add('cable_libre', id, `${(100 * share).toFixed(0)} % des bouts ne touchent rien, au lieu de ${(100 * was).toFixed(0)} %, ${state}`);
  }
  for (const [key, out] of now.shadow) {
    const was = old.shadow.get(key), [id, state] = key.split(' | ');
    if (was === undefined) continue;
    if (out > Math.max(0, was) + slack && !holds(faults, 'cone_ombre', id)) add('cone_ombre', id, `dépasse de ${meters(out)}, au lieu de ${meters(Math.max(0, was))}, ${state}`);
  }
  for (const [key, out] of now.edges) {
    const was = old.edges.get(key), [id, state, end] = key.split(' | ');
    if (was !== undefined && Math.abs(was) <= slack && out < was - slack && !holds(faults, 'silhouette', id)) add('silhouette', id, `bout vers la ${end} à ${meters(was)} de la droite du cône d'ombre, passé à ${meters(out)}, ${state}`);
  }
  for (const [name, [measured, stated]] of now.extents) {
    const [m, s] = old.extents.get(name)!, drift = measured - stated - (m - s);
    if (!after.only && Math.abs(drift) > slack) add('encombrement', name, `${meters(measured)} pour ${meters(stated)} annoncés`);
  }
  // Un câble va d'une pièce à l'autre : il n'a pas de rang à lui.
  const names = [...old.ends.keys()].filter((id) => now.ends.has(id) && !before.ark.parts.find((p) => p.id === id)!.thin);
  for (const a of names) for (const b of names) if (a < b && after.watches(a, b)) for (const end of [0, 1] as const) {
    const was = old.ends.get(a)![end] - old.ends.get(b)![end], is = now.ends.get(a)![end] - now.ends.get(b)![end];
    if (Math.abs(was) > slack && was * is < 0 && Math.abs(is) > 1 && !holds(faults, 'ordre_axial', pairName(a, b))) add('ordre_axial', pairName(a, b), `vers la ${end ? 'proue' : 'poupe'} : ${meters(was)} devenu ${meters(is)}`);
  }
  for (const [name, value] of now.densities) { const was = old.densities.get(name)!; if (!(Math.abs(value / was - 1) <= DENSITY)) add('masse_volumique', name, `${value.toPrecision(3)} kg/m³ au lieu de ${was.toPrecision(3)}`); }
  for (const [name, sum] of now.shares) if (Math.abs(sum - 1) > SHARE) add('parts', name, `la somme vaut ${sum.toFixed(3)}`);
  // Tout ce qui se répète par l'ordre de symétrie de l'auteur, ou par un de ses multiples, le suit.
  const order = parameters.number('arche.symetrie'), was = before.ark.parameters.number('arche.symetrie');
  if (order !== was) for (const [id, shape] of before.shapes[0]) if (shape.frame === 'fixed' && shape.placed.length >= was && shape.placed.length % was === 0 && after.watches(id)) {
    const count = after.shapes[0].get(id)?.placed.length ?? 0;
    if (!count || count % order) add('symetrie', id, `${count} exemplaires pour une symétrie d'ordre ${order}`);
  }
  return faults;
}

// Le balayage : chaque valeur que le modèle lit est déplacée seule, l'arche est refaite en mémoire, et les invariants sont vérifiés.
import type { ArkState } from '../../src/app/contracts.ts';
import type { Dataset } from '../../src/data/content.ts';
import { createParameters, type Parameters } from '../../src/data/parameters.ts';
import { createArk, type Ark } from '../../src/model/index.ts';
import { calculable, compare, documented, measure, Survey, sweepStates, type Fault, type SweepRules } from './invariants.ts';
import { AMPLITUDE, displaced, movables, readValues, type Movable, type Reading } from './valeurs.ts';

/** Nom donné, dans la liste, à ce qui est en défaut sans que rien ne soit déplacé. */
export const DOCUMENTATION = 'documentation';

export interface Finding extends Fault { readonly value: string; readonly sign: 1 | -1 | 0 }
export interface SweepOptions {
  /** Ne regarder que ces pièces. */
  readonly parts?: readonly string[];
  readonly amplitude?: number;
}
/** Une valeur déplacée dans un sens : ce qui est en défaut, et ce que cela change. */
export interface Trial {
  readonly findings: readonly Finding[];
  readonly touched: readonly string[];
  /** Change autre chose que les pièces : dates, points nommés, matières, lumière. */
  readonly elsewhere: boolean;
  /** L'arche n'a pas pu être refaite. */
  readonly broken: boolean;
}
export interface Sweep {
  readonly reading: Reading;
  readonly values: readonly Movable[];
  readonly notNumeric: readonly string[];
  /** Défauts présents aux valeurs de la documentation. */
  readonly documented: readonly Finding[];
  move(value: Movable, sign: 1 | -1): Trial;
}

/** Ce que l'arche donne en dehors des pièces : dates, points nommés, matières, lumière. */
function elsewhere(ark: Ark): string {
  const states = sweepStates(ark).map(([, state]) => state);
  // Arrondi : un recalcul qui redonne la même valeur au dernier chiffre près n'est pas un effet.
  return JSON.stringify([ark.voyages, ark.degreesPerSecond, states.map((state) => ark.pointNames.map((name) => ark.namedPoint(name, state).position)), ark.materials, ark.light.gainTable, [0, 1, 2].map((k) => ark.iceMass(400 * k, 'epsilon_eridani'))], (_, v: unknown) => (typeof v === 'number' ? Number(v.toPrecision(9)) : v));
}
const messageOf = (problem: unknown): string => (problem instanceof Error ? problem.message : String(problem));
export const notRebuilt = (value: string, sign: 1 | -1, text: string): Trial => ({ findings: [{ control: 'calcul', subject: 'modele', text, value, sign }], touched: [], elsewhere: false, broken: true });

/** Mesure l'arche de la documentation, et rend de quoi déplacer chaque valeur. */
export function createSweep(data: Dataset, rules: SweepRules, { parts, amplitude = AMPLITUDE }: SweepOptions = {}): Sweep {
  const { links } = data.content.representation, base: Parameters = createParameters(data.parameters, links), only = parts ? new Set(parts) : null;
  const reading = readValues(data, (ark): readonly ArkState[] => [...sweepStates(ark).map(([, state]) => state), { ...ark.stateAt(0), opening: { longitude: 60, width: 60 } }]);
  const { list, notNumeric } = movables(data.parameters, links, reading);
  const ark = createArk(data, base);
  for (const id of only ?? []) if (!ark.parts.some((p) => p.id === id)) throw new Error(`pièce inconnue : ${id}`);
  const before = new Survey(ark, null, only), old = measure(before, rules, null), outside = elsewhere(ark);
  return {
    reading, values: list, notNumeric,
    documented: [...calculable(before, null), ...documented(before, old, rules)].map((fault) => ({ ...fault, value: DOCUMENTATION, sign: 0 })),
    move(value, sign) {
      try {
        const parameters = displaced(data, base, value, sign, amplitude);
        if (!parameters) return { findings: [], touched: [], elsewhere: false, broken: false };
        const next = createArk(data, parameters), after = new Survey(next, before, only);
        const faults = [...calculable(after, before), ...(!only || [...after.changed].some((id) => only.has(id)) ? compare(before, old, after, measure(after, rules, after.changed), rules) : [])];
        return { findings: faults.map((fault) => ({ ...fault, value: value.id, sign })), touched: [...after.changed].sort(), elsewhere: elsewhere(next) !== outside, broken: false };
      } catch (problem) { return notRebuilt(value.id, sign, messageOf(problem)); }
    },
  };
}

/** La valeur est lue, et aucune pièce n'en dépend : un défaut de plus, qui ne se voit qu'une fois les deux sens essayés. */
export function withoutEffect({ id, read }: Movable, trials: readonly Trial[]): Finding | null {
  if (!read || trials.some((t) => t.touched.length || t.broken)) return null;
  const text = trials.some((t) => t.elsewhere) ? 'agit hors des pièces : dates, points nommés, matières ou lumière' : "n'agit sur rien de ce que donne le modèle";
  return { control: 'sans_effet', subject: 'pieces', text, value: id, sign: 0 };
}

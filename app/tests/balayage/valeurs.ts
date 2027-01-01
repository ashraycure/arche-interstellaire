// Quelles valeurs le modèle lit, relevées à l'exécution, et comment en déplacer une seule.
import type { ArkState } from '../../src/app/contracts.ts';
import type { Dataset } from '../../src/data/content.ts';
import { parseFormula } from '../../src/data/formula.ts';
import { createParameters, type Parameters, type ParameterTable, type RawValue } from '../../src/data/parameters.ts';
import { createArk, type Ark } from '../../src/model/index.ts';

/** Part déplacée d'office, vers le haut et vers le bas. */
export const AMPLITUDE = 0.1;
/** Une valeur nulle n'a pas de pourcentage : elle se déplace d'autant que si elle valait ceci, selon son unité. */
const ZERO_SPAN: Readonly<Record<string, number>> = { m: 1000, '°': 100 };

/**
 * Une valeur que le balayage déplace. `id` : le paramètre, suivi de `#k` pour une liste : k-ième nombre d'une liste simple,
 * k-ième colonne d'une table, compté à partir de un.
 */
export interface Movable {
  readonly id: string;
  readonly parameter: string;
  readonly rank: number | null;
  /**
   * `libre` : ni formule ni liaison. `sourcee` : l'auteur la donne, et une formule ou une liaison la retrouve. `deduite` : le projet l'a tirée
   * d'autres valeurs ; la déplacer seule contredit sa propre formule, et c'est ce dont elle dépend que le visiteur changera.
   */
  readonly kind: 'libre' | 'sourcee' | 'deduite';
  /** Lue par le modèle ; sinon, le modèle lit une valeur qui en dépend. */
  readonly read: boolean;
}

export interface Reading {
  /** Identifiants lus, avec la façon de les lire (`number`, `list`, `entry`). */
  readonly parameters: ReadonlyMap<string, ReadonlySet<string>>;
  /** Réglages de contenu/representation lus : chemins, noms du code. */
  readonly settings: readonly string[];
}

/** Paramètres qui notent ce qu'on leur demande. */
function watched(parameters: Parameters, note: (id: string, how: string) => void): Parameters {
  return {
    ...parameters,
    number: (id) => { note(id, 'number'); return parameters.number(id); },
    list: <T>(id: string) => { note(id, 'list'); return parameters.list<T>(id); },
    entry: (id) => { note(id, 'entry'); return parameters.entry(id); },
    with: (overrides) => watched(parameters.with(overrides), note),
  };
}
/** Objet de réglages qui note les feuilles qu'on lui demande. Les listes sont rendues telles quelles, et comptent pour une feuille. */
function watchedSettings<T extends object>(target: T, path: string, note: (path: string) => void): T {
  return new Proxy(target, {
    get(object, key) {
      const value = Reflect.get(object, key) as unknown;
      if (typeof key !== 'string' || !Object.hasOwn(object, key)) return value;
      const here = path ? `${path}.${key}` : key;
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) return watchedSettings(value, here, note);
      note(here);
      return value;
    },
  });
}

/** Tout ce que l'application demande au modèle : pièces à chaque niveau et à chaque état, points nommés, obstacles, lumière, ancres. */
function askEverything(ark: Ark, states: readonly ArkState[]): void {
  for (const state of states) {
    for (const part of ark.parts) { for (const level of ['bas', 'moyen', 'haut'] as const) part.shape(state, level); part.placement(state); }
    for (const name of ark.pointNames) ark.namedPoint(name, state);
    for (const point of [[0, 0, 0], [0, -4000, 0], [9000, 0, 9000]] as const) { ark.obstacleDistance(point, 'body', state); ark.region(point); ark.light.irradiance(point, [0, 1, 0]); ark.light.airDistance(point, [0, -4900, 0]); }
  }
  ark.light.shadowFrame([0, -4000, 0]);
  for (const { id } of ark.data.nomenclature) for (const anchor of ark.anchorsOf(id).candidates) if (anchor.kind === 'ring') for (const state of states) { anchor.x(state); anchor.r(state); }
  for (const destination of ['epsilon_eridani', 'proxima'] as const) for (const name of ['a1', 'a2', 'b', 'a3'] as const) ark.voyageState(name, destination);
}

export function readValues(data: Dataset, statesOf: (ark: Ark) => readonly ArkState[]): Reading {
  const parameters = new Map<string, Set<string>>(), settings = new Set<string>();
  const note = (id: string, how: string): void => { const known = parameters.get(id); if (known) known.add(how); else parameters.set(id, new Set([how])); };
  const representation = watchedSettings(data.content.representation, '', (path) => settings.add(path));
  const ark = createArk({ ...data, content: { ...data.content, representation } }, watched(createParameters(data.parameters, data.content.representation.links), note));
  askEverything(ark, statesOf(ark));
  return { parameters, settings: [...settings].sort() };
}

const isNumbers = (value: RawValue): value is readonly number[] => Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'number');
const isTable = (value: RawValue): value is readonly (readonly RawValue[])[] => Array.isArray(value) && value.length > 0 && value.every((v) => Array.isArray(v));

/** Nombres que porte une valeur : elle-même, ou un rang par élément ou par colonne. Vide si rien n'y est numérique. */
function ranksOf(value: RawValue): (number | null)[] {
  if (typeof value === 'number') return [null];
  if (isNumbers(value)) return value.map((_, k) => k + 1);
  if (isTable(value)) return value[0].flatMap((_, k) => (value.every((row) => typeof row[k] === 'number') ? [k + 1] : []));
  return [];
}

/** Les valeurs à déplacer : celles que le modèle lit, puis celles dont elles dépendent, par formule ou par liaison. */
export function movables(table: ParameterTable, links: Readonly<Record<string, string>>, reading: Reading): { readonly list: readonly Movable[]; readonly notNumeric: readonly string[] } {
  const reached = new Set(reading.parameters.keys()), queue = [...reached], list: Movable[] = [], notNumeric: string[] = [];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    const formula = table[id].formula ?? links[id];
    if (formula) for (const source of parseFormula(formula).parameters) if (!reached.has(source)) { reached.add(source); queue.push(source); }
  }
  for (const id of [...reached].sort()) {
    const ranks = ranksOf(table[id].value), kind = !(table[id].formula ?? links[id]) ? 'libre' : table[id].confidence === 'source' ? 'sourcee' : 'deduite';
    if (!ranks.length) notNumeric.push(id);
    for (const rank of ranks) list.push({ id: rank === null ? id : `${id}#${rank}`, parameter: id, rank, kind, read: reading.parameters.has(id) });
  }
  return { list, notNumeric };
}

/** Un nombre entier sans unité compte des choses : il se déplace d'une unité, pas d'un pourcentage. */
const isCount = (value: number, unit: string): boolean => unit === '' && Number.isInteger(value) && value > 0;
const shifted = (value: number, unit: string, sign: 1 | -1, amplitude: number, reference = Math.abs(value)): number =>
  (isCount(value, unit) ? value + sign * Math.max(1, Math.round(amplitude > AMPLITUDE ? amplitude * value : 1)) : value + sign * amplitude * reference);

/** Les paramètres où cette seule valeur est déplacée, et tout ce qui en dépend recalculé. `null` si le déplacement n'existe pas (aucun de moins que un). */
export function displaced(data: Dataset, base: Parameters, { parameter, rank }: Movable, sign: 1 | -1, amplitude: number): Parameters | null {
  const entry = data.parameters[parameter], links = data.content.representation.links;
  if (rank === null) {
    const value = base.number(parameter), next = shifted(value, entry.unit, sign, amplitude, Math.abs(value) || (ZERO_SPAN[entry.unit] ?? 1));
    return isCount(value, entry.unit) && next < 1 ? null : base.with({ [parameter]: next });
  }
  // `with` ne change que des nombres : pour une liste, c'est la table qu'on refait.
  const old = entry.value as readonly RawValue[];
  const largest = Math.max(...old.map((row) => Math.abs((typeof row === 'number' ? row : (row as readonly number[])[rank - 1]))));
  // Dans une table, toute la colonne bouge de la même part ; un repère isolé, de la sienne, ou de celle du plus grand s'il est nul.
  const value = isTable(entry.value)
    ? entry.value.map((row) => row.map((v, k) => (k === rank - 1 ? (v as number) * (1 + sign * amplitude) : v)))
    : old.map((v, k) => (k === rank - 1 ? (v as number) + sign * amplitude * (Math.abs(v as number) || largest) : v));
  return createParameters({ ...data.parameters, [parameter]: { ...entry, value } }, links);
}

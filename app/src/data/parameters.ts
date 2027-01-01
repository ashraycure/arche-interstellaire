// Accès aux paramètres de l'arche, en unités SI, et recalcul de ceux qui dépendent d'une valeur modifiée.
import { evaluateFormula, parseFormula, type Formula } from './formula.ts';

export type Confidence = 'source' | 'deduit' | 'extrapole';
export type ParameterState = 'actuel' | 'envisage' | 'ancien';
/** Liste ou table : gardée telle qu'elle est écrite, dans l'unité d'affichage, jamais convertie. */
export type RawValue = string | readonly RawValue[] | number;

/** Une entrée de genere/parametres.json. */
export interface ParameterEntry {
  /** Nombre en SI ; texte, liste ou table tels quels (nombres d'une liste : dans l'unité d'affichage). */
  readonly value: RawValue;
  /** Haut de l'intervalle, en SI, si la documentation donne un intervalle. */
  readonly max?: number;
  /** Unité d'affichage. */
  readonly unit: string;
  readonly confidence: Confidence;
  readonly state: ParameterState;
  readonly domain: string;
  readonly element: string;
  readonly condition?: string;
  readonly formula?: string;
  /** Écart relatif admis entre la formule et la valeur (0,05 si absent). */
  readonly tolerance?: number;
}
export type ParameterTable = Readonly<Record<string, ParameterEntry>>;

export const DEFAULT_TOLERANCE = 0.05;

export interface Parameters {
  /** Valeur numérique en SI ; milieu de l'intervalle si c'en est un, comme dans les formules. Erreur si l'identifiant n'existe pas ou n'est pas un nombre. */
  number(id: string): number;
  /** Valeur brute : nombre en SI, texte, liste ou table. À typer par l'appelant : `list<[number, number]>('corps.profil_fond')`. */
  list<T>(id: string): readonly T[];
  entry(id: string): ParameterEntry;
  has(id: string): boolean;
  ids(): readonly string[];
  /** Identifiants dont la valeur diffère de la documentation, entrées modifiées comprises. */
  readonly changed: ReadonlySet<string>;
  /**
   * Nouveau jeu où certaines valeurs (en SI) sont remplacées, et où tout ce qui en dépend par une formule est recalculé.
   * Ce qui ne dépend d'aucune entrée modifiée garde la valeur de la documentation, même si sa formule en diffère un peu :
   * on ne corrige pas l'auteur tant que personne ne touche à ses entrées (architecture, 4.2).
   */
  with(overrides: Readonly<Record<string, number>>): Parameters;
}

const nominal = (entry: ParameterEntry): number | null =>
  (typeof entry.value === 'number' ? (entry.max === undefined ? entry.value : (entry.value + entry.max) / 2) : null);

/**
 * @param table paramètres compilés
 * @param links formules de rechange, pour des valeurs qui dépendent du reste sans que la documentation l'écrive
 *   (contenu/representation/liaisons.yaml) ; elles ne servent qu'au recalcul
 */
export function createParameters(table: ParameterTable, links: Readonly<Record<string, string>> = {}): Parameters {
  const formulas = new Map<string, Formula>(), dependents = new Map<string, string[]>();
  let indexed = false;
  /** Graphe des dépendances, construit à la première modification seulement. */
  function index(): void {
    if (indexed) return;
    indexed = true;
    for (const id of Object.keys(table)) {
      const text = table[id].formula ?? links[id];
      if (!text || typeof table[id].value !== 'number') continue;
      const formula = parseFormula(text);
      formulas.set(id, formula);
      for (const source of formula.parameters) {
        const list = dependents.get(source);
        if (list) list.push(id); else dependents.set(source, [id]);
      }
    }
  }

  function build(overrides: Readonly<Record<string, number>>): Parameters {
    const values = new Map<string, number>(Object.entries(overrides));

    const entry = (id: string): ParameterEntry => {
      if (!Object.hasOwn(table, id)) throw new Error(`paramètre inconnu : ${id}`);
      return table[id];
    };
    const number = (id: string): number => {
      const changed = values.get(id);
      if (changed !== undefined) return changed;
      const value = nominal(entry(id));
      if (value === null) throw new Error(`paramètre non numérique : ${id}`);
      return value;
    };

    if (values.size) {
      index();
      for (const id of values.keys()) number(id), entry(id);
      const affected = new Set<string>(), queue = [...values.keys()];
      for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
        for (const next of dependents.get(id) ?? []) if (!affected.has(next) && !values.has(next)) { affected.add(next); queue.push(next); }
      }
      // Quelques grandeurs se définissent l'une par l'autre (masses de départ, finale et de glace) : une boucle se coupe
      // là où elle revient sur elle-même, avec la valeur de la documentation. Ordre alphabétique, donc reproductible.
      const done = new Set<string>(), open = new Set<string>();
      const resolve = (id: string): number => {
        if (affected.has(id) && !done.has(id) && !open.has(id)) {
          open.add(id);
          const value = evaluateFormula(formulas.get(id)!, { parameter: resolve });
          open.delete(id);
          done.add(id);
          values.set(id, value);
        }
        return number(id);
      };
      for (const id of [...affected].sort()) resolve(id);
    }

    return {
      number, entry,
      list<T>(id: string) {
        const { value } = entry(id);
        if (!Array.isArray(value)) throw new Error(`paramètre qui n'est pas une liste : ${id}`);
        return value as unknown as readonly T[];
      },
      has: (id) => Object.hasOwn(table, id),
      ids: () => Object.keys(table),
      changed: new Set(values.keys()),
      with: (more) => build({ ...overrides, ...more }),
    };
  }
  return build({});
}

// Paramètres de l'arche : validation de la forme, conversion en SI, recalcul de chaque formule.
// Les sources et les registres sont contrôlés par outils/documentation/valider_registres.py, qui reste l'outil de la documentation.
import { evaluateFormula, parseFormula } from '../../src/data/formula.ts';
import { fromSI, isKnownUnit, toSI } from '../../src/data/units.ts';
import { DEFAULT_TOLERANCE } from '../../src/data/parameters.ts';

const FIELDS = new Set(['id', 'nom', 'element', 'valeur', 'valeur_max', 'unite', 'precision', 'confiance', 'etat', 'date',
  'sources', 'formule', 'tolerance', 'calcul', 'condition', 'visuel', 'note', 'historique']);
const REQUIRED = ['id', 'nom', 'element', 'valeur', 'unite', 'confiance', 'etat'];
const CONFIDENCES = ['source', 'deduit', 'extrapole'], STATES = ['actuel', 'envisage', 'ancien'];

/** Retire les champs absents ou vides, pour des fichiers compacts. */
const compact = (entry) => Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== undefined && v !== null && v !== ''));

/** Lit les domaines : [{ domain, items }] → table SI, détails par domaine, valeurs telles qu'écrites. */
export function readParameters(domains, elementIds, errors) {
  const table = {}, details = {}, written = new Map();
  for (const { domain, items } of domains) {
    details[domain] = {};
    for (const [index, item] of items.entries()) {
      const where = `${domain}.yaml, ${item?.id ?? `n° ${index + 1}`}`;
      for (const key of Object.keys(item)) if (!FIELDS.has(key)) errors.push(`${where} : champ inconnu « ${key} »`);
      const missing = REQUIRED.filter((key) => item[key] === undefined || item[key] === null);
      if (missing.length) { errors.push(`${where} : champ manquant ${missing.join(', ')}`); continue; }
      if (!/^[a-z0-9_]+(\.[a-z0-9_]+)+$/.test(item.id)) errors.push(`${where} : identifiant mal formé`);
      if (table[item.id]) errors.push(`${where} : identifiant répété`);
      if (!elementIds.has(item.element) && !String(item.element).startsWith('nouveau:')) errors.push(`${where} : élément inconnu « ${item.element} »`);
      if (!CONFIDENCES.includes(item.confiance)) errors.push(`${where} : confiance inconnue « ${item.confiance} »`);
      if (!STATES.includes(item.etat)) errors.push(`${where} : état inconnu « ${item.etat} »`);
      const numeric = typeof item.valeur === 'number';
      if (numeric && !isKnownUnit(item.unite)) { errors.push(`${where} : unité hors liste « ${item.unite} »`); continue; }
      written.set(item.id, item.valeur);
      table[item.id] = compact({
        value: numeric ? toSI(item.valeur, item.unite) : item.valeur,
        max: numeric && typeof item.valeur_max === 'number' ? toSI(item.valeur_max, item.unite) : undefined,
        confidence: item.confiance, state: item.etat, domain, element: item.element,
        condition: item.condition, formula: item.formule, tolerance: item.tolerance,
      });
      table[item.id].unit = item.unite;
      details[domain][item.id] = compact({
        name: item.nom, note: item.note, date: item.date, sources: item.sources ?? [], calculation: item.calcul,
        history: (item.historique ?? []).map((old) => compact({ value: old.valeur, unit: old.unite, date: old.date, sources: old.sources ?? [], note: old.note })),
      });
    }
  }
  return { table, details, written };
}

/** Valeur nominale en SI : le milieu d'un intervalle, comme dans l'outil de la documentation. */
export const nominalValue = (entry) => (typeof entry?.value === 'number' ? (entry.max === undefined ? entry.value : (entry.value + entry.max) / 2) : null);

/** Portée d'une formule : paramètres de la table, en SI. */
export const parameterScope = (table) => ({
  parameter(id) {
    const value = Object.hasOwn(table, id) ? nominalValue(table[id]) : null;
    if (value === null) throw new Error(`paramètre inconnu ou non numérique : ${id}`);
    return value;
  },
});

/**
 * Recalcule chaque formule. Une valeur déduite qui ne retombe pas est une erreur ; une valeur sourcée, un avertissement :
 * on garde le chiffre de l'auteur.
 * @returns {{ id: string, result: number, agrees: boolean }[]} résultat dans l'unité d'affichage
 */
export function checkFormulas(table, errors, warnings) {
  const scope = parameterScope(table), results = [];
  for (const [id, entry] of Object.entries(table)) {
    if (!entry.formula) continue;
    if (typeof entry.value !== 'number') { errors.push(`${id} : formule pour une valeur non numérique`); continue; }
    let result;
    try { result = fromSI(evaluateFormula(parseFormula(entry.formula), scope), entry.unit); } catch (problem) { errors.push(`${id} : ${problem.message}`); continue; }
    const low = fromSI(entry.value, entry.unit), high = entry.max === undefined ? low : fromSI(entry.max, entry.unit);
    const margin = (entry.tolerance ?? DEFAULT_TOLERANCE) * Math.max(Math.abs(low), Math.abs(high));
    const agrees = result >= Math.min(low, high) - margin && result <= Math.max(low, high) + margin;
    results.push({ id, result, agrees });
    if (!agrees) (entry.confidence === 'deduit' ? errors : warnings).push(`${id} : la formule donne ${result.toPrecision(4)} ${entry.unit}, valeur inscrite ${low}`);
  }
  return results;
}

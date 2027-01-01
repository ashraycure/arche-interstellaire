// Interface publique des données : chargement des fichiers compilés, paramètres, formules, unités.
import type { ParameterDetail } from '../app/contracts.ts';
import type { Content, Dataset } from './content.ts';
import type { ParameterTable } from './parameters.ts';

export * from './content.ts';
export { createParameters, DEFAULT_TOLERANCE, type Confidence, type ParameterEntry, type Parameters, type ParameterTable, type RawValue } from './parameters.ts';
export { CONSTANTS, evaluateFormula, FUNCTION_NAMES, parseFormula, type Formula, type FormulaNode, type FormulaScope } from './formula.ts';
export { fromSI, isKnownUnit, SECONDS_PER_YEAR, toSI, UNITS } from './units.ts';

const files = import.meta.glob<unknown>('../../genere/*.json', { import: 'default' });
const details = import.meta.glob<Record<string, ParameterDetail>>('../../genere/details/*.json', { import: 'default' });

async function load<T>(name: string): Promise<T> {
  const loader = files[`../../genere/${name}.json`];
  if (!loader) throw new Error(`genere/${name}.json absent : lancer « npm run compiler »`);
  return await loader() as T;
}

/** Charge tout ce dont le modèle et l'interface ont besoin au démarrage. */
export async function loadDataset(): Promise<Dataset> {
  const [parameters, cells, biomes, nomenclature, content] = await Promise.all([
    load<ParameterTable>('parametres'), load<Dataset['cells']>('carte'), load<Dataset['biomes']>('milieux'),
    load<Dataset['nomenclature']>('nomenclature'), load<Content>('contenu'),
  ]);
  return { parameters, cells, biomes, nomenclature, content };
}

/** Catalogue des calques ou des modèles du simulateur, champs tels qu'écrits dans le contenu ; liste vide s'il n'y en a pas encore. */
export const loadLayers = (): Promise<readonly Record<string, unknown>[]> => load('calques');
export const loadSimulatorModels = (): Promise<readonly Record<string, unknown>[]> => load('simulateur');

/** Noms, notes, sources et historique des paramètres d'un domaine, par identifiant : à l'ouverture d'une fiche. */
export async function loadParameterDetails(domain: string): Promise<Readonly<Record<string, ParameterDetail>>> {
  const loader = details[`../../genere/details/${domain}.json`];
  if (!loader) throw new Error(`domaine inconnu : ${domain}`);
  return loader();
}

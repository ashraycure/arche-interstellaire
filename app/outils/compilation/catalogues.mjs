// Calques de données et modèles du simulateur : validation de base, selon docs/projet/briefs/2.2-calques-et-modeles.md
// et le LISEZMOI.md de chaque dossier. L'application les lit avec leurs champs d'origine ; rien n'est traduit ici.
//
// Vérifié : champs communs, deux langues, listes de valeurs, paramètres cités existants, syntaxe de toutes les expressions,
// contrôles des expressions simples. Les champs d'extension (valeurs, moments, table…) sont acceptés sans être interprétés.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { evaluateFormula, parseFormula } from '../../src/data/formula.ts';
import { fromSI, isKnownUnit, toSI } from '../../src/data/units.ts';
import { nominalValue, parameterScope } from './parametres.mjs';
import { bilingual, choice, identifier, note, number, text } from './schema.mjs';

const COMMON = {
  id: identifier, nom: bilingual, resume: bilingual,
  confiance: choice(['source', 'deduit', 'extrapole']), etat: choice(['pret', 'partiel', 'a_modeliser']), priorite: number({ min: 1, max: 3, integer: true }),
};
const LAYER = {
  ...COMMON, unite: note,
  support: choice(['sol', 'hexagones', 'volume_interieur', 'coque', 'paroi_coupe', 'piece', 'axe', 'espace', 'temps']),
};
const MODEL = { ...COMMON, question: bilingual, domaine: text };
const LAYER_FIELDS = new Set([...Object.keys(LAYER), 'grandeur', 'variables', 'expression', 'valeurs', 'moments', 'categories', 'donnee', 'table', 'parametres',
  'condition', 'echelle', 'controle', 'autres_controles', 'manque', 'documents', 'note', 'rendu', 'pieces', 'voyage']);
const MODEL_FIELDS = new Set([...Object.keys(MODEL), 'entrees', 'variables', 'choix', 'controles', 'references', 'comparaison', 'sorties', 'intermediaires', 'calcul', 'effets_visibles', 'calques_lies', 'limites',
  'manque', 'documents', 'note']);
const DEFAULT_TOLERANCE = 0.05;

const asList = (value) => (Array.isArray(value) ? value : []);

export function checkCatalogues(folders, { table, docs, errors, warnings, mismatches }) {
  const scope = parameterScope(table);
  const checkCommon = (item, schema, known, where) => {
    for (const [key, check] of Object.entries(schema)) {
      if (item[key] === undefined) errors.push(`${where} : champ manquant « ${key} »`); else check(item[key], `${where}.${key}`, errors);
    }
    for (const key of Object.keys(item)) if (!known.has(key)) warnings.push(`${where} : champ inconnu « ${key} »`);
    if (item.etat && item.etat !== 'pret' && !item.manque) warnings.push(`${where} : « manque » est vide alors que l'état est ${item.etat}`);
    for (const reference of asList(item.documents)) {
      const [file] = String(reference).split('#');
      if (!existsSync(join(docs, file))) warnings.push(`${where} : document absent « ${file} »`);
    }
  };
  /** Toutes les expressions et les paramètres cités, où qu'ils soient dans l'objet. */
  const checkReferences = (value, where) => {
    if (Array.isArray(value)) { value.forEach((v) => checkReferences(v, where)); return; }
    if (typeof value !== 'object' || value === null) return;
    for (const [key, v] of Object.entries(value)) {
      // Une expression vide renvoie à l'algorithme du champ « calcul ».
      if (key === 'expression' && v === '') continue;
      if (key === 'expression' && typeof v === 'string') {
        try { for (const id of parseFormula(v).parameters) if (!table[id]) errors.push(`${where} : paramètre inconnu « ${id} »`); } catch (problem) { errors.push(`${where} : ${problem.message}`); }
      } else if (key === 'parametre' && typeof v === 'string') {
        if (!table[v]) errors.push(`${where} : paramètre inconnu « ${v} »`);
      } else if (key === 'parametres') {
        for (const id of Array.isArray(v) ? v : Object.keys(v ?? {})) if (!table[id]) errors.push(`${where} : paramètre inconnu « ${id} »`);
      } else if (key === 'unite' && typeof v === 'string') {
        if (!isKnownUnit(v)) warnings.push(`${where} : unité hors de la table « ${v} »`);
      } else checkReferences(v, where);
    }
  };
  const checkValue = (result, unit, control, where) => {
    if (!isKnownUnit(unit)) return;
    const shown = fromSI(result, unit), margin = (control.tolerance ?? DEFAULT_TOLERANCE) * (Math.abs(control.valeur) || 1);
    if (Math.abs(shown - control.valeur) > margin * (1 + 1e-9)) mismatches.push(`${where} : contrôle manqué, ${shown.toPrecision(5)} ${unit} au lieu de ${control.valeur} ± ${margin.toPrecision(2)}`);
  };

  let layerControls = 0, modelControls = 0;
  const layers = [], layerIds = new Set();
  for (const { name, label, data } of folders.calques) {
    if (data.domaine !== name) errors.push(`${label} : le domaine « ${data.domaine} » n'est pas le nom du fichier`);
    for (const item of asList(data.calques)) {
      const where = `${label}, ${item.id}`;
      if (layerIds.has(item.id)) errors.push(`${where} : identifiant répété`);
      layerIds.add(item.id);
      layers.push({ ...item, domaine: data.domaine });
      checkCommon(item, LAYER, LAYER_FIELDS, where);
      checkReferences(item, where);
      if (typeof item.expression !== 'string' || item.table) continue;
      const units = new Map(asList(item.variables).map((v) => [v.id, v.unite]));
      for (const control of [item.controle, ...asList(item.autres_controles)]) {
        if (typeof control?.valeur !== 'number' || control.somme || control.comptes) continue;
        const at = control.ou ?? {};
        const variable = (id) => {
          if (!units.has(id)) throw new Error(`variable non déclarée « ${id} »`);
          if (typeof at[id] !== 'number') throw new Error(`valeur de « ${id} » absente du contrôle`);
          return toSI(at[id], units.get(id));
        };
        try { checkValue(evaluateFormula(parseFormula(item.expression), { ...scope, variable }), item.unite, control, where); layerControls++; } catch (problem) { errors.push(`${where} : ${problem.message}`); }
      }
    }
  }

  const models = [], modelIds = new Set();
  for (const { name, label, data: item } of folders.simulateur) {
    if (item.id !== name) errors.push(`${label} : l'identifiant « ${item.id} » n'est pas le nom du fichier`);
    if (modelIds.has(item.id)) errors.push(`${label} : identifiant répété`);
    modelIds.add(item.id);
    models.push(item);
    checkCommon(item, MODEL, MODEL_FIELDS, label);
    checkReferences(item, label);
    for (const input of asList(item.entrees)) {
      const where = `${label}, entrée ${input.id}`, value = nominalValue(table[input.id]);
      if (value === null) { errors.push(`${where} : paramètre inconnu ou non numérique`); continue; }
      if (!isKnownUnit(input.unite)) continue;
      const shown = fromSI(value, input.unite), slack = 1e-9 * Math.abs(shown);
      if (!(shown >= input.min - slack && shown <= input.max + slack)) mismatches.push(`${where} : la valeur par défaut (${shown} ${input.unite}) est hors de la plage [${input.min} ; ${input.max}]`);
    }
    const defaults = new Map();
    for (const v of asList(item.variables)) {
      // Un nombre dans l'unité de la variable, ou une expression comme "{identifiant}", déjà en SI.
      try { defaults.set(v.id, typeof v.defaut === 'string' ? evaluateFormula(parseFormula(v.defaut), scope) : toSI(v.defaut, v.unite)); } catch (problem) { errors.push(`${label}, variable ${v.id} : ${problem.message}`); }
    }
    // Intermédiaires et sorties s'appellent par leur nom : on les calcule dans l'ordre où ils se demandent.
    const nodes = new Map([...asList(item.intermediaires), ...asList(item.sorties)].map((o) => [o.id, o])), values = new Map(), open = new Set();
    const compute = (id) => {
      if (values.has(id)) return values.get(id);
      if (defaults.has(id)) return defaults.get(id);
      const expression = nodes.get(id)?.expression;
      if (typeof expression !== 'string' || !expression) throw new Error(`« ${id} » n'a pas d'expression`);
      if (open.has(id)) throw new Error(`« ${id} » dépend de lui-même`);
      open.add(id);
      const result = evaluateFormula(parseFormula(expression), { ...scope, variable: compute });
      values.set(id, result);
      return result;
    };
    for (const [id, node] of nodes) {
      if (typeof node.expression !== 'string' || !node.expression || node.table || typeof node.controle?.valeur !== 'number') continue;
      open.clear();
      try { checkValue(compute(id), node.unite, node.controle, `${label}, ${id}`); modelControls++; } catch (problem) { errors.push(`${label}, ${id} : ${problem.message}`); }
    }
  }
  if (layerIds.size) for (const item of models) for (const id of asList(item.calques_lies)) if (!layerIds.has(id)) warnings.push(`contenu/simulateur/${item.id}.yaml : calque lié absent « ${id} »`);
  return { layers, models, layerControls, modelControls };
}

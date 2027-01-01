// Contenu écrit à la main : validation, traduction des champs, références croisées.
import { parseFormula, evaluateFormula } from '../../src/data/formula.ts';
import { isKnownUnit } from '../../src/data/units.ts';
import { nominalValue, parameterScope } from './parametres.mjs';
import { drawingFile, elementsFile, interfaceFile, materialsFile, pointsFile, representationFiles, tourFile } from './schemas-contenu.mjs';

const LINK_TOLERANCE = 0.01;

export function compileContent(folders, { table, nomenclature, cells, errors, mismatches }) {
  const elements = new Map(nomenclature.map((e) => [e.id, e])), cellIds = new Set(cells.map((c) => c.id));
  const needElement = (id, where) => { if (id && !elements.has(id)) errors.push(`${where} : élément absent de la nomenclature « ${id} »`); };
  const unique = (kind) => {
    const seen = new Map();
    return (id, where) => { if (seen.has(id)) errors.push(`${where} : ${kind} « ${id} » déjà employé dans ${seen.get(id)}`); else seen.set(id, where); };
  };
  const checkView = (view, where) => {
    for (const key of ['position', 'target']) if (view?.[key]?.cell && !cellIds.has(view[key].cell)) errors.push(`${where} : case inconnue « ${view[key].cell} »`);
  };

  // Parcours : ordre des fichiers, puis des étapes.
  const chapters = [], steps = [], newChapter = unique('chapitre'), newStep = unique('étape');
  for (const { label, data } of folders.parcours) {
    const { chapter, steps: list = [] } = tourFile(data, label, errors);
    if (!chapter) continue;
    newChapter(chapter.id, label);
    chapters.push(chapter);
    for (const step of list) {
      const where = `${label}, ${step.id}`;
      newStep(step.id, where); needElement(step.element, where); checkView(step.view, where);
      for (const point of step.transition?.through ?? []) if (point.cell && !cellIds.has(point.cell)) errors.push(`${where} : case inconnue « ${point.cell} »`);
      // Mots liés : chaque expression se trouve une fois, telle quelle, dans le texte de sa langue, sans en chevaucher une autre.
      for (const language of ['fr', 'en']) {
        const taken = [];
        for (const link of step.links ?? []) {
          const phrase = link[language], body = step.text?.[language] ?? '', at = body.indexOf(phrase);
          if (at < 0 || body.indexOf(phrase, at + 1) >= 0) errors.push(`${where}, liens : « ${phrase} » doit se trouver une fois, et une seule, dans le texte ${language}`);
          else if (taken.some(([from, to]) => at < to && at + phrase.length > from)) errors.push(`${where}, liens : « ${phrase} » en chevauche un autre`);
          else taken.push([at, at + phrase.length]);
        }
      }
      for (const link of step.links ?? []) needElement(link.element, `${where}, liens`);
      if ((step.figures ?? []).length > 3) errors.push(`${where} : trois chiffres au plus`);
      for (const { parameter, unit } of step.figures ?? []) if (parameter !== undefined) {
        if (typeof table[parameter]?.value !== 'number') errors.push(`${where}, chiffres : paramètre inconnu ou sans nombre « ${parameter} »`);
        else if (unit && !isKnownUnit(unit)) errors.push(`${where}, chiffres : unité inconnue « ${unit} »`);
      }
      steps.push({ ...step, chapter: chapter.id });
    }
  }

  const pointsOfInterest = [], newPoint = unique("point d'intérêt");
  for (const { label, data } of folders.points) {
    const { zone, points = [] } = pointsFile(data, label, errors);
    for (const point of points) {
      const where = `${label}, ${point.id}`;
      newPoint(point.id, where); needElement(point.element, where); checkView(point.view, where);
      pointsOfInterest.push({ ...point, zone });
    }
  }

  const texts = {}, newElement = unique('élément');
  for (const { label, data } of folders.elements) {
    for (const item of elementsFile(data, label, errors).elements ?? []) {
      const where = `${label}, ${item.id}`;
      newElement(item.id, where); needElement(item.id, where);
      for (const id of item.parameters) if (!table[id]) errors.push(`${where} : paramètre inconnu « ${id} »`);
      texts[item.id] = item;
    }
  }

  // Interface : un fichier par langue, mêmes clés.
  const languages = Object.fromEntries(folders.interface.map(({ name, label, data }) => [name, interfaceFile(data, label, errors)]));
  for (const language of ['fr', 'en']) if (!languages[language]) errors.push(`contenu/interface/${language}.yaml : fichier absent`);
  const { fr = {}, en = {} } = languages, labels = {};
  for (const key of new Set([...Object.keys(fr), ...Object.keys(en)])) {
    if (fr[key] === undefined || en[key] === undefined) errors.push(`contenu/interface : « ${key} » manque en ${fr[key] === undefined ? 'français' : 'anglais'}`);
    labels[key] = { fr: fr[key], en: en[key] };
  }

  return { chapters, steps, pointsOfInterest, elements: texts, interface: labels, representation: compileRepresentation(folders, { table, elements, cellIds, errors, mismatches }) };
}

function compileRepresentation(folders, { table, elements, cellIds, errors, mismatches }) {
  const out = {};
  for (const { name, label, data } of folders.representation) {
    if (!representationFiles[name]) { errors.push(`${label} : fichier sans schéma`); continue; }
    const [key, schema] = representationFiles[name];
    out[key] = schema(data, label, errors);
  }
  for (const [name, [key]] of Object.entries(representationFiles)) if (!out[key]) errors.push(`contenu/representation/${name}.yaml : fichier absent`);
  // Matières et réglages de dessin : un fichier par groupe de pièces, réunis ici.
  const materials = [], seen = new Map();
  for (const { label, data } of folders['representation/matieres']) for (const material of materialsFile(data, label, errors).materials ?? []) {
    if (seen.has(material.id)) errors.push(`${label} : matière « ${material.id} » déjà donnée dans ${seen.get(material.id)}`); else seen.set(material.id, label);
    for (const [setting, written] of Object.entries(material.pattern?.settings ?? {})) for (const { formula } of typeof written === 'object' ? [written, ...Object.values(written)] : []) if (formula) {
      try { evaluateFormula(parseFormula(formula), parameterScope(table)); } catch (problem) { errors.push(`${label}, ${material.id}, motif, ${setting} : ${problem.message}`); }
    }
    materials.push(material);
  }
  const drawing = Object.fromEntries(folders['representation/dessin'].map(({ name, label, data }) => [name, drawingFile(data, label, errors)]));
  for (const [name, span] of Object.entries(out.flip ?? {})) if (Array.isArray(span) && span[0] >= span[1]) errors.push(`bascule.yaml, ${name} : intervalle vide ou inversé`);
  if (out.model && !cellIds.has(out.model.silhouetteCell)) errors.push(`maquette.yaml : case inconnue « ${out.model.silhouetteCell} »`);

  // Une formule de rechange redonne la valeur de la documentation, et ne double pas une formule existante.
  const links = out.links?.links ?? {};
  for (const [id, formula] of Object.entries(links)) {
    const where = `liaisons.yaml, ${id}`, expected = nominalValue(table[id]);
    if (expected === null) { errors.push(`${where} : paramètre inconnu ou non numérique`); continue; }
    if (table[id].formula) errors.push(`${where} : ce paramètre a déjà une formule dans la documentation`);
    try {
      const result = evaluateFormula(parseFormula(formula), parameterScope(table));
      if (Math.abs(result - expected) > LINK_TOLERANCE * Math.abs(expected)) mismatches.push(`${where} : donne ${result}, la documentation dit ${expected}`);
    } catch (problem) { errors.push(`${where} : ${problem.message}`); }
  }
  const absent = out.absent?.absent ?? [];
  for (const { element } of absent) if (elements.get(element)?.status !== 'actuel') errors.push(`couverture.yaml : « ${element} » n'est pas un élément actuel de la nomenclature`);
  // Le balayage : les valeurs citées existent, et ce qui est renvoyé à l'étape P7 dit de quelle famille il relève.
  const { sweep = {}, gaps = {}, ...shown } = out, known = (id, where) => { if (!table[id]) errors.push(`${where} : paramètre inconnu « ${id} »`); };
  for (const { mass, thickness } of sweep.matters ?? []) { known(mass, 'balayage.yaml, matieres'); if (thickness) known(thickness, 'balayage.yaml, matieres'); }
  for (const { mass } of sweep.massesWithoutPart ?? []) known(mass, 'balayage.yaml, masses_sans_piece');
  for (const { values, control, fate, family } of gaps.gaps ?? []) {
    for (const value of values) if (value !== 'documentation') known(value.split('#')[0], `ecarts.yaml, ${control}`);
    if ((fate === 'P7') !== (family !== null)) errors.push(`ecarts.yaml, ${control}, ${values.join(', ')} : une famille pour ce qui est renvoyé à P7, et pour rien d'autre`);
  }
  return { ...shown, materials, drawing, links, absent, sweep: { ...sweep, gaps: gaps.gaps ?? [] } };
}

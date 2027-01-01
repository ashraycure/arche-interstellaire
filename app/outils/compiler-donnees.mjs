// Compile la documentation et le contenu en fichiers que l'application charge : npm run compiler
//
// Entrées : docs/arche/ (paramètres, nomenclature, carte, milieux), sources/ (date et adresse de ce qui est cité) et app/contenu/. Sortie : app/genere/, non versionné.
// Seul point d'entrée des données : tout est validé ici, et rien n'est écrit s'il reste une erreur.
//
// Changer une cote de l'arche doit changer l'arche affichée : ce qui redit la documentation (valeurs de contrôle des calques et du
// simulateur, formules de rechange) ne fait alors qu'avertir. --strict, employé par npm test, en fait des erreurs.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { buildCells, buildRiver } from './compilation/carte.mjs';
import { checkCatalogues } from './compilation/catalogues.mjs';
import { compileContent } from './compilation/contenu.mjs';
import { checkFormulas, readParameters } from './compilation/parametres.mjs';
import { buildInventory } from './compilation/inventaire.mjs';
import { field, number, object } from './compilation/schema.mjs';
import { buildSources } from './compilation/sources.mjs';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..'), DOCS = join(APP, '..', 'docs', 'arche');
const CONTENT = join(APP, 'contenu'), OUTPUT = join(APP, 'genere');
const errors = [], warnings = [], mismatches = [];
const strict = process.argv.includes('--strict');

function readYaml(path, label) {
  try { return parse(readFileSync(path, 'utf8')); } catch (problem) { errors.push(`${label} : illisible, ${problem.message.split('\n')[0]}`); return null; }
}
/** Fichiers YAML d'un dossier, dans l'ordre des noms : [{ name, label, data }]. */
function readFolder(folder, label) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((f) => f.endsWith('.yaml')).sort()
    .map((f) => ({ name: basename(f, '.yaml'), label: `${label}/${f}`, data: readYaml(join(folder, f), `${label}/${f}`) })).filter((f) => f.data !== null);
}

/** Rythme du parcours, contenu/lecture.yaml. Type rendu : PlaybackSettings, src/tour/autoplay.ts. */
const pace = number({ min: 0.25, max: 4 });
const playbackFile = object({
  mots_par_minute: field('wordsPerMinute', number({ min: 60, max: 600 })), marge_s: field('margin', number({ min: 0, max: 60 })), minimum_s: field('minimum', number({ min: 1, max: 60 })),
  vitesses: field('paces', object({ lente: field('slow', pace), normale: field('normal', pace), rapide: field('fast', pace) })),
  rythmes: field('rhythms', object({ lent: field('slow', pace), normal: field('normal', pace), rapide: field('fast', pace) })),
});

// Documentation
const nomenclature = (readYaml(join(DOCS, 'nomenclature.yaml'), 'nomenclature.yaml')?.elements ?? []).map((e) => ({
  id: e.id, name: e.nom, parent: e.parent ?? null, status: e.statut, note: e.note ?? null,
}));
const phases = readYaml(join(DOCS, 'nomenclature.yaml'), 'nomenclature.yaml')?.phases ?? [];
const elementIds = new Set(nomenclature.map((e) => e.id));
const domains = readFolder(join(DOCS, 'parametres'), 'parametres').map((f) => ({ domain: f.name, items: f.data.parametres ?? [] }));
const { table, details, written } = readParameters(domains, new Set([...elementIds, ...phases.map((p) => p.id)]), errors);
const formulas = checkFormulas(table, errors, warnings);

const biomes = (readYaml(join(DOCS, 'milieux', 'milieux.yaml'), 'milieux.yaml')?.milieux ?? []).map((b) => {
  if (b.parametre && !table[b.parametre]) errors.push(`milieux.yaml, ${b.id} : paramètre inconnu « ${b.parametre} »`);
  return { id: b.id, name: b.nom, zone: b.zone, parameter: b.parametre ?? null, summerColor: b.aspect.couleur_ete, winterColor: b.aspect.couleur_hiver };
});
const value = (id) => {
  if (!written.has(id)) throw new Error(`paramètre absent de la documentation : ${id}`);
  return written.get(id);
};
const cells = buildCells(readFileSync(join(DOCS, 'carte', 'hexagones.csv'), 'utf8'), value, new Set(biomes.map((b) => b.id)), errors, mismatches);
const river = buildRiver(readFileSync(join(DOCS, 'carte', 'fleuve.csv'), 'utf8'), value, cells, errors, mismatches);

// Contenu
const folders = Object.fromEntries(['parcours', 'points', 'elements', 'interface', 'representation', 'representation/matieres', 'representation/dessin', 'calques', 'simulateur']
  .map((name) => [name, readFolder(join(CONTENT, name), `contenu/${name}`)]));
const content = compileContent(folders, { table, nomenclature, cells, errors, mismatches });
// Ce qui sert au balayage des valeurs (tests/balayage/) ne part pas avec l'application.
const { sweep, ...representation } = content.representation;
content.representation = representation;
const playback = playbackFile(readYaml(join(CONTENT, 'lecture.yaml'), 'contenu/lecture.yaml'), 'contenu/lecture.yaml', errors);
const catalogues = checkCatalogues(folders, { table, biomes, docs: DOCS, errors, warnings, mismatches });
(strict ? errors : warnings).push(...mismatches);

// Le modèle lui-même : vues résolues, couverture de la nomenclature. Inutile si les données sont déjà fausses.
const dataset = { parameters: table, cells, river, biomes, nomenclature, content };
const citations = errors.length ? null : buildSources(content, { table, sourcesOf: (id) => details[table[id].domain][id].sources, root: join(APP, '..', 'sources'), errors });
const inventory = errors.length ? null : await buildInventory(dataset, errors);

for (const line of warnings) console.warn(`avertissement : ${line}`);
if (errors.length) {
  for (const line of errors) console.error(`ERREUR : ${line}`);
  console.error(`\n${errors.length} erreur(s) : rien n'est écrit dans app/genere/.`);
  process.exit(1);
}

// Écriture
const write = (name, data) => {
  const path = join(OUTPUT, `${name}.json`), body = `${JSON.stringify(data)}\n`;
  mkdirSync(dirname(path), { recursive: true });
  // Ne pas toucher un fichier inchangé : le serveur de développement ne recharge que pour une vraie différence.
  if (!existsSync(path) || readFileSync(path, 'utf8') !== body) writeFileSync(path, body);
  return path;
};
const outputs = { parametres: table, carte: cells, fleuve: river, milieux: biomes, nomenclature, contenu: content, lecture: playback, calques: catalogues.layers, simulateur: catalogues.models, couverture: inventory.coverage, sources: citations, balayage: sweep };
for (const [name, data] of Object.entries(outputs)) write(name, data);
for (const [domain, entries] of Object.entries(details)) write(`details/${domain}`, entries);
for (const [folder, kept] of [[OUTPUT, Object.keys(outputs)], [join(OUTPUT, 'details'), Object.keys(details)]]) {
  for (const file of readdirSync(folder)) if (file.endsWith('.json') && !kept.includes(basename(file, '.json'))) rmSync(join(folder, file));
}

const disagreeing = formulas.filter((f) => !f.agrees).length;
console.log(`Documentation : ${Object.keys(table).length} paramètres, ${formulas.length} formules (${disagreeing} hors tolérance), ${cells.length} cases, ${biomes.length} milieux, ${nomenclature.length} éléments.`);
console.log(`Contenu : ${content.steps.length} étapes en ${content.chapters.length} chapitre(s), ${content.pointsOfInterest.length} point(s) d'intérêt, ${Object.keys(content.elements).length} éléments présentés, ${catalogues.layers.length} calques (${catalogues.layerControls} contrôles réévalués), ${catalogues.models.length} modèles (${catalogues.modelControls}).`);
console.log(inventory.summary);
const cited = Object.values(citations.sources), linked = cited.filter((s) => s.adresse).length;
console.log(`Sources : ${cited.length} citées par les étapes et les éléments, dont ${linked} avec un lien. Table : app/genere/sources.json.`);

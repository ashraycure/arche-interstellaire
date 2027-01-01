// Sources de ce que l'application affiche, sous une forme lisible : un court texte daté et un lien, jamais l'identifiant de l'archive.
//
// Tout se déduit des fichiers de sources/, sans aucune requête. Un paramètre cite des faits ; un fait vient d'un message, d'une image,
// d'une page de l'exposé de 2015, d'une page web ou d'une vidéo, dont l'archive garde l'adresse.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Sources montrées au plus pour une étape ou un élément. */
const MOST = 6;
/** Fil principal : l'archive note la page de chaque message, et chaque message a son ancre. Même règle que outils/documentation/generer_vues.py. */
const mainThread = ({ page, id }) => `https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_${page}.htm#${id}`;
const archived = ({ url, capture }) => (capture && url ? `https://web.archive.org/web/${capture}/${url}` : url);

const MONTHS = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
/** « 7 janvier 2020 », ou « janvier 2020 » sans le jour. */
function spell(date, language, withDay) {
  const [year, month, day] = date.split('-').map(Number), name = `${MONTHS[language][month - 1]} ${year}`;
  return withDay ? `${language === 'fr' && day === 1 ? '1er' : day} ${name}` : name;
}

/** Ce qu'est une image, d'après sa fiche ; celles d'un autre, reprises par l'auteur, le disent. */
const PICTURES = {
  schema: ['Schéma', 'Diagram'], schema_cote: ['Schéma coté', 'Dimensioned diagram'], coupe: ['Coupe', 'Cross-section'], carte: ['Carte', 'Map'], graphique: ['Graphique', 'Chart'],
  rendu_3d: ['Image de synthèse', '3D rendering'], tableau: ['Tableau', 'Table'], formule: ['Formule', 'Formula'], photo: ['Photo', 'Photo'],
};
const WIKI = 'sn-', BLOG = 'sn-blog-', VIDEO = 'yt-', SLIDES = 'pdf-';

/** Lignes d'un fichier JSONL dont le premier champ est l'un des identifiants voulus. Les autres ne sont pas interprétées : l'archive pèse des dizaines de Mo. */
function readLines(path, wanted, field = 'id') {
  const found = new Map(), start = `{"${field}": "`;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line.startsWith(start)) continue;
    const key = line.slice(start.length, line.indexOf('"', start.length));
    if (wanted.has(key)) found.set(key, JSON.parse(line));
  }
  return found;
}
const readAll = (path) => readFileSync(path, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));

/** Adresse absolue et sûre, caractères échappés, ou null. */
function clean(address) {
  if (!address) return null;
  try { const url = new URL(address); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
}

/** Identifiants de faits → descriptions lisibles. @param root dossier de l'archive, sources/ */
function describe(ids, root, errors) {
  const facts = readLines(join(root, 'faits', 'faits.jsonl'), ids), wanted = new Set([...facts.values()].map((f) => f.message));
  const texts = new Map(['hfr', 'futura', 'strangepaths', 'astronautique'].flatMap((place) => [...readLines(join(root, place, 'messages.jsonl'), wanted)]));
  const pages = new Map(['strangepaths/pages', 'space-nation/pages', 'space-nation/blog'].flatMap((file) => [...readLines(join(root, `${file}.jsonl`), wanted)]));
  const videos = readLines(join(root, 'videos-auteur.jsonl'), new Set([...wanted].filter((m) => m.startsWith(VIDEO)).map((m) => m.slice(VIDEO.length))), 'video');
  const pictures = new Set([...facts.values()].map((f) => f.fichier_image).filter(Boolean)), media = new Map(), sheets = new Map();
  if (pictures.size) {
    for (const place of ['hfr', 'futura', 'strangepaths', 'astronautique', 'space-nation']) for (const m of readAll(join(root, place, 'medias-manifeste.jsonl'))) if (pictures.has(m.fichier)) media.set(m.fichier, m);
    for (const sheet of readAll(join(root, 'analyses', 'images.jsonl'))) if (pictures.has(sheet.fichier)) sheets.set(sheet.fichier, sheet);
  }
  const slides = [...wanted].filter((m) => m.startsWith(SLIDES)), carriers = readLines(join(root, 'hfr', 'messages.jsonl'), new Set(slides.map((m) => m.split('-')[1])));

  /** Adresse de la page où se lit le fait : message, article ou vidéo. */
  const addressOf = ({ source, message }) => {
    if (texts.has(message)) return source === 'hfr' ? mainThread(texts.get(message)) : texts.get(message).url;
    if (pages.has(message)) return archived(pages.get(message));
    return videos.get(message.slice(VIDEO.length))?.url ?? null;
  };
  /** Une image encore servie à l'adresse où elle a été relevée ; sinon le message qui la montre. */
  const pictureAddress = (fact) => {
    const { statut, moyen } = media.get(fact.fichier_image) ?? {};
    return clean(statut === 'recupere' ? moyen?.adresse : null) ?? clean(addressOf(fact));
  };
  /** Nature et lieu d'un texte, dans les deux langues. */
  const textKind = ({ source, message }) => {
    if (message.startsWith(VIDEO)) return ['page', 'Vidéo', 'Video'];
    if (message.startsWith(BLOG)) return ['page', "Article du blog de l'auteur", "Article on the author's blog"];
    if (message.startsWith(WIKI)) return ['page', "Page du wiki de l'auteur", "Page of the author's wiki"];
    if (pages.has(message)) return ['page', 'Article du site Strange Paths', 'Article on the Strange Paths website'];
    if (source === 'futura') return ['message', 'Message du forum Futura-Sciences', 'Post on the Futura-Sciences forum'];
    if (source === 'astronautique') return ['message', 'Message du Forum de la conquête spatiale', 'Post on the Forum de la conquête spatiale'];
    if (source === 'strangepaths') return texts.get(message).titre_fil.includes('commentaires') ? ['message', 'Commentaire sur le site Strange Paths', 'Comment on the Strange Paths website'] : ['message', 'Message du forum Strange Paths', 'Post on the Strange Paths forum'];
    return ['message', 'Message du forum', 'Forum post'];
  };

  const out = new Map();
  for (const id of ids) {
    const fact = facts.get(id);
    if (!fact) { errors.push(`sources : fait absent de l'archive « ${id} »`); continue; }
    const date = fact.date.slice(0, 10), dated = (fr, en, withDay) => ({ fr: `${fr}, ${spell(date, 'fr', withDay)}`, en: `${en}, ${spell(date, 'en', withDay)}` });
    if (fact.message.startsWith(SLIDES)) {
      // L'exposé se télécharge depuis le message où l'auteur le donne : c'est là qu'on renvoie.
      const carrier = carriers.get(fact.message.split('-')[1]), year = date.slice(0, 4);
      out.set(id, { genre: 'document', date, adresse: carrier ? clean(mainThread(carrier)) : null, fr: `Exposé de ${year}, page ${fact.page}`, en: `${year} talk, page ${fact.page}` });
    } else if (fact.fichier_image) {
      const sheet = sheets.get(fact.fichier_image), [fr, en] = PICTURES[sheet?.genre] ?? ['Image', 'Picture'], borrowed = sheet?.provenance === 'externe';
      out.set(id, { genre: 'image', date, adresse: pictureAddress(fact), ...dated(borrowed ? `${fr} reprise par l'auteur`.replace(/^(Schéma|Tableau|Graphique)(.*) reprise/, '$1$2 repris') : `${fr} de l'auteur`, borrowed ? `${en} used by the author` : `${en} by the author`, false) });
    } else if (!texts.has(fact.message) && !pages.has(fact.message) && !videos.has(fact.message.slice(VIDEO.length))) errors.push(`sources : texte absent de l'archive « ${fact.message} »`);
    else {
      const [genre, fr, en] = textKind(fact);
      // Une page de wiki ou d'article se réécrit : on n'en date que le mois.
      out.set(id, { genre, date, adresse: clean(addressOf(fact)), ...dated(fr, en, genre === 'message' || fact.message.startsWith(VIDEO)) });
    }
  }
  return out;
}

/**
 * Sources de chaque étape du parcours et de chaque élément présenté.
 * @param sourcesOf paramètre → identifiants des faits qu'il cite
 */
export function buildSources(content, { table, sourcesOf, root, errors }) {
  // Une valeur choisie par le projet ne reçoit pas les sources de l'auteur qui l'ont seulement inspirée.
  const cited = (parameter) => (table[parameter] && table[parameter].confidence !== 'extrapole' && table[parameter].state !== 'ancien' ? sourcesOf(parameter) : []);
  const shown = (element) => content.elements[element]?.parameters ?? [];
  const wanted = {
    // D'abord ce que l'étape chiffre, puis l'élément dont elle parle, puis ceux que ses mots désignent.
    etapes: Object.fromEntries(content.steps.map((s) => [s.id, [...s.figures.flatMap((f) => (f.parameter ? [f.parameter] : [])), ...shown(s.element), ...s.links.flatMap((l) => shown(l.element))]])),
    elements: Object.fromEntries(Object.keys(content.elements).map((id) => [id, shown(id)])),
  };
  const ids = new Set(Object.values(wanted).flatMap((group) => Object.values(group)).flat().flatMap(cited)), described = describe(ids, root, errors);

  /** Chaque paramètre place à son tour sa source la plus récente, puis la suivante : aucun ne reste sans source parce qu'un autre en a beaucoup. */
  function choose(parameters) {
    const newest = (a, b) => described.get(b).date.localeCompare(described.get(a).date);
    const queues = [...new Set(parameters)].map((p) => cited(p).filter((id) => described.has(id)).sort(newest)), chosen = [], texts = new Set(), addresses = new Set();
    for (let rank = 0; chosen.length < MOST && queues.some((q) => rank < q.length); rank++) for (const queue of queues) {
      const id = queue[rank];
      if (id === undefined || chosen.length >= MOST) continue;
      const { fr, adresse, genre } = described.get(id);
      // Deux passages d'un même message, ou deux messages du même jour, se liraient comme un doublon.
      if (texts.has(fr) || (adresse && genre !== 'document' && addresses.has(adresse))) continue;
      texts.add(fr); addresses.add(adresse); chosen.push(id);
    }
    return chosen.sort(newest);
  }
  const lists = Object.fromEntries(Object.entries(wanted).map(([kind, group]) => [kind, Object.fromEntries(Object.entries(group).map(([id, parameters]) => [id, choose(parameters)]))]));
  const used = new Set(Object.values(lists).flatMap((group) => Object.values(group)).flat());
  return { sources: Object.fromEntries([...used].sort().map((id) => [id, described.get(id)])), ...lists };
}

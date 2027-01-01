// Sources affichées : chaque étape et chaque élément a sa liste, en textes courts et en liens, sans identifiant de l'archive.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ParameterDetail } from '../src/app/contracts.ts';
import type { SourceIndex } from '../src/data/sources.ts';
import { dataset } from './outils.ts';

const read = (name: string): unknown => JSON.parse(readFileSync(new URL(`../genere/${name}`, import.meta.url), 'utf8'));
const { sources, etapes, elements } = read('sources.json') as SourceIndex, lists = [...Object.entries(etapes), ...Object.entries(elements)], entries = Object.entries(sources);
const details = Object.assign({}, ...readdirSync(new URL('../genere/details/', import.meta.url)).map((f) => read(`details/${f}`))) as Record<string, ParameterDetail>;
const { steps, elements: texts } = dataset.content, parameters = dataset.parameters;

/** Tout ce qu'un texte court a le droit de dire : sa nature, son lieu, sa date. Aucun nom de personne n'y entre. */
const MONTHS = { fr: 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre', en: 'January|February|March|April|May|June|July|August|September|October|November|December' };
const SHAPES = {
  fr: new RegExp(`^(Exposé de \\d{4}, page \\d+|((Message|Commentaire|Article|Page) d(u|e) [^\\d]+|(Message|Commentaire) sur [^\\d]+|Vidéo|(Schéma|Schéma coté|Coupe|Carte|Graphique|Image|Image de synthèse|Tableau|Formule|Photo) (de|reprise? par) l'auteur), ((1er|[2-9]|[12]\\d|3[01]) )?(${MONTHS.fr}) \\d{4})$`),
  en: new RegExp(`^(\\d{4} talk, page \\d+|((Forum post|Post|Comment|Article|Page) ?(on|of)? ?[^\\d]*|Video|(Diagram|Dimensioned diagram|Cross-section|Map|Chart|Picture|3D rendering|Table|Formula|Photo) (used )?by the author), (\\d{1,2} )?(${MONTHS.en}) \\d{4})$`),
};

describe('sources affichées', () => {
  it('donne une liste, même vide, à chaque étape et à chaque élément présenté', () => {
    expect(Object.keys(etapes).sort()).toEqual(steps.map((s) => s.id).sort());
    expect(Object.keys(elements).sort()).toEqual(Object.keys(texts).sort());
  });
  it('ne cite que des sources décrites, et ne décrit que des sources citées', () => {
    expect([...new Set(lists.flatMap(([, ids]) => ids))].sort()).toEqual(Object.keys(sources).sort());
  });
  it('en montre six au plus, sans doublon, de la plus récente à la plus ancienne', () => {
    for (const [id, ids] of lists) {
      expect(ids.length, id).toBeLessThanOrEqual(6);
      const shown = ids.map((source) => sources[source]), dates = shown.map((s) => s.date ?? '');
      expect(new Set(shown.map((s) => s.fr)).size, id).toBe(ids.length);
      expect(dates, id).toEqual([...dates].sort().reverse());
    }
  });
  it('dit ce qu\'est chaque source et quand, dans les deux langues, sans identifiant', () => {
    for (const [id, { genre, date, fr, en }] of entries) {
      expect(['message', 'image', 'document', 'page']).toContain(genre);
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(fr).toMatch(SHAPES.fr); expect(en).toMatch(SHAPES.en);
      for (const label of [fr, en]) {
        expect(label, id).not.toContain(id); expect(label).not.toMatch(/\b(t\d{5,}|(fs|sp|cs|sn|yt|pdf|med)-)/);
        expect(label, id).toContain(date!.slice(0, 4));
      }
    }
  });
  it('n\'a que des adresses bien formées', () => {
    for (const [id, { adresse }] of entries) if (adresse !== null) {
      const url = new URL(adresse);
      expect(url.protocol, id).toBe('https:'); expect(url.href, id).toBe(adresse); expect(adresse, id).not.toMatch(/\s|undefined|null/);
      if (url.hostname === 'forum.hardware.fr') expect(adresse, id).toMatch(/_55411_\d+\.htm#t\d+$/);
    }
  });
  it('ne donne pas de source de l\'auteur à une valeur choisie par le projet', () => {
    const allowed = (ids: readonly string[]): Set<string> => new Set(ids.filter((p) => parameters[p].confidence !== 'extrapole').flatMap((p) => details[p].sources));
    for (const [id, item] of Object.entries(texts)) for (const source of elements[id]) expect(allowed(item.parameters).has(source), `${id}, ${source}`).toBe(true);
    for (const step of steps) {
      const used = [...step.figures.flatMap((f) => ('parameter' in f ? [f.parameter] : [])), ...[step.element, ...step.links.map((l) => l.element)].flatMap((e) => (e ? texts[e]?.parameters ?? [] : []))], from = allowed(used);
      for (const source of etapes[step.id]) expect(from.has(source), `${step.id}, ${source}`).toBe(true);
    }
  });
});

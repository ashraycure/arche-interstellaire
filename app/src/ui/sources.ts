// Sources d'une étape ou d'un élément : un court texte, en lien vers le message, l'image ou la page. Jamais d'identifiant.
import type { SourceIndex } from '../data/index.ts';
import { h } from './dom.ts';
import { icon } from './icons.ts';
import type { LanguageControl } from './language.ts';

/** Liste à afficher, ou rien. */
export function buildSources(index: SourceIndex | null, ids: readonly string[] | undefined, language: LanguageControl): HTMLElement[] {
  const entries = (ids ?? []).flatMap((id) => index?.sources[id] ?? []);
  if (!entries.length) return [];
  return [h('section', { class: 'sources' }, h('h3', {}, language.t('sources')), h('ul', {}, ...entries.map((entry) => h('li', {},
    entry.adresse ? h('a', { href: entry.adresse, target: '_blank', rel: 'noopener' }, entry[language.current], icon('outward')) : entry[language.current]))))];
}

// Fiche d'un élément : ce que c'est, ses valeurs principales, et derrière un volet fermé d'où elles viennent.
import type { ParameterDetail } from '../app/contracts.ts';
import { loadParameterDetails, type Dataset } from '../data/index.ts';
import { h } from './dom.ts';
import { formatParameter } from './format.ts';
import type { LanguageControl } from './language.ts';

/** Nom affiché d'un élément : le sien, sinon celui de la nomenclature. */
export function elementName(data: Dataset, language: LanguageControl, id: string): string {
  const text = data.content.elements[id];
  return text ? language.of(text.name) : data.nomenclature.find((e) => e.id === id)?.name ?? id;
}

export function buildSheet(data: Dataset, language: LanguageControl, id: string): HTMLElement {
  const { t } = language, text = data.content.elements[id], ids = text?.parameters ?? [];
  const rows = ids.flatMap((parameter) => {
    const entry = data.parameters[parameter], value = entry && formatParameter(entry, language.current);
    if (!value) return [];
    const named = `parametre.${parameter}`, translated = `valeur.${parameter}`;
    return [h('div', { class: 'value' },
      h('dt', {}, language.has(named) ? t(named) : parameter),
      h('dd', {}, language.has(translated) ? t(translated) : value, entry.confidence === 'extrapole' ? h('small', {}, t('choix_du_projet')) : null))];
  });
  const origin = h('div', { class: 'origin' }, h('p', {}, t('chargement')));
  const more = h('details', { ontoggle: () => { if (more.open) void fill(); } }, h('summary', {}, t('origine')), origin);

  let filled = false;
  async function fill(): Promise<void> {
    if (filled) return;
    filled = true;
    const domains = [...new Set(ids.map((i) => data.parameters[i].domain))];
    try {
      const details: Record<string, ParameterDetail> = Object.assign({}, ...await Promise.all(domains.map(loadParameterDetails)));
      origin.replaceChildren(
        ...(language.current === 'en' ? [h('p', {}, t('documentation_en_francais'))] : []),
        h('ul', {}, ...ids.map((i) => {
          const d = details[i], { confidence } = data.parameters[i];
          return h('li', {}, h('strong', { lang: 'fr' }, d.name), ` ${t(`confiance.${confidence}`)}`,
            d.note ? h('p', { lang: 'fr' }, d.note) : null,
            d.sources.length ? h('p', { class: 'references' }, d.sources.join(', ')) : null);
        })),
      );
    } catch { filled = false; origin.replaceChildren(h('p', {}, t('erreur.details'))); }
  }

  return h('div', { class: 'sheet' },
    h('p', { class: 'lead' }, text ? language.of(text.summary) : t('fiche_vide')),
    rows.length ? h('dl', {}, ...rows) : null,
    ids.length ? more : null);
}

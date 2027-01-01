// Fiche d'un élément : ce que c'est, puis ses chiffres dans un seul cadre. Les sources viendront à l'étape P5, en liens.
import type { Dataset } from '../data/index.ts';
import { h } from './dom.ts';
import { formatParameter } from './format.ts';
import type { LanguageControl } from './language.ts';

/** Nom affiché d'un élément : le sien, sinon celui de la nomenclature. */
export function elementName(data: Dataset, language: LanguageControl, id: string): string {
  const text = data.content.elements[id];
  return text ? language.of(text.name) : data.nomenclature.find((e) => e.id === id)?.name ?? id;
}
/** Ce dont l'élément fait partie, pour le situer ; rien s'il est à lui seul une des grandes parties. */
export function familyName(data: Dataset, language: LanguageControl, id: string): string | null {
  const parent = data.nomenclature.find((e) => e.id === id)?.parent;
  return parent && data.content.elements[parent] ? elementName(data, language, parent) : null;
}

export function buildSheet(data: Dataset, language: LanguageControl, id: string): HTMLElement[] {
  const { t } = language, text = data.content.elements[id];
  const rows = (text?.parameters ?? []).flatMap((parameter) => {
    const entry = data.parameters[parameter], value = entry && formatParameter(entry, language.current);
    if (!value) return [];
    const named = `parametre.${parameter}`, translated = `valeur.${parameter}`;
    return [h('div', {}, h('dt', {}, language.has(named) ? t(named) : parameter, entry.confidence === 'extrapole' ? h('small', {}, t('choix_du_projet')) : null), h('dd', {}, language.has(translated) ? t(translated) : value))];
  });
  return [h('p', { class: 'body' }, text ? language.of(text.summary) : t('fiche_vide')), ...(rows.length ? [h('dl', { class: 'values' }, ...rows)] : [])];
}

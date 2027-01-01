// Valeurs des paramètres, écrites pour le visiteur dans sa langue et dans l'unité de la documentation.
import type { KeyFigure, Language } from '../app/contracts.ts';
import { fromSI, type ParameterEntry, type ParameterTable } from '../data/index.ts';

/** Unités dont le symbole n'est pas celui de la documentation : [français, anglais]. */
const SYMBOLS: Readonly<Record<string, readonly [string, string]>> = {
  g0: ['g', 'g'], an: ['ans', 'years'], j: ['jours', 'days'], al: ['années-lumière', 'light-years'], UA: ['UA', 'AU'], hab: ['habitants', 'inhabitants'],
  'hab/km²': ['hab./km²', 'people/km²'], 'km/s/an': ['km/s par an', 'km/s per year'], 't/an': ['t/an', 't/year'], 'tr/min': ['tours/min', 'rpm'], 'mm/an': ['mm/an', 'mm/year'], 'm/an': ['m/an', 'm/year'],
};
const formatters = new Map<string, Intl.NumberFormat>();
/** Un formateur par langue et par réglage : en créer un prend plusieurs millisecondes, et la date s'écrit à chaque image. */
export function formatter(language: Language, options: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  const key = `${language} ${JSON.stringify(options)}`, known = formatters.get(key);
  if (known) return known;
  const made = new Intl.NumberFormat(language === 'fr' ? 'fr-FR' : 'en-GB', options);
  formatters.set(key, made);
  return made;
}
const YEAR: Intl.NumberFormatOptions = { useGrouping: false, maximumFractionDigits: 0 };
// Créé au chargement, pas au milieu d'un mouvement.
for (const language of ['fr', 'en'] as const) formatter(language, YEAR);
const number = (value: number, language: Language): string => formatter(language, { maximumSignificantDigits: 4 }).format(Number(value.toPrecision(4)));
/** Un entier s'écrit en entier : 93 312 moteurs, et non 93 310. */
const exact = (value: number, language: Language): string => (Number.isInteger(value) ? formatter(language).format(value) : number(value, language));

/** Valeur et unité ; `null` pour une liste, qui ne tient pas sur une ligne. */
export function formatParameter(entry: ParameterEntry, language: Language): string | null {
  const { value, max, unit } = entry;
  if (typeof value === 'string') return value;
  if (typeof value !== 'number') return null;
  const shown = (v: number): string => exact(Number(fromSI(v, unit).toPrecision(12)), language);
  const text = max === undefined ? shown(value) : language === 'fr' ? `${shown(value)} à ${shown(max)}` : `${shown(value)} to ${shown(max)}`;
  return withUnit(text, unit, language);
}
function withUnit(text: string, unit: string, language: Language): string {
  const symbol = SYMBOLS[unit]?.[language === 'fr' ? 0 : 1] ?? unit;
  if (!symbol) return text;
  return unit === '°' || (unit === '%' && language === 'en') ? `${text}${symbol}` : `${text}\u00a0${symbol}`;
}
/** Chiffre clé d'une étape, arrondi comme le contenu le demande ; un compte entier s'écrit en entier. */
export function formatFigure(figure: KeyFigure, table: ParameterTable, language: Language): readonly [number: string, unit: string] {
  if ('value' in figure) return [figure.value[language], ''];
  const { value, unit } = table[figure.parameter], shown = figure.unit ?? unit, scaled = Number((fromSI(Number(value), shown) * figure.factor).toPrecision(12));
  const text = shown === '' && Number.isInteger(scaled) ? exact(scaled, language) : formatter(language, { maximumSignificantDigits: figure.digits }).format(scaled);
  // L'unité à part : elle passe à la ligne quand la case est étroite, le nombre jamais.
  return [text, figure.bare ? '' : SYMBOLS[shown]?.[language === 'fr' ? 0 : 1] ?? shown];
}
export const formatYear = (date: number, language: Language): string => formatter(language, YEAR).format(Math.floor(date));

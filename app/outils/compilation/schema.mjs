// Petits schémas pour les fichiers de contenu : chacun vérifie une valeur YAML et la rend traduite (champs français → anglais).
//
// Un schéma est une fonction (valeur, où, erreurs) → valeur convertie. Les fautes s'ajoutent à « erreurs » avec leur place,
// sans rien interrompre : on les voit toutes d'un coup.

const describe = (value) => (value === null || value === undefined ? 'rien' : JSON.stringify(value).slice(0, 60));

export const text = (value, where, errors) => {
  if (typeof value !== 'string' || !value.trim()) errors.push(`${where} : texte attendu, trouvé ${describe(value)}`);
  return value;
};
/** Texte qui peut être vide. */
export const note = (value, where, errors) => {
  if (typeof value !== 'string') errors.push(`${where} : texte attendu, trouvé ${describe(value)}`);
  return value;
};
export const identifier = (value, where, errors) => {
  if (typeof value !== 'string' || !/^[a-z0-9]+([_-][a-z0-9]+)*$/.test(value)) errors.push(`${where} : identifiant attendu (minuscules sans accents), trouvé ${describe(value)}`);
  return value;
};
export const number = ({ min = -Infinity, max = Infinity, integer = false } = {}) => (value, where, errors) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) errors.push(`${where} : nombre attendu, trouvé ${describe(value)}`);
  else if (value < min || value > max) errors.push(`${where} : ${value} hors de [${min} ; ${max}]`);
  else if (integer && !Number.isInteger(value)) errors.push(`${where} : nombre entier attendu, trouvé ${value}`);
  return value;
};
export const boolean = (value, where, errors) => {
  if (typeof value !== 'boolean') errors.push(`${where} : true ou false attendu, trouvé ${describe(value)}`);
  return value;
};
/** Valeur prise dans une table { valeur écrite: valeur rendue }, ou dans une liste. */
export const choice = (options) => {
  const table = Array.isArray(options) ? Object.fromEntries(options.map((o) => [o, o])) : options;
  return (value, where, errors) => {
    if (typeof value !== 'string' || !Object.hasOwn(table, value)) { errors.push(`${where} : ${describe(value)} ne fait pas partie de ${Object.keys(table).join(', ')}`); return value; }
    return table[value];
  };
};
export const color = (value, where, errors) => {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/.test(value)) errors.push(`${where} : couleur « #rrggbb » en minuscules attendue, trouvé ${describe(value)}`);
  return value;
};
export const list = (item, { min = 0, size = null } = {}) => (value, where, errors) => {
  if (!Array.isArray(value)) { errors.push(`${where} : liste attendue, trouvé ${describe(value)}`); return []; }
  if (value.length < min) errors.push(`${where} : au moins ${min} élément(s) attendu(s)`);
  if (size !== null && value.length !== size) errors.push(`${where} : ${size} éléments attendus, trouvé ${value.length}`);
  return value.map((v, k) => item(v, `${where}[${k + 1}]`, errors));
};
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
/** Table libre : toutes les valeurs suivent le même schéma. */
export const table = (item) => (value, where, errors) => {
  if (!isObject(value)) { errors.push(`${where} : table attendue, trouvé ${describe(value)}`); return {}; }
  return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, item(v, `${where}.${key}`, errors)]));
};
/** Champ d'un objet : nom anglais, schéma, et valeur par défaut s'il est facultatif. */
export const field = (name, schema) => ({ name, schema, required: true });
export const optional = (name, schema, fallback = undefined) => ({ name, schema, required: false, fallback });
export const object = (fields) => (value, where, errors) => {
  if (!isObject(value)) { errors.push(`${where} : table attendue, trouvé ${describe(value)}`); return {}; }
  for (const key of Object.keys(value)) if (!Object.hasOwn(fields, key)) errors.push(`${where} : champ inconnu « ${key} »`);
  const out = {};
  for (const [key, { name, schema, required, fallback }] of Object.entries(fields)) {
    if (value[key] !== undefined && value[key] !== null) out[name] = schema(value[key], `${where}.${key}`, errors);
    else if (required) errors.push(`${where} : champ manquant « ${key} »`);
    else if (fallback !== undefined) out[name] = fallback;
  }
  return out;
};
/** Texte destiné au visiteur : français et anglais, tous deux présents, sans marque de source. */
export const bilingual = (value, where, errors) => {
  const out = object({ fr: field('fr', text), en: field('en', text) })(value, where, errors);
  for (const [language, content] of Object.entries(out)) {
    if (typeof content === 'string' && /\[[SDE] [^\]]*\]/.test(content)) errors.push(`${where}.${language} : marque de source dans un texte destiné au visiteur`);
  }
  return out;
};
/** Objet dont la forme dépend de celui de ses champs qui est présent. */
export const variant = (cases) => (value, where, errors) => {
  const key = isObject(value) ? Object.keys(cases).find((k) => value[k] !== undefined) : undefined;
  if (!key) { errors.push(`${where} : un de ces champs est attendu : ${Object.keys(cases).join(', ')}`); return value; }
  return cases[key](value, where, errors);
};

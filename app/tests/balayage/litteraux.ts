// Nombres écrits en dur dans les formules des paramètres et des liaisons : lesquels recopient la valeur d'un autre paramètre ?
import { evaluateFormula, parseFormula, type FormulaNode } from '../../src/data/formula.ts';
import { createParameters, type ParameterTable } from '../../src/data/parameters.ts';

/** Écart relatif sous lequel un nombre est tenu pour la copie d'un autre. */
const SAME = 2e-4;
const CONSTANTS: ReadonlySet<number> = new Set([Math.PI, 2 * Math.PI, 4 / Math.PI, 9.80665, 360]);
/** Constantes, entiers de la géométrie et puissances de dix : ils ne recopient rien. */
const harmless = (n: number): boolean => n === 0 || CONSTANTS.has(n) || (Number.isInteger(n) && n <= 12) || Math.abs(Math.log10(n) - Math.round(Math.log10(n))) < 1e-12;

export interface Literal { readonly formula: string; readonly text: string; readonly value: number; /** Paramètres qui valent ce nombre, ou dont il se tire. */ readonly copies: readonly string[] }

/** Sous-arbres sans paramètre, les plus grands d'abord : `cos(pi/6)` donne `pi/6`, `92e6` donne lui-même. */
function constants(node: FormulaNode, out: FormulaNode[] = []): FormulaNode[] {
  const free = (n: FormulaNode): boolean => (n.kind === 'number' ? true : n.kind === 'negate' ? free(n.operand) : n.kind === 'binary' ? free(n.left) && free(n.right) : n.kind === 'call' ? n.arguments.every(free) : false);
  if (node.kind === 'call') for (const argument of node.arguments) constants(argument, out);
  else if (free(node) && node.kind !== 'negate' && !(node.kind === 'binary' && holdsCall(node))) out.push(node);
  else if (node.kind === 'negate') constants(node.operand, out);
  else if (node.kind === 'binary') { constants(node.left, out); constants(node.right, out); }
  return out;
}
const holdsCall = (n: FormulaNode): boolean => n.kind === 'call' || (n.kind === 'binary' && (holdsCall(n.left) || holdsCall(n.right))) || (n.kind === 'negate' && holdsCall(n.operand));

export function hardCoded(table: ParameterTable, links: Readonly<Record<string, string>>): Literal[] {
  const parameters = createParameters(table, links), known: { name: string; value: number }[] = [];
  const nothing = { parameter: (): number => NaN };
  for (const [id, { value, formula, unit, state }] of Object.entries(table)) {
    if (typeof value !== 'number' || state === 'ancien') continue;
    // La valeur écrite, et celle que sa formule donne avant arrondi : un nombre recopié vient parfois de la seconde.
    const values = [parameters.number(id)];
    if (formula) values.push(evaluateFormula(parseFormula(formula), { parameter: (i) => parameters.number(i) }));
    for (const v of new Set(values)) { if (!harmless(Math.abs(v))) known.push({ name: id, value: v }); if (unit === '°') known.push({ name: `tan(${id})`, value: Math.tan(v) }); }
  }
  const out: Literal[] = [];
  for (const [id, text] of [...Object.entries(table).flatMap(([id, e]) => (e.formula ? [[id, e.formula] as const] : [])), ...Object.entries(links)]) {
    const seen = new Set<number>();
    for (const node of constants(parseFormula(text).tree)) {
      const value = evaluateFormula({ text, tree: node, parameters: [], variables: [] }, nothing);
      if (seen.has(value) || harmless(Math.abs(value))) continue;
      seen.add(value);
      out.push({ formula: id, text, value, copies: [...new Set(known.filter((k) => k.name !== id && Math.abs(Math.abs(k.value) - Math.abs(value)) <= SAME * Math.abs(value)).map((k) => k.name))] });
    }
  }
  return out;
}

// Évaluateur de formules, le seul du projet : paramètres de la documentation, expressions des calques et du simulateur.
//
// Syntaxe : + - * / **, parenthèses, fonctions ci-dessous, constantes pi g0 c sigma G an, {id} pour la valeur SI d'un
// paramètre, et des noms nus pour les variables déclarées par un calque ou un modèle. Priorités de Python : ** est
// associatif à droite et passe avant le signe qui le précède (-2**2 vaut -4) mais après celui qui le suit (2**-1).
// Écrit pour le projet, sans eval : rien de ce qu'un fichier de contenu contient ne peut s'exécuter.
import { SECONDS_PER_YEAR } from './units.ts';

export const CONSTANTS: Readonly<Record<string, number>> = {
  pi: Math.PI, g0: 9.80665, c: 299792458, sigma: 5.670374419e-8, G: 6.6743e-11, an: SECONDS_PER_YEAR,
};

interface FunctionRule { readonly min: number; readonly max: number; readonly apply: (...values: number[]) => number }
const one = (apply: (v: number) => number): FunctionRule => ({ min: 1, max: 1, apply });
const FUNCTIONS: Readonly<Record<string, FunctionRule>> = {
  sqrt: one(Math.sqrt), exp: one(Math.exp), log: one(Math.log), log10: one(Math.log10), abs: one(Math.abs),
  sin: one(Math.sin), cos: one(Math.cos), tan: one(Math.tan), asin: one(Math.asin), acos: one(Math.acos), atan: one(Math.atan),
  min: { min: 2, max: Infinity, apply: Math.min }, max: { min: 2, max: Infinity, apply: Math.max },
};
export const FUNCTION_NAMES: readonly string[] = Object.keys(FUNCTIONS);

type Operator = '+' | '-' | '*' | '/' | '**';

/** Arbre d'une formule analysée. */
export type FormulaNode =
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'parameter'; readonly id: string }
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'negate'; readonly operand: FormulaNode }
  | { readonly kind: 'binary'; readonly operator: Operator; readonly left: FormulaNode; readonly right: FormulaNode }
  | { readonly kind: 'call'; readonly name: string; readonly arguments: readonly FormulaNode[] };

export interface Formula {
  readonly text: string;
  readonly tree: FormulaNode;
  /** Paramètres cités, sans répétition, dans l'ordre d'apparition. */
  readonly parameters: readonly string[];
  /** Variables nues citées : tout nom qui n'est ni une constante ni une fonction. */
  readonly variables: readonly string[];
}

/** Ce qui donne leur valeur aux noms d'une formule, en SI. */
export interface FormulaScope {
  parameter(id: string): number;
  variable?(name: string): number;
}

type Token = { kind: 'number'; value: number; at: number } | { kind: 'name' | 'parameter' | 'symbol'; text: string; at: number };

const TOKEN = /\s*(?:(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z_]\w*)|\{([^{}]+)\}|(\*\*|[-+*/(),]))/y;

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const end = text.trimEnd().length;
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < end) {
    const at = TOKEN.lastIndex, match = TOKEN.exec(text);
    if (!match) throw new Error(`formule illisible au caractère ${at + 1} : ${text.slice(at, at + 20)}`);
    const [, number, name, parameter, symbol] = match;
    if (number !== undefined) tokens.push({ kind: 'number', value: Number(number), at });
    else if (name !== undefined) tokens.push({ kind: 'name', text: name, at });
    else if (parameter !== undefined) tokens.push({ kind: 'parameter', text: parameter, at });
    else tokens.push({ kind: 'symbol', text: symbol, at });
  }
  return tokens;
}

/** Analyse une formule. Une erreur de syntaxe, une fonction inconnue ou un mauvais nombre d'arguments lèvent une erreur. */
export function parseFormula(text: string): Formula {
  const tokens = tokenize(text), parameters = new Set<string>(), variables = new Set<string>();
  let position = 0;

  const isSymbol = (...symbols: string[]): boolean => {
    const token = tokens[position];
    return token !== undefined && token.kind === 'symbol' && symbols.includes(token.text);
  };
  const expect = (symbol: string): void => {
    if (!isSymbol(symbol)) throw new Error(`« ${symbol} » attendu dans la formule : ${text}`);
    position++;
  };
  const takeOperator = (): Operator => (tokens[position++] as { text: Operator }).text;

  function sum(): FormulaNode {
    let left = product();
    while (isSymbol('+', '-')) left = { kind: 'binary', operator: takeOperator(), left, right: product() };
    return left;
  }
  function product(): FormulaNode {
    let left = signed();
    while (isSymbol('*', '/')) left = { kind: 'binary', operator: takeOperator(), left, right: signed() };
    return left;
  }
  function signed(): FormulaNode {
    if (isSymbol('-')) { position++; return { kind: 'negate', operand: signed() }; }
    if (isSymbol('+')) { position++; return signed(); }
    return power();
  }
  function power(): FormulaNode {
    const left = atom();
    return isSymbol('**') ? { kind: 'binary', operator: takeOperator(), left, right: signed() } : left;
  }
  function atom(): FormulaNode {
    const token = tokens[position++];
    if (!token) throw new Error(`formule incomplète : ${text}`);
    if (token.kind === 'number') return { kind: 'number', value: token.value };
    if (token.kind === 'parameter') { parameters.add(token.text); return { kind: 'parameter', id: token.text }; }
    if (token.kind === 'name') return isSymbol('(') ? call(token.text) : named(token.text);
    if (token.text !== '(') throw new Error(`« ${token.text} » inattendu dans la formule : ${text}`);
    const inner = sum();
    expect(')');
    return inner;
  }
  function named(name: string): FormulaNode {
    if (Object.hasOwn(CONSTANTS, name)) return { kind: 'number', value: CONSTANTS[name] };
    if (Object.hasOwn(FUNCTIONS, name)) throw new Error(`fonction sans arguments : ${name}`);
    variables.add(name);
    return { kind: 'variable', name };
  }
  function call(name: string): FormulaNode {
    if (!Object.hasOwn(FUNCTIONS, name)) throw new Error(`fonction inconnue : ${name}`);
    const values: FormulaNode[] = [], rule = FUNCTIONS[name];
    expect('(');
    if (!isSymbol(')')) {
      values.push(sum());
      while (isSymbol(',')) { position++; values.push(sum()); }
    }
    expect(')');
    if (values.length < rule.min || values.length > rule.max) throw new Error(`nombre d'arguments de ${name} : ${values.length}`);
    return { kind: 'call', name, arguments: values };
  }

  const tree = sum();
  if (position < tokens.length) throw new Error(`suite inattendue au caractère ${tokens[position].at + 1} de la formule : ${text}`);
  return { text, tree, parameters: [...parameters], variables: [...variables] };
}

/** Valeur SI d'une formule analysée. Un résultat non fini (division par zéro, racine négative) est une erreur. */
export function evaluateFormula(formula: Formula, scope: FormulaScope): number {
  const visit = (node: FormulaNode): number => {
    switch (node.kind) {
      case 'number': return node.value;
      case 'parameter': return scope.parameter(node.id);
      case 'variable':
        if (!scope.variable) throw new Error(`variable non déclarée : ${node.name}`);
        return scope.variable(node.name);
      case 'negate': return -visit(node.operand);
      case 'call': return FUNCTIONS[node.name].apply(...node.arguments.map(visit));
      case 'binary': {
        const left = visit(node.left), right = visit(node.right);
        switch (node.operator) {
          case '+': return left + right;
          case '-': return left - right;
          case '*': return left * right;
          case '/': return left / right;
          case '**': return left ** right;
        }
      }
    }
  };
  const value = visit(formula.tree);
  if (!Number.isFinite(value)) throw new Error(`résultat non fini (${value}) pour la formule : ${formula.text}`);
  return value;
}

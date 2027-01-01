// Évaluateur de formules, et contrôle de toutes celles de la documentation.
import { describe, expect, it } from 'vitest';
import { createParameters } from '../src/data/parameters.ts';
import { evaluateFormula, parseFormula } from '../src/data/formula.ts';
import { fromSI, toSI } from '../src/data/units.ts';
import { ark, dataset } from './outils.ts';

const value = (text: string, variables: Record<string, number> = {}): number => evaluateFormula(parseFormula(text), {
  parameter: (id) => ark.parameters.number(id), variable: (name) => { if (!(name in variables)) throw new Error(name); return variables[name]; },
});

describe('évaluateur', () => {
  it.each([
    ['1 + 2 * 3', 7], ['(1 + 2) * 3', 9], ['-2**2', -4], ['2**-1', 0.5], ['2**3**2', 512], ['-2 - -3', 1], ['8 / 4 / 2', 1], ['10 - 4 - 3', 3],
    ['1e3 + .5', 1000.5], ['2e-3', 0.002], ['sqrt(16) + abs(-2)', 6], ['min(3, 1, 2) + max(1, 5)', 6], ['log(exp(2))', 2], ['log10(1000)', 3],
    ['atan(1) * 4 / pi', 1], ['an / 86400', 365.25], ['{corps.rayon} / 1000', 5],
  ])('%s = %d', (text, expected) => expect(value(text)).toBeCloseTo(expected, 12));
  it('lit des variables nues et liste ce dont une formule dépend', () => {
    const formula = parseFormula('{corps.vitesse_angulaire}**2 * r + {corps.rayon} * 0 + {corps.rayon} * 0');
    expect(formula.parameters).toEqual(['corps.vitesse_angulaire', 'corps.rayon']);
    expect(formula.variables).toEqual(['r']);
    expect(value('{corps.vitesse_angulaire}**2 * r', { r: 5000 })).toBeCloseTo(9.68, 2);
  });
  it.each(['1 +', '(1', '1 2', 'sqrt()', 'sqrt(1, 2)', 'eval(1)', 'sqrt', '1 ; 2', '', 'a.b', '2 ** '])('refuse « %s »', (text) => expect(() => parseFormula(text)).toThrow());
  it.each(['1 / 0', 'sqrt(-1)', 'log(0)', 'inconnu', '{nulle.part}'])('ne rend pas de valeur pour « %s »', (text) => expect(() => value(text)).toThrow());
});

describe('unités', () => {
  it('fait l\'aller et retour', () => { for (const [v, unit] of [[15, '°C'], [30, '°'], [380, 'Gt'], [1, 'g0']] as const) expect(fromSI(toSI(v, unit), unit)).toBeCloseTo(v, 10); });
  it('refuse une unité inconnue', () => expect(() => toSI(1, 'coudée')).toThrow());
});

describe('formules de la documentation', () => {
  const withFormula = Object.entries(dataset.parameters).filter(([, p]) => p.formula);
  // Le nombre exact change quand la documentation évolue : on vérifie seulement qu'elles ont bien été lues.
  it('sont lues', () => expect(withFormula.length).toBeGreaterThan(400));
  it('redonnent toutes leur valeur', () => {
    const wrong = withFormula.filter(([id, p]) => {
      const result = fromSI(value(p.formula!), p.unit), low = fromSI(p.value as number, p.unit), high = p.max === undefined ? low : fromSI(p.max, p.unit);
      const margin = (p.tolerance ?? 0.05) * Math.max(Math.abs(low), Math.abs(high));
      return p.confidence === 'deduit' && (result < Math.min(low, high) - margin || result > Math.max(low, high) + margin) ? [id] : false;
    }).map(([id]) => id);
    expect(wrong).toEqual([]);
  });
});

describe('recalcul', () => {
  it('ne touche que ce qui dépend de la valeur modifiée', () => {
    const changed = ark.parameters.with({ 'corps.rayon': 6000 });
    expect(changed.number('corps.circonference')).toBeCloseTo(2 * Math.PI * 6000, 6);
    expect(changed.number('ocean.rayon_surface')).toBe(5925);
    // Valeur arrondie de l'auteur, sans rapport avec le rayon : inchangée, même si sa formule en diffère un peu.
    expect(changed.number('bouclier_carburant.part_consommee_a3')).toBe(ark.parameters.number('bouclier_carburant.part_consommee_a3'));
    expect(changed.changed.has('moyeu.longueur')).toBe(false);
  });
  it('est reproductible, et s\'enchaîne', () => {
    const once = ark.parameters.with({ 'corps.rayon': 6000, 'corps.longueur': 12000 }), twice = ark.parameters.with({ 'corps.longueur': 12000 }).with({ 'corps.rayon': 6000 });
    for (const id of once.ids()) if (typeof once.entry(id).value === 'number') expect(twice.number(id), id).toBe(once.number(id));
  });
  it('se termine quand des grandeurs se définissent l\'une par l\'autre', () => {
    const changed = ark.parameters.with({ 'bouclier_carburant.masse': 200e12 });
    expect(changed.number('arche.masse_depart')).toBeCloseTo(220e12, -9);
  });
  it('refuse un identifiant inconnu ou non numérique', () => {
    expect(() => ark.parameters.with({ 'nulle.part': 1 })).toThrow();
    expect(() => ark.parameters.number('corps.forme')).toThrow();
    expect(() => createParameters({}).number('corps.rayon')).toThrow();
  });
});

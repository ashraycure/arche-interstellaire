// Matières : réglages de representation/matieres/, motifs complétés d'après les paramètres de l'arche.
import type { Material, Materials, Pattern, PatternValue } from '../app/contracts.ts';
import type { MaterialSettings, PatternSetting } from '../data/content.ts';
import { evaluateFormula, parseFormula } from '../data/formula.ts';
import type { Parameters } from '../data/parameters.ts';
import { hexToLinear } from './math.ts';

/** Un motif ne connaît que des formules de paramètres : il suit ainsi l'arche quand une cote change. */
export function createMaterials(settings: readonly MaterialSettings[], parameters: Parameters): Materials {
  const value = (written: number | { readonly formula: string }): number => (typeof written === 'number' ? written : evaluateFormula(parseFormula(written.formula), { parameter: parameters.number }));
  const resolve = (setting: PatternSetting): PatternValue => {
    if (typeof setting !== 'object') return setting;
    if ('formula' in setting) return value(setting);
    if ('color' in setting) return hexToLinear(setting.color);
    if (!('size' in setting)) return setting.map(value);
    // Un nombre entier de périodes sur l'étendue : le motif s'y referme, ou finit au bord.
    const extent = value(setting.extent);
    return extent / Math.round(extent / value(setting.size));
  };
  const complete = (pattern: NonNullable<MaterialSettings['pattern']>): Pattern => ({ type: pattern.type, ...Object.fromEntries(Object.entries(pattern.settings).map(([name, setting]) => [name, resolve(setting)])) });
  return Object.fromEntries(settings.map((m): [string, Material] => [m.id, { ...m, colorLinear: hexToLinear(m.color), pattern: m.pattern && complete(m.pattern) }]));
}

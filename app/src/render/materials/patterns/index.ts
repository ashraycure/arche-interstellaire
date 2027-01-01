// Registre des motifs : une ligne par fichier. Rien d'autre n'est à toucher pour en ajouter un.
import type { AnyPattern } from './pattern.ts';
import { grain } from './grain.ts';
import { grating } from './grating.ts';
import { hexagons } from './hexagons.ts';
import { ridges } from './ridges.ts';

export const PATTERNS: readonly AnyPattern[] = [
  grain,
  grating,
  hexagons,
  ridges,
];

export const patternOf = (type: string): AnyPattern => {
  const found = PATTERNS.find((p) => p.type === type);
  if (!found) throw new Error(`motif inconnu : ${type}`);
  return found;
};
export type { AnyPattern } from './pattern.ts';

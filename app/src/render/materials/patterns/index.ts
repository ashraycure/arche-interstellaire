// Registre des motifs : une ligne par fichier. Rien d'autre n'est à toucher pour en ajouter un.
import type { AnyPattern } from './pattern.ts';
import { grain } from './grain.ts';
import { grating } from './grating.ts';
import { hexagons } from './hexagons.ts';
import { incandescent } from './incandescent.ts';
import { net } from './net.ts';
import { hexJoints } from './hex-joints.ts';
import { ice } from './ice.ts';
import { panels } from './panels.ts';
import { ridges } from './ridges.ts';
import { veil } from './veil.ts';
import { strands } from './strands.ts';
import { streaks } from './streaks.ts';
import { winding } from './winding.ts';

export const PATTERNS: readonly AnyPattern[] = [
  grain,
  grating,
  hexagons,
  incandescent,
  net,
  hexJoints,
  ice,
  panels,
  ridges,
  veil,
  strands,
  streaks,
  winding,
];

export const patternOf = (type: string): AnyPattern => {
  const found = PATTERNS.find((p) => p.type === type);
  if (!found) throw new Error(`motif inconnu : ${type}`);
  return found;
};
export type { AnyPattern } from './pattern.ts';

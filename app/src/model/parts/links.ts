// Ce qui relie l'arche au dehors : quais, navettes, station, émetteur. Groupe « liaisons ». Rien pour l'instant.
import type { Part } from '../../app/contracts.ts';
import type { PartMaker, Workshop } from './part.ts';

export function linkParts(_workshop: Workshop, _make: PartMaker): Part[] {
  return [];
}

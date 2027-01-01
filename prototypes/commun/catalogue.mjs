// Ce que le comparatif parcourt : candidats, modes de rendu, passages (scène et options), vues fixes, trajets.
// Les vues et les trajets se lisent dans scene.json, seule source ; ici ne sont fixés que les passages du brief 2.1.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const COMMON = dirname(fileURLToPath(import.meta.url));
export const PROTOTYPES = dirname(COMMON);

export const CANDIDATES = [
  { id: 'three', name: 'three.js' },
  { id: 'babylon', name: 'Babylon.js' },
  { id: 'playcanvas', name: 'PlayCanvas' },
];

export const BACKENDS = [
  { id: 'webgl2', name: 'WebGL 2' },
  { id: 'webgpu', name: 'WebGPU' },
];

export const PASSES = [
  { id: 'exterieur', name: 'Extérieur', query: { scene: 'exterieur' } },
  { id: 'interieur', name: 'Intérieur', query: { scene: 'interieur' } },
  { id: 'ocean', name: 'Océan', query: { scene: 'interieur', ocean: '1' } },
  { id: 'vegetation-A', name: 'Végétation A (une case)', query: { scene: 'interieur', vegetation: 'A' } },
  { id: 'vegetation-B', name: 'Végétation B (deux couronnes)', query: { scene: 'interieur', vegetation: 'B' } },
  { id: 'vegetation-C', name: 'Végétation C (toutes les terres)', query: { scene: 'interieur', vegetation: 'C' } },
];

/** Dossier servi pour un candidat : sa construction, ou la page factice qui sert à éprouver les outils. */
export function candidateFolder(id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`identifiant de candidat invalide : ${id}`);
  return id === 'factice' ? join(COMMON, 'factice') : join(PROTOTYPES, id, 'dist');
}

export const isBuilt = (id) => existsSync(join(candidateFolder(id), 'index.html'));

export function pageQuery(pass, backend, extra = {}) {
  return new URLSearchParams({ ...pass.query, backend, ...extra }).toString();
}

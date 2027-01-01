// Ce que la distance décide pour une pièce : si elle est à portée, et lequel de ses niveaux de détail sert. Sans le moteur. Dans les deux cas
// on ne revient en arrière qu'avec une marge : une caméra posée sur un seuil ne fait rien clignoter.
import type { MeshLevel } from '../app/contracts.ts';

/** `near` : la réponse précédente. `margin` : part de la portée à dépasser pour en sortir. */
export const withinReach = (distance: number, reach: number, near: boolean, margin: number): boolean => distance < (near ? reach * (1 + margin) : reach);

/** Rang du niveau à employer à cette distance, en partant de `current`. */
export function pickLevel(levels: readonly MeshLevel[], current: number, distance: number, margin: number): number {
  let k = Math.min(current, levels.length - 1);
  while (k + 1 < levels.length && distance >= levels[k + 1].from * (1 + margin)) k++;
  while (k > 0 && distance < levels[k].from) k--;
  return k;
}

/** Niveaux mis bout à bout dans les mêmes tampons : passer de l'un à l'autre ne change que la plage d'indices à dessiner. */
export interface JoinedLevels {
  readonly positions: Float32Array; readonly normals: Float32Array; readonly uvs: Float32Array; readonly colors: Float32Array | null;
  readonly indices: Uint16Array | Uint32Array; readonly vertexCount: number;
  /** Premier indice de chaque niveau. */
  readonly starts: readonly number[];
}
const MAX_SHORT_INDEX = 65535;
/** `reuse` : résultat précédent, déjà envoyé à la carte. Ses tableaux sont récrits si rien n'a changé de taille ; celui des indices n'est neuf que s'il diffère. */
export function joinLevels(levels: readonly MeshLevel[], reuse: JoinedLevels | null = null): JoinedLevels {
  const meshes = levels.map((l) => l.mesh), vertexCount = meshes.reduce((n, m) => n + m.vertexCount, 0), total = meshes.reduce((n, m) => n + m.indices.length, 0);
  const again = reuse?.vertexCount === vertexCount ? reuse : null, room = (old: Float32Array | null | undefined, size: number): Float32Array => old ?? new Float32Array(size * vertexCount);
  const colored = meshes.some((m) => m.colors) && meshes.every((m) => m.colors || !m.vertexCount);
  const positions = room(again?.positions, 3), normals = room(again?.normals, 3), uvs = room(again?.uvs, 2), colors = colored ? room(again?.colors, 3) : null;
  let indices = again?.indices.length === total ? again.indices : null, fresh = false;
  const starts: number[] = [];
  let first = 0, at = 0;
  for (const mesh of meshes) {
    positions.set(mesh.positions, 3 * first); normals.set(mesh.normals, 3 * first); uvs.set(mesh.uvs, 2 * first);
    if (colors && mesh.colors) colors.set(mesh.colors, 3 * first);
    starts.push(at);
    for (let i = 0; i < mesh.indices.length; i++, at++) {
      const value = mesh.indices[i] + first;
      if (!fresh && indices?.[at] !== value) { const made: Uint16Array | Uint32Array = vertexCount > MAX_SHORT_INDEX ? new Uint32Array(total) : new Uint16Array(total); if (indices) made.set(indices); indices = made; fresh = true; }
      indices![at] = value;
    }
    first += mesh.vertexCount;
  }
  return { positions, normals, uvs, colors, indices: indices ?? new Uint16Array(0), vertexCount, starts };
}

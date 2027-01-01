// Fond d'étoiles : des points tirés au hasard, toujours les mêmes, immobiles dans le référentiel fixe. Il ne sert qu'à rendre lisibles
// la rotation du corps et les mouvements de caméra ; ce n'est pas le ciel que l'on verrait de l'arche.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import type { Material } from '@babylonjs/core/Materials/material.js';
import type { Scene } from '@babylonjs/core/scene.js';
import { createRandom } from '../model/index.ts';

const SEED = 20270101;
/** Une étoile sur cent dépasse cet éclat ; il double quand leur nombre est divisé par 2,8 (sources réparties dans l'espace). */
const BRIGHT = 0.9, SLOPE = 1 / 1.5, FAINTEST = 0.02;
/** Rouge et bleu relatifs des étoiles les plus chaudes et les plus froides. */
const WARMEST = [1, 0.82, 0.62] as const, COOLEST = [0.74, 0.86, 1] as const;
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;

/** Un carré par étoile : sommets sur la direction, coins dans les coordonnées de texture, éclat dans la couleur. Le matériau leur donne leur taille. */
export function createStars(scene: Scene, material: Material, count: number, brightness: number): Mesh {
  const random = createRandom(SEED), directions = new Float32Array(12 * count), corners = new Float32Array(8 * count), colors = new Float32Array(12 * count), indices = new Uint32Array(6 * count);
  for (let i = 0; i < count; i++) {
    const x = 2 * random() - 1, a = 2 * Math.PI * random(), ring = Math.sqrt(1 - x * x), direction = [x, ring * Math.cos(a), ring * Math.sin(a)];
    const power = brightness * Math.max(FAINTEST, Math.min(2, BRIGHT * (100 * Math.max(random(), 1e-6)) ** -SLOPE)), warmth = random();
    for (let k = 0; k < 4; k++) for (let c = 0; c < 3; c++) {
      directions[12 * i + 3 * k + c] = direction[c];
      colors[12 * i + 3 * k + c] = power * (WARMEST[c] * warmth + COOLEST[c] * (1 - warmth));
      if (c < 2) corners[8 * i + 2 * k + c] = CORNERS[k][c];
    }
    indices.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3], 6 * i);
  }
  const mesh = new Mesh('etoiles', scene), engine = scene.getEngine();
  for (const [kind, data, size] of [[VertexBuffer.PositionKind, directions, 3], [VertexBuffer.UVKind, corners, 2], [VertexBuffer.ColorKind, colors, 3]] as const) mesh.setVerticesBuffer(new VertexBuffer(engine, data, kind, false, false, size));
  mesh.setIndices(indices, 4 * count);
  mesh.material = material;
  mesh.isPickable = false; mesh.alwaysSelectAsActiveMesh = true; mesh.doNotSyncBoundingInfo = true;
  mesh.freezeWorldMatrix();
  return mesh;
}

// Pièces du socle → maillages à instances légères (thinInstances), sous un même nœud racine : le corps de l'arche.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import '@babylonjs/core/Meshes/thinInstanceMesh.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import { instanceMatrix, rotateByQuaternion } from '../../commun/index.mjs';
import { fillGeometry, sphereVisible } from '../../babylon/src/parts.js';

/** Pièces qui portent une ombre, comme dans le prototype de référence. */
const CASTERS = new Set(['ground', 'border', 'relief', 'building', 'person', 'target']);

export function createThinPart(scene, root, part, material, { white = false } = {}) {
  const { instances, mesh: source } = part, { count } = instances;
  const mesh = new Mesh(part.id, scene);
  const plain = white || !source.colors;
  fillGeometry(mesh, { ...source, colors: plain ? new Float32Array(source.vertexCount * 3).fill(1) : source.colors });
  mesh.parent = root;
  mesh.material = material;
  mesh.isPickable = false;
  mesh.alwaysSelectAsActiveMesh = true; // le tri est fait ici, instance par instance
  mesh.doNotSyncBoundingInfo = true;

  const matrices = new Float32Array(16 * count), colors = new Float32Array(4 * count).fill(1), spheres = [];
  for (let i = 0; i < count; i++) {
    instanceMatrix(instances, i, [0, 0, 0], matrices, 16 * i);
    if (instances.colors && !white) colors.set(instances.colors.subarray(3 * i, 3 * i + 3), 4 * i);
    const s = instances.scales.subarray(3 * i, 3 * i + 3), c = source.bounds.center;
    const center = rotateByQuaternion([c[0] * s[0], c[1] * s[1], c[2] * s[2]], instances.quaternions.subarray(4 * i, 4 * i + 4));
    spheres.push([0, 1, 2].map((a) => instances.anchors[3 * i + a] + center[a]).concat(source.bounds.radius * Math.max(...s)));
  }
  const shownMatrices = matrices.slice(), shownColors = colors.slice();
  mesh.thinInstanceSetBuffer('matrix', shownMatrices, 16, false);
  mesh.thinInstanceSetBuffer(VertexBuffer.ColorInstanceKind, shownColors, 4, false);
  let shown = Array.from({ length: count }, (_, i) => i), wanted = [];

  return {
    mesh, part, caster: CASTERS.has(part.material),
    /** Garde les instances visibles ou qui portent une ombre ; ne renvoie les tampons que si la liste change. Positions dans le repère du corps. */
    select(eye, planes, shadowCenter, shadowReach, all) {
      let visible = false, casting = false;
      wanted.length = 0;
      for (let i = 0; i < count; i++) {
        const [x, y, z, r] = spheres[i];
        const seen = all || sphereVisible(planes, x - eye[0], y - eye[1], z - eye[2], r);
        const casts = this.caster && (all || Math.hypot(x - shadowCenter[0], y - shadowCenter[1], z - shadowCenter[2]) < shadowReach + r);
        if (seen || casts) wanted.push(i);
        visible ||= seen; casting ||= casts;
      }
      if (wanted.length && (wanted.length !== shown.length || wanted.some((v, k) => v !== shown[k]))) {
        wanted.forEach((i, k) => { shownMatrices.set(matrices.subarray(16 * i, 16 * i + 16), 16 * k); shownColors.set(colors.subarray(4 * i, 4 * i + 4), 4 * k); });
        mesh.thinInstanceCount = wanted.length;
        mesh.thinInstanceBufferUpdated('matrix');
        mesh.thinInstanceBufferUpdated(VertexBuffer.ColorInstanceKind);
        [shown, wanted] = [wanted, shown];
      }
      return { visible, casting };
    },
  };
}

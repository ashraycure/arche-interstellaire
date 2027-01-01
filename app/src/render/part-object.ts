// Une pièce du modèle → un maillage du moteur et ses exemplaires, dessinés d'un seul appel. Aucune règle sur l'arche ici.
import { Mesh as EngineMesh } from '@babylonjs/core/Meshes/mesh.js';
import '@babylonjs/core/Meshes/thinInstanceMesh.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import type { ArkState, Instances, Material, Mesh, Part, QualityLevel } from '../app/contracts.ts';
import { instanceMatrix } from '../model/index.ts';
import { SURFACE, TINT } from './materials/index.ts';

/** Un triangle nul : un maillage vide garde ainsi son programme compilé, prêt pour le jour où il se remplit. */
const NOTHING: Pick<Mesh, 'positions' | 'normals' | 'uvs' | 'indices' | 'vertexCount'> = {
  positions: new Float32Array(9), normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), uvs: new Float32Array(6), indices: new Uint16Array([0, 1, 2]), vertexCount: 3,
};

const sameIndices = (a: ArrayLike<number> | null, b: ArrayLike<number>): boolean => {
  if (a === b) return true;
  if (!a || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
};

export class PartObject {
  readonly part: Part;
  readonly node: EngineMesh;
  readonly material: Material;
  /** Pièce de l'arche, que la paroi peut cacher ; fausse pour les plaques des contrôles, posées n'importe où. */
  readonly enclosed: boolean;
  /** Dernier maillage et derniers exemplaires du modèle : désignation à la souris. */
  source!: Mesh;
  instances!: Instances;
  /** Sphère qui entoure tous les exemplaires, dans le référentiel de la pièce. */
  readonly center: [number, number, number] = [0, 0, 0];
  radius = 0;
  private readonly plain: boolean;
  private matrices = new Float32Array(0);
  private tints = new Float32Array(0);
  private surfaces = new Float32Array(0);
  private indices: ArrayLike<number> | null = null;
  private vertexCount = -1;
  private instanceCount = -1;
  private spheres = new Float64Array(0);

  constructor(part: Part, material: Material, scene: Scene, parent: TransformNode | null, state: ArkState, level: QualityLevel, plain: boolean, enclosed: boolean) {
    this.enclosed = enclosed;
    this.part = part; this.material = material; this.plain = plain;
    this.node = new EngineMesh(part.id, scene);
    this.node.parent = parent;
    this.node.isPickable = false; // désignation : picking.ts
    this.node.alwaysSelectAsActiveMesh = true; // le tri par la caméra est fait dans viewer.ts
    this.node.doNotSyncBoundingInfo = true;
    if (!parent) this.node.freezeWorldMatrix();
    this.updateShape(state, level);
    this.updatePlacement(state);
  }

  /** Rien à dessiner : maillage vide, ou aucun exemplaire. */
  get empty(): boolean { return this.source.triangleCount === 0 || this.instances.count === 0; }

  updateShape(state: ArkState, level: QualityLevel): void {
    // La forme précédente a déjà été envoyée : le modèle peut réécrire ses tableaux.
    const mesh = this.part.shape(state, level, this.source)[0].mesh;
    if (mesh === this.source) return;
    this.source = mesh;
    const { positions, normals, uvs, indices, vertexCount } = mesh.triangleCount ? mesh : NOTHING, { node } = this;
    if (vertexCount === this.vertexCount) {
      // Même découpage : les tampons gardent leur taille, seules les valeurs changent.
      node.updateVerticesData(VertexBuffer.PositionKind, positions);
      node.updateVerticesData(VertexBuffer.NormalKind, normals);
      node.updateVerticesData(VertexBuffer.UVKind, uvs);
    } else {
      const engine = node.getScene().getEngine(), updatable = this.part.dependsOn.shape.length > 0;
      const set = (kind: string, data: Float32Array, size: number): void => { node.setVerticesBuffer(new VertexBuffer(engine, data, kind, updatable, false, size)); };
      set(VertexBuffer.PositionKind, positions, 3);
      set(VertexBuffer.NormalKind, normals, 3);
      set(VertexBuffer.UVKind, uvs, 2);
      if (mesh.colors && !this.plain) set(VertexBuffer.ColorKind, mesh.colors, 3);
      this.vertexCount = vertexCount;
      this.indices = null;
    }
    if (!sameIndices(this.indices, indices)) { node.setIndices(indices, vertexCount); this.indices = indices; }
    if (this.instances) this.updateBounds();
  }

  updatePlacement(state: ArkState): void {
    const instances = this.part.placement(state, this.instances), { count } = instances, { node } = this;
    // Un simple déplacement ne touche que les matrices : couleurs et matières restent celles déjà envoyées.
    const moved = this.instanceCount === count && !instances.colors;
    this.instanceCount = count;
    this.instances = instances;
    if (count > this.matrices.length / 16 || !this.matrices.length) {
      const room = Math.max(1, count), dynamic = this.part.dependsOn.placement.length > 0;
      this.matrices = new Float32Array(16 * room); this.tints = new Float32Array(4 * room); this.surfaces = new Float32Array(4 * room);
      this.fill();
      node.thinInstanceSetBuffer('matrix', this.matrices, 16, !dynamic);
      node.thinInstanceSetBuffer(TINT, this.tints, 4, !dynamic);
      node.thinInstanceSetBuffer(SURFACE, this.surfaces, 4, !dynamic);
      node.thinInstanceCount = room;
    } else if (moved) {
      for (let i = 0; i < count; i++) instanceMatrix(instances, i, undefined, this.matrices, 16 * i);
      node.thinInstanceBufferUpdated('matrix');
    } else {
      this.fill();
      node.thinInstanceCount = Math.max(1, count);
      for (const kind of ['matrix', TINT, SURFACE]) node.thinInstanceBufferUpdated(kind);
    }
    this.updateBounds();
  }

  private fill(): void {
    const { instances, material, plain, part, tints, surfaces } = this, { count, colors } = instances, c = material.colorLinear;
    const lit = plain && material.emissive === 0;
    for (let i = 0; i < count; i++) {
      instanceMatrix(instances, i, undefined, this.matrices, 16 * i);
      for (let a = 0; a < 3; a++) tints[4 * i + a] = lit ? 1 : c[a] * (colors ? colors[3 * i + a] : 1);
      tints[4 * i + 3] = material.opacity;
      surfaces[4 * i] = material.roughness;
      surfaces[4 * i + 1] = lit ? 0 : material.metalness;
      surfaces[4 * i + 2] = material.emissive;
      surfaces[4 * i + 3] = part.thin?.radius ?? 0;
    }
  }

  /** Rappelée à chaque image quand des exemplaires bougent : pas de tableau par exemplaire. */
  private updateBounds(): void {
    const { instances, source, center } = this, [cx, cy, cz] = source.bounds.center, { radius } = source.bounds, { count, anchors, quaternions: q, scales: s } = instances;
    if (this.spheres.length < 4 * count) this.spheres = new Float64Array(4 * count);
    const { spheres } = this;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < count; i++) {
      const vx = cx * s[3 * i], vy = cy * s[3 * i + 1], vz = cz * s[3 * i + 2], a = q[4 * i], b = q[4 * i + 1], c = q[4 * i + 2], w = q[4 * i + 3];
      const tx = 2 * (b * vz - c * vy), ty = 2 * (c * vx - a * vz), tz = 2 * (a * vy - b * vx);
      const x = anchors[3 * i] + vx + w * tx + b * tz - c * ty, y = anchors[3 * i + 1] + vy + w * ty + c * tx - a * tz, z = anchors[3 * i + 2] + vz + w * tz + a * ty - b * tx;
      const r = radius * Math.max(s[3 * i], s[3 * i + 1], s[3 * i + 2]);
      spheres[4 * i] = x; spheres[4 * i + 1] = y; spheres[4 * i + 2] = z; spheres[4 * i + 3] = r;
      x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); z0 = Math.min(z0, z - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); z1 = Math.max(z1, z + r);
    }
    center[0] = count ? (x0 + x1) / 2 : 0; center[1] = count ? (y0 + y1) / 2 : 0; center[2] = count ? (z0 + z1) / 2 : 0;
    let reach = 0;
    for (let i = 0; i < 4 * count; i += 4) reach = Math.max(reach, Math.sqrt((spheres[i] - center[0]) ** 2 + (spheres[i + 1] - center[1]) ** 2 + (spheres[i + 2] - center[2]) ** 2) + spheres[i + 3]);
    this.radius = reach;
  }

  dispose(): void { this.node.dispose(false, false); }
}

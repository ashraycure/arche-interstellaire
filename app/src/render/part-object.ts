// Une pièce du modèle → un maillage du moteur et ses exemplaires, dessinés d'un seul appel. Aucune règle sur l'arche ici.
import { Mesh as EngineMesh } from '@babylonjs/core/Meshes/mesh.js';
import '@babylonjs/core/Meshes/thinInstanceMesh.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import type { ArkState, Instances, Material, Mesh, MeshLevel, Part, QualityLevel } from '../app/contracts.ts';
import { instanceMatrix } from '../model/index.ts';
import { instanceSpheres } from './bounds.ts';
import { joinLevels, pickLevel, withinReach, type JoinedLevels } from './levels.ts';
import { MARK, REACH, SURFACE, TINT } from './materials/index.ts';
import { isIntangible } from './picking.ts';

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

/** Toute la pièce. */
export const ALL: unique symbol = Symbol('toute la pièce');
/** Ce qu'une pièce montre en avant : tout, un exemplaire, plusieurs, ou rien. */
export type Marked = typeof ALL | string | ReadonlySet<string> | null;
/** Deux places d'un même exemplaire, en mètres. */
const SAME_PLACE = 0.5;

export class PartObject {
  readonly part: Part;
  readonly node: EngineMesh;
  readonly material: Material;
  /** Pièce de l'arche, que la paroi peut cacher ; fausse pour les plaques des contrôles, posées n'importe où. */
  readonly enclosed: boolean;
  /** Une lueur, qui ne se désigne pas, ne se met pas en avant et ne cache rien. */
  readonly intangible: boolean;
  /** La distance décide si elle se dessine, ou sous quelle forme : voir `approach`. */
  readonly graded: boolean;
  /** Maillage du niveau en cours et derniers exemplaires du modèle : désignation à la souris. */
  source!: Mesh;
  instances!: Instances;
  /** Sphère qui entoure tous les exemplaires, dans le référentiel de la pièce. */
  readonly center: [number, number, number] = [0, 0, 0];
  radius = 0;
  /** Sphère de chaque exemplaire : centre et rayon. */
  spheres: Float64Array = new Float64Array(0);
  /** Exemplaires mis en avant : voir `mark`. */
  private marked: Marked = null;
  /** Le seul exemplaire mis en avant, ou -1 ; et sa place, pour une pièce suiveuse dont les noms changent de place avec la caméra. */
  markIndex = -1;
  private readonly markSpot = new Float64Array(3);
  private levels: readonly MeshLevel[] | undefined;
  /** Niveau en cours ; tous les niveaux dans les mêmes tampons, s'il y en a plusieurs. */
  private level = 0;
  private joined: JoinedLevels | null = null;
  /** Bornes de tous les niveaux réunis : la sphère de la pièce ne dépend pas du niveau en cours. */
  private extent!: Pick<Mesh, 'bounds'>;
  private near: boolean;
  private readonly margin: number;
  /** Pièce suiveuse : œil de son dernier placement. Infini tant qu'elle n'en a pas reçu. */
  private readonly eye = new Float64Array(3).fill(Infinity);
  /** Point d'où partent les matrices des exemplaires. Près d'eux pour une pièce vue de près : en simple précision, des mètres comptés depuis le centre de l'arche trembleraient. */
  private readonly local: boolean;
  private readonly origin: [number, number, number] = [0, 0, 0];
  private readonly plain: boolean;
  private matrices = new Float32Array(0);
  private tints = new Float32Array(0);
  private surfaces = new Float32Array(0);
  private indices: ArrayLike<number> | null = null;
  private vertexCount = -1;
  private instanceCount = -1;

  /** `margin` : voir levels.ts. */
  constructor(part: Part, material: Material, scene: Scene, parent: TransformNode | null, state: ArkState, level: QualityLevel, plain: boolean, enclosed: boolean, margin: number) {
    this.enclosed = enclosed; this.margin = margin; this.intangible = isIntangible(material);
    this.near = part.reach === undefined;
    this.local = part.reach !== undefined || part.follows !== undefined;
    this.part = part; this.material = material; this.plain = plain;
    this.node = new EngineMesh(part.id, scene);
    this.node.parent = parent;
    this.node.isPickable = false; // désignation : picking.ts
    this.node.alwaysSelectAsActiveMesh = true; // le tri par la caméra est fait dans viewer.ts
    this.node.doNotSyncBoundingInfo = true;
    // Opaque de près, une pièce qui se fond se dessine avant les autres transparents : sinon elle recouvrirait un câble qui passe devant elle.
    if (part.fades && !part.thin && material.opacity === 1) this.node.alphaIndex = 0;
    if (!parent) this.node.freezeWorldMatrix();
    this.updateShape(state, level);
    this.updatePlacement(state);
    this.graded = part.reach !== undefined || this.levels!.length > 1;
  }

  /** Rien à dessiner : maillage vide, ou aucun exemplaire. */
  get vacant(): boolean { return this.source.triangleCount === 0 || this.instances.count === 0; }
  /** Absente de l'image : rien à dessiner, ou hors de portée. */
  get empty(): boolean { return !this.near || this.vacant; }

  /**
   * La caméra est à `distance` mètres de la sphère de la pièce : choisit le niveau de détail, et dit si la pièce est à portée. Rien n'est créé
   * ni envoyé : tous les niveaux sont dans les mêmes tampons.
   */
  approach(distance: number): boolean {
    const { part: { reach }, levels, margin } = this;
    this.near = reach === undefined || withinReach(distance, reach, this.near, margin);
    if (this.near && levels!.length > 1) { const level = pickLevel(levels!, this.level, distance, margin); if (level !== this.level) this.showLevel(level); }
    return this.near;
  }
  private showLevel(level: number): void {
    const { mesh } = this.levels![level], { subMeshes: [range] } = this.node;
    this.level = level; this.source = mesh;
    range.indexStart = this.joined!.starts[level]; range.indexCount = mesh.indices.length;
  }

  /** Pièce suiveuse : la replace si l'œil, dans son référentiel, a bougé de plus que son pas. */
  follow(eye: Float64Array, state: ArkState): void {
    const { eye: last } = this;
    if (Math.hypot(eye[0] - last[0], eye[1] - last[1], eye[2] - last[2]) <= this.part.follows!.step) return;
    last[0] = eye[0]; last[1] = eye[1]; last[2] = eye[2];
    this.updatePlacement(state);
  }

  updateShape(state: ArkState, level: QualityLevel): void {
    // La forme précédente a déjà été envoyée : le modèle peut réécrire ses tableaux.
    const levels = this.part.shape(state, level, this.levels);
    if (levels === this.levels) return;
    this.levels = levels;
    const several = levels.length > 1, joined = this.joined = several ? joinLevels(levels, this.joined) : null, mesh = this.source = levels[this.level].mesh;
    this.extent = several ? { bounds: union(levels) } : mesh;

    const { positions, normals, uvs, indices, vertexCount } = (joined ? joined.indices.length : mesh.triangleCount) ? joined ?? mesh : NOTHING, { node } = this, colors = joined ? joined.colors : mesh.colors;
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
      if (colors && !this.plain) set(VertexBuffer.ColorKind, colors, 3);
      this.vertexCount = vertexCount;
      this.indices = null;
    }
    if (!sameIndices(this.indices, indices)) { node.setIndices(indices, vertexCount); this.indices = indices; }
    if (several) this.showLevel(this.level); // `setIndices` a remis la plage entière
    if (this.instances) this.updateBounds();
  }

  updatePlacement(state: ArkState): void {
    const { part: { follows }, eye, local, origin } = this, instances = this.part.placement(state, this.instances, follows && eye[0] !== Infinity ? eye : undefined), { count } = instances, { node } = this;
    if (local && count) {
      const { anchors } = instances;
      if (anchors[0] !== origin[0] || anchors[1] !== origin[1] || anchors[2] !== origin[2]) {
        origin[0] = anchors[0]; origin[1] = anchors[1]; origin[2] = anchors[2];
        node.position.set(origin[0], origin[1], origin[2]);
        if (node.parent) node.computeWorldMatrix(true); else node.freezeWorldMatrix();
      }
    }
    // Un simple déplacement ne touche que les matrices : couleurs et matières restent celles déjà envoyées.
    const moved = (this.instanceCount === count || follows !== undefined) && !instances.colors;
    this.instanceCount = count;
    this.instances = instances;
    if (count > this.matrices.length / 16 || !this.matrices.length) {
      // Une pièce suiveuse réserve d'emblée toute sa place : plus rien ne se crée ensuite.
      const room = Math.max(1, follows ? instances.ids.length : count), dynamic = this.part.dependsOn.placement.length > 0 || follows !== undefined;
      this.matrices = new Float32Array(16 * room); this.tints = new Float32Array(4 * room); this.surfaces = new Float32Array(4 * room);
      this.fill();
      node.thinInstanceSetBuffer('matrix', this.matrices, 16, !dynamic);
      node.thinInstanceSetBuffer(TINT, this.tints, 4, !dynamic);
      node.thinInstanceSetBuffer(SURFACE, this.surfaces, 4, false); // récrit quand l'élément est mis en avant
      if (this.part.fades) node.thinInstanceSetBuffer(REACH, new Float32Array(room).fill(this.part.reach!), 1, true);
      node.thinInstanceCount = room;
    } else if (moved) {
      if (follows) node.thinInstanceCount = Math.max(1, count); // avant l'envoi, qui s'arrête à ce nombre
      for (let i = 0; i < count; i++) instanceMatrix(instances, i, origin, this.matrices, 16 * i);
      if (count) node.thinInstanceBufferUpdated('matrix');
      if (follows && typeof this.marked === 'string') this.chase();
    } else {
      this.fill();
      node.thinInstanceCount = Math.max(1, count);
      for (const kind of ['matrix', TINT, SURFACE]) node.thinInstanceBufferUpdated(kind);
    }
    this.updateBounds();
  }

  /**
   * Met en avant toute la pièce, certains de ses exemplaires, par leur nom, ou rien. Un nombre change dans un tampon : aucun programme à
   * recompiler, rien à faire aux images suivantes.
   */
  mark(marked: Marked): void {
    const { instances: { ids, anchors, count }, markSpot } = this;
    if (marked === this.marked && !(this.part.follows && typeof marked === 'string')) return;
    this.marked = marked;
    this.markIndex = typeof marked === 'string' ? ids.indexOf(marked) : -1;
    if (this.markIndex >= count) this.markIndex = -1;
    if (this.markIndex >= 0) for (let k = 0; k < 3; k++) markSpot[k] = anchors[3 * this.markIndex + k];
    this.paint();
  }
  /** La caméra a bougé : retrouve à sa place l'exemplaire mis en avant d'une pièce suiveuse. */
  private chase(): void {
    const { instances: { anchors, count }, markSpot: [x, y, z] } = this;
    let found = -1;
    for (let i = 0; i < count && found < 0; i++) if (Math.hypot(anchors[3 * i] - x, anchors[3 * i + 1] - y, anchors[3 * i + 2] - z) < SAME_PLACE) found = i;
    if (found !== this.markIndex) { this.markIndex = found; this.paint(); }
  }
  private paint(): void {
    const { surfaces } = this, base = this.metalness;
    for (let i = 0; i < surfaces.length / 4; i++) surfaces[4 * i + 1] = base + (this.isMarked(i) ? MARK : 0);
    this.node.thinInstanceBufferUpdated(SURFACE);
  }
  private isMarked(i: number): boolean { const { marked } = this; return marked === ALL || (typeof marked === 'string' ? i === this.markIndex : marked !== null && marked.has(this.instances.ids[i])); }
  private get metalness(): number { const { material } = this; return this.plain && material.emissive === 0 ? 0 : material.metalness; }

  private fill(): void {
    const { instances, material, plain, part, tints, surfaces } = this, { count, colors } = instances, c = material.colorLinear;
    const lit = plain && material.emissive === 0;
    // D'une pièce suiveuse, seules les matrices changeront : toutes ses places reçoivent leur matière.
    for (let i = 0; i < (part.follows ? tints.length / 4 : count); i++) {
      if (i < count) instanceMatrix(instances, i, this.origin, this.matrices, 16 * i);
      for (let a = 0; a < 3; a++) tints[4 * i + a] = lit ? 1 : c[a] * (colors ? colors[3 * i + a] : 1);
      tints[4 * i + 3] = material.opacity;
      surfaces[4 * i] = material.roughness;
      surfaces[4 * i + 1] = this.metalness + (this.isMarked(i) ? MARK : 0);
      surfaces[4 * i + 2] = material.emissive;
      surfaces[4 * i + 3] = part.thin?.radius ?? 0;
    }
  }

  /** Rappelée à chaque image quand des exemplaires bougent : pas de tableau par exemplaire. */
  private updateBounds(): void {
    const { instances, extent, center } = this, { count } = instances, spheres = this.spheres = instanceSpheres(instances, extent, this.spheres);
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < 4 * count; i += 4) {
      const x = spheres[i], y = spheres[i + 1], z = spheres[i + 2], r = spheres[i + 3];
      x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); z0 = Math.min(z0, z - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); z1 = Math.max(z1, z + r);
    }
    center[0] = count ? (x0 + x1) / 2 : 0; center[1] = count ? (y0 + y1) / 2 : 0; center[2] = count ? (z0 + z1) / 2 : 0;
    let reach = 0;
    for (let i = 0; i < 4 * count; i += 4) reach = Math.max(reach, Math.sqrt((spheres[i] - center[0]) ** 2 + (spheres[i + 1] - center[1]) ** 2 + (spheres[i + 2] - center[2]) ** 2) + spheres[i + 3]);
    this.radius = reach;
  }

  dispose(): void { this.node.dispose(false, false); }
}

/** Bornes de tous les niveaux d'une pièce. */
function union(levels: readonly MeshLevel[]): Mesh['bounds'] {
  const all = levels.filter(({ mesh }) => mesh.vertexCount).map(({ mesh }) => mesh.bounds), side = (pick: (...v: number[]) => number, key: 'min' | 'max') => [0, 1, 2].map((k) => (all.length ? pick(...all.map((b) => b[key][k])) : 0)) as unknown as readonly [number, number, number];
  const min = side(Math.min, 'min'), max = side(Math.max, 'max'), center = [0, 1, 2].map((k) => (min[k] + max[k]) / 2) as unknown as readonly [number, number, number];
  return { min, max, center, radius: all.reduce((r, b) => Math.max(r, Math.hypot(...b.center.map((v, k) => v - center[k])) + b.radius), 0) };
}

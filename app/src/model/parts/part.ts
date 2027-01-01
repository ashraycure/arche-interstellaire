// Fabrique des pièces : complète une description, garde les maillages et les exemplaires qui ne dépendent pas de l'état.
import type { ArkState, Frame, Instances, Mesh, MeshLevel, Part, QualityLevel, StateVariable, Vec3 } from '../../app/contracts.ts';
import type { Representation, Tessellation } from '../../data/content.ts';
import { cross, distance, normalize, quaternionFromBasis, sub } from '../math.ts';
import { Builder, createInstances, spreadAround, type InstanceSpec, type Ring } from '../mesh.ts';
import type { Flip } from '../flip.ts';
import type { Geometry } from '../geometry.ts';
import type { Ice } from '../ice.ts';

/** Finesse des maillages à un niveau de qualité. */
export interface Detail {
  /** Nombre de mailles d'un réglage de finesse.yaml, à ce niveau. */
  count(key: Exclude<keyof Tessellation, 'aroundStep'>): number;
  /** Mailles d'un tour complet. */
  readonly around: number;
}

/** Ce que reçoit chaque fabrique de pièces. */
export interface Workshop {
  readonly geometry: Geometry;
  readonly ice: Ice;
  readonly flip: Flip;
  readonly representation: Representation;
  readonly biomeColor: (biome: string) => string | null;
}

interface PartDescription {
  readonly id: string;
  readonly element: string;
  readonly includes?: readonly string[];
  readonly frame: Frame;
  readonly material: string;
  readonly cut?: boolean;
  readonly thin?: { readonly radius: number };
  /** Voir `Part.band`. */
  readonly band?: number;
  /** Remplit le maillage. `on` : variables d'état dont la forme dépend. */
  readonly shape: { readonly on?: readonly StateVariable[]; fill(builder: Builder, detail: Detail, state: ArkState): void };
  /** Exemplaires ; un seul, à l'origine, si absent. */
  readonly placement?: {
    readonly on?: readonly StateVariable[];
    list(state: ArkState): readonly InstanceSpec[];
    /** Donné : `list` ne rend que les exemplaires de référence, répétés autour de l'axe. */
    readonly around?: Ring;
  };
}

export const createDetail = ({ tessellation, quality }: Representation, level: QualityLevel): Detail => {
  const factor = quality.levels[level].detail, scaled = (n: number): number => Math.max(1, Math.round(n * factor));
  return { count: (key) => scaled(tessellation[key]), around: scaled(360 / tessellation.aroundStep) };
};

export type PartMaker = (description: PartDescription) => Part;

export function createPartMaker(representation: Representation): PartMaker {
  return ({ id, element, includes = [], frame, material, cut = false, thin = null, band, shape, placement }) => {
    const settings = representation.materials.find((m) => m.id === material);
    if (!settings) throw new Error(`${id} : matière inconnue « ${material} »`);
    const meshes = new Map<QualityLevel, readonly MeshLevel[]>();
    let instances: Instances | null = null;
    const build = (state: ArkState, level: QualityLevel, reuse?: Mesh): readonly MeshLevel[] => {
      const builder = new Builder();
      shape.fill(builder, createDetail(representation, level), state);
      const mesh: Mesh = builder.build(reuse);
      return [{ mesh, from: 0 }];
    };
    return {
      id, element, includes, frame, material, cut, thin, ...(band !== undefined && { band }),
      dependsOn: {
        shape: shape.on ?? [], placement: placement?.on ?? [],
        material: [...(cut ? ['opening' as const] : []), ...(settings.followsEngines ? ['engines' as const] : [])],
      },
      shape(state, level, reuse) {
        if (shape.on?.length) return build(state, level, reuse);
        let levels = meshes.get(level);
        if (!levels) meshes.set(level, levels = build(state, level));
        return levels;
      },
      placement(state, reuse) {
        const make = (): Instances => {
          if (!placement) return createInstances([{ id }]);
          const list = placement.list(state);
          return placement.around ? spreadAround(list, placement.around, placement.on?.length ? reuse : undefined) : createInstances(list);
        };
        return placement?.on?.length ? make() : (instances ??= make());
      },
    };
  };
}

/** Exemplaire du câble unité (de x = 0 à 1, rayon 1) tendu entre deux points. */
export function cableBetween(id: string, from: Vec3, to: Vec3, radius: number): InstanceSpec {
  const X = normalize(sub(to, from)), Z = normalize(cross(X, Math.abs(X[0]) < 0.99 ? [1, 0, 0] : [0, 1, 0])), Y = cross(Z, X);
  return { id, anchor: from, quaternion: quaternionFromBasis(X, Y, Z), scale: [distance(from, to), radius, radius] };
}
/** Maillage commun à tous les câbles et toutes les tiges. */
export const unitCable = (builder: Builder, detail: Detail): void => builder.tube([0, 0, 0], [1, 0, 0], 1, 1, Math.max(3, detail.count('cableSides')));

/** Anneau de section carrée autour de l'axe, centré à la position x : rayon moyen r, demi-côté h. */
export function squareRing(builder: Builder, x: number, r: number, h: number, around: number): void {
  const corners = [[x - h, r - h], [x + h, r - h], [x + h, r + h], [x - h, r + h]] as const;
  const normals = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
  corners.forEach(([x0, r0], k) => {
    const [x1, r1] = corners[(k + 1) % 4], [nx, nr] = normals[k];
    builder.lathe([{ x: x0, r: r0, nx, nr }, { x: x1, r: r1, nx, nr }], around, { uvRadius: r });
  });
}

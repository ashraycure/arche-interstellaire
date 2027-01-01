// Fabrique des pièces : complète une description, garde les maillages et les exemplaires qui ne dépendent pas de l'état.
import type { ArkState, Frame, Instances, Mesh, MeshLevel, Part, QualityLevel, Scallop, StateVariable, Vec3 } from '../../app/contracts.ts';
import type { Representation, Tessellation } from '../../data/content.ts';
import { cross, distance, normalize, quaternionFromBasis, sub } from '../math.ts';
import { Builder, createInstances, InstanceWriter, spreadAround, type InstanceSpec, type Ring } from '../mesh.ts';
import { polarPoint } from '../frames.ts';
import type { Flip } from '../flip.ts';
import type { Geometry } from '../geometry.ts';
import type { Ice } from '../ice.ts';

/** Finesse des maillages à un niveau de qualité. */
export interface Detail {
  /** Nombre de mailles d'un réglage de finesse.yaml, à ce niveau. */
  count(key: Exclude<keyof Tessellation, 'aroundStep'>): number;
  /** Mailles d'un tour complet. */
  readonly around: number;
  /** Nombre de mailles quelconque (réglage de `dessin/`, nombre déduit d'une cote), ramené à ce niveau : au moins `least`. */
  scaled(count: number, least?: number): number;
}

/** Réglages de dessin d'un groupe, `contenu/representation/dessin/<groupe>.yaml`. Un nom inconnu est une erreur. */
export type Drawing = (name: string) => number;

/** Ce que reçoit chaque fabrique de pièces. */
export interface Workshop {
  readonly geometry: Geometry;
  readonly ice: Ice;
  readonly flip: Flip;
  readonly representation: Representation;
  readonly biomeColor: (biome: string) => string | null;
  /** Distance (m) à laquelle un détail de cette taille (m) passe sous le pixel : voir `createDetailReach`. */
  readonly detailReach: (size: number) => number;
  readonly drawing: (group: string) => Drawing;
}

/** Remplit un maillage. */
type Fill = (builder: Builder, detail: Detail, state: ArkState) => void;

/** Exemplaires calculés depuis l'état seul. */
interface ListedPlacement {
  readonly on?: readonly StateVariable[];
  list(state: ArkState): readonly InstanceSpec[];
  /** Donné : `list` ne rend que les exemplaires de référence, répétés autour de l'axe. */
  readonly around?: Ring;
}
/** Exemplaires qui suivent la caméra : voir `Part.follows`. */
interface FollowingPlacement {
  readonly on?: readonly StateVariable[];
  readonly follow: {
    /** Déplacement de l'œil (m) à partir duquel replacer ; 0 : au moindre mouvement. */
    readonly step: number;
    /** Nombre d'exemplaires au plus. */
    readonly most: number;
    /** Ajoute les exemplaires à `out`, vide au départ. N'alloue rien, et n'ajoute rien quand l'œil est trop loin pour que la pièce serve. */
    place(out: InstanceWriter, eye: ArrayLike<number>, state: ArkState): void;
  };
}

export interface PartDescription {
  readonly id: string;
  readonly element: string;
  readonly includes?: readonly string[];
  readonly frame: Frame;
  readonly material: string;
  readonly cut?: boolean;
  /** Voir `Part.scalloped`. */
  readonly scalloped?: Scallop;
  readonly thin?: { readonly radius: number };
  /** Voir `Part.band`. */
  readonly band?: number;
  /** Taille (m) de son plus petit détail, tirée des paramètres : la pièce devient « à portée » (`Part.reach`). */
  readonly smallest?: number;
  /** Voir `Part.fades`. */
  readonly fades?: boolean;
  /**
   * Remplit le maillage. `on` : variables d'état dont la forme dépend. `coarser` : niveaux suivants, du plus fin au plus grossier ; `loses` :
   * taille (m) du plus grand détail que ce niveau abandonne, d'où se déduit la distance à partir de laquelle il sert.
   */
  readonly shape: { readonly on?: readonly StateVariable[]; readonly fill: Fill; readonly coarser?: readonly { readonly loses: number; readonly fill: Fill }[] };
  /** Exemplaires ; un seul, à l'origine, si absent. */
  readonly placement?: ListedPlacement | FollowingPlacement;
}

/**
 * Distance de référence d'un détail : celle où il mesure un pixel et demi de l'image de référence, et où il peut donc apparaître ou
 * disparaître sans se voir. Le facteur est un réglage, `representation/details.yaml`.
 */
export const createDetailReach = ({ details }: Representation) => (size: number): number => size * details.reachPerSize;

export const createDrawing = ({ drawing }: Representation) => (group: string): Drawing => (name) => {
  const value = drawing[group]?.[name];
  if (value === undefined) throw new Error(`dessin/${group}.yaml : réglage absent « ${name} »`);
  return value;
};

export const createDetail = ({ tessellation, quality }: Representation, level: QualityLevel): Detail => {
  const factor = quality.levels[level].detail, scaled = (n: number, least = 1): number => Math.max(least, Math.round(n * factor));
  return { count: (key) => scaled(tessellation[key]), around: scaled(360 / tessellation.aroundStep), scaled };
};

export type PartMaker = (description: PartDescription) => Part;

export function createPartMaker(representation: Representation): PartMaker {
  const detailReach = createDetailReach(representation);
  return ({ id, element, includes = [], frame, material, cut = false, scalloped = null, thin = null, band, smallest, fades = false, shape, placement }) => {
    const settings = representation.materials.find((m) => m.id === material);
    if (!settings) throw new Error(`${id} : matière inconnue « ${material} »`);
    if (fades && smallest === undefined) throw new Error(`${id} : une pièce qui se fond doit donner la taille de son plus petit détail`);
    const recipes = [{ from: 0, fill: shape.fill }, ...(shape.coarser ?? []).map(({ loses, fill }) => ({ from: detailReach(loses), fill }))];
    recipes.forEach(({ from }, k) => { if (k && from <= recipes[k - 1].from) throw new Error(`${id} : niveaux de détail à donner du plus fin au plus grossier`); });
    const following = placement && 'follow' in placement ? placement.follow : null, listed = placement && 'list' in placement ? placement : null;
    const meshes = new Map<QualityLevel, readonly MeshLevel[]>();
    let instances: Instances | null = null;
    const build = (state: ArkState, level: QualityLevel, reuse?: readonly MeshLevel[]): readonly MeshLevel[] => {
      const detail = createDetail(representation, level);
      return recipes.map(({ from, fill }, k) => {
        const builder = new Builder();
        fill(builder, detail, state);
        const mesh: Mesh = builder.build(reuse?.[k]?.mesh);
        return { mesh, from };
      });
    };
    return {
      id, element, includes, frame, material, cut, scalloped, thin, ...(band !== undefined && { band }),
      ...(smallest !== undefined && { reach: detailReach(smallest), fades }), ...(following && { follows: { step: following.step } }),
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
      placement(state, reuse, eye) {
        if (following) {
          const out = reuse instanceof InstanceWriter ? reuse : new InstanceWriter(following.most, id);
          out.count = 0;
          if (eye) following.place(out, eye, state);
          return out;
        }
        const make = (): Instances => {
          if (!listed) return createInstances([{ id }]);
          const list = listed.list(state);
          return listed.around ? spreadAround(list, listed.around, listed.on?.length ? reuse : undefined) : createInstances(list);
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

/** Anneau autour de l'axe, à la position x : un câble refermé, en `segments` droits. Il garde ainsi, comme eux, une épaisseur minimale à l'écran. */
export function cableRing(id: string, x: number, r: number, radius: number, segments: number): InstanceSpec[] {
  const at = (k: number): Vec3 => polarPoint(x, r, 360 * (k % segments) / segments);
  return Array.from({ length: segments }, (_, k) => cableBetween(`${id}-${k}`, at(k), at(k + 1), radius));
}

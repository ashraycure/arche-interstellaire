// Formes des vues de développement. Un groupe de pièces = un fichier de ce dossier : des vues écrites en entier, et des pièces à regarder
// aux quatre distances du détail. Tout s'y donne en points de l'arche, qui suivent les paramètres et l'état.
import type { ArkState, Frame, PointSpec, Pose, StateSpec, UpMode, Vec3, ViewSpec } from '../../../app/contracts.ts';
import { addScaled, normalize, sub, toPolar, type Ark } from '../../../model/index.ts';

export interface DevView { readonly view: ViewSpec; readonly state: StateSpec | ((ark: Ark) => ArkState) }

/** Point de l'arche, ou façon de le calculer depuis ses cotes, dans l'état de la vue. */
export type Place = PointSpec | ((ark: Ark, state: ArkState) => PointSpec);

/** Distances de contrôle du détail, de la plus lointaine à la plus proche, en mètres. De la première, on regarde l'arche entière et non la pièce. */
export const DISTANCES = { '45km': 45000, '5km': 5000, '50m': 50, contact: 2 } as const;
export type DistanceName = keyof typeof DISTANCES;

/** Une pièce à regarder aux quatre distances. */
export interface CloseUp {
  /** Identifiant de la pièce : sert à la choisir, et à vérifier qu'elle est dans l'image. */
  readonly part: string;
  /** Point visé, à la surface de la pièce. */
  readonly target: Place;
  /** Point d'où l'on regarde : seule compte sa direction depuis `target`. */
  readonly from: Place;
  readonly frame: Frame;
  /** `axis` s'il manque. */
  readonly up?: UpMode;
  /** Le départ, s'il manque. */
  readonly state?: StateSpec;
  /** Distances à prendre, si toutes n'ont pas de sens : une paroi arrête la caméra. */
  readonly distances?: readonly DistanceName[];
}
export interface ViewGroup { readonly views: Readonly<Record<string, DevView>>; readonly closeUps: Readonly<Record<string, CloseUp>> }

const FOV = 45;
export function closeUpView(ark: Ark, { target, from, frame, up = 'axis', state: spec = { date: 0 } }: CloseUp, distance: DistanceName): { readonly pose: Pose; readonly state: ArkState } {
  const state = ark.resolveState(spec), at = (place: Place): Vec3 => ark.resolvePoint(typeof place === 'function' ? place(ark, state) : place, frame, state);
  const aimed = at(target), direction = normalize(sub(at(from), aimed)), subject = distance === '45km' ? ark.resolvePoint({ named: 'centre_corps', offset: [0, 0, 0] }, frame, state) : aimed;
  const position = addScaled(subject, direction, DISTANCES[distance]);
  return { pose: { position, target: subject, up: ark.resolveUp(up, position, subject), fov: FOV, frame }, state };
}

/** Un exemplaire d'une pièce, désigné par son rang (part de leur nombre), et un écart vers la proue, vers le dehors, autour de l'axe. */
export const onInstance = (id: string, share: number, [along, out, around]: Vec3 = [0, 0, 0]): Place => ({ parts }, state) => {
  const part = parts.find((p) => p.id === id);
  if (!part) throw new Error(`pièce absente : ${id}`);
  const { anchors, count } = part.placement(state), k = 3 * Math.floor(share * count), { x, r, lon } = toPolar([anchors[k], anchors[k + 1], anchors[k + 2]]);
  return { polar: [x + along, r + out, lon + Math.atan2(around, r) * 180 / Math.PI] };
};
/** À tant de mètres de l'axe, au droit d'un point nommé qui s'y trouve. */
export const onAxis = (named: string, out: number): PointSpec => ({ named, offset: [0, out, 0] });

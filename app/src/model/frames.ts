// Repères de l'arche : axe et longitudes, sol, corps tournant et pièces fixes. Aucune cote ici.
import type { Frame, Quat, Vec3 } from '../app/contracts.ts';
import { cross, DEG, rotateByQuaternion, scale } from './math.ts';

export interface Polar { readonly x: number; readonly r: number; readonly lon: number }
/** Repère local : origine et axes unitaires, base directe. */
export interface LocalFrame { readonly position: Vec3; readonly X: Vec3; readonly Y: Vec3; readonly Z: Vec3 }

/** Direction qui s'éloigne de l'axe, à cette longitude. */
export const radial = (lon: number): Vec3 => [0, -Math.cos(lon * DEG), Math.sin(lon * DEG)];
/** Direction de l'est au sol, à cette longitude. Haut × est = nord. */
export const east = (lon: number): Vec3 => [0, Math.sin(lon * DEG), Math.cos(lon * DEG)];
export const polarPoint = (x: number, r: number, lon: number): Vec3 => { const d = radial(lon); return [x, d[1] * r, d[2] * r]; };
export const toPolar = (p: Vec3): Polar => ({ x: p[0], r: Math.hypot(p[1], p[2]), lon: Math.atan2(p[2], -p[1]) / DEG });

/** Rotation qui amène la longitude 0 à cette longitude. */
export const longitudeQuaternion = (lon: number): Quat => [Math.sin(-lon * DEG / 2), 0, 0, Math.cos(lon * DEG / 2)];
/** Rotation à donner au nœud qui porte les pièces du corps, pour un `ArkState.rotation` donné (positif vers l'est). */
export const bodyQuaternion = longitudeQuaternion;
/** Passe un point ou une direction du repère du corps au repère fixe. */
export const bodyToFixed = (v: Vec3, rotation: number): Vec3 => rotateByQuaternion(v, bodyQuaternion(rotation));
export const fixedToBody = (v: Vec3, rotation: number): Vec3 => rotateByQuaternion(v, bodyQuaternion(-rotation));
export const convertFrame = (v: Vec3, from: Frame, to: Frame, rotation: number): Vec3 => {
  if (from === to) return v;
  return from === 'body' ? bodyToFixed(v, rotation) : fixedToBody(v, rotation);
};

/** Point d'un repère local : a le long de X, b le long de Y, c le long de Z. */
export const pointIn = (frame: LocalFrame, offset: Vec3): Vec3 => [0, 1, 2].map((k) =>
  frame.position[k] + frame.X[k] * offset[0] + frame.Y[k] * offset[1] + frame.Z[k] * offset[2]) as unknown as Vec3;

/** Base locale du sol : X est, Y haut (vers l'axe), Z sud ; donc -Z vers le nord. */
export const groundAxes = (lon: number): Omit<LocalFrame, 'position'> => ({ X: east(lon), Y: scale(radial(lon), -1), Z: [-1, 0, 0] });
/** Base locale autour de l'axe : X vers la proue, Y vers l'extérieur, Z = X × Y. */
export const axialAxes = (lon: number): Omit<LocalFrame, 'position'> => { const Y = radial(lon); return { X: [1, 0, 0], Y, Z: cross([1, 0, 0], Y) }; };

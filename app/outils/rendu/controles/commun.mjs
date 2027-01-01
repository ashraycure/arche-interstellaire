// Ce que tous les contrôles de rendu partagent : l'arche, la conversion en niveaux d'écran, les plaques de mesure, le compte rendu.
import { readFileSync } from 'node:fs';
import { createArk, addScaled, cross, dot, normalize, quaternionFromBasis, radial, scale } from '../../../src/model/index.ts';
import { toScreen } from '../../../src/render/tone.ts';

const read = (name) => JSON.parse(readFileSync(new URL(`../../../genere/${name}.json`, import.meta.url), 'utf8'));
export const ark = createArk({ parameters: read('parametres'), cells: read('carte'), river: read('fleuve'), biomes: read('milieux'), nomenclature: read('nomenclature'), content: read('contenu') });
export const { light, geometry } = ark, { size } = geometry, settings = light.settings;

/** Écart admis, en niveaux sur 255 ; l'arrondi de l'écran compte à lui seul pour 0,5. */
export const LIMIT = 2;
/** Milieu du creux de lumière, au droit de la tente froide. */
export const DARKEST = ark.parameters.list('source_lumineuse.profil_eclairement').filter(([, share]) => share === 0).reduce((sum, [lon], _, all) => sum + lon / all.length, 0);
/** Extinction nulle, pour lire une surface sans voile. */
export const NO_AIR = [0, 0, 0];

export const linear = (v) => toScreen(v, 1, false), toned = (v) => toScreen(v, settings.exposure);
export const gap = (measured, expected) => Math.max(...measured.map((v, i) => Math.abs(v - expected[i])));
export const inward = (lon) => scale(radial(lon), -1);
/** Radiance d'un blanc mat éclairé par le soleil intérieur, avec cette part de E0. */
export const lit = (e) => settings.interiorColor.map((c) => c * settings.interiorIntensity / Math.PI * e);
export const poseAbove = (p, n, d, fov = 20, frame = 'body') => ({ position: addScaled(p, n, d), target: p, up: Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], fov, frame });
export function plate(id, anchor, normal, side, material = 'person') {
  const X = normalize(cross(Math.abs(normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], normal));
  return { id, material, anchor, quaternion: quaternionFromBasis(X, normal, cross(X, normal)), size: side };
}
const sun = normalize(settings.exteriorDirection);
/** Radiance d'un blanc mat sous la lumière du dehors, sans ambiante. */
export const lambert = (n) => settings.exteriorIntensity / Math.PI * Math.max(0, dot(n, sun));

export const failures = [];
/** Ce que l'on contrôle en ce moment : le mode de rendu, le plus souvent. */
export const context = { mode: '' };
export function report(what, value, limit, detail = '') {
  const ok = value <= limit;
  if (!ok) failures.push(`${context.mode} : ${what}`);
  console.log(`  ${ok ? 'bon   ' : 'ÉCHEC '} ${what} : ${Number(value.toPrecision(3))} (limite ${limit})${detail}`);
}

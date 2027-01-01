// La lumière du dehors : d'où elle vient, ce qu'elle apporte, et l'ambiante qui l'accompagne. Seul endroit où elle se décide ; le matériau
// (arche.ts) s'en sert pour toute matière `exterieur`. Réglages : representation/lumiere.yaml. Groupe « ciel ».
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import type { LightSettings } from '../../data/content.ts';
import { dot, max, mix, mul, parameter, type Node } from './graph.ts';
import type { SharedValues } from './shared.ts';

/** Part de l'ambiante que garde une surface vue de biais. */
const GRAZING_AMBIENT = 0.45;

/** Ce que la lumière peut lire, en chaque point. Directions unitaires, dans les axes du référentiel fixe. */
export interface ExteriorPoint {
  readonly normal: Node;
  /** Vers la caméra. */
  readonly view: Node;
  /** De la caméra au point (m) ; `shared.fixedEye` y ajoute la caméra. */
  readonly ray: Node;
  /** Le point dans le repère du corps (m). */
  readonly point: Node;
}
export interface ExteriorLight {
  /** Vers la lumière, unitaire. */
  readonly direction: Node;
  /** Éclairement reçu face à elle, RVB. */
  readonly received: Node;
  /** Radiance renvoyée par un blanc sous la seule ambiante, RVB. Non calculée pour les contrôles de rendu, qui n'en veulent pas. */
  readonly ambient: () => Node;
}

/** `shared` : valeurs tenues à jour à chaque image, à lire par `uniform`. */
export function exteriorLight({ normal, view }: ExteriorPoint, light: LightSettings, _shared: SharedValues): ExteriorLight {
  const white = (id: string, level: number): Node => parameter(id, 'Vector3', new Vector3(level, level, level));
  return {
    direction: parameter('archeDirection', 'Vector3', new Vector3(...light.exteriorDirection).normalize()),
    received: white('archeLight', light.exteriorIntensity),
    // Le côté nuit n'aurait aucun relief : l'ambiante faiblit quand la surface se présente de biais.
    ambient: () => mul(white('archeAmbient', light.exteriorAmbient / Math.PI), mix(GRAZING_AMBIENT, 1, max(dot(normal, view), 0))),
  };
}

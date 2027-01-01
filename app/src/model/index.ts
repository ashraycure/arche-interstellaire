// Interface publique du modèle : l'arche, calculée depuis les paramètres, sans moteur de rendu.
import type { ArkState, Materials, Part } from '../app/contracts.ts';
import type { Dataset } from '../data/content.ts';
import { createParameters, type Parameters } from '../data/parameters.ts';
import { createAnchors } from './anchors.ts';
import { createFlip } from './flip.ts';
import { createGeometry } from './geometry.ts';
import { createIce } from './ice.ts';
import { createLight } from './light.ts';
import { createMaterials } from './materials.ts';
import { createObstacles } from './obstacles.ts';
import { bodyParts } from './parts/body.ts';
import { fixedParts } from './parts/fixed.ts';
import { createPartMaker, type Workshop } from './parts/part.ts';
import { worldParts } from './parts/world.ts';
import { createPoints } from './points.ts';
import { createStates } from './state.ts';

export * from './math.ts';
export { bodyQuaternion, bodyToFixed, convertFrame, east, fixedToBody, longitudeQuaternion, polarPoint, radial, toPolar, type LocalFrame, type Polar } from './frames.ts';
export { createInstances, instanceMatrix } from './mesh.ts';
export { interpolateState, partChanges, type States, type VoyageConfiguration } from './state.ts';
export { convertPose, poseBasis, type Points } from './points.ts';
export type { Light } from './light.ts';
export type { Obstacles, Region } from './obstacles.ts';
export type { Geometry, Size } from './geometry.ts';
export { placeRing, type AnchorCandidate, type ElementAnchors } from './anchors.ts';
export { buildCoverage, type CoverageRow } from './coverage.ts';

/**
 * L'arche. Tout ce qu'on en demande passe par ici :
 * - `parts`, `materials` : ce qu'il faut dessiner (contrats `Part` et `Materials`) ;
 * - `stateAt`, `resolveState`, `voyageState`, `advanceRotation` : ses états ;
 * - `resolveView`, `resolvePoint`, `namedPoint`, `pointNames` : points nommés et vues ;
 * - `obstacleDistance`, `region`, `inOpening`, `crossesShell` : se déplacer sans traverser les parois ;
 * - `light` : éclairement et voile d'air de référence ; `geometry` : cotes, profils, sol.
 */
export function createArk(data: Dataset, parameters: Parameters = createParameters(data.parameters, data.content.representation.links)) {
  const { representation } = data.content;
  const geometry = createGeometry(data, parameters), ice = createIce(parameters), flip = createFlip(geometry, representation.flip);
  const biomes = new Map(data.biomes.map((b) => [b.id, b.summerColor]));
  const workshop: Workshop = { geometry, ice, flip, representation, biomeColor: (biome) => biomes.get(biome) ?? null };
  const make = createPartMaker(representation);
  const parts: readonly Part[] = [...bodyParts(workshop, make), ...fixedParts(workshop, make), ...worldParts(workshop, make)];
  const materials: Materials = createMaterials(representation.materials, geometry);
  const states = createStates(parameters, ice, representation.flip, representation.model.defaultOpening);
  const anchorsOf = createAnchors(data, geometry, ice, flip, parts, states.stateAt(0));
  return {
    /** Points où accrocher l'étiquette d'un élément, et pièces qui le montrent. */
    anchorsOf,
    data, parameters, geometry, ice, flip, parts, materials, light: createLight(geometry, representation.light),
    ...states, ...createPoints(geometry, ice, flip, parameters), ...createObstacles(geometry, ice, flip),
    /** Une arche neuve, avec d'autres valeurs (SI) pour certains paramètres et tout ce qui en dépend : simulateur, essais. */
    withParameters: (overrides: Readonly<Record<string, number>>): Ark => createArk(data, parameters.with(overrides)),
    /** Totaux pour un état et un niveau de qualité : stockés une fois, dessinés autant que d'exemplaires. */
    count(state: ArkState, level: 'bas' | 'moyen' | 'haut' = 'haut') {
      const total = { parts: parts.length, instances: 0, vertices: 0, triangles: 0, drawnTriangles: 0 };
      for (const part of parts) {
        const { mesh } = part.shape(state, level)[0], { count } = part.placement(state);
        total.instances += count; total.vertices += mesh.vertexCount; total.triangles += mesh.triangleCount; total.drawnTriangles += mesh.triangleCount * count;
      }
      return total;
    },
  };
}
export interface Ark extends ReturnType<typeof createArk> {}

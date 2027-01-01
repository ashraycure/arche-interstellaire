// Interface publique du modèle : l'arche, calculée depuis les paramètres, sans moteur de rendu.
import type { ArkState, Materials, Part } from '../app/contracts.ts';
import type { Dataset } from '../data/content.ts';
import { createParameters, type Parameters } from '../data/parameters.ts';
import { createAnchors } from './anchors.ts';
import { createOutside, type Outside } from './exterior-light.ts';
import { createFlip } from './flip.ts';
import { createGeometry } from './geometry.ts';
import { createHullSurface } from './hull-surface.ts';
import { createIce } from './ice.ts';
import { createLight } from './light.ts';
import { createMaterials } from './materials.ts';
import { createObstacles } from './obstacles.ts';
import { axisParts } from './parts/axis.ts';
import { cutawayParts } from './parts/cutaway.ts';
import { hullParts } from './parts/hull.ts';
import { linkParts } from './parts/links.ts';
import { mastParts } from './parts/mast.ts';
import { mastProfile } from './parts/mast-shapes.ts';
import { createDetailReach, createDrawing, createPartMaker, type Workshop } from './parts/part.ts';
import { propulsionParts } from './parts/propulsion.ts';
import { shieldParts } from './parts/shields.ts';
import { worldParts } from './parts/world.ts';
import { createPoints } from './points.ts';
import { createStates } from './state.ts';

export * from './math.ts';
export { bodyQuaternion, bodyToFixed, convertFrame, east, fixedToBody, longitudeQuaternion, polarPoint, radial, toPolar, type LocalFrame, type Polar } from './frames.ts';
export { createInstances, instanceMatrix, InstanceWriter } from './mesh.ts';
export { createDetailReach, createPartMaker } from './parts/part.ts';
export { eyeLongitude, eyeRadius, latticeU, latticeV, nearestInLattice, reliefShare, snapToPeriod, type Lattice } from './follow.ts';
export { interpolateState, partChanges, type States, type VoyageConfiguration } from './state.ts';
export { convertPose, poseBasis, type Points } from './points.ts';
export type { Light } from './light.ts';
export { BRIGHTEST, DIELECTRIC, GRAZING_AMBIENT, MIRROR, SKY_TABLE, skyTable, type ExteriorValues, type Outside } from './exterior-light.ts';
export { parseCatalogue, type CatalogueStar, type Star } from './sky.ts';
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
  const detailReach = createDetailReach(representation);
  const workshop: Workshop = { geometry, ice, flip, representation, biomeColor: (biome) => biomes.get(biome) ?? null, detailReach, drawing: createDrawing(representation) };
  const make = createPartMaker(representation);
  // Un fichier par groupe. L'ordre compte : c'est celui du dessin des pièces transparentes, que le moteur ne départage pas.
  const parts: readonly Part[] = [hullParts, cutawayParts, axisParts, mastParts, propulsionParts, shieldParts, linkParts, worldParts].flatMap((group) => group(workshop, make));
  const materials: Materials = createMaterials(representation.materials, parameters);
  const states = createStates(parameters, ice, representation.flip, representation.model.defaultOpening);
  let outside: Outside | null = null;
  const anchorsOf = createAnchors(data, geometry, ice, flip, parts, states.stateAt(0));
  return {
    /** Points où accrocher l'étiquette d'un élément, et pièces qui le montrent. */
    anchorsOf,
    /** Distance (m) à laquelle un détail de cette taille (m) passe sous le pixel. */
    detailReach,
    data, parameters, geometry, ice, flip, parts, materials, light: createLight(geometry, representation.light),
    /** Ciel vu de l'arche et lumière du dehors. Calculés à la première demande : tout le monde n'en a pas besoin. */
    outside: (): Outside => (outside ??= createOutside(parameters, geometry, flip, states, representation.light, materials)),
    ...states, ...createPoints(geometry, ice, flip, parameters, parts), ...createObstacles(geometry, ice, flip, createHullSurface(geometry, workshop.drawing('corps')), mastProfile(geometry, workshop.drawing('mat'))),
    /** Une arche neuve, avec d'autres valeurs (SI) pour certains paramètres et tout ce qui en dépend : simulateur, essais. */
    withParameters: (overrides: Readonly<Record<string, number>>): Ark => createArk(data, parameters.with(overrides)),
    /**
     * Totaux pour un état et un niveau de qualité : stockés une fois, dessinés autant que d'exemplaires. `drawnTriangles` ne compte pas les
     * pièces à portée ni les suiveuses, qui ne se dessinent jamais toutes ensemble : elles se mesurent sur les vues de contrôle.
     */
    count(state: ArkState, level: 'bas' | 'moyen' | 'haut' = 'haut') {
      const total = { parts: parts.length, instances: 0, vertices: 0, triangles: 0, drawnTriangles: 0 };
      for (const part of parts) {
        const levels = part.shape(state, level), { count } = part.placement(state);
        total.instances += count; for (const { mesh } of levels) { total.vertices += mesh.vertexCount; total.triangles += mesh.triangleCount; }
        if (part.reach === undefined && !part.follows) total.drawnTriangles += levels[0].mesh.triangleCount * count;
      }
      return total;
    },
  };
}
export interface Ark extends ReturnType<typeof createArk> {}

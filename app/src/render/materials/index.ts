// Matériaux de l'application : un par programme différent, partagé entre toutes les pièces qui s'en contentent.
// Le reste du rendu ne connaît que ce fichier : la façon d'écrire les matériaux peut changer sans le toucher.
import type { Material as EngineMaterial } from '@babylonjs/core/Materials/material.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { Material, Mesh, Part } from '../../app/contracts.ts';
import { MIRROR, type Ark } from '../../model/index.ts';
import { createArcheMaterial, type Recipe } from './arche.ts';
import { patternOf } from './patterns/index.ts';
import { SharedValues, type Fault } from './shared.ts';

export { MARK, REACH, SURFACE, TINT } from './arche.ts';
export { createStarMaterial } from './stars.ts';
export { OutsideLight } from './exterior-light.ts';
export { SharedValues, type Fault } from './shared.ts';

export interface MaterialOptions {
  /** Faux : aucune carte d'ombres n'est lue. */
  readonly shadows: boolean;
  /** Tout en blanc mat, sans ambiante : contrôles de rendu. */
  readonly plain: boolean;
  readonly fault: Fault | null;
}

export interface MaterialLibrary {
  /** Matériau d'une pièce, créé au premier usage. */
  forPart(part: Part, mesh: Mesh): EngineMaterial;
  /** Matériau de sa silhouette : quatre en tout, coupés ou non par le secteur, câbles ou non. */
  silhouetteFor(part: Part): EngineMaterial;
  /** La pièce reçoit-elle la carte d'ombres ? */
  receivesShadows(part: Part): boolean;
  /** Figés, les matériaux ne sont plus revérifiés à chaque image ; leurs valeurs continuent d'être transmises. */
  setFrozen(frozen: boolean): void;
  readonly count: number;
  dispose(): void;
}

export function createMaterialLibrary(scene: Scene, ark: Ark, shared: SharedValues, { shadows, plain, fault }: MaterialOptions): MaterialLibrary {
  const created = new Map<string, EngineMaterial>();
  const definitionOf = (part: Part): Material => ark.materials[part.material];
  const receives = (part: Part): boolean => shadows && definitionOf(part).lighting === 'interior' && !part.thin && definitionOf(part).opacity === 1 && definitionOf(part).emissive === 0;
  return {
    receivesShadows: receives,
    forPart(part, mesh) {
      const m = definitionOf(part);
      let { pattern } = m;
      const definition = pattern && patternOf(pattern.type), fades = part.fades === true, seeThrough = m.opacity < 1 || part.band !== undefined || part.thin !== null || definition?.transparent === true;
      if (pattern && fault && definition?.fault?.name === fault) pattern = definition.fault.spoil(pattern);
      const recipe: Recipe = {
        interior: m.lighting === 'interior', sheltered: m.lighting === 'exterior' && part.frame === 'body' && shared.outside?.real === true, mirror: m.lighting === 'exterior' && m.metalness > 0.5 && m.roughness <= MIRROR[0] && shared.outside?.real === true, cut: part.cut, scallop: plain ? null : part.scalloped ?? null, doubleSided: m.doubleSided, blend: seeThrough || fades, band: part.band ?? null, thin: part.thin !== null, fades, solid: fades && !seeThrough,
        vertexColors: mesh.colors !== null && !plain, shadows: receives(part), followsEngines: m.followsEngines, pattern, plain,
      };
      const key = JSON.stringify(recipe);
      let material = created.get(key);
      if (!material) created.set(key, material = createArcheMaterial(`arche-${created.size}`, scene, recipe, shared, ark.light.settings, ark.light.sourceHalf));
      return material;
    },
    silhouetteFor(part) {
      const recipe: Recipe = { interior: false, sheltered: false, mirror: false, cut: part.cut, doubleSided: true, blend: false, band: null, fades: false, solid: false, thin: part.thin !== null, vertexColors: false, shadows: false, followsEngines: false, pattern: null, plain: true, mask: true }, key = JSON.stringify(recipe);
      let material = created.get(key);
      if (!material) created.set(key, material = createArcheMaterial(`silhouette-${created.size}`, scene, recipe, shared, ark.light.settings, ark.light.sourceHalf));
      return material;
    },
    setFrozen(frozen) {
      // Un matériau qui lit la carte d'ombres doit rester libre : figé, il perd le tampon de la lumière en WebGPU (vu en 9.40.0).
      for (const [key, material] of created) if (frozen && !(JSON.parse(key) as Recipe).shadows) material.freeze(); else material.unfreeze();
    },
    get count() { return created.size; },
    dispose() {
      for (const material of created.values()) { material.shadowDepthWrapper?.dispose(); material.dispose(); }
      created.clear();
    },
  };
}

// Matériau par nœuds dont la construction ne revient pas deux fois sur un même bloc.
//
// Avant d'écrire un programme, le moteur (9.40.0) parcourt le graphe depuis ses sorties, sans se souvenir des blocs déjà vus : une valeur
// employée deux fois est reparcourue deux fois, avec tout ce dont elle dépend, et ainsi de suite. Le temps double à chaque étage partagé ; un
// bruit à cinq octaves demandait vingt secondes. Revoir un bloc n'y change pourtant rien. Ces deux parcours sont des membres internes
// du moteur : s'ils changent de nom, le matériau se construit comme avant, lentement, et `npm test` le dit.
import { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { NodeMaterialBlock } from '@babylonjs/core/Materials/Node/nodeMaterialBlock.js';
import type { Scene } from '@babylonjs/core/scene.js';

// À chaque branchement, le moteur cherche si le bloc n'est pas déjà en amont de lui-même. graph.ts ne crée que des blocs neufs, branchés sur des
// blocs plus anciens : une boucle y est impossible, et cette recherche prenait la moitié du temps de préparation des matières.
NodeMaterialBlock.prototype.isAnAncestorOf = () => false;

type Walk = (block: object, scope: unknown, ...rest: unknown[]) => void;
const WALKS = ['_initializeBlock', '_resetDualBlocks'] as const;

export function createNodeMaterial(name: string, scene: Scene): NodeMaterial {
  NodeMaterial.UseNativeShaderLanguageOfEngine = true; // sinon : GLSL traduit en WebGPU, par une bibliothèque téléchargée
  const material = new NodeMaterial(name, scene), inner = material as unknown as Record<string, Walk | undefined>, build = material.build.bind(material);
  /** Pour chaque parcours : blocs déjà vus, par programme (sommets, fragments) ou par passage. */
  const seen = new Map<string, Map<unknown, Set<object>>>();
  for (const walk of WALKS) {
    const original = inner[walk];
    if (!original) continue;
    const scopes = new Map<unknown, Set<object>>();
    seen.set(walk, scopes);
    inner[walk] = function (block, scope, ...rest) {
      let blocks = scopes.get(scope);
      if (!blocks) scopes.set(scope, blocks = new Set());
      if (blocks.has(block)) return;
      blocks.add(block);
      original.call(material, block, scope, ...rest);
    };
  }
  material.build = (...options) => { for (const scopes of seen.values()) scopes.clear(); build(...options); };
  return material;
}

// Matériau des étoiles : un disque doux de taille fixe à l'écran, très loin, ajouté à l'image derrière tout le reste.
import { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { VertexOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/vertexOutputBlock.js';
import { FragmentOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/fragmentOutputBlock.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import type { Scene } from '@babylonjs/core/scene.js';
import { abs, add, attribute, cross, dot, max, mix, mul, normalize, split, step, sub, system, transform, uniform, vec3, vec4 } from './graph.ts';
import type { SharedValues } from './shared.ts';

/** Éloignement (m), en deçà du plan lointain ; rayon à l'écran, en pixels : assez pour ne pas scintiller quand la caméra tourne. */
const DISTANCE = 5e5, RADIUS = 1.6;

export function createStarMaterial(scene: Scene, shared: SharedValues): NodeMaterial {
  NodeMaterial.UseNativeShaderLanguageOfEngine = true;
  const material = new NodeMaterial('arche-etoiles', scene);
  const direction = attribute('position'), corner = split(attribute('uv')), size = uniform('archeStar', 'Float', () => shared.pixelAngle * RADIUS);
  // Deux axes en travers de la direction, pris loin d'elle.
  const helper = mix(vec3(1, 0, 0), vec3(0, 1, 0), step(0.7, abs(split(direction).x)));
  const side = normalize(cross(helper, direction)), other = cross(direction, side);
  const placed = mul(add(direction, mul(add(mul(side, corner.x), mul(other, corner.y)), size)), DISTANCE);
  const output = new VertexOutputBlock('sommet');
  transform(system('viewProjection', 'ViewProjection'), vec4(placed, 1)).output.connectTo(output.vector);
  material.addOutputNode(output);

  const uv = attribute('uv'), fade = max(sub(1, dot(uv, uv)), 0), fragment = new FragmentOutputBlock('fragment');
  mul(split(attribute('color')).xyzOut, mul(fade, fade)).connectTo(fragment.rgb);
  material.addOutputNode(fragment);
  material.backFaceCulling = false;
  material.alphaMode = Constants.ALPHA_ONEONE;
  material.forceAlphaBlending = true;
  material.transparencyMode = Material.MATERIAL_ALPHABLEND;
  material.build();
  return material;
}

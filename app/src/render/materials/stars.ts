// Matériau des étoiles : un disque doux à l'écran, très loin, ajouté à l'image derrière tout le reste. La direction et l'éclat de chacune
// sont calculés depuis la place de l'arche : référence, `appearance` et `magnitudeOf` de src/model/sky.ts.
import type { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { VertexOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/vertexOutputBlock.js';
import { FragmentOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/fragmentOutputBlock.js';
import { PowBlock } from '@babylonjs/core/Materials/Node/Blocks/powBlock.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import type { Scene } from '@babylonjs/core/scene.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { abs, add, attribute, clamp, cross, div, dot, max, min, mix, mul, normalize, parameter, smoothstep, split, step, sub, system, transform, uniform, vec3, vec4, type Node } from './graph.ts';
import { DEG } from '../../model/index.ts';
import type { OutsideLight } from './exterior-light.ts';
import { createNodeMaterial } from './node-material.ts';
import type { SharedValues } from './shared.ts';

/** Éloignement (m), en deçà du plan lointain, coins du cube du fond compris. */
const DISTANCE = 5e5;
/** Part de l'éclat du centre que le disque montre en moyenne : intégrale de (1 - r²)² sur le disque. */
const DISC_SHARE = 1 / 3;
/** Radiance sous laquelle une étoile n'est pas dessinée. */
const INVISIBLE = 0.002;

const power = (base: Node, exponent: number): Node => { const block = new PowBlock('pow'); base.connectTo(block.value); parameter('archeExponent', 'Float', exponent).connectTo(block.power); return block.output; };

export function createStarMaterial(scene: Scene, shared: SharedValues, light: OutsideLight): NodeMaterial {
  const material = createNodeMaterial('arche-etoiles', scene), { values } = light, { radius, ceiling, growth, largest } = light.settings;
  const corner = split(attribute('uv')), position = attribute('position'), isStar = step(0.5, abs(corner.x));
  // Place de l'arche : elle avance le long de x ; les deux autres composantes sont celles du chantier.
  const offset = sub(position, uniform('archeArk', 'Vector3', () => light.ark)), squared = max(dot(offset, offset), 1e-14), toward = div(offset, power(squared, 0.5));
  // Aberration : la vitesse de l'arche, le long de x, rapproche toutes les étoiles de l'avant.
  const seen = normalize(add(toward, vec3(uniform('archeSpeed', 'Float', () => light.speed), 0, 0)));
  const direction = mix(position, seen, isStar);

  const spread = Math.PI * radius * radius * DISC_SHARE;
  const gain = uniform('archeStars', 'Float', () => values.stars + values.photo / (spread * shared.pixelAngle * shared.pixelAngle));
  // Le jet part à l'opposé du Soleil ou vers l'étoile visée, selon le bout où est la corolle : référence, `jetVeil` du modèle.
  const along = mul(split(seen).x, uniform('archeJet', 'Float', () => values.corolla)), { core, edge } = light.model.jet;
  const veiled = sub(1, mul(smoothstep(Math.cos(edge * DEG), Math.cos(core * DEG), along), uniform('archeVeil', 'Float', () => values.veil)));
  // L'éclat, tenu dans la couleur : flux / distance². On en sépare la luminance, qui dit si l'étoile grossit.
  const tint = split(attribute('color')).xyzOut, flux = dot(tint, parameter('archeLuminance', 'Vector3', new Vector3(0.2126, 0.7152, 0.0722)));
  const level = mul(mul(div(flux, squared), gain), veiled), shown = mul(min(level, ceiling), step(INVISIBLE, level)), grown = clamp(power(max(div(level, ceiling), 1), growth), 1, largest);
  const size = mul(mul(uniform('archeStar', 'Float', () => shared.pixelAngle * radius), grown), step(INVISIBLE, level));

  // Deux axes en travers de la direction, pris loin d'elle.
  const helper = mix(vec3(1, 0, 0), vec3(0, 1, 0), step(0.7, abs(split(direction).x)));
  const side = normalize(cross(helper, direction)), other = cross(direction, side);
  const placed = mul(add(direction, mul(add(mul(side, corner.x), mul(other, corner.y)), size)), DISTANCE);
  const output = new VertexOutputBlock('sommet');
  transform(system('viewProjection', 'ViewProjection'), vec4(placed, 1)).output.connectTo(output.vector);
  material.addOutputNode(output);

  const color = mix(mul(tint, uniform('archeBackdrop', 'Float', () => values.backdrop)), mul(div(tint, max(flux, 1e-30)), shown), isStar);
  const uv = attribute('uv'), fade = max(sub(1, dot(uv, uv)), 0), fragment = new FragmentOutputBlock('fragment');
  mul(color, mul(fade, fade)).connectTo(fragment.rgb);
  material.addOutputNode(fragment);
  material.backFaceCulling = false;
  material.alphaMode = Constants.ALPHA_ONEONE;
  material.forceAlphaBlending = true;
  material.transparencyMode = Material.MATERIAL_ALPHABLEND;
  material.build();
  return material;
}

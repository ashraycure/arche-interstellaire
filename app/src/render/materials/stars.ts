// Matériau des étoiles : un disque doux à l'écran, très loin, ajouté à l'image derrière tout le reste. La direction et l'éclat de chacune
// sont calculés depuis la place de l'arche : référence, `appearance` et `magnitudeOf` de src/model/sky.ts.
import type { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { VertexOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/vertexOutputBlock.js';
import { FragmentOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/fragmentOutputBlock.js';
import { PowBlock } from '@babylonjs/core/Materials/Node/Blocks/powBlock.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { BaseTexture } from '@babylonjs/core/Materials/Textures/baseTexture.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { abs, add, atan2, attribute, floor, clamp, cross, div, dot, lookup, max, min, mix, mul, normalize, parameter, smoothstep, split, sqrt, step, sub, system, transform, uniform, vec2, vec3, vec4, type Node } from './graph.ts';
import { DEG } from '../../model/index.ts';
import type { OutsideLight } from './exterior-light.ts';
import { createNodeMaterial } from './node-material.ts';
import { cellDraws } from './noise.ts';
import type { SharedValues } from './shared.ts';

/** Éloignement (m), en deçà du plan lointain, coins du cube du fond compris. */
const DISTANCE = 5e5;
/** Part de l'éclat du centre que le disque montre en moyenne : intégrale de (1 - r²)² sur le disque. */
const DISC_SHARE = 1 / 3;
/** Clarté moyenne de la carte de la Voie lactée, telle qu'enregistrée : outils/ciel/deriver_voie_lactee.py, à la racine du dépôt. */
const MILKY_WAY_MEAN = 1 / 32;
/**
 * Poussière d'étoiles : celles, trop faibles pour le catalogue, dont la Voie lactée est faite. La carte dit où elles sont nombreuses, pas où
 * est chacune : elles sont tirées au sort, une au plus par case du ciel, toujours les mêmes. Côté d'une case (degrés), marge qui tient une
 * étoile dans sa case (part du côté), rayon du disque (pixels), éclat de la plus brillante (en fois la clarté du fond à cet endroit).
 */
const DUST = { cell: 0.2, margin: 0.2, radius: 0.9, brightest: 14 };
/** Radiance sous laquelle une étoile n'est pas dessinée. */
const INVISIBLE = 0.002;

const power = (base: Node, exponent: number): Node => { const block = new PowBlock('pow'); base.connectTo(block.value); parameter('archeExponent', 'Float', exponent).connectTo(block.power); return block.output; };

/** `milkyWay` : carte de tout le ciel, qui répartit la clarté du fond ; sans elle, le fond est uni. */
export function createStarMaterial(scene: Scene, shared: SharedValues, light: OutsideLight, milkyWay: BaseTexture | null = null): NodeMaterial {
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

  // Le fond : la clarté des étoiles trop faibles pour être dessinées, répartie comme la Voie lactée. La direction, dans les axes de l'arche,
  // est ramenée aux axes équatoriaux ; la carte a 0 h au centre, l'ascension droite vers la gauche, le nord en haut.
  let backdrop: Node = mul(tint, uniform('archeBackdrop', 'Float', () => values.backdrop));
  if (milkyWay) {
    const toward = normalize(attribute('position')), [ex, ey, ez] = light.equatorial.map((row, k) => dot(toward, uniform(`archeEquatorial${k}`, 'Vector3', () => row)));
    const across = sub(0.5, div(atan2(ey, ex), 2 * Math.PI)), up = add(0.5, div(atan2(ez, sqrt(add(mul(ex, ex), mul(ey, ey)))), Math.PI));
    const stored = split(lookup('archeMilkyWay', milkyWay, vec2(across, up))).xyzOut;
    const cells = 1 / (DUST.cell * DEG), at = mul(toward, cells), cell = floor(at), [dx, dy, dz, drawn] = cellDraws(cell, 4), spread = 1 - 2 * DUST.margin;
    const away = sub(sub(at, cell), vec3(add(mul(dx, spread), DUST.margin), add(mul(dy, spread), DUST.margin), add(mul(dz, spread), DUST.margin)));
    const reach = uniform('archeDust', 'Float', () => Math.min(DUST.margin, shared.pixelAngle * cells * DUST.radius)), disc = max(sub(1, div(dot(away, away), mul(reach, reach))), 0);
    // Beaucoup d'étoiles faibles, peu de brillantes : le tirage à la puissance quatre.
    const faint = mul(drawn, drawn), dust = mul(mul(mul(disc, disc), mul(faint, faint)), DUST.brightest);
    backdrop = clamp(mul(mul(mul(mul(stored, stored), 1 / MILKY_WAY_MEAN), backdrop), add(1, dust)), 0, 1);
  }
  const color = mix(backdrop, mul(div(tint, max(flux, 1e-30)), shown), isStar);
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

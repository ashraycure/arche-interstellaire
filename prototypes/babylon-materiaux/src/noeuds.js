// Voie « noeuds » : matériau par nœuds construit par du code. Une seule définition ; le moteur écrit le GLSL ou le WGSL.
import { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { InstancesBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/instancesBlock.js';
import { VertexOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/vertexOutputBlock.js';
import { FragmentOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/fragmentOutputBlock.js';
import { LightBlock } from '@babylonjs/core/Materials/Node/Blocks/Dual/lightBlock.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import {
  abs, add, atan2, attribute, clamp, cross, degrees, derivatives, discardBelow, div, dot, exp, fract, length, max, min, mix, mul,
  normalize, parameter, product, sign, smoothstep, split, sqrt, step, sub, sum, system, transform, uniform, vec3,
} from './graph.js';

const pow5 = (x) => { const x2 = mul(x, x); return product(x2, x2, x); };

/** Longitude en degrés depuis « from », dans [0, 360[. Passe par fract : le bloc « mod » du moteur n'a pas le même sens en GLSL et en WGSL. */
const longitude = ({ y, z }, from) => mul(fract(div(sub(degrees(atan2(z, mul(y, -1))), from), 360)), 360);

function gain(lon, { start, ramps }, floorGain) {
  const profile = ramps.reduce((total, r) => add(total, mul(clamp(mul(sub(lon, r.from), r.slope), 0, 1), r.rise)), start);
  return mix(floorGain, 1, profile);
}

/** Diffus de Lambert et reflet GGX, comme archeReflect de chunks.js. */
function reflect(n, v, l, e, albedo, f0, specular, roughness) {
  const h = normalize(add(v, l)), nl = max(dot(n, l), 0), nv = add(abs(dot(n, v)), 1e-5);
  const nh = clamp(dot(n, h), 0, 1), vh = clamp(dot(v, h), 0, 1);
  const alpha = add(mul(roughness, roughness), 0.0005), a2 = mul(alpha, alpha), rest = sub(1, a2);
  const d = sub(1, product(nh, nh, rest)), side = (c) => sqrt(add(product(c, c, rest), a2));
  const visibility = div(0.5, add(mul(nl, side(nv)), mul(nv, side(nl))));
  const fresnel = add(f0, mul(sub(vec3(specular, specular, specular), f0), pow5(sub(1, vh))));
  const kept = sub(1, mul(specular, add(0.04, mul(0.96, pow5(sub(1, nh))))));
  const highlight = mul(div(a2, product(Math.PI, d, d)), visibility);
  return mul(mul(e, nl), add(mul(albedo, div(kept, Math.PI)), mul(fresnel, highlight)));
}

/** Longueur du trajet dans le cylindre d'air. */
function airLength(eye, ray, radius, halfLength) {
  const o = split(eye), r = split(ray);
  const planar = (p, q) => add(mul(p.y, q.y), mul(p.z, q.z));
  const a = max(planar(r, r), 1e-8), b = planar(o, r), c = sub(planar(o, o), mul(radius, radius));
  const disc = sub(mul(b, b), mul(a, c)), s = sqrt(max(disc, 0));
  const vx = mul(max(abs(r.x), 1e-5), sub(mul(step(0, r.x), 2), 1)); // garde le signe, jamais nul
  const xa = div(sub(mul(halfLength, -1), o.x), vx), xb = div(sub(halfLength, o.x), vx);
  const t0 = max(max(0, div(sub(mul(b, -1), s), a)), min(xa, xb)), t1 = min(min(1, div(sub(s, b), a)), max(xa, xb));
  return product(max(sub(t1, t0), 0), length(ray), step(0, disc));
}

function ridges(n, ray, s, { period, height, fade }) {
  const t = sub(mul(fract(div(s, period)), 2), 1), visible = sub(1, smoothstep(fade[0], fade[1], length(ray)));
  const slope = product(div(mul(t, -height), sqrt(max(sub(1, mul(t, t)), 0.04))), 2 / period, visible);
  const p = derivatives(ray), q = derivatives(s), r1 = cross(p.dy, n), r2 = cross(n, p.dx), det = dot(p.dx, r1);
  const gradient = mul(add(mul(r1, q.dx), mul(r2, q.dy)), mul(sign(det), slope));
  return normalize(sub(mul(n, abs(det)), gradient));
}

export function createRoute(scene, shared) {
  NodeMaterial.UseNativeShaderLanguageOfEngine = true; // sinon : GLSL traduit en WebGPU, par une bibliothèque téléchargée
  return {
    shadowNames: (material) => material.shadowNames,
    createMaterial(d) {
      const material = new NodeMaterial(d.id, scene);
      const constant3 = (name, values) => parameter(name, 'Vector3', new Vector3(...values));

      // Sommets
      const instances = new InstancesBlock('instances'), placed = instances.output;
      const ray4 = transform(placed, attribute('position')).output; // position relative à la caméra
      const normal4 = transform(placed, attribute('normal'), true).output;
      const output = new VertexOutputBlock('sommet');
      transform(system('viewProjection', 'ViewProjection'), ray4).output.connectTo(output.vector);
      material.addOutputNode(output);

      // Fragments
      const body = uniform('archeBody', 'Matrix', () => shared.body);
      const point = transform(body, ray4).xyz, place = split(point), ray = split(ray4).xyzOut;
      const eye = uniform('archeEye', 'Vector3', () => shared.body.getTranslation());
      if (d.cut) {
        const from = uniform('archeSectorFrom', 'Float', () => shared.sector.x), width = uniform('archeSectorWidth', 'Float', () => shared.sector.y);
        material.addOutputNode(discardBelow(longitude(place, from), width));
      }
      let color = constant3('archeEmission', d.emission);
      if (d.lit) {
        const view = mul(normalize(ray), -1), tint = mul(split(attribute('color')).xyzOut, split(attribute('instanceColor')).xyzOut);
        let n = normalize(split(normal4).xyzOut);
        if (d.doubleSided) n = mul(n, sub(mul(step(0, dot(n, view)), 2), 1));
        if (d.ridges) { const uv = split(attribute('uv')); n = ridges(n, ray, d.ridges.axis === 'u' ? uv.x : uv.y, d.ridges); }
        const roughness = parameter('archeRoughness', 'Float', d.roughness), metalness = parameter('archeMetalness', 'Float', d.metalness);
        const base = mul(constant3('archeAlbedo', d.albedo), tint), albedo = mul(base, sub(1, metalness));
        const f0 = mul(mix(vec3(0.04, 0.04, 0.04), base, metalness), d.specular);
        let e, l, turn = (direction) => direction;
        if (d.interior) {
          const spindle = clamp(place.x, -shared.light[3], shared.light[3]);
          l = normalize(sub(vec3(spindle, 0, 0), point));
          turn = (direction) => { const block = transform(body, direction, true); block.target = 2; return block.xyz; };
          let level = gain(longitude(place, 0), shared.profile, shared.air.w);
          if (d.shadows) {
            // Le bloc de lumière du moteur ne sert qu'à lire la carte d'ombres. Ne pas lui désigner la lumière (light.light = …) :
            // en 9.40.0 ce cas oublie la définition SHADOWS, et le programme ne compile pas dès que la lumière porte une ombre.
            const light = new LightBlock('ombre');
            ray4.connectTo(light.worldPosition);
            normal4.connectTo(light.worldNormal);
            level = mul(level, light.shadow);
          }
          e = mul(constant3('archeLight', shared.light.slice(0, 3)), level);
        } else {
          l = constant3('archeDirection', shared.spaceDirection.slice(0, 3));
          e = constant3('archeLight', shared.spaceLight.slice(0, 3));
        }
        const ambient = mul(constant3('archeAmbient', d.ambient.map((v) => v * shared.ambientScale)), albedo);
        color = sum(color, ambient, reflect(turn(n), turn(view), l, e, albedo, f0, d.specular, roughness));
      }
      if (d.interior) {
        const extinction = uniform('archeExtinction', 'Float', () => shared.air.x);
        const radius = uniform('archeAirRadius', 'Float', () => shared.air.y), halfLength = uniform('archeAirHalf', 'Float', () => shared.air.z);
        const travelled = airLength(eye, sub(point, eye), radius, halfLength);
        color = mix(constant3('archeAirColor', shared.airColor), color, exp(mul(travelled, mul(extinction, -1))));
      }
      const fragment = new FragmentOutputBlock('fragment');
      color.connectTo(fragment.rgb);
      material.addOutputNode(fragment);

      material.sideOrientation = Material.CounterClockWiseSideOrientation;
      material.backFaceCulling = !d.doubleSided;
      material.maxSimultaneousLights = 1;
      material.build();
      material.shadowNames = ['worldPos', ray4.associatedVariableName, 'vNormalW', `${normal4.associatedVariableName}.xyz`];
      return material;
    },
  };
}

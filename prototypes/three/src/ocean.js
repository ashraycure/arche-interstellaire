// Océan : pièce lisse du socle au loin, maillage proche déplacé par les vagues de Gerstner autour de la caméra.
// Un même matériau pour les deux ; la profondeur de la scène opaque est relue dans la passe en cours.
import * as THREE from 'three/webgpu';
import {
  Fn, cameraFar, cameraNear, cameraViewMatrix, cos, cubeTexture, dot, float, lights, mix, normalize, perspectiveDepthToViewZ,
  positionGeometry, positionView, positionWorld, reflect, screenUV, sin, smoothstep, texture, uv, varying, vec2, vec3, vec4,
  viewportDepthTexture,
} from 'three/tsl';
import { buildOceanPatch, oceanPatchPlacement } from '../../commun/index.mjs';
import { frameUniform } from './engine.js';
import { positionArk } from './lighting.js';
import { toGeometry } from './world.js';

const TWO_PI = Math.PI * 2;
// Recouvrement des deux nappes (m) : la pièce lointaine, à facettes d'un degré, passe un peu sous la vraie courbe.
const PATCH_OVERLAP = 40;
// Scintillement : pente moyenne des rides non représentées, renfort réglé à l'œil (1 serait le calcul physique), plafond de radiance.
const GLITTER_SLOPE = 0.25;
const GLITTER_GAIN = 4;
const GLITTER_LIMIT = 2;
// Deux couches de normales : pas du motif (m), défilement vers l'est et le nord (m/s), pente.
const DETAIL_LAYERS = [[11, 0.9, 0.5, 0.17], [47, -1.3, 1.1, 0.12]];

/** Carte répétable (pente u, pente v, hauteur), somme d'ondes à fréquences entières ; déterministe. */
function createSlopeTexture(size = 256) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({ length: 48 }, () => {
    const frequency = 1 + Math.floor(random() ** 1.6 * 22), heading = random() * TWO_PI;
    return { u: Math.round(frequency * Math.cos(heading)), v: Math.round(frequency * Math.sin(heading)), phase: random() * TWO_PI, amplitude: 1 / (1 + frequency) };
  });
  const encode = (value) => 127.5 + 127.5 * Math.max(-1, Math.min(1, value));
  const data = new Uint8Array(size * size * 4);
  for (let j = 0, o = 0; j < size; j++) {
    for (let i = 0; i < size; i++, o += 4) {
      let du = 0, dv = 0, height = 0;
      for (const { u, v, phase, amplitude } of waves) {
        const angle = TWO_PI * (u * i + v * j) / size + phase;
        du += amplitude * u * Math.cos(angle); dv += amplitude * v * Math.cos(angle); height += amplitude * Math.sin(angle);
      }
      data[o] = encode(du * 0.16); data[o + 1] = encode(dv * 0.16); data[o + 2] = encode(height * 0.3); data[o + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

export class Ocean {
  constructor(ark, { environment, light, ambient, farMesh, world }) {
    const { seaRadius, spindleHalf, halfLength } = ark.size;
    this.ark = ark;
    const circumference = TWO_PI * seaRadius;
    this.layers = DETAIL_LAYERS.map(([tile, vu, vv, slope]) => ({ tile: circumference / Math.round(circumference / tile), vu, vv, slope }));
    const phases = this.phases = ark.waves.map(() => frameUniform(0));
    const offsets = this.offsets = this.layers.map(() => frameUniform(new THREE.Vector2()));
    const center = this.center = frameUniform(new THREE.Vector2());
    const upAxis = this.upAxis = frameUniform(new THREE.Vector3());
    const eastAxis = this.eastAxis = frameUniform(new THREE.Vector3());
    const slopeMap = createSlopeTexture();
    const half = ark.bench('oceanPatchHalf'), fadeRange = ark.bench('waveFade');
    const spindleRadius = (ark.param('source_lumineuse.rayon_dessin') + ark.param('source_lumineuse.rayon_max_dessin')) / 2;
    const radiance = vec3(...ark.materials.spindle.colorLinear).mul(ark.materials.spindle.emissive);
    const deep = vec3(...new THREE.Color(ark.bench('oceanDeepColor')).toArray());
    const shallow = vec3(...new THREE.Color(ark.bench('oceanShallowColor')).toArray());

    // Un seul nœud pour les deux nappes : la copie n'a lieu qu'une fois, avant que l'eau n'écrive sa propre profondeur.
    // Par défaut le moteur copie dans une texture de 24 bits, incompatible avec la profondeur inversée : on lui donne la texture.
    const sceneDepth = viewportDepthTexture(screenUV, null, new THREE.DepthTexture(1, 1, THREE.FloatType));

    /** plane : écart (est, nord) au centre du maillage proche ; waveSlope : pente de la houle géométrique. */
    const createMaterial = (plane, waveSlope, discardPatch) => {
      const material = new THREE.MeshPhysicalNodeMaterial({ roughness: 1, metalness: 0, transparent: true });
      material.specularIntensity = 0; // la réflexion, fuseau étendu compris, est calculée ci-dessous
      material.lightsNode = lights([light, ambient]);
      // Une seule passe : sinon la profondeur relue contiendrait l'eau elle-même.
      material.side = THREE.FrontSide;
      if (discardPatch) material.maskNode = plane.x.abs().max(plane.y.abs()).greaterThan(half - PATCH_OVERLAP);

      const samples = this.layers.map(({ tile }, index) => texture(slopeMap, plane.div(tile).add(offsets[index])).rgb);
      const range = positionWorld.length();
      let slope = waveSlope.mul(smoothstep(150, 600, range).oneMinus()); // vagues sous le pixel : remplacées par l'adoucissement du reflet
      this.layers.forEach((layer, index) => { slope = slope.add(samples[index].xy.mul(2).sub(1).mul(smoothstep(layer.tile * 8, layer.tile * 35, range).oneMinus()).mul(layer.slope)); });
      const arc = plane.x.div(seaRadius);
      const upward = upAxis.mul(cos(arc)).sub(eastAxis.mul(sin(arc)));
      const eastward = eastAxis.mul(cos(arc)).add(upAxis.mul(sin(arc)));
      const normal = normalize(upward.sub(eastward.mul(slope.x)).sub(vec3(slope.y, 0, 0))).toVar();
      material.normalNode = cameraViewMatrix.mul(vec4(normal, 0)).xyz.normalize();

      const distance = positionWorld.length();
      const view = positionWorld.div(distance.max(1e-4));
      const facing = dot(view.negate(), normal).clamp(0.02, 1);
      const fresnel = float(0.02).add(float(0.98).mul(facing.oneMinus().pow(5)));
      const mirrored = reflect(view, normal);
      // Un rayon renvoyé sous la surface rencontrerait une autre vague : on le redresse.
      const lifted = normalize(mirrored.add(upward.mul(dot(mirrored, upward).negate().max(0).mul(2)))).toVar();
      const blur = smoothstep(50, 4000, distance).mul(2.5).add(1.5);
      // L'image a été prise sur l'axe : on la lit vers le point où le rayon touche la paroi, pas dans sa seule direction.
      const spread = lifted.yz.dot(lifted.yz).max(1e-6);
      const toward = positionArk.yz.dot(lifted.yz);
      const outside = positionArk.yz.dot(positionArk.yz).sub(seaRadius * seaRadius).min(0);
      const toWall = toward.negate().add(toward.mul(toward).sub(spread.mul(outside)).sqrt()).div(spread);
      const toEnd = float(halfLength).sub(positionArk.x.mul(lifted.x.sign())).div(lifted.x.abs().max(1e-6));
      const seen = positionArk.add(lifted.mul(toWall.min(toEnd)));
      const surroundings = cubeTexture(environment, seen).level(blur).rgb;

      // Reflet du fuseau : rencontre du rayon réfléchi avec le cylindre lumineux, bord adouci par les rides non résolues.
      const travel = toward.negate().div(spread);
      const miss = positionArk.y.mul(lifted.z).sub(positionArk.z.mul(lifted.y)).abs().div(spread.sqrt());
      const reach = positionArk.x.add(lifted.x.mul(travel)).abs();
      const soft = smoothstep(20, 3000, distance).mul(600).add(100);
      const glint = smoothstep(float(spindleRadius).sub(soft.mul(0.5)), float(spindleRadius).add(soft), miss).oneMinus()
        .mul(smoothstep(float(spindleHalf).sub(soft.mul(0.5)), float(spindleHalf).add(soft), reach).oneMinus())
        .mul(travel.greaterThan(0).select(1, 0));
      // Scintillement : pentes trop fines pour la carte de normales, lobe de Beckmann autour de la direction du fuseau.
      const toSpindle = vec3(positionArk.x.clamp(-spindleHalf, spindleHalf), 0, 0).sub(positionArk).normalize();
      const halfway = normalize(toSpindle.sub(view));
      const alignment = dot(halfway, normal).clamp(0.05, 1);
      const tilt = alignment.mul(alignment).reciprocal().sub(1); // carré de la pente nécessaire
      const spreadSquared = GLITTER_SLOPE * GLITTER_SLOPE;
      const lobe = tilt.div(-spreadSquared).exp().div(alignment.pow(4).mul(Math.PI * spreadSquared));
      const halfFresnel = float(0.02).add(float(0.98).mul(dot(halfway, toSpindle).clamp(0, 1).oneMinus().pow(5)));
      const glitter = lobe.mul(halfFresnel).mul(ark.bench('lightIntensity') * GLITTER_GAIN).div(facing.max(0.1).mul(4)).min(GLITTER_LIMIT);
      const reflection = mix(surroundings, radiance, glint);

      // Épaisseur d'eau traversée.
      const sceneZ = perspectiveDepthToViewZ(sceneDepth, cameraNear, cameraFar);
      const pathLength = positionView.z.sub(sceneZ).max(0).mul(distance.div(positionView.z.negate().max(0.01))).toVar();
      const verticalDepth = pathLength.mul(dot(view, upward).abs());
      const body = mix(deep, shallow, verticalDepth.mul(-0.16).exp());
      const froth = samples[0].z.mul(0.6).add(samples[1].z.mul(0.4));
      const edgeWidth = float(1.1).add(distance.mul(0.0035)); // jamais plus fin qu'un pixel ou deux, mais alors plus pâle
      const shore = smoothstep(0, edgeWidth, verticalDepth).oneMinus();
      const foam = shore.mul(smoothstep(0.32, 0.62, froth.add(shore.mul(0.35)))).clamp(0, 1).mul(float(1.1).div(edgeWidth)).toVar();

      material.colorNode = mix(body, vec3(0.82, 0.88, 0.9), foam);
      material.emissiveNode = reflection.mul(fresnel).add(vec3(...ark.bench('lightColor')).mul(glitter)).mul(foam.oneMinus());
      material.opacityNode = pathLength.mul(-0.13).exp().mul(fresnel.oneMinus()).oneMinus().max(foam);
      return material;
    };

    // Au loin : uv du socle = (arc depuis la longitude -180°, x), ramené au centre du maillage proche.
    const fromCenter = vec2(uv().x.sub(circumference / 2), uv().y.sub(this.axialOrigin(farMesh))).sub(center);
    const wrapped = vec2(fromCenter.x.sub(fromCenter.x.div(circumference).round().mul(circumference)), fromCenter.y);
    farMesh.material = createMaterial(wrapped, vec2(0), true);
    farMesh.castShadow = false;

    // De près : vagues de Gerstner du socle.
    const waveSlope = vec2(0).toVar('waveSlope');
    const displaced = Fn(() => {
      const plane = uv();
      const fade = smoothstep(fadeRange[0], fadeRange[1], plane.length()).oneMinus();
      const offset = vec3(0).toVar(); // est, nord, haut
      waveSlope.assign(vec2(0));
      ark.waves.forEach((wave, index) => {
        const phase = phases[index].add(plane.x.mul(wave.ku)).add(plane.y.mul(wave.kv));
        const s = sin(phase).mul(fade).mul(wave.amplitude), c = cos(phase).mul(fade).mul(wave.amplitude);
        offset.addAssign(vec3(s.mul(-wave.horizontal * wave.du), s.mul(-wave.horizontal * wave.dv), c));
        waveSlope.addAssign(vec2(s.mul(-wave.ku), s.mul(-wave.kv)));
      });
      const arc = plane.x.div(seaRadius), c = cos(arc), s = sin(arc);
      return positionGeometry.add(vec3(c, s, 0).mul(offset.x)).add(vec3(s.negate(), c, 0).mul(offset.z)).add(vec3(0, 0, -1).mul(offset.y));
    })();
    const near = createMaterial(varying(uv(), 'vOceanPlane'), varying(waveSlope, 'vOceanSlope'), false);
    near.positionNode = displaced;
    this.patch = new THREE.Mesh(toGeometry(buildOceanPatch(ark)), near);
    this.patch.name = 'océan proche';
    this.patch.frustumCulled = false;
    this.patch.receiveShadow = true;
    this.patch.renderOrder = 1;
    this.anchor = { object: world.add(this.patch, [0, 0, 0]), entry: world.anchored.at(-1) };
  }

  /** uv.y du socle court depuis le bout sud de la pièce : sa position axiale se lit sur le maillage. */
  axialOrigin(mesh) {
    const { position, uv: coordinates } = mesh.geometry.attributes;
    return -(position.getX(0) - coordinates.getY(0));
  }

  /** Avant FloatingWorld.follow : tout ce qui demande la double précision. */
  update(position, time) {
    const { ark } = this, placement = oceanPatchPlacement(ark, position), frame = ark.surfaceFrame(placement.lon, placement.x);
    this.anchor.entry.anchor = placement.anchor;
    this.patch.quaternion.fromArray(placement.quaternion);
    this.center.value.set(placement.u, placement.v);
    this.upAxis.value.set(...frame.up);
    this.eastAxis.value.set(...frame.east);
    ark.waves.forEach((wave, index) => { this.phases[index].value = ark.wavePhase(wave, placement.u, placement.v, time); });
    this.layers.forEach(({ tile, vu, vv }, index) => {
      this.offsets[index].value.set(((placement.u + vu * time) / tile) % 1, ((placement.v + vv * time) / tile) % 1);
    });
  }
}

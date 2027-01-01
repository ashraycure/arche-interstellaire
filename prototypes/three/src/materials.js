// Matériaux physiques du moteur, réglés depuis le socle, et motifs calculés dans le shader.
import * as THREE from 'three/webgpu';
import {
  Fn, cameraProjectionMatrix, cameraViewMatrix, cos, float, fract, fwidth, lights, modelWorldMatrix, normalWorld, positionGeometry,
  positionWorld, screenSize, smoothstep, uv, varying, vec2, vec3, vec4,
} from 'three/tsl';
import { positionArk } from './lighting.js';

const toView = (direction) => cameraViewMatrix.mul(vec4(direction, 0)).xyz.normalize();

/** Bourrelets de la coque : normale penchée selon un profil festonné, estompée avec la distance et sous la taille du pixel. */
function ridgeNormal({ axis, period, height, fade }) {
  return Fn(() => {
    const along = axis === 'v' ? uv().y : uv().x;
    const phase = fract(along.div(period)).mul(2).sub(1);
    const pixel = fwidth(along);
    const visible = smoothstep(fade[0], fade[1], positionWorld.length()).oneMinus().mul(smoothstep(period * 0.25, period * 0.6, pixel).oneMinus());
    // Parabole de flèche `height` : pente nulle au sommet, maximale au creux entre deux bourrelets.
    const slope = phase.mul(-4 * height / period).mul(visible);
    const outward = vec3(0, positionArk.yz).normalize();
    const direction = axis === 'v' ? vec3(1, 0, 0) : vec3(1, 0, 0).cross(outward).negate();
    return toView(normalWorld.sub(direction.mul(slope)).normalize());
  })();
}

/** Ouvertures de moteurs : disques au centre d'un pavage hexagonal, remplacés au loin par leur part de surface. */
function engineOpenings({ width, opening }) {
  return Fn(() => {
    const cell = vec2(Math.sqrt(3), 1).mul(width);
    const point = uv();
    const first = fract(point.div(cell).add(0.5)).sub(0.5).mul(cell);
    const second = fract(point.div(cell)).sub(0.5).mul(cell);
    const distance = first.length().min(second.length());
    const pixel = fwidth(point.x).max(fwidth(point.y)).max(1e-4);
    const disc = smoothstep(float(opening / 2).sub(pixel), float(opening / 2).add(pixel), distance).oneMinus();
    const coverage = Math.PI * (opening / 2) ** 2 / (width * width * Math.sqrt(3) / 2);
    return disc.mix(coverage, smoothstep(width * 0.3, width * 0.8, pixel));
  })();
}

/** Câble plus fin qu'un pixel : épaisseur tenue à un pixel, opacité réduite d'autant. */
function thickenCable(material, radius) {
  const center = modelWorldMatrix.mul(vec4(positionGeometry.x, 0, 0, 1)).xyz;
  const pixelRadius = center.length().div(cameraProjectionMatrix.element(1).y.mul(screenSize.y)); // un demi-pixel, en mètres
  const factor = pixelRadius.div(radius).max(1);
  material.positionNode = vec3(positionGeometry.x, positionGeometry.yz.mul(factor));
  material.opacityNode = varying(factor).reciprocal();
  material.transparent = true;
}

/** Fabrique : un matériau par identifiant du socle et selon la présence de couleurs par sommet. */
export function createMaterials(ark, lightSets) {
  const cache = new Map();
  const nodes = { interior: lights(lightSets.interior), exterior: lights(lightSets.exterior) };
  return (part) => {
    const source = ark.materials[part.material], colored = !!part.mesh.colors, key = `${part.material}|${colored}|${part.thin ?? false}`;
    if (cache.has(key)) return cache.get(key);
    const color = new THREE.Color(...source.colorLinear);
    let material;
    if (source.emissive) {
      material = new THREE.MeshBasicNodeMaterial();
      const radiance = vec3(...source.colorLinear).mul(source.emissive);
      material.colorNode = source.pattern?.type === 'hexagons' ? radiance.mul(engineOpenings(source.pattern).mul(0.985).add(0.015)) : radiance;
    } else {
      material = new THREE.MeshStandardNodeMaterial({ color, roughness: source.roughness, metalness: source.metalness, vertexColors: colored });
      material.lightsNode = nodes[source.lighting];
      if (source.pattern?.type === 'ridges') material.normalNode = ridgeNormal(source.pattern);
    }
    material.name = key;
    material.fog = source.lighting === 'interior';
    material.side = source.doubleSided ? THREE.DoubleSide : THREE.FrontSide;
    // Par défaut le moteur dessine les faces arrière dans la carte d'ombres ; nos pièces sont souvent ouvertes.
    material.shadowSide = THREE.DoubleSide;
    if (part.thin) thickenCable(material, part.radius);
    cache.set(key, material);
    return material;
  };
}

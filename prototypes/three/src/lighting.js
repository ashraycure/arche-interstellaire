// Lumière du fuseau : une lumière « directionnelle » dont la direction change à chaque pixel.
// Le moteur laisse déclarer un type de lumière et son nœud ; il fournit alors lui-même le modèle
// physique, la carte d'ombres et son filtrage.
import * as THREE from 'three/webgpu';
import { Fn, atan, cameraViewMatrix, clamp, float, positionWorld, sqrt, texture, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { cameraArk } from './engine.js';

/** Position du fragment dans le repère de l'arche (simple précision : réservée à l'éclairement et à l'air). */
export const positionArk = positionWorld.add(cameraArk);

const PROFILE_SAMPLES = 720;

/** g(longitude) du socle, échantillonnée dans une texture d'une rangée. */
function createProfileTexture(ark) {
  const data = new Float32Array(PROFILE_SAMPLES * 4);
  for (let i = 0; i < PROFILE_SAMPLES; i++) data[4 * i] = ark.lightGain((i + 0.5) / PROFILE_SAMPLES * 360);
  const half = new Uint16Array(data.length).map((_, i) => THREE.DataUtils.toHalfFloat(data[i]));
  const map = new THREE.DataTexture(half, PROFILE_SAMPLES, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  map.wrapS = THREE.RepeatWrapping;
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export class SpindleLight extends THREE.DirectionalLight {
  constructor(ark) {
    super(new THREE.Color(...ark.bench('lightColor')), ark.bench('lightIntensity'));
    this.type = 'SpindleLight';
    this.halfLength = uniform(ark.size.spindleHalf);
    this.profileTexture = createProfileTexture(ark);
    const half = ark.bench('shadowWidth') / 2, size = ark.bench('shadowMapSize');
    this.castShadow = true;
    this.shadow.mapSize.set(size, size);
    Object.assign(this.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 0, far: ark.bench('shadowDepth') });
    this.shadow.radius = 1.5;
    this.shadow.bias = -0.0001;
    this.shadow.normalBias = 0.25;
    // Couche 1 : silhouettes d'arbres dessinées dans la seule carte d'ombres.
    this.shadow.camera.layers.enable(1);
  }

  /** Cadre la carte d'ombres ; la position est d'abord arrondie au pixel de la carte pour que les bords ne rampent pas. */
  follow(ark, position) {
    const texel = ark.bench('shadowWidth') / ark.bench('shadowMapSize'), surface = ark.toSurface(position);
    const snap = (meters) => Math.round(meters / texel) * texel;
    const frame = ark.shadowFrame(ark.surfacePoint(snap(surface.lon * ark.size.degree) / ark.size.degree, snap(surface.x), surface.altitude));
    const center = new THREE.Vector3(...frame.center.map((v, a) => v - position[a]));
    this.target.position.copy(center);
    this.position.copy(center).addScaledVector(new THREE.Vector3(...frame.direction), frame.depth / 2);
    this.shadow.camera.up.set(...frame.up);
    return frame;
  }
}

class SpindleLightNode extends THREE.DirectionalLightNode {
  static get type() { return 'SpindleLightNode'; }

  setupDirect() {
    const { halfLength, profileTexture } = this.light;
    const direction = vec3(clamp(positionArk.x, halfLength.negate(), halfLength), 0, 0).sub(positionArk).normalize();
    const longitude = atan(positionArk.z, positionArk.y.negate()).div(2 * Math.PI);
    const gain = texture(profileTexture, vec2(longitude, 0.5)).level(0).r;
    return { lightDirection: cameraViewMatrix.mul(vec4(direction, 0)).xyz, lightColor: this.colorNode.mul(gain) };
  }
}
SpindleLight.registerNode(SpindleLightNode);

/** Ambiante constante, diffuse seulement. Depuis la r188 celle du moteur se reflète aussi sur les matériaux lisses, ce qui blanchit l'eau rasante. */
export class DiffuseAmbientLight extends THREE.AmbientLight {}

class DiffuseAmbientLightNode extends THREE.AmbientLightNode {
  static get type() { return 'DiffuseAmbientLightNode'; }

  setup(builder) { builder.context.irradiance.addAssign(this.colorNode); }
}
DiffuseAmbientLight.registerNode(DiffuseAmbientLightNode);

/** Part du voile d'air (0 à 1), selon la longueur du rayon comprise dans le cylindre de l'océan : même calcul que ark.airDistance. */
export function airVeilFactor(ark) {
  const radius = ark.size.seaRadius, halfLength = ark.size.halfLength;
  return Fn(() => {
    const distance = positionWorld.length().max(1e-4);
    const direction = positionWorld.div(distance);
    const a = direction.yz.dot(direction.yz).max(1e-9);
    const b = cameraArk.yz.dot(direction.yz);
    const c = cameraArk.yz.dot(cameraArk.yz).sub(radius * radius);
    const discriminant = b.mul(b).sub(a.mul(c));
    const root = sqrt(discriminant.max(0));
    const axial = direction.x.abs().max(1e-7).mul(direction.x.lessThan(0).select(-1, 1));
    const first = float(-halfLength).sub(cameraArk.x).div(axial);
    const second = float(halfLength).sub(cameraArk.x).div(axial);
    const near = b.negate().sub(root).div(a).max(0).max(first.min(second));
    const far = b.negate().add(root).div(a).min(distance).min(first.max(second));
    const inside = discriminant.greaterThan(0).select(far.sub(near).max(0), 0);
    return float(1).sub(inside.mul(-ark.bench('airExtinction')).exp());
  })();
}

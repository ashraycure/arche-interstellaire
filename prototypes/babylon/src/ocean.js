// Océan : la pièce lisse du socle au loin, le maillage proche à quatre vagues de Gerstner autour de la caméra, un seul programme.
// Le diffus, l'ombre et l'ambiante restent ceux du matériau physique ; reflets, teinte et écume sont écrits ici.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { BaseTexture } from '@babylonjs/core/Materials/Textures/baseTexture.js';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { ReflectionProbe } from '@babylonjs/core/Probes/reflectionProbe.js';
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';
import { buildOceanPatch, createRandom, hexToLinear, oceanPatchPlacement } from '../../commun/index.mjs';
import { createMaterial, fillGeometry } from './parts.js';

const WAVES = 4;
/** Couches de normales : taille d'un motif (m), vitesses est et nord (motifs par seconde), pente. Choix de rendu, pas une cote. */
const LAYERS = [
  { size: 23, speed: [0.021, 0.013], slope: 0.33 },
  { size: 7.3, speed: [-0.031, 0.047], slope: 0.27 },
];
/** Recouvrement (m) du maillage proche par l'océan lointain, dont les facettes s'écartent un peu du cylindre. */
const OVERLAP = 4;
const [SLOPE_A, SLOPE_B] = LAYERS.map((l) => l.slope.toFixed(3));

const GLSL = {
  vertexPosition: `
#ifdef ARCHE_OCEAN_PATCH
{
  float oceanKeep = 1.0 - smoothstep(oceanLook.x, oceanLook.y, length(uvUpdated));
  for (int i = 0; i < ${WAVES}; i++) {
    float phase = oceanWaveB[i].z + dot(oceanWaveA[i].xy, uvUpdated);
    float a = oceanWaveA[i].z * oceanKeep;
    float side = oceanWaveA[i].w * a * sin(phase);
    positionUpdated += vec3(-side * oceanWaveB[i].x, a * cos(phase), side * oceanWaveB[i].y);
  }
}
#endif
`,
  fragmentDefinitions: `
uniform highp sampler2D oceanDepth;
uniform sampler2D oceanRipples;
uniform samplerCube oceanEnvironment;
vec2 oceanLocal(vec3 p) {
  float angle = atan(p.y * oceanFrame.y + p.z * oceanFrame.x, -p.y * oceanFrame.x + p.z * oceanFrame.y);
  return vec2(angle * archeAir.y, p.x - oceanFrame.z);
}
float oceanViewDepth(float d) { return oceanLook.z * oceanLook.w / (d * (oceanLook.w - oceanLook.z) + oceanLook.z); }
`,
  beforeLights: `
vec3 oceanPoint = vPositionW + archeEye.xyz;
vec2 oceanUv = oceanLocal(oceanPoint);
vec3 rippleA = texture2D(oceanRipples, oceanUv * oceanLayerA.xy + oceanLayerA.zw).rgb;
vec3 rippleB = texture2D(oceanRipples, oceanUv * oceanLayerB.xy + oceanLayerB.zw).rgb;
#ifndef ARCHE_OCEAN_PATCH
if (max(abs(oceanUv.x), abs(oceanUv.y)) < oceanFrame.w) discard;
#endif
vec3 oceanUp = -normalize(vec3(0.0, oceanPoint.yz));
vec3 oceanEast = vec3(0.0, -oceanUp.z, oceanUp.y);
vec3 oceanSlope = vec3((rippleA.rg * 2.0 - 1.0) * ${SLOPE_A} + (rippleB.rg * 2.0 - 1.0) * ${SLOPE_B}, 0.0);
#ifdef ARCHE_OCEAN_PATCH
{
  float keep = 1.0 - smoothstep(oceanLook.x, oceanLook.y, length(vMainUV1));
  for (int i = 0; i < ${WAVES}; i++) {
    float phase = oceanWaveB[i].z + dot(oceanWaveA[i].xy, vMainUV1);
    float a = oceanWaveA[i].z * keep;
    oceanSlope += vec3(oceanWaveA[i].xy * a * sin(phase), oceanWaveB[i].w * oceanWaveA[i].w * a * cos(phase));
  }
}
#endif
normalW = normalize(oceanEast * oceanSlope.x + vec3(1.0, 0.0, 0.0) * oceanSlope.y + oceanUp * (1.0 - oceanSlope.z));
float oceanRay = length(vPositionW);
// Le plus lointain de cinq texels : au bord d'une pièce, la profondeur résolue est celle d'un seul échantillon.
ivec2 oceanPixel = ivec2(gl_FragCoord.xy);
float oceanFarthest = texelFetch(oceanDepth, oceanPixel, 0).r;
oceanFarthest = min(oceanFarthest, min(texelFetch(oceanDepth, oceanPixel + ivec2(1, 0), 0).r, texelFetch(oceanDepth, oceanPixel - ivec2(1, 0), 0).r));
oceanFarthest = min(oceanFarthest, min(texelFetch(oceanDepth, oceanPixel + ivec2(0, 1), 0).r, texelFetch(oceanDepth, oceanPixel - ivec2(0, 1), 0).r));
float oceanBehind = oceanViewDepth(oceanFarthest);
float oceanColumn = max(oceanRay * (oceanBehind / oceanViewDepth(gl_FragCoord.z) - 1.0), 0.0);
float oceanFoamNoise = rippleA.b * 0.6 + rippleB.b * 0.4;
float oceanFoam = (1.0 - smoothstep(0.2, 3.2, oceanColumn)) * smoothstep(0.30, 0.62, oceanFoamNoise + 0.35 * (1.0 - smoothstep(0.0, 1.2, oceanColumn)));
surfaceAlbedo = mix(mix(oceanShallow.rgb, oceanDeep.rgb, 1.0 - exp(-oceanColumn * 0.1)), vec3(0.85), oceanFoam);
`,
  beforeFog: `
{
  vec3 ray = normalize(vPositionW);
  vec3 bounce = reflect(ray, normalW);
  float rise = dot(bounce, oceanUp);
  bounce = normalize(bounce + oceanUp * max(0.02 - rise, 0.0));
  float fresnel = (0.02 + 0.98 * pow(1.0 - clamp(dot(-ray, normalW), 0.0, 1.0), 5.0)) * (1.0 - oceanFoam);
  float spread = max(dot(bounce.yz, bounce.yz), 1e-4);
  float along = -dot(oceanPoint.yz, bounce.yz) / spread;
  // La carte est prise au centre : on vise le point du cylindre, ou du fond, que le rayon atteint.
  float reach = min(2.0 * along, (archeAir.z - sign(bounce.x) * oceanPoint.x) / max(abs(bounce.x), 1e-4));
  vec3 seen = oceanPoint + bounce * reach;
  vec3 mirrored = textureLod(oceanEnvironment, vec3(seen.x, -seen.yz), mix(1.0, 3.5, smoothstep(50.0, 1500.0, oceanRay))).rgb;
  float miss = length(oceanPoint.yz + bounce.yz * along);
  float soft = 100.0 + 600.0 * smoothstep(20.0, 3000.0, oceanRay); // rides non résolues
  float hit = (1.0 - smoothstep(oceanSpindle.w - soft, oceanSpindle.w + soft, miss)) * (1.0 - smoothstep(archeSpindle.x - soft, archeSpindle.x + soft, abs(oceanPoint.x + bounce.x * along)));
  // Un reflet étalé perd en éclat ce qu'il gagne en surface.
  float glare = oceanSpindle.w / (oceanSpindle.w + soft);
  mirrored = mix(mirrored, oceanSpindle.rgb * glare * glare * exp(-archeAir.x * along), hit * step(0.0, along));
  finalColor.rgb = finalColor.rgb * (1.0 - fresnel) + mirrored * fresnel;
}
`,
};

const WGSL = {
  vertexPosition: `
#ifdef ARCHE_OCEAN_PATCH
{
  let oceanKeep = 1.0 - smoothstep(uniforms.oceanLook.x, uniforms.oceanLook.y, length(uvUpdated));
  for (var i = 0; i < ${WAVES}; i++) {
    let wa = uniforms.oceanWaveA[i];
    let wb = uniforms.oceanWaveB[i];
    let phase = wb.z + dot(wa.xy, uvUpdated);
    let a = wa.z * oceanKeep;
    let side = wa.w * a * sin(phase);
    positionUpdated += vec3f(-side * wb.x, a * cos(phase), side * wb.y);
  }
}
#endif
`,
  fragmentDefinitions: `
var oceanDepth: texture_2d<f32>; // le moteur résout la profondeur à quatre échantillons dans une texture r32float
var oceanRipplesSampler: sampler;
var oceanRipples: texture_2d<f32>;
var oceanEnvironmentSampler: sampler;
var oceanEnvironment: texture_cube<f32>;
fn oceanLocal(p: vec3f) -> vec2f {
  let angle = atan2(p.y * uniforms.oceanFrame.y + p.z * uniforms.oceanFrame.x, -p.y * uniforms.oceanFrame.x + p.z * uniforms.oceanFrame.y);
  return vec2f(angle * uniforms.archeAir.y, p.x - uniforms.oceanFrame.z);
}
fn oceanViewDepth(d: f32) -> f32 { return uniforms.oceanLook.z * uniforms.oceanLook.w / (d * (uniforms.oceanLook.w - uniforms.oceanLook.z) + uniforms.oceanLook.z); }
`,
  beforeLights: `
let oceanPoint = fragmentInputs.vPositionW + uniforms.archeEye.xyz;
let oceanUv = oceanLocal(oceanPoint);
let rippleA = textureSample(oceanRipples, oceanRipplesSampler, oceanUv * uniforms.oceanLayerA.xy + uniforms.oceanLayerA.zw).rgb;
let rippleB = textureSample(oceanRipples, oceanRipplesSampler, oceanUv * uniforms.oceanLayerB.xy + uniforms.oceanLayerB.zw).rgb;
#ifndef ARCHE_OCEAN_PATCH
if (max(abs(oceanUv.x), abs(oceanUv.y)) < uniforms.oceanFrame.w) { discard; }
#endif
let oceanUp = -normalize(vec3f(0.0, oceanPoint.yz));
let oceanEast = vec3f(0.0, -oceanUp.z, oceanUp.y);
var oceanSlope = vec3f((rippleA.rg * 2.0 - 1.0) * ${SLOPE_A} + (rippleB.rg * 2.0 - 1.0) * ${SLOPE_B}, 0.0);
#ifdef ARCHE_OCEAN_PATCH
{
  let keep = 1.0 - smoothstep(uniforms.oceanLook.x, uniforms.oceanLook.y, length(fragmentInputs.vMainUV1));
  for (var i = 0; i < ${WAVES}; i++) {
    let wa = uniforms.oceanWaveA[i];
    let wb = uniforms.oceanWaveB[i];
    let phase = wb.z + dot(wa.xy, fragmentInputs.vMainUV1);
    let a = wa.z * keep;
    oceanSlope += vec3f(wa.xy * a * sin(phase), wb.w * wa.w * a * cos(phase));
  }
}
#endif
normalW = normalize(oceanEast * oceanSlope.x + vec3f(1.0, 0.0, 0.0) * oceanSlope.y + oceanUp * (1.0 - oceanSlope.z));
let oceanRay = length(fragmentInputs.vPositionW);
let oceanPixel = vec2i(fragmentInputs.position.xy);
var oceanFarthest = textureLoad(oceanDepth, oceanPixel, 0).r;
oceanFarthest = min(oceanFarthest, min(textureLoad(oceanDepth, oceanPixel + vec2i(1, 0), 0).r, textureLoad(oceanDepth, oceanPixel - vec2i(1, 0), 0).r));
oceanFarthest = min(oceanFarthest, min(textureLoad(oceanDepth, oceanPixel + vec2i(0, 1), 0).r, textureLoad(oceanDepth, oceanPixel - vec2i(0, 1), 0).r));
let oceanBehind = oceanViewDepth(oceanFarthest);
let oceanColumn = max(oceanRay * (oceanBehind / oceanViewDepth(fragmentInputs.position.z) - 1.0), 0.0);
let oceanFoamNoise = rippleA.b * 0.6 + rippleB.b * 0.4;
let oceanFoam = (1.0 - smoothstep(0.2, 3.2, oceanColumn)) * smoothstep(0.30, 0.62, oceanFoamNoise + 0.35 * (1.0 - smoothstep(0.0, 1.2, oceanColumn)));
surfaceAlbedo = mix(mix(uniforms.oceanShallow.rgb, uniforms.oceanDeep.rgb, 1.0 - exp(-oceanColumn * 0.1)), vec3f(0.85), oceanFoam);
`,
  beforeFog: `
{
  let ray = normalize(fragmentInputs.vPositionW);
  var bounce = reflect(ray, normalW);
  let rise = dot(bounce, oceanUp);
  bounce = normalize(bounce + oceanUp * max(0.02 - rise, 0.0));
  let fresnel = (0.02 + 0.98 * pow(1.0 - clamp(dot(-ray, normalW), 0.0, 1.0), 5.0)) * (1.0 - oceanFoam);
  let spread = max(dot(bounce.yz, bounce.yz), 1e-4);
  let along = -dot(oceanPoint.yz, bounce.yz) / spread;
  let reach = min(2.0 * along, (uniforms.archeAir.z - sign(bounce.x) * oceanPoint.x) / max(abs(bounce.x), 1e-4));
  let seen = oceanPoint + bounce * reach;
  var mirrored = textureSampleLevel(oceanEnvironment, oceanEnvironmentSampler, vec3f(seen.x, -seen.yz), mix(1.0, 3.5, smoothstep(50.0, 1500.0, oceanRay))).rgb;
  let miss = length(oceanPoint.yz + bounce.yz * along);
  let soft = 100.0 + 600.0 * smoothstep(20.0, 3000.0, oceanRay);
  let hit = (1.0 - smoothstep(uniforms.oceanSpindle.w - soft, uniforms.oceanSpindle.w + soft, miss)) * (1.0 - smoothstep(uniforms.archeSpindle.x - soft, uniforms.archeSpindle.x + soft, abs(oceanPoint.x + bounce.x * along)));
  let glare = uniforms.oceanSpindle.w / (uniforms.oceanSpindle.w + soft);
  mirrored = mix(mirrored, uniforms.oceanSpindle.rgb * glare * glare * exp(-uniforms.archeAir.x * along), hit * step(0.0, along));
  finalColor = vec4f(finalColor.rgb * (1.0 - fresnel) + mirrored * fresnel, finalColor.a);
}
`,
};

class OceanPlugin extends MaterialPluginBase {
  constructor(material, ocean, patch) {
    super(material, 'ArcheOcean', 190, { ARCHE_OCEAN: false, ARCHE_OCEAN_PATCH: false });
    this.ocean = ocean;
    this.patch = patch;
    this._enable(true);
  }

  getClassName() { return 'OceanPlugin'; }

  isCompatible() { return true; }

  prepareDefinesBeforeAttributes(defines) {
    defines.ARCHE_OCEAN = true;
    defines.ARCHE_OCEAN_PATCH = this.patch;
    defines._needUVs = true;
    defines.MAINUV1 = true;
  }

  getSamplers(samplers) { samplers.push('oceanDepth', 'oceanRipples', 'oceanEnvironment'); }

  getUniforms() {
    const names = ['oceanFrame', 'oceanLook', 'oceanLayerA', 'oceanLayerB', 'oceanShallow', 'oceanDeep', 'oceanSpindle'];
    return { ubo: [
      ...names.map((name) => ({ name, size: 4, type: 'vec4' })),
      { name: 'oceanWaveA', size: 4, type: 'vec4', arraySize: WAVES }, { name: 'oceanWaveB', size: 4, type: 'vec4', arraySize: WAVES },
    ] };
  }

  isReadyForSubMesh() { return !!this.ocean.depthTexture; }

  bindForSubMesh(ubo) {
    const { values, arrays } = this.ocean;
    for (const name in values) ubo.updateFloat4(name, ...values[name]);
    for (const name in arrays) ubo.updateArray(name, arrays[name]);
    ubo.setTexture('oceanDepth', this.ocean.depthTexture);
    ubo.setTexture('oceanRipples', this.ocean.ripples);
    ubo.setTexture('oceanEnvironment', this.ocean.environment);
  }

  getCustomCode(shaderType, shaderLanguage) {
    const code = shaderLanguage === 1 ? WGSL : GLSL;
    if (shaderType === 'vertex') return { CUSTOM_VERTEX_UPDATE_POSITION: code.vertexPosition };
    return { CUSTOM_FRAGMENT_DEFINITIONS: code.fragmentDefinitions, CUSTOM_FRAGMENT_BEFORE_LIGHTS: code.beforeLights, CUSTOM_FRAGMENT_BEFORE_FOG: code.beforeFog };
  }
}

/** Motif de rides sans raccord : pentes est et nord dans rouge et vert, hauteur dans bleu. */
function createRipples(scene, size = 256) {
  const random = createRandom(20260), components = [];
  for (let k = 0; k < 48; k++) {
    const angle = random() * 2 * Math.PI, frequency = 2 + 22 * random() ** 1.6;
    const fx = Math.round(Math.cos(angle) * frequency), fy = Math.round(Math.sin(angle) * frequency), f = Math.hypot(fx, fy);
    if (f) components.push({ fx, fy, amplitude: 1 / f ** 1.35, phase: random() * 2 * Math.PI });
  }
  const height = new Float32Array(size * size), sx = new Float32Array(size * size), sy = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const k = y * size + x;
    for (const c of components) {
      const p = 2 * Math.PI * (c.fx * x + c.fy * y) / size + c.phase, s = Math.sin(p) * c.amplitude;
      height[k] += Math.cos(p) * c.amplitude; sx[k] += s * c.fx; sy[k] += s * c.fy;
    }
  }
  const spread = (a) => Math.sqrt(a.reduce((t, v) => t + v * v, 0) / a.length) * 3;
  const h = spread(height), s = Math.max(spread(sx), spread(sy)), data = new Uint8Array(size * size * 4);
  const code = (v) => Math.round(255 * Math.min(1, Math.max(0, 0.5 + 0.5 * v)));
  for (let k = 0; k < size * size; k++) data.set([code(sx[k] / s), code(sy[k] / s), code(height[k] / h), 255], 4 * k);
  const texture = new RawTexture(data, size, size, Constants.TEXTUREFORMAT_RGBA, scene, true, false, Texture.TRILINEAR_SAMPLINGMODE);
  texture.gammaSpace = false;
  texture.wrapU = texture.wrapV = Texture.WRAP_ADDRESSMODE; // RawTexture borne par défaut, contrairement à Texture
  texture.anisotropicFilteringLevel = 8;
  return texture;
}

export class Ocean {
  constructor(scene, ark, shared, camera) {
    Object.assign(this, { scene, ark, shared, camera });
    this.ripples = createRipples(scene);
    this.depthTexture = null;
    this.probe = new ReflectionProbe('environnement', ark.bench('environmentMapSize'), scene, true, true, true);
    this.probe.position = Vector3.Zero();
    this.environment = this.probe.cubeTexture;
    const spindle = ark.materials.spindle, [f0, f1] = ark.bench('waveFade');
    this.values = {
      oceanFrame: [1, 0, 0, 0], oceanLook: [f0, f1, camera.minZ, camera.maxZ], oceanLayerA: [0, 0, 0, 0], oceanLayerB: [0, 0, 0, 0],
      oceanShallow: [...hexToLinear(ark.bench('oceanShallowColor')), 1], oceanDeep: [...hexToLinear(ark.bench('oceanDeepColor')), 1],
      oceanSpindle: [...spindle.colorLinear.map((v) => v * spindle.emissive), ark.param('source_lumineuse.rayon_max_dessin')],
    };
    this.arrays = { oceanWaveA: new Float32Array(4 * WAVES), oceanWaveB: new Float32Array(4 * WAVES) };
    // Motifs ajustés pour tomber juste sur le tour : pas de couture à l'opposé de la caméra.
    const turn = 2 * Math.PI * ark.size.seaRadius;
    this.layers = LAYERS.map((l) => ({ ...l, scale: Math.round(turn / l.size) / turn }));
    this.farMaterial = this.createOceanMaterial('ocean-far', false);
    this.patch = new Mesh('ocean-patch', scene);
    fillGeometry(this.patch, buildOceanPatch(ark));
    this.patch.material = this.createOceanMaterial('ocean-near', true);
    this.patch.receiveShadows = true;
    this.patch.isPickable = false;
    this.patch.rotationQuaternion = new Quaternion();
  }

  createOceanMaterial(name, patch) {
    const material = createMaterial(this.scene, this.ark, this.shared, this.ark.materials.ocean, name);
    material.albedoColor = Color3.White();
    material.roughness = 1;
    material.metallicF0Factor = 0; // le reflet est celui du greffon
    new OceanPlugin(material, this, patch);
    return material;
  }

  /** Prend la carte d'environnement, une fois, au centre de la scène ; sans le fuseau ni la colonne, qui entourent ce point. */
  captureEnvironment(meshes) {
    const { eye } = this.shared, saved = [...eye];
    eye.fill(0);
    this.probe.renderList = meshes;
    this.probe.cubeTexture.render(false);
    eye.splice(0, 3, ...saved);
  }

  setSceneDepth(internalTexture) { this.depthTexture = new BaseTexture(this.scene, internalTexture); }

  update(eye, time) {
    const { ark, patch, values, arrays } = this, place = oceanPatchPlacement(ark, eye), lon = place.lon * Math.PI / 180;
    patch.position.set(...place.anchor);
    patch.rotationQuaternion.set(...place.quaternion);
    patch.computeWorldMatrix(true);
    values.oceanFrame = [Math.cos(lon), Math.sin(lon), place.x, place.half - OVERLAP];
    const wrap = (v) => v - Math.floor(v);
    this.layers.forEach((l, k) => {
      values[k ? 'oceanLayerB' : 'oceanLayerA'] = [l.scale, l.scale, wrap(place.u * l.scale + l.speed[0] * time), wrap(place.v * l.scale + l.speed[1] * time)];
    });
    ark.waves.forEach((w, i) => {
      arrays.oceanWaveA.set([w.ku, w.kv, w.amplitude, w.horizontal], 4 * i);
      arrays.oceanWaveB.set([w.du, w.dv, ark.wavePhase(w, place.u, place.v, time), w.k], 4 * i);
    });
  }
}

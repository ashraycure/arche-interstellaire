// Éclairage de l'arche, greffé sur le matériau physique de Babylon.js (MaterialPluginBase).
//
// Le moteur ne connaît que des lumières ponctuelles, directionnelles, de spot ou de surface. Le greffon garde une lumière
// directionnelle, qui porte la carte d'ombres, et remplace dans le programme de rendu sa direction par celle du point le plus
// proche du fuseau, et sa couleur par E0 x g(longitude). Il ajoute le voile d'air avant la courbe de tons.
// Chaque morceau de programme est écrit deux fois : GLSL pour WebGL 2, WGSL pour WebGPU.
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';

export const MAX_PROFILE = 8;

/** Fonctions communes à tous les matériaux, l'océan compris. Uniformes : voir archeUniforms. */
export const ARCHE_FUNCTIONS = {
  glsl: `
float archeProfile(vec3 p) {
  float lon = mod(degrees(atan(p.z, -p.y)), 360.0);
  float value = 0.0;
  for (int i = 0; i < ${MAX_PROFILE - 1}; i++) {
    vec2 a = archeProfilePoints[i].xy;
    vec2 b = archeProfilePoints[i + 1].xy;
    if (lon >= a.x && lon < b.x) value = mix(a.y, b.y, (lon - a.x) / max(b.x - a.x, 1e-3));
  }
  return mix(archeSpindle.y, 1.0, value);
}
vec3 archeToLight(vec3 p) {
  return vec3(clamp(p.x, -archeSpindle.x, archeSpindle.x), 0.0, 0.0) - p;
}
float archeAirLength(vec3 eye, vec3 ray) {
  vec2 o = eye.yz;
  vec2 v = ray.yz;
  float a = dot(v, v);
  float b = dot(o, v);
  float c = dot(o, o) - archeAir.y * archeAir.y;
  float t0 = 0.0;
  float t1 = 1.0;
  if (a > 1e-8) {
    float disc = b * b - a * c;
    if (disc <= 0.0) return 0.0;
    float s = sqrt(disc);
    t0 = max(t0, (-b - s) / a);
    t1 = min(t1, (-b + s) / a);
  } else if (c > 0.0) return 0.0;
  float vx = abs(ray.x) < 1e-5 ? 1e-5 : ray.x;
  float xa = (-archeAir.z - eye.x) / vx;
  float xb = (archeAir.z - eye.x) / vx;
  t0 = max(t0, min(xa, xb));
  t1 = min(t1, max(xa, xb));
  return max(t1 - t0, 0.0) * length(ray);
}
vec3 archeVeil(vec3 color, vec3 eye, vec3 ray) {
  float transmittance = exp(-archeAirLength(eye, ray) * archeAir.x);
  return mix(archeAirColor.rgb, color, transmittance);
}
`,
  wgsl: `
fn archeProfile(p: vec3f) -> f32 {
  var lon = degrees(atan2(p.z, -p.y));
  lon = lon - 360.0 * floor(lon / 360.0);
  var value = 0.0;
  for (var i = 0; i < ${MAX_PROFILE - 1}; i++) {
    let a = uniforms.archeProfilePoints[i].xy;
    let b = uniforms.archeProfilePoints[i + 1].xy;
    if (lon >= a.x && lon < b.x) { value = mix(a.y, b.y, (lon - a.x) / max(b.x - a.x, 1e-3)); }
  }
  return mix(uniforms.archeSpindle.y, 1.0, value);
}
fn archeToLight(p: vec3f) -> vec3f {
  return vec3f(clamp(p.x, -uniforms.archeSpindle.x, uniforms.archeSpindle.x), 0.0, 0.0) - p;
}
fn archeAirLength(eye: vec3f, ray: vec3f) -> f32 {
  let o = eye.yz;
  let v = ray.yz;
  let a = dot(v, v);
  let b = dot(o, v);
  let c = dot(o, o) - uniforms.archeAir.y * uniforms.archeAir.y;
  var t0 = 0.0;
  var t1 = 1.0;
  if (a > 1e-8) {
    let disc = b * b - a * c;
    if (disc <= 0.0) { return 0.0; }
    let s = sqrt(disc);
    t0 = max(t0, (-b - s) / a);
    t1 = min(t1, (-b + s) / a);
  } else if (c > 0.0) { return 0.0; }
  let vx = select(ray.x, 1e-5, abs(ray.x) < 1e-5);
  let xa = (-uniforms.archeAir.z - eye.x) / vx;
  let xb = (uniforms.archeAir.z - eye.x) / vx;
  t0 = max(t0, min(xa, xb));
  t1 = min(t1, max(xa, xb));
  return max(t1 - t0, 0.0) * length(ray);
}
fn archeVeil(color: vec3f, eye: vec3f, ray: vec3f) -> vec3f {
  let transmittance = exp(-archeAirLength(eye, ray) * uniforms.archeAir.x);
  return mix(uniforms.archeAirColor.rgb, color, transmittance);
}
`,
};

/** Bosses de la coque et alvéoles des pétales, d'après les coordonnées de texture en mètres. */
const PATTERN_FUNCTIONS = {
  glsl: `
vec3 archeRidges(vec3 normal, vec3 pos, float s, float viewDistance) {
  float t = fract(s / archePattern.x) * 2.0 - 1.0;
  float fade = 1.0 - smoothstep(archePattern.z, archePattern.w, viewDistance);
  // Demi-ellipse de hauteur h sur une période ; la pente est bornée au fond du sillon.
  float slope = -archePattern.y * t / sqrt(max(1.0 - t * t, 0.04)) * 2.0 / archePattern.x * fade;
  vec3 px = dFdx(pos);
  vec3 py = dFdy(pos);
  vec3 r1 = cross(py, normal);
  vec3 r2 = cross(normal, px);
  float det = dot(px, r1);
  vec3 gradient = sign(det) * slope * (dFdx(s) * r1 + dFdy(s) * r2);
  return normalize(abs(det) * normal - gradient);
}
float archeCells(vec2 uv) {
  // Pavage hexagonal : distance au bord de l'ouverture, filtrée à la taille du pixel.
  float w = archePattern.x;
  vec2 q = uv / w;
  vec2 r = vec2(1.0, 1.7320508);
  vec2 a = mod(q, r) - r * 0.5;
  vec2 b = mod(q - r * 0.5, r) - r * 0.5;
  vec2 c = abs(dot(a, a) < dot(b, b) ? a : b);
  float d = max(c.x, dot(c, vec2(0.5, 0.8660254))) * w * 2.0;
  vec2 footprint = fwidth(uv);
  float soft = max(footprint.x, footprint.y) + 1e-3;
  float open = archePattern.y;
  float coverage = 1.0 - smoothstep(open - soft, open + soft, d);
  float average = open * open / (w * w);
  return mix(coverage, average, smoothstep(0.25 * w, w, soft));
}
`,
  wgsl: `
fn archeRidges(normal: vec3f, pos: vec3f, s: f32, viewDistance: f32) -> vec3f {
  let t = fract(s / uniforms.archePattern.x) * 2.0 - 1.0;
  let fade = 1.0 - smoothstep(uniforms.archePattern.z, uniforms.archePattern.w, viewDistance);
  let slope = -uniforms.archePattern.y * t / sqrt(max(1.0 - t * t, 0.04)) * 2.0 / uniforms.archePattern.x * fade;
  let px = dpdx(pos);
  let py = dpdy(pos);
  let r1 = cross(py, normal);
  let r2 = cross(normal, px);
  let det = dot(px, r1);
  let gradient = sign(det) * slope * (dpdx(s) * r1 + dpdy(s) * r2);
  return normalize(abs(det) * normal - gradient);
}
fn archeMod(a: vec2f, b: vec2f) -> vec2f { return a - b * floor(a / b); }
fn archeCells(uv: vec2f) -> f32 {
  let w = uniforms.archePattern.x;
  let q = uv / w;
  let r = vec2f(1.0, 1.7320508);
  let a = archeMod(q, r) - r * 0.5;
  let b = archeMod(q - r * 0.5, r) - r * 0.5;
  let c = abs(select(b, a, dot(a, a) < dot(b, b)));
  let d = max(c.x, dot(c, vec2f(0.5, 0.8660254))) * w * 2.0;
  let footprint = fwidth(uv);
  let soft = max(footprint.x, footprint.y) + 1e-3;
  let open = uniforms.archePattern.y;
  let coverage = 1.0 - smoothstep(open - soft, open + soft, d);
  let average = open * open / (w * w);
  return mix(coverage, average, smoothstep(0.25 * w, w, soft));
}
`,
};

const INTERIOR_LIGHT = {
  glsl: `
vec4 archeLightData = light0.vLightData;
#ifdef ARCHE_INTERIOR
vec3 archePoint = vPositionW + archeEye.xyz;
archeLightData = vec4(-normalize(archeToLight(archePoint)), 0.0);
diffuse0.rgb *= archeProfile(archePoint);
#endif
`,
  wgsl: `
var archeLightData = light0.vLightData;
#ifdef ARCHE_INTERIOR
let archePoint = fragmentInputs.vPositionW + uniforms.archeEye.xyz;
archeLightData = vec4f(-normalize(archeToLight(archePoint)), 0.0);
diffuse0 = vec4f(diffuse0.rgb * archeProfile(archePoint), diffuse0.a);
#endif
`,
};

/** Valeurs partagées par tous les matériaux d'une scène, recopiées dans leur tampon à chaque liaison. */
export function createSharedLighting(ark) {
  const points = ark.param('source_lumineuse.profil_eclairement');
  if (points.length > MAX_PROFILE) throw new Error(`profil d'éclairement : ${MAX_PROFILE} points au plus`);
  const profile = new Float32Array(MAX_PROFILE * 4);
  for (let i = 0; i < MAX_PROFILE; i++) profile.set(points[Math.min(i, points.length - 1)], i * 4);
  return {
    eye: [0, 0, 0],
    spindle: [ark.size.spindleHalf, ark.param('source_lumineuse.rendu_plancher')],
    air: [ark.bench('airExtinction'), ark.size.seaRadius, ark.size.halfLength],
    airColor: ark.bench('airColor'),
    profile,
  };
}

/** Uniformes du greffon, pour le tampon du matériau. */
const archeUniforms = [
  { name: 'archeEye', size: 4, type: 'vec4' },
  { name: 'archeSpindle', size: 4, type: 'vec4' },
  { name: 'archeAir', size: 4, type: 'vec4' },
  { name: 'archeAirColor', size: 4, type: 'vec4' },
  { name: 'archePattern', size: 4, type: 'vec4' },
  { name: 'archeProfilePoints', size: 4, type: 'vec4', arraySize: MAX_PROFILE },
];

export class ArcheLightingPlugin extends MaterialPluginBase {
  /** @param settings { interior, pattern } : éclairage par le fuseau ou non, motif du matériau (socle commun) ou null */
  constructor(material, shared, { interior, pattern }) {
    super(material, 'ArcheLighting', 200, { ARCHE_LIGHTING: false });
    this.shared = shared;
    this.interior = interior;
    this.pattern = pattern;
    this.doNotSerialize = true;
    this._enable(true);
  }

  getClassName() {
    // Le nom distingue les variantes : le moteur met en cache les programmes d'après les définitions, non d'après le code greffé.
    return 'ArcheLightingPlugin';
  }

  isCompatible() { return true; }

  collectDefines(defines) {
    for (const name of ['ARCHE_LIGHTING', 'ARCHE_INTERIOR', 'ARCHE_RIDGES_U', 'ARCHE_RIDGES_V', 'ARCHE_CELLS']) defines[name] = { type: 'boolean', default: false };
  }

  prepareDefinesBeforeAttributes(defines) {
    defines.ARCHE_LIGHTING = true;
    defines.ARCHE_INTERIOR = this.interior;
    defines.ARCHE_RIDGES_U = this.pattern?.type === 'ridges' && this.pattern.axis === 'u';
    defines.ARCHE_RIDGES_V = this.pattern?.type === 'ridges' && this.pattern.axis === 'v';
    defines.ARCHE_CELLS = this.pattern?.type === 'hexagons';
    if (this.pattern) {
      defines._needUVs = true;
      defines.MAINUV1 = true;
    }
  }

  getUniforms() { return { ubo: archeUniforms }; }

  bindForSubMesh(ubo) {
    const { eye, spindle, air, airColor, profile } = this.shared, p = this.pattern;
    ubo.updateFloat4('archeEye', eye[0], eye[1], eye[2], 0);
    ubo.updateFloat4('archeSpindle', spindle[0], spindle[1], 0, 0);
    ubo.updateFloat4('archeAir', air[0], air[1], air[2], 0);
    ubo.updateFloat4('archeAirColor', airColor[0], airColor[1], airColor[2], 0);
    if (!p) ubo.updateFloat4('archePattern', 0, 0, 0, 0);
    else if (p.type === 'ridges') ubo.updateFloat4('archePattern', p.period, p.height, p.fade[0], p.fade[1]);
    else ubo.updateFloat4('archePattern', p.width, p.opening, 0, 0);
    ubo.updateArray('archeProfilePoints', profile);
  }

  /**
   * Attention : le moteur relève les points d'insertion pendant super(), avant que les champs de cette classe existent.
   * Un point ajouté selon « this » est ignoré sans message : les variantes se règlent par #ifdef, jamais par une condition ici.
   */
  getCustomCode(shaderType, shaderLanguage) {
    if (shaderType !== 'fragment') return null;
    const wgsl = shaderLanguage === 1, key = wgsl ? 'wgsl' : 'glsl';
    const code = {
      CUSTOM_FRAGMENT_DEFINITIONS: `${ARCHE_FUNCTIONS[key]}
#if defined(ARCHE_RIDGES_U) || defined(ARCHE_RIDGES_V) || defined(ARCHE_CELLS)
${PATTERN_FUNCTIONS[key]}
#endif
`,
      CUSTOM_FRAGMENT_BEFORE_LIGHTS: wgsl ? `
#if defined(ARCHE_RIDGES_U)
normalW = archeRidges(normalW, fragmentInputs.vPositionW, fragmentInputs.vMainUV1.x, length(fragmentInputs.vPositionW));
#elif defined(ARCHE_RIDGES_V)
normalW = archeRidges(normalW, fragmentInputs.vPositionW, fragmentInputs.vMainUV1.y, length(fragmentInputs.vPositionW));
#endif
` : `
#if defined(ARCHE_RIDGES_U)
normalW = archeRidges(normalW, vPositionW, vMainUV1.x, length(vPositionW));
#elif defined(ARCHE_RIDGES_V)
normalW = archeRidges(normalW, vPositionW, vMainUV1.y, length(vPositionW));
#endif
`,
      CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION: `
#ifdef ARCHE_CELLS
finalEmissive *= archeCells(${wgsl ? 'fragmentInputs.' : ''}vMainUV1);
#endif
`,
      CUSTOM_FRAGMENT_BEFORE_FOG: wgsl
        ? 'finalColor = vec4f(archeVeil(finalColor.rgb, uniforms.archeEye.xyz, fragmentInputs.vPositionW), finalColor.a);'
        : 'finalColor.rgb = archeVeil(finalColor.rgb, archeEye.xyz, vPositionW);',
      // La direction lue dans le tampon de la lumière sert à la carte d'ombres ; l'éclairage prend la direction locale.
      CUSTOM_LIGHT0_COLOR: INTERIOR_LIGHT[key],
      '!light0\\.vLightData,viewDirectionW,normalW': 'archeLightData,viewDirectionW,normalW',
    };
    return code;
  }
}

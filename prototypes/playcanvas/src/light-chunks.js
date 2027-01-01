// Lumière du fuseau, voile d'air et motifs de surface : morceaux de shader du moteur remplacés pour tous les matériaux.
import { ShaderChunks, SHADERLANGUAGE_GLSL, SHADERLANGUAGE_WGSL } from 'playcanvas';
import { both, number } from './dialect.js';

const vector = (values) => `vec3(${values.map(number).join(', ')})`;

/** Profil d'éclairement par longitude (degrés, 0 à 360), relié par des droites, écrit en clair dans le shader. */
function profileCode(points, floor) {
  let expression = number(points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const [a0, v0] = points[i - 1], [a1, v1] = points[i];
    expression = `mix(${expression}, mix(${number(v0)}, ${number(v1)}, clamp((a - ${number(a0)}) / ${number(a1 - a0)}, 0.0, 1.0)), step(${number(a0)}, a))`;
  }
  return `mix(${number(floor)}, 1.0, ${expression})`;
}

/** Formules communes, utilisables aussi par l'océan. Repère de l'arche, mètres. */
function commonCode(ark) {
  const { seaRadius, halfLength, spindleHalf } = ark.size;
  return both(`
uniform vec3 uArkOrigin;
uniform vec3 uArkEye;
uniform float uArkAir;

// Direction de la lumière au point p : du point du fuseau le plus proche vers p.
vec3 spindleDirection(vec3 p) {
    return normalize(vec3(p.x - clamp(p.x, -${number(spindleHalf)}, ${number(spindleHalf)}), p.y, p.z));
}
float spindleGain(vec3 p) {
    float raw = degrees(atan2(p.z, -p.y));
    float a = raw + 360.0 * (1.0 - step(0.0, raw));
    return ${profileCode(ark.param('source_lumineuse.profil_eclairement'), ark.param('source_lumineuse.rendu_plancher'))};
}
// Longueur du segment [a, b] comprise dans le cylindre d'air.
float airPath(vec3 a, vec3 b) {
    vec3 d = b - a;
    float qa = max(dot(d.yz, d.yz), 1e-6);
    float qb = dot(a.yz, d.yz);
    float qc = dot(a.yz, a.yz) - ${number(seaRadius ** 2)};
    float disc = qb * qb - qa * qc;
    float root = sqrt(max(disc, 0.0));
    float dx = mix(-1.0, 1.0, step(0.0, d.x)) * max(abs(d.x), 1e-5);
    float s0 = (-${number(halfLength)} - a.x) / dx;
    float s1 = (${number(halfLength)} - a.x) / dx;
    float t0 = max(max((-qb - root) / qa, min(s0, s1)), 0.0);
    float t1 = min(min((-qb + root) / qa, max(s0, s1)), 1.0);
    return step(0.0, disc) * max(t1 - t0, 0.0) * length(d);
}
float airTransmittance(vec3 p) {
    return exp(-uArkAir * airPath(uArkEye, p));
}
`);
}

/** Bourrelets de la coque et alvéoles de la corolle. Ajoutés au morceau qui calcule la normale et l'émission. */
function patternCode(ark) {
  const { hull, 'hull-cap': cap, 'petal-cell': cell } = ark.materials;
  const opening = cell.pattern.opening / cell.pattern.width;
  return both(`
// Pente d'un bourrelet arrondi ; fondu avec la distance, et avant que la période passe sous le pixel.
float ridgeSlope(float coordinate, float period, float distanceToEye) {
    float phase = fract(coordinate / period) * 3.14159265;
    float footprint = fwidth(coordinate) / period;
    float fade = (1.0 - smoothstep(${number(hull.pattern.fade[0])}, ${number(hull.pattern.fade[1])}, distanceToEye)) * (1.0 - smoothstep(0.25, 0.7, footprint));
    return ${number(hull.pattern.height * Math.PI)} / period * clamp(cos(phase), -0.85, 0.85) * fade;
}
vec3 ridgeNormal(vec3 normal, vec3 p) {
    float distanceToEye = length(p - uArkEye);
#ifdef ARK_RIDGES_AXIAL
    vec3 tangent = vec3(1.0, 0.0, 0.0);
    float slope = ridgeSlope(p.x, ${number(hull.pattern.period)}, distanceToEye);
#else
    vec3 tangent = normalize(vec3(0.0, p.z, -p.y));
    float slope = ridgeSlope(atan2(p.z, -p.y) * ${number(ark.size.R)}, ${number(cap.pattern.period)}, distanceToEye);
#endif
    return normalize(normal - tangent * slope);
}
// Part lumineuse du pavage hexagonal (largeur entre plats), lissée au pixel, moyenne quand l'alvéole passe sous le pixel.
float hexagonOpening(vec2 uv) {
    vec2 s = vec2(1.0, 1.7320508);
    vec2 q = uv / ${number(cell.pattern.width)};
    vec2 a = (fract(q / s) - 0.5) * s;
    vec2 b = (fract(q / s + 0.5) - 0.5) * s;
    vec2 g = mix(a, b, step(dot(b, b), dot(a, a)));
    vec2 h = abs(g);
    float d = max(h.x, dot(h, vec2(0.5, 0.8660254)));
    float pixel = max(fwidth(q.x), fwidth(q.y));
    float limit = 0.5 * ${number(opening)};
    float sharp = 1.0 - smoothstep(limit - pixel * 0.7, limit + pixel * 0.7, d);
    return mix(sharp, ${number(opening ** 2)}, smoothstep(0.3, 0.8, pixel));
}
`, ['uArkEye']);
}

export function installArkChunks(device, ark) {
  const common = commonCode(ark);
  const patterns = patternCode(ark);
  const glsl = ShaderChunks.get(device, SHADERLANGUAGE_GLSL);
  const wgsl = ShaderChunks.get(device, SHADERLANGUAGE_WGSL);
  const veil = vector(ark.bench('airColor'));

  // Voile d'air : remplace le brouillard du moteur, seule entrée que tous ses matériaux traversent.
  glsl.set('fogPS', `float dBlendModeFogFactor = 1.0;\n${common.glsl}
vec3 addFog(vec3 color) {
#ifdef ARK_EXTERIOR
    return color;
#else
    return mix(${veil} * dBlendModeFogFactor, color, airTransmittance(vPositionW + uArkOrigin));
#endif
}`);
  wgsl.set('fogPS', `var<private> dBlendModeFogFactor: f32 = 1.0;\n${common.wgsl}
fn addFog(color: vec3f) -> vec3f {
#ifdef ARK_EXTERIOR
    return color;
#else
    return mix(${veil.replace('vec3', 'vec3f')} * dBlendModeFogFactor, color, airTransmittance(vPositionW + uniform.uArkOrigin));
#endif
}`);

  // Lumière « directionnelle » du moteur : direction et gain recalculés au pixel. Hors du corps, lumière d'appoint fixe.
  const space = vector(ark.bench('spaceLightDirection').map((v, _, all) => -v / Math.hypot(...all)));
  const spaceGain = number(ark.bench('spaceLightIntensity') / ark.bench('lightIntensity'));
  const aim = (declare, origin, v3) => `${declare} arkPosition = litArgs_worldPosition + ${origin};
        #ifdef ARK_EXTERIOR
            dLightDirNormW = ${space.replace('vec3', v3)};
            dAtten = ${spaceGain};
        #else
            dLightDirNormW = spindleDirection(arkPosition);
            dAtten = spindleGain(arkPosition);
        #endif`;
  replaceIn(glsl, 'lightFunctionLightPS', /dLightDirNormW = light\{i\}_direction;\s*dAtten = 1\.0;/, aim('vec3', 'uArkOrigin', 'vec3'));
  replaceIn(wgsl, 'lightFunctionLightPS', /dLightDirNormW = uniform\.light\{i\}_direction;\s*dAtten = 1\.0;/, aim('let', 'uniform.uArkOrigin', 'vec3f'));
  const ambientGain = number(ark.bench('spaceAmbientIntensity') / ark.bench('ambientIntensity'));
  const ambient = (name) => `$&\n        #ifdef ARK_EXTERIOR\n            ambient = ${name} * ${ambientGain};\n        #endif`;
  replaceIn(glsl, 'ambientPS', /ambient\s*\+?= light_globalAmbient;/, ambient('light_globalAmbient'));
  replaceIn(wgsl, 'ambientPS', /ambient\s*\+?= uniform\.light_globalAmbient;/, ambient('uniform.light_globalAmbient'));

  // Instances : trois colonnes de rotation et d'échelle, une position ; la couleur occupe les quatrièmes composantes.
  const instancing = both(`
attribute vec4 instance_line1;
attribute vec4 instance_line2;
attribute vec4 instance_line3;
attribute vec4 instance_line4;
global vec3 dInstanceColor;
uniform vec3 uThin;
mat4 getModelMatrix() {
    dInstanceColor = vec3(instance_line1.w, instance_line2.w, instance_line3.w);
    float widen = 1.0;
#ifdef ARK_THIN
    // Câble : rayon d'au moins uThin.y pixel à l'écran. uThin : rayon, pixels, angle d'un pixel.
    vec3 along = (matrix_model * vec4(instance_line4.xyz + instance_line1.xyz * vertex_position.x, 1.0)).xyz;
    widen = max(1.0, distance(along, uArkEye - uArkOrigin) * uThin.y * uThin.z / uThin.x);
#endif
    return matrix_model * mat4(vec4(instance_line1.xyz, 0.0), vec4(instance_line2.xyz * widen, 0.0), vec4(instance_line3.xyz * widen, 0.0), vec4(instance_line4.xyz, 1.0));
}
`.replace('uniform vec3 uThin;', 'uniform vec3 uThin;\nuniform vec3 uArkEye;\nuniform vec3 uArkOrigin;'), ['matrix_model']);
  glsl.set('transformInstancingVS', instancing.glsl);
  wgsl.set('transformInstancingVS', instancing.wgsl);
  glsl.set('litUserMainEndVS', instanceColor('vVertexColor', 'vec4'));
  wgsl.set('litUserMainEndVS', instanceColor('output.vVertexColor', 'vec4f'));
  return { common, patterns };
}

const instanceColor = (target, type) => `
#if defined(INSTANCING) && defined(VERTEX_COLOR)
    ${target} = ${target} * ${type}(dInstanceColor, 1.0);
#endif
`;

function replaceIn(chunks, name, pattern, replacement) {
  const source = chunks.get(name);
  const result = source?.replace(pattern, replacement);
  if (!source || result === source) throw new Error(`morceau de shader « ${name} » : passage à remplacer introuvable, le moteur a changé`);
  chunks.set(name, result);
}

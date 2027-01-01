// Océan : grande surface lisse et maillage proche porté par quatre vagues de Gerstner, un seul matériau écrit à la main.
import {
  ADDRESS_REPEAT, BLEND_PREMULTIPLIED, Entity, FILTER_LINEAR, FILTER_LINEAR_MIPMAP_LINEAR, MeshInstance, PIXELFORMAT_RGBA8,
  Quat, SEMANTIC_NORMAL, SEMANTIC_POSITION, SEMANTIC_TEXCOORD0, ShaderMaterial, Texture,
} from 'playcanvas';
import { buildOceanPatch, createRandom, hexToLinear, oceanPatchPlacement } from '../../commun/index.mjs';
import { both, number } from './dialect.js';
import { captureEnvironment } from './environment.js';
import { createMesh } from './parts.js';

const RIPPLE_SIZE = 256;
// Deux couches de rides : nombre de répétitions sur le tour (entier, donc sans couture), vitesse (m/s), pente.
const RIPPLES = [{ around: 2813, speed: [0.9, 0.5], slope: 0.3 }, { around: 658, speed: [-1.3, 1.1], slope: 0.2 }];

const vec = (values) => `vec3(${values.map(number).join(', ')})`;

function waveCode(ark) {
  const phases = ['uWavePhase.x', 'uWavePhase.y', 'uWavePhase.z', 'uWavePhase.w'];
  const phase = (w, i) => `(${phases[i]} + ${number(w.ku)} * p.x + ${number(w.kv)} * p.y)`;
  const sum = (term) => ark.waves.map((w, i) => `        ${term(w, phase(w, i))}`).join(' +\n');
  return `
uniform vec4 uWavePhase;
// Écart (est, nord, haut) des quatre vagues au point p, en mètres depuis le centre du maillage proche.
vec3 waveOffset(vec2 p) {
    return
${sum((w, p) => `${number(w.amplitude)} * vec3(${number(-w.horizontal * w.du)} * sin(${p}), ${number(-w.horizontal * w.dv)} * sin(${p}), cos(${p}))`)};
}
// Pentes vers l'est et le nord, et resserrement des crêtes ; chaque vague s'éteint quand elle passe sous le pixel.
vec3 waveSlope(vec2 p, float footprint) {
    return
${sum((w, p) => `(1.0 - smoothstep(0.2, 0.6, footprint * ${number(1 / w.wavelength)})) * ${number(w.amplitude)} * vec3(${number(w.ku)} * sin(${p}), ${number(w.kv)} * sin(${p}), ${number(w.k * w.horizontal)} * cos(${p}))`)};
}
`;
}

function surfaceCode(ark) {
  const { seaRadius, halfLength, spindleHalf } = ark.size;
  const radius = (ark.param('source_lumineuse.rayon_dessin') + ark.param('source_lumineuse.rayon_max_dessin')) / 2;
  const [fade0, fade1] = ark.bench('waveFade');
  const tile = RIPPLES.map(({ around }) => 2 * Math.PI * seaRadius / around);
  return `
uniform vec3 uPatchCenter;
uniform vec3 uPatchEast;
uniform vec3 uPatchUp;
uniform vec4 uRippleShift;
uniform vec4 uOceanLight;
uniform vec4 uOceanAmbient;
uniform sampler2D uRippleMap;
uniform samplerCube uEnvironment;

// Coordonnées déroulées (est, nord) depuis le centre du maillage proche.
vec2 unrolled(vec3 p) {
    return vec2(${number(seaRadius)} * atan2(dot(p, uPatchEast), -dot(p, uPatchUp)), p.x - uPatchCenter.x);
}
vec3 oceanColor(vec3 p, vec2 local, float alongWater, float shoreDistance) {
    vec3 up = normalize(vec3(0.0, -p.y, -p.z));
    vec3 east = vec3(0.0, -up.z, up.y);
    vec3 north = vec3(1.0, 0.0, 0.0);
    vec3 toEye = uArkEye - p;
    float range = length(toEye);
    vec3 view = toEye / range;
    float footprint = max(length(dFdx(local)), length(dFdy(local)));
    float fade = 1.0 - smoothstep(${number(fade0)}, ${number(fade1)}, length(local));
    vec3 wave = waveSlope(local, footprint) * fade * (1.0 - smoothstep(150.0, 600.0, range));
    vec2 rippleA = texture(uRippleMap, local / ${number(tile[0])} + uRippleShift.xy).xy * 2.0 - 1.0;
    vec2 rippleB = texture(uRippleMap, local / ${number(tile[1])} + uRippleShift.zw).xy * 2.0 - 1.0;
    vec2 ripple = rippleA * ${number(RIPPLES[0].slope)} * (1.0 - smoothstep(${number(tile[0] * 20)}, ${number(tile[0] * 90)}, range)) + rippleB * ${number(RIPPLES[1].slope)} * (1.0 - smoothstep(${number(tile[1] * 20)}, ${number(tile[1] * 90)}, range));
    vec3 normal = normalize(up * (1.0 - wave.z) + east * (wave.x + ripple.x) + north * (wave.y + ripple.y));
    float facing = max(dot(normal, view), 0.02);
    float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
    vec3 raw = reflect(-view, normal);
    // Un rayon renvoyé vers l'eau est relevé : il verrait le ciel après un second rebond.
    vec3 ray = normalize(raw + up * max(0.0, 0.02 - dot(raw, up)) * 2.0);

    // Carte prise au centre : on vise le point où le rayon touche le cylindre ou un fond.
    float qa = max(dot(ray.yz, ray.yz), 1e-5);
    float qb = dot(p.yz, ray.yz);
    float qc = dot(p.yz, p.yz) - ${number(seaRadius ** 2)};
    float reach = (-qb + sqrt(max(qb * qb - qa * qc, 0.0))) / qa;
    float ends = (${number(halfLength * 0.8)} + abs(p.x)) / max(abs(ray.x), 1e-4);
    float travel = min(reach, ends);
    vec3 hit = p + ray * travel;
    vec3 sky = textureLod(uEnvironment, vec3(-hit.x, hit.y, hit.z), 1.0).rgb;
    vec3 veil = ${vec(ark.bench('airColor'))};
    vec3 mirrored = mix(veil, sky, exp(-uArkAir * travel));

    // Reflet du fuseau : distance du rayon à l'axe, bord adouci par l'agitation de l'eau.
    float nearest = max(-qb / qa, 0.0);
    vec3 closest = p + ray * nearest;
    float soft = 120.0 + 600.0 * smoothstep(20.0, 3000.0, range);
    float lit = (1.0 - smoothstep(${number(radius)} - soft, ${number(radius)} + soft, length(closest.yz))) * (1.0 - smoothstep(${number(spindleHalf)} - soft, ${number(spindleHalf)} + soft, abs(closest.x))) * step(0.0, -qb);
    vec3 reflected = mix(mirrored, ${vec(ark.materials.spindle.colorLinear.map((c) => c * ark.materials.spindle.emissive))} * exp(-uArkAir * nearest), lit);

    // Corps de l'eau : éclairé comme un diffus, du clair au profond selon l'épaisseur traversée.
    vec3 light = spindleDirection(p);
    vec3 irradiance = uOceanLight.rgb * spindleGain(p) * max(-dot(normal, light), 0.0) + uOceanAmbient.rgb;
    float depthMix = 1.0 - exp(-alongWater * 0.09);
    vec3 body = mix(${vec(hexToLinear(ark.bench('oceanShallowColor')))}, ${vec(hexToLinear(ark.bench('oceanDeepColor')))}, depthMix) * irradiance;
    // Liseré d'écume : au moins un pixel de large, rongé par les rides.
    float width = 2.2 + 1.3 * (rippleA.x + rippleB.y) + footprint;
    float foam = (1.0 - smoothstep(0.35 * width, width, shoreDistance)) * 0.85;
    vec3 surface = mix(mix(body, reflected, fresnel), vec3(0.85) * irradiance, foam);
    return mix(veil, surface, exp(-uArkAir * airPath(uArkEye, p)));
}
float oceanOpacity(float alongWater) {
    return 0.55 + 0.45 * (1.0 - exp(-alongWater * 0.35));
}
`;
}

const vertexGLSL = (waves, patch) => `
attribute vec3 vertex_position;
attribute vec3 vertex_normal;
attribute vec2 vertex_texCoord0;
uniform mat4 matrix_model;
uniform mat4 matrix_viewProjection;
varying vec3 vPositionW;
varying vec2 vLocal;
${waves}
void main(void) {
    vec3 position = vertex_position;
    vLocal = vertex_texCoord0;
    ${patch ? `vec3 offset = waveOffset(vertex_texCoord0) * (1.0 - smoothstep(FADE0, FADE1, length(vertex_texCoord0)));
    vec3 eastward = vec3(vertex_normal.y, -vertex_normal.x, 0.0);
    position += eastward * offset.x + vec3(0.0, 0.0, -offset.y) + vertex_normal * offset.z;` : ''}
    vec4 world = matrix_model * vec4(position, 1.0);
    vPositionW = world.xyz;
    gl_Position = matrix_viewProjection * world;
}`;

const vertexWGSL = (waves, patch) => `
attribute vertex_position: vec3f;
attribute vertex_normal: vec3f;
attribute vertex_texCoord0: vec2f;
uniform matrix_model: mat4x4f;
uniform matrix_viewProjection: mat4x4f;
varying vPositionW: vec3f;
varying vLocal: vec2f;
${waves}
@vertex
fn vertexMain(input: VertexInput) -> VertexOutput {
    var output: VertexOutput;
    var position = vertex_position;
    output.vLocal = vertex_texCoord0;
    ${patch ? `let offset = waveOffset(vertex_texCoord0) * (1.0 - smoothstep(FADE0, FADE1, length(vertex_texCoord0)));
    let eastward = vec3f(vertex_normal.y, -vertex_normal.x, 0.0);
    position += eastward * offset.x + vec3f(0.0, 0.0, -offset.y) + vertex_normal * offset.z;` : ''}
    let world = uniform.matrix_model * vec4f(position, 1.0);
    output.vPositionW = world.xyz;
    output.position = uniform.matrix_viewProjection * world;
    return output;
}`;

// La carte de profondeur donne l'opaque derrière l'eau. Le fond de l'océan n'est pas modélisé : sans rien derrière, l'eau est profonde.
const fragmentGLSL = (common, code, patch, half) => `
varying vec3 vPositionW;
varying vec2 vLocal;
#include "gammaPS"
#include "tonemappingPS"
#include "screenDepthPS"
${common}
${code}
void main(void) {
    vec3 p = vPositionW + uArkOrigin;
    vec2 local = ${patch ? 'vLocal' : 'unrolled(p)'};
    float own = getLinearDepth(vPositionW);
    float slant = distance(p, uArkEye) / own;
    float along = max(getLinearScreenDepth(gl_FragCoord.xy * screen_size.zw) - own, 0.0) * slant;
    vec3 color = oceanColor(p, local, along, along);
    float alpha = oceanOpacity(along);
    ${patch ? '' : `if (max(abs(local.x), abs(local.y)) < ${half}) discard;`}
    gl_FragColor = vec4(gammaCorrectOutput(toneMap(color)) * alpha, alpha);
}`;

const fragmentWGSL = (common, code, patch, half) => `
varying vPositionW: vec3f;
varying vLocal: vec2f;
#include "gammaPS"
#include "tonemappingPS"
#include "screenDepthPS"
${common}
${code}
@fragment
fn fragmentMain(input: FragmentInput) -> FragmentOutput {
    var output: FragmentOutput;
    let p = vPositionW + uniform.uArkOrigin;
    let local = ${patch ? 'vLocal' : 'unrolled(p)'};
    let own = getLinearDepth(vPositionW);
    let slant = distance(p, uniform.uArkEye) / own;
    let along = max(getLinearScreenDepth(pcPosition.xy * uniform.screen_size.zw) - own, 0.0) * slant;
    let color = oceanColor(p, local, along, along);
    let alpha = oceanOpacity(along);
    ${patch ? '' : `if (max(abs(local.x), abs(local.y)) < ${half}) { discard; }`}
    output.color = vec4f(gammaCorrectOutput(toneMap(color)) * alpha, alpha);
    return output;
}`;

/** Carte de pentes répétable : somme de sinus à fréquences entières et phases tirées au sort, toujours la même. */
function createRippleMap(device) {
  const random = createRandom(20270101), size = RIPPLE_SIZE, slopes = new Float32Array(2 * size * size), data = new Uint8Array(4 * size * size);
  for (let n = 0; n < 48; n++) {
    const scale = 2 + 22 * random() ** 1.5, angle = random() * 2 * Math.PI, phase = random() * 2 * Math.PI;
    const fx = Math.round(scale * Math.cos(angle)), fy = Math.round(scale * Math.sin(angle)), k = Math.hypot(fx, fy);
    if (!k) continue;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const s = Math.cos(2 * Math.PI * (fx * x + fy * y) / size + phase);
      slopes[2 * (y * size + x)] += s * fx / k; slopes[2 * (y * size + x) + 1] += s * fy / k;
    }
  }
  const peak = slopes.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  for (let i = 0; i < size * size; i++) {
    data[4 * i] = Math.round(127.5 + 127.5 * slopes[2 * i] / peak); data[4 * i + 1] = Math.round(127.5 + 127.5 * slopes[2 * i + 1] / peak);
    data[4 * i + 2] = 255; data[4 * i + 3] = 255;
  }
  return new Texture(device, {
    name: 'rides', width: size, height: size, format: PIXELFORMAT_RGBA8, mipmaps: true, minFilter: FILTER_LINEAR_MIPMAP_LINEAR, magFilter: FILTER_LINEAR,
    addressU: ADDRESS_REPEAT, addressV: ADDRESS_REPEAT, anisotropy: 8, levels: [data],
  });
}

export class Ocean {
  static async create(stage, library, chunks, placed) {
    const { ark } = library;
    // Le centre est dans le tunnel : ses parois, vues de dos, ne cachent rien. Le fuseau est réfléchi à part.
    const environment = await captureEnvironment(stage, {
      size: ark.bench('environmentMapSize'), airExtinction: ark.bench('airExtinction'),
      pose: { position: [0, 0, 0], target: [100, 0, 0], up: [0, 1, 0], fov: 60 },
    });
    return new Ocean(stage, library, chunks, placed.find(({ part }) => part.id === 'ocean'), environment);
  }

  constructor(stage, library, chunks, far, environment) {
    const { ark } = library, { device } = stage;
    this.ark = ark;
    const waves = both(waveCode(ark)), code = both(`${waveCode(ark)}${surfaceCode(ark)}`, ['uArkEye', 'uArkAir', 'uArkOrigin']);
    const [fade0, fade1] = ark.bench('waveFade'), half = number(ark.bench('oceanPatchHalf') - 40); // recouvrement : la nappe lointaine, à facettes, passe un peu sous la vraie courbe
    const ripple = createRippleMap(device);
    const makeMaterial = (patch) => {
      const fill = (text) => text.replaceAll('FADE0', number(fade0)).replaceAll('FADE1', number(fade1));
      const material = new ShaderMaterial({
        uniqueName: patch ? 'ocean-proche' : 'ocean-lointain',
        attributes: { vertex_position: SEMANTIC_POSITION, vertex_normal: SEMANTIC_NORMAL, vertex_texCoord0: SEMANTIC_TEXCOORD0 },
        vertexGLSL: fill(vertexGLSL(waves.glsl, patch)), vertexWGSL: fill(vertexWGSL(waves.wgsl, patch)),
        fragmentGLSL: fragmentGLSL(chunks.common.glsl, code.glsl, patch, half), fragmentWGSL: fragmentWGSL(chunks.common.wgsl, code.wgsl, patch, half),
      });
      material.name = patch ? 'ocean-proche' : 'ocean-lointain';
      for (const [name, size] of [['uWavePhase', 4], ['uRippleShift', 4], ['uPatchCenter', 3], ['uPatchUp', 3], ['uPatchEast', 3]]) material.setParameter(name, new Array(size).fill(0));
      material.blendType = BLEND_PREMULTIPLIED;
      material.depthWrite = true;
      const gain = (id, strength) => [...ark.bench(id).map((c) => c * ark.bench(strength) / Math.PI), 0];
      material.setParameter('uOceanLight', gain('lightColor', 'lightIntensity'));
      material.setParameter('uOceanAmbient', gain('ambientColor', 'ambientIntensity'));
      material.setParameter('uRippleMap', ripple);
      material.setParameter('uEnvironment', environment);
      material.update();
      return material;
    };
    this.materials = [makeMaterial(true), makeMaterial(false)];
    far.meshInstance.material = this.materials[1];

    const mesh = createMesh(device, buildOceanPatch(ark));
    this.patch = new Entity('ocean-proche');
    this.patch.addComponent('render', { meshInstances: [new MeshInstance(mesh, this.materials[0])], castShadows: false, layers: [stage.worldLayer.id] });
    stage.app.root.addChild(this.patch);
    this.placement = { entity: this.patch, position: [0, 0, 0] };
    stage.anchored.push(this.placement);
    stage.enableDepthMap();
  }

  update(stage, pose, time) {
    const { ark } = this, place = oceanPatchPlacement(ark, pose.position);
    this.placement.position = place.anchor;
    stage.place(this.patch, place.anchor);
    this.patch.setLocalRotation(new Quat(...place.quaternion));
    const phases = ark.waves.map((wave) => ark.wavePhase(wave, place.u, place.v, time));
    const shift = RIPPLES.flatMap(({ around, speed }) => {
      const tile = 2 * Math.PI * ark.size.seaRadius / around, wrap = (v) => v - Math.floor(v);
      return [wrap((place.u + speed[0] * time) / tile), wrap((place.v + speed[1] * time) / tile)];
    });
    const up = ark.radial(place.lon).map((v) => -v), east = ark.east(place.lon);
    for (const material of this.materials) {
      material.setParameter('uWavePhase', phases);
      material.setParameter('uRippleShift', shift);
      material.setParameter('uPatchCenter', place.anchor);
      material.setParameter('uPatchUp', up);
      material.setParameter('uPatchEast', east);
    }
  }
}

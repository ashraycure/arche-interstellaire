// Voie « complet » : programme de rendu entièrement écrit par le projet (ShaderMaterial), en GLSL et en WGSL.
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import { Matrix, Vector4 } from '@babylonjs/core/Maths/math.vector.js';
import { archeFunctions } from './chunks.js';

const ATTRIBUTES = ['position', 'normal', 'uv', 'color']; // le moteur ajoute instanceColor et world0…3 ; les répéter casse WebGPU
const VECTORS = ['archeLight', 'archeDirection', 'archeAir', 'archeAirColor', 'archeSector', 'archePattern', 'archeSurface', 'archeAlbedo', 'archeAmbient', 'archeEmission', 'archeShadowInfo'];
const UNIFORMS = ['world', 'viewProjection', 'archeBody', 'archeShadowMatrix', ...VECTORS];

const VERTEX = {
  glsl: `precision highp float;
in vec3 position; in vec3 normal; in vec2 uv; in vec4 color; in vec4 instanceColor;
in vec4 world0; in vec4 world1; in vec4 world2; in vec4 world3;
uniform mat4 world; uniform mat4 viewProjection;
out vec3 vRay; out vec3 vNormal; out vec2 vUv; out vec3 vColor;
void main() {
  mat4 placed = world * mat4(world0, world1, world2, world3);
  vec4 ray = placed * vec4(position, 1.0);
  vRay = ray.xyz;
  vNormal = mat3(placed) * normal;
  vUv = uv;
  vColor = color.rgb * instanceColor.rgb;
#define SHADOWDEPTH_NORMALBIAS
  gl_Position = viewProjection * ray;
}`,
  wgsl: `
attribute position: vec3f; attribute normal: vec3f; attribute uv: vec2f; attribute color: vec4f; attribute instanceColor: vec4f;
attribute world0: vec4f; attribute world1: vec4f; attribute world2: vec4f; attribute world3: vec4f;
uniform world: mat4x4f; uniform viewProjection: mat4x4f;
varying vRay: vec3f; varying vNormal: vec3f; varying vUv: vec2f; varying vColor: vec3f;
@vertex
fn main(input: VertexInputs) -> FragmentInputs {
  let placed = uniforms.world * mat4x4f(vertexInputs.world0, vertexInputs.world1, vertexInputs.world2, vertexInputs.world3);
  var ray = placed * vec4f(vertexInputs.position, 1.0);
  vertexOutputs.vRay = ray.xyz;
  vertexOutputs.vNormal = (placed * vec4f(vertexInputs.normal, 0.0)).xyz;
  vertexOutputs.vUv = vertexInputs.uv;
  vertexOutputs.vColor = vertexInputs.color.rgb * vertexInputs.instanceColor.rgb;
#define SHADOWDEPTH_NORMALBIAS
  vertexOutputs.position = uniforms.viewProjection * ray;
}`,
};

// Carte d'ombres : noyau de 5 x 5 texels en neuf lectures filtrées. info : côté de la carte en texels, son inverse, estompage du bord.
const SHADOW = {
  glsl: `
float archeShadowAt(vec3 ray) {
  vec3 clip = (archeShadowMatrix * vec4(ray, 1.0)).xyz;
  vec2 uv = clip.xy * 0.5 + 0.5;
  if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0))) || clip.z < 0.0 || clip.z > 1.0) return 1.0;
  vec2 texel = uv * archeShadowInfo.x + 0.5;
  vec2 st = fract(texel);
  vec2 base = (floor(texel) - 0.5) * archeShadowInfo.y;
  vec3 wx = vec3(4.0 - 3.0 * st.x, 7.0, 1.0 + 3.0 * st.x);
  vec3 wy = vec3(4.0 - 3.0 * st.y, 7.0, 1.0 + 3.0 * st.y);
  vec3 ox = vec3((3.0 - 2.0 * st.x) / wx.x - 2.0, (3.0 + st.x) / 7.0, st.x / wx.z + 2.0) * archeShadowInfo.y;
  vec3 oy = vec3((3.0 - 2.0 * st.y) / wy.x - 2.0, (3.0 + st.y) / 7.0, st.y / wy.z + 2.0) * archeShadowInfo.y;
  float sum = 0.0;
  for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) sum += wx[i] * wy[j] * textureLod(archeShadow, vec3(base + vec2(ox[i], oy[j]), clip.z), 0.0);
  float mask = smoothstep(1.0 - archeShadowInfo.z, 1.00000012, clamp(dot(clip.xy, clip.xy), 0.0, 1.0));
  return mix(sum / 144.0, 1.0, mask);
}`,
  wgsl: `
fn archeShadowAt(ray: vec3f) -> f32 {
  let clip = (uniforms.archeShadowMatrix * vec4f(ray, 1.0)).xyz;
  let uv = clip.xy * 0.5 + 0.5;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0)) || clip.z < 0.0 || clip.z > 1.0) { return 1.0; }
  let info = uniforms.archeShadowInfo;
  let texel = uv * info.x + 0.5;
  let st = fract(texel);
  let base = (floor(texel) - 0.5) * info.y;
  let wx = vec3f(4.0 - 3.0 * st.x, 7.0, 1.0 + 3.0 * st.x);
  let wy = vec3f(4.0 - 3.0 * st.y, 7.0, 1.0 + 3.0 * st.y);
  let ox = vec3f((3.0 - 2.0 * st.x) / wx.x - 2.0, (3.0 + st.x) / 7.0, st.x / wx.z + 2.0) * info.y;
  let oy = vec3f((3.0 - 2.0 * st.y) / wy.x - 2.0, (3.0 + st.y) / 7.0, st.y / wy.z + 2.0) * info.y;
  var sum = 0.0;
  for (var j = 0; j < 3; j++) { for (var i = 0; i < 3; i++) {
    sum += wx[i] * wy[j] * textureSampleCompareLevel(archeShadow, archeShadowSampler, base + vec2f(ox[i], oy[j]), clip.z);
  } }
  let mask = smoothstep(1.0 - info.z, 1.00000012, clamp(dot(clip.xy, clip.xy), 0.0, 1.0));
  return mix(sum / 144.0, 1.0, mask);
}`,
};

const FRAGMENT = {
  glsl: (functions) => `precision highp float; precision highp sampler2DShadow;
in vec3 vRay; in vec3 vNormal; in vec2 vUv; in vec3 vColor;
uniform mat4 archeBody; uniform mat4 archeShadowMatrix;
${VECTORS.map((name) => `uniform vec4 ${name};`).join(' ')}
${functions}
#if defined(ARCHE_SHADOWS) && !defined(SM_DEPTHTEXTURE)
uniform sampler2DShadow archeShadow;
${SHADOW.glsl}
#endif
void main() {
  vec3 point = (archeBody * vec4(vRay, 1.0)).xyz;
#ifdef ARCHE_CUT
  if (archeInSector(point, archeSector.xy)) discard;
#endif
  vec3 color = archeEmission.rgb;
#ifdef ARCHE_LIT
  vec3 view = -normalize(vRay);
  vec3 n = normalize(vNormal);
#ifdef ARCHE_TWO_SIDED
  n = faceforward(n, -view, n);
#endif
#ifdef ARCHE_RIDGES
  n = archeRidges(n, vRay, dot(vUv, archeSurface.zw), archePattern);
#endif
  vec3 base = archeAlbedo.rgb * vColor;
  vec3 albedo = base * (1.0 - archeAlbedo.w);
  vec3 f0 = mix(vec3(0.04), base, archeAlbedo.w) * archeSurface.y;
  color += archeAmbient.rgb * albedo;
#ifdef ARCHE_INTERIOR
  float gain = archeGain(point, archeAir.w);
#if defined(ARCHE_SHADOWS) && !defined(SM_DEPTHTEXTURE)
  gain *= archeShadowAt(vRay);
#endif
  mat3 turn = mat3(archeBody);
  color += archeReflect(turn * n, turn * view, archeToLight(point, archeLight.w), archeLight.rgb * gain, albedo, f0, archeSurface.y, archeSurface.x);
#else
  color += archeReflect(n, view, archeDirection.xyz, archeLight.rgb, albedo, f0, archeSurface.y, archeSurface.x);
#endif
#endif
#ifdef ARCHE_INTERIOR
  color = archeVeil(color, archeBody[3].xyz, point - archeBody[3].xyz, archeAir.xyz, archeAirColor.rgb);
#endif
  glFragColor = vec4(color, 1.0);
}`,
  wgsl: (functions) => `
varying vRay: vec3f; varying vNormal: vec3f; varying vUv: vec2f; varying vColor: vec3f;
uniform archeBody: mat4x4f; uniform archeShadowMatrix: mat4x4f;
${VECTORS.map((name) => `uniform ${name}: vec4f;`).join(' ')}
${functions}
#if defined(ARCHE_SHADOWS) && !defined(SM_DEPTHTEXTURE)
var archeShadowSampler: sampler_comparison; var archeShadow: texture_depth_2d;
${SHADOW.wgsl}
#endif
@fragment
fn main(input: FragmentInputs) -> FragmentOutputs {
  let ray = fragmentInputs.vRay;
  let point = (uniforms.archeBody * vec4f(ray, 1.0)).xyz;
#ifdef ARCHE_CUT
  if (archeInSector(point, uniforms.archeSector.xy)) { discard; }
#endif
  var color = uniforms.archeEmission.rgb;
#ifdef ARCHE_LIT
  let view = -normalize(ray);
  var n = normalize(fragmentInputs.vNormal);
#ifdef ARCHE_TWO_SIDED
  n = faceForward(n, -view, n);
#endif
#ifdef ARCHE_RIDGES
  n = archeRidges(n, ray, dot(fragmentInputs.vUv, uniforms.archeSurface.zw), uniforms.archePattern);
#endif
  let base = uniforms.archeAlbedo.rgb * fragmentInputs.vColor;
  let albedo = base * (1.0 - uniforms.archeAlbedo.w);
  let f0 = mix(vec3f(0.04), base, uniforms.archeAlbedo.w) * uniforms.archeSurface.y;
  color += uniforms.archeAmbient.rgb * albedo;
#ifdef ARCHE_INTERIOR
  var gain = archeGain(point, uniforms.archeAir.w);
#if defined(ARCHE_SHADOWS) && !defined(SM_DEPTHTEXTURE)
  gain *= archeShadowAt(ray);
#endif
  let turn = mat3x3f(uniforms.archeBody[0].xyz, uniforms.archeBody[1].xyz, uniforms.archeBody[2].xyz);
  color += archeReflect(turn * n, turn * view, archeToLight(point, uniforms.archeLight.w), uniforms.archeLight.rgb * gain, albedo, f0, uniforms.archeSurface.y, uniforms.archeSurface.x);
#else
  color += archeReflect(n, view, uniforms.archeDirection.xyz, uniforms.archeLight.rgb, albedo, f0, uniforms.archeSurface.y, uniforms.archeSurface.x);
#endif
#endif
#ifdef ARCHE_INTERIOR
  color = archeVeil(color, uniforms.archeBody[3].xyz, point - uniforms.archeBody[3].xyz, uniforms.archeAir.xyz, uniforms.archeAirColor.rgb);
#endif
  fragmentOutputs.color = vec4f(color, 1.0);
}`,
};

export function createRoute(scene, shared, { getShadowGenerator }) {
  const webgpu = scene.getEngine().isWebGPU, key = webgpu ? 'wgsl' : 'glsl';
  const source = { vertexSource: VERTEX[key], fragmentSource: FRAGMENT[key](archeFunctions(shared.profile)[key]) };
  return {
    shadowNames: () => ['worldPos', 'ray', 'vNormalW', webgpu ? 'vertexOutputs.vNormal' : 'vNormal'],
    createMaterial(d) {
      const flags = { ARCHE_INTERIOR: d.interior, ARCHE_LIT: d.lit, ARCHE_CUT: d.cut, ARCHE_RIDGES: !!d.ridges, ARCHE_SHADOWS: d.shadows, ARCHE_TWO_SIDED: d.doubleSided };
      const material = new ShaderMaterial(d.id, scene, source, {
        attributes: ATTRIBUTES, uniforms: UNIFORMS, samplers: d.shadows ? ['archeShadow'] : [], shaderLanguage: webgpu ? 1 : 0,
        defines: Object.keys(flags).filter((name) => flags[name]).map((name) => `#define ${name}`),
      });
      const set = (name, x, y, z, w = 0) => material.setVector4(name, new Vector4(x, y, z, w));
      material.setMatrix('archeBody', shared.body);
      material.setMatrix('archeShadowMatrix', shared.shadowMatrix);
      material.setVector4('archeAir', shared.air);
      material.setVector4('archeSector', shared.sector);
      set('archeLight', ...(d.interior ? shared.light : shared.spaceLight));
      set('archeDirection', ...shared.spaceDirection);
      set('archeAirColor', ...shared.airColor);
      set('archePattern', ...(d.ridges ? [d.ridges.period, d.ridges.height, ...d.ridges.fade] : [1, 0, 0, 0]));
      set('archeSurface', d.roughness, d.specular, d.ridges?.axis === 'u' ? 1 : 0, d.ridges?.axis === 'v' ? 1 : 0);
      set('archeAlbedo', ...d.albedo, d.metalness);
      set('archeAmbient', ...d.ambient.map((v) => v * shared.ambientScale));
      set('archeEmission', ...d.emission);
      set('archeShadowInfo', 1, 1, 0);
      material.sideOrientation = Material.CounterClockWiseSideOrientation;
      material.backFaceCulling = !d.doubleSided;
      if (d.shadows) {
        // setTexture ne règle pas la comparaison de profondeur : la carte est liée ici, à chaque dessin.
        material.onBindObservable.add(() => {
          const generator = getShadowGenerator(), map = generator.getShadowMapForRendering(), size = map.getSize().width, effect = material.getEffect();
          if (effect.defines.includes('SM_DEPTHTEXTURE')) return; // passe d'ombres : la carte ne peut pas se lire elle-même
          Matrix.Translation(shared.eye.x, shared.eye.y, shared.eye.z).multiplyToRef(generator.getTransformMatrix(), shared.shadowMatrix);
          effect.setMatrix('archeShadowMatrix', shared.shadowMatrix);
          effect.setFloat4('archeShadowInfo', size, 1 / size, generator.frustumEdgeFalloff, 0);
          effect.setDepthStencilTexture('archeShadow', map);
        });
      }
      return material;
    },
  };
}

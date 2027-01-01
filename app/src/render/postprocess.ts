// Les deux programmes plein écran du projet, en GLSL et en WGSL : extraction du halo, et image finale.
// L'image finale ajoute le halo, applique la courbe de tons (tone.ts) et passe en sRGB, en une seule passe : le halo n'est jamais
// fondu à part en pleine résolution. Programmes entiers, sans rien du texte interne du moteur.
import { ShaderStore } from '@babylonjs/core/Engines/shaderStore.js';
import { ACES_INPUT, ACES_OUTPUT, EXPOSURE_GAIN } from './tone.ts';

/** Le halo est calculé au quart de la largeur et de la hauteur. */
export const BLOOM_SCALE = 0.25;
/** Radiance la plus forte retenue par le halo : au-delà, il sature et son bord se voit. */
const BLOOM_LIMIT = 3;

export const EXTRACT_UNIFORMS = ['archeTexel', 'archeThreshold'], FINAL_UNIFORMS = ['archeTone'], FINAL_SAMPLERS = ['archeHalo'];

const decimal = (x: number): string => (Number.isInteger(x) ? `${x}.0` : String(x));
/** Les langages rangent les matrices par colonnes. */
const columns = (m: readonly (readonly number[])[]): string => [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => decimal(m[r][c]))).join(', ');

/** Seize pixels lus en quatre lectures filtrées ; seule passe la part au-dessus du seuil. */
const EXTRACT = {
  glsl: `precision highp float;
varying vec2 vUV; uniform sampler2D textureSampler; uniform vec2 archeTexel; uniform float archeThreshold;
void main(void) {
  vec3 c = 0.25 * (texture2D(textureSampler, vUV + archeTexel).rgb + texture2D(textureSampler, vUV - archeTexel).rgb
    + texture2D(textureSampler, vUV + vec2(archeTexel.x, -archeTexel.y)).rgb + texture2D(textureSampler, vUV + vec2(-archeTexel.x, archeTexel.y)).rgb);
  float l = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(min(c * max(l - archeThreshold, 0.0) / max(l, 1e-4), vec3(${decimal(BLOOM_LIMIT)})), 1.0);
}`,
  wgsl: `varying vUV: vec2f; var textureSamplerSampler: sampler; var textureSampler: texture_2d<f32>; uniform archeTexel: vec2f; uniform archeThreshold: f32;
@fragment
fn main(input: FragmentInputs) -> FragmentOutputs {
  let t = uniforms.archeTexel; let uv = fragmentInputs.vUV;
  let c = 0.25 * (textureSample(textureSampler, textureSamplerSampler, uv + t).rgb + textureSample(textureSampler, textureSamplerSampler, uv - t).rgb
    + textureSample(textureSampler, textureSamplerSampler, uv + vec2f(t.x, -t.y)).rgb + textureSample(textureSampler, textureSamplerSampler, uv + vec2f(-t.x, t.y)).rgb);
  let l = max(c.r, max(c.g, c.b));
  fragmentOutputs.color = vec4f(min(c * max(l - uniforms.archeThreshold, 0.0) / max(l, 1e-4), vec3f(${decimal(BLOOM_LIMIT)})), 1.0);
}`,
};

/** archeTone : exposition, force du halo, courbe de tons (1) ou simple passage en sRGB (0). */
const FINAL = {
  glsl: `precision highp float;
varying vec2 vUV; uniform sampler2D textureSampler; uniform vec3 archeTone;
#ifdef ARCHE_HALO
uniform sampler2D archeHalo;
#endif
const mat3 acesIn = mat3(${columns(ACES_INPUT)});
const mat3 acesOut = mat3(${columns(ACES_OUTPUT)});
void main(void) {
  vec3 c = texture2D(textureSampler, vUV).rgb;
#ifdef ARCHE_HALO
  c += texture2D(archeHalo, vUV).rgb * archeTone.y;
#endif
  if (archeTone.z > 0.5) {
    vec3 v = acesIn * (c * archeTone.x * ${decimal(EXPOSURE_GAIN)});
    c = acesOut * ((v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081));
  }
  c = clamp(c, 0.0, 1.0);
  gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)), 1.0);
}`,
  wgsl: `varying vUV: vec2f; var textureSamplerSampler: sampler; var textureSampler: texture_2d<f32>; uniform archeTone: vec3f;
#ifdef ARCHE_HALO
var archeHaloSampler: sampler; var archeHalo: texture_2d<f32>;
#endif
const acesIn = mat3x3f(${columns(ACES_INPUT)});
const acesOut = mat3x3f(${columns(ACES_OUTPUT)});
@fragment
fn main(input: FragmentInputs) -> FragmentOutputs {
  var c = textureSample(textureSampler, textureSamplerSampler, fragmentInputs.vUV).rgb;
#ifdef ARCHE_HALO
  c += textureSample(archeHalo, archeHaloSampler, fragmentInputs.vUV).rgb * uniforms.archeTone.y;
#endif
  if (uniforms.archeTone.z > 0.5) {
    let v = acesIn * (c * uniforms.archeTone.x * ${decimal(EXPOSURE_GAIN)});
    c = acesOut * ((v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081));
  }
  c = clamp(c, vec3f(0.0), vec3f(1.0));
  fragmentOutputs.color = vec4f(mix(c * 12.92, 1.055 * pow(max(c, vec3f(1e-5)), vec3f(1.0 / 2.4)) - 0.055, step(vec3f(0.0031308), c)), 1.0);
}`,
};

/** Noms sous lesquels les deux programmes sont confiés au magasin du moteur, d'où il les charge. */
export const EXTRACT_SHADER = 'archeExtract', FINAL_SHADER = 'archeFinal';

export function registerPostProcesses(webgpu: boolean): void {
  const store = webgpu ? ShaderStore.ShadersStoreWGSL : ShaderStore.ShadersStore, language = webgpu ? 'wgsl' : 'glsl';
  store[`${EXTRACT_SHADER}PixelShader`] = EXTRACT[language];
  store[`${FINAL_SHADER}PixelShader`] = FINAL[language];
}

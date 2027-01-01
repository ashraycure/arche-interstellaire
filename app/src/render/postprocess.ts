// Les deux programmes plein écran du projet, en GLSL et en WGSL : extraction du halo, et image finale.
// L'image finale ajoute le halo, applique la courbe de tons (tone.ts) et passe en sRGB, en une seule passe : le halo n'est jamais
// fondu à part en pleine résolution. Programmes entiers, sans rien du texte interne du moteur.
import { ShaderStore } from '@babylonjs/core/Engines/shaderStore.js';
import { ACES_INPUT, ACES_OUTPUT, EXPOSURE_GAIN } from './tone.ts';

/** Le halo est calculé au quart de la largeur et de la hauteur. */
export const BLOOM_SCALE = 0.25;
/** Radiance la plus forte retenue par le halo : au-delà, il sature et son bord se voit. */
const BLOOM_LIMIT = 3;

export const EXTRACT_UNIFORMS = ['archeTexel', 'archeThreshold'], FINAL_UNIFORMS = ['archeTone', 'archeCut', 'archeMark', 'archeScreen', 'archeSeam'], FINAL_SAMPLERS = ['archeMasks'];

/** Mise en avant : #ff8a3d à l'écran, part donnée à la silhouette, demi-largeur du contour et du repère en pixels, points lus autour de chaque pixel. */
const MARK_SCREEN = [1, 0.5412, 0.2392] as const, MARK_FILL = 0.3, CONTOUR = 2.5, RING = 1.5, TAPS = 12;
const AROUND = Array.from({ length: TAPS }, (_, k) => [Math.cos(2 * Math.PI * k / TAPS), Math.sin(2 * Math.PI * k / TAPS)].map((v) => (CONTOUR * v).toFixed(4)));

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

/** Couleur du ciel de l'habillage, à l'écran : `--space` de style.css, #03060a. */
const SPACE_SCREEN = [3, 6, 10].map((v) => (v / 255).toFixed(6));
/**
 * archeSeam, couture entre le panneau et l'image : bord du panneau et largeur de la bande, en parts de la largeur ; force de la bande, qui
 * s'efface vers l'image, et part du noir sous le panneau. Elle est ici, et non dans la page : un calque de la page dont l'opacité varie
 * au-dessus de l'image coûtait des images de 35 à 55 ms (docs/projet/mesures/p3-fluidite.md).
 */
/** archeTone : exposition, force du halo, courbe de tons (1) ou simple passage en sRGB (0). archeCut : à gauche de cette part de la largeur, pas de halo. */
const FINAL = {
  glsl: `precision highp float;
varying vec2 vUV; uniform sampler2D textureSampler; uniform vec3 archeTone; uniform float archeCut;
#ifdef ARCHE_HALO
uniform sampler2D archeHalo;
#endif
uniform sampler2D archeMasks; uniform vec4 archeMark; uniform vec2 archeScreen; uniform vec4 archeSeam;
const mat3 acesIn = mat3(${columns(ACES_INPUT)});
const mat3 acesOut = mat3(${columns(ACES_OUTPUT)});
void main(void) {
  vec3 c = texture2D(textureSampler, vUV).rgb;
#ifdef ARCHE_HALO
  c += texture2D(archeHalo, vUV).rgb * archeTone.y * step(archeCut, vUV.x);
#endif
  if (archeTone.z > 0.5) {
    vec3 v = acesIn * (c * archeTone.x * ${decimal(EXPOSURE_GAIN)});
    c = acesOut * ((v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081));
  }
  c = clamp(c, 0.0, 1.0);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  if (archeMark.x > 0.0) {
    float own = texture2D(archeMasks, vUV).r, near = (${AROUND.map(([x, y]) => `texture2D(archeMasks, vUV + vec2(${x}, ${y}) / archeScreen).r`).join(' + ')}) / ${decimal(TAPS)};
    float ring = archeMark.w > 0.0 ? 1.0 - smoothstep(${decimal(RING - 0.5)}, ${decimal(RING + 0.5)}, abs(distance(vUV * archeScreen, archeMark.yz * archeScreen) - archeMark.w)) : 0.0;
    float edge = max(smoothstep(0.02, 0.25, near) * (1.0 - own) * step(archeCut, vUV.x), ring);
    c = mix(c, vec3(${MARK_SCREEN.join(', ')}), max(edge, own * ${MARK_FILL}) * archeMark.x);
  }
  float past = vUV.x - archeSeam.x;
  c = mix(c, vec3(${SPACE_SCREEN.join(', ')}), past < 0.0 ? archeSeam.w : archeSeam.z * clamp(1.0 - past / max(archeSeam.y, 1e-6), 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`,
  wgsl: `varying vUV: vec2f; var textureSamplerSampler: sampler; var textureSampler: texture_2d<f32>; uniform archeTone: vec3f; uniform archeCut: f32;
#ifdef ARCHE_HALO
var archeHaloSampler: sampler; var archeHalo: texture_2d<f32>;
#endif
var archeMasksSampler: sampler; var archeMasks: texture_2d<f32>; uniform archeMark: vec4f; uniform archeScreen: vec2f; uniform archeSeam: vec4f;
const acesIn = mat3x3f(${columns(ACES_INPUT)});
const acesOut = mat3x3f(${columns(ACES_OUTPUT)});
@fragment
fn main(input: FragmentInputs) -> FragmentOutputs {
  var c = textureSample(textureSampler, textureSamplerSampler, fragmentInputs.vUV).rgb;
#ifdef ARCHE_HALO
  c += textureSample(archeHalo, archeHaloSampler, fragmentInputs.vUV).rgb * uniforms.archeTone.y * step(uniforms.archeCut, fragmentInputs.vUV.x);
#endif
  if (uniforms.archeTone.z > 0.5) {
    let v = acesIn * (c * uniforms.archeTone.x * ${decimal(EXPOSURE_GAIN)});
    c = acesOut * ((v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081));
  }
  c = clamp(c, vec3f(0.0), vec3f(1.0));
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3f(1e-5)), vec3f(1.0 / 2.4)) - 0.055, step(vec3f(0.0031308), c));
  let mark = uniforms.archeMark; let uv = fragmentInputs.vUV; let size = uniforms.archeScreen;
  if (mark.x > 0.0) {
    let own = textureSampleLevel(archeMasks, archeMasksSampler, uv, 0.0).r;
    let near = (${AROUND.map(([x, y]) => `textureSampleLevel(archeMasks, archeMasksSampler, uv + vec2f(${x}, ${y}) / size, 0.0).r`).join(' + ')}) / ${decimal(TAPS)};
    let ring = select(0.0, 1.0 - smoothstep(${decimal(RING - 0.5)}, ${decimal(RING + 0.5)}, abs(distance(uv * size, mark.yz * size) - mark.w)), mark.w > 0.0);
    let edge = max(smoothstep(0.02, 0.25, near) * (1.0 - own) * step(uniforms.archeCut, uv.x), ring);
    c = mix(c, vec3f(${MARK_SCREEN.join(', ')}), max(edge, own * ${MARK_FILL}) * mark.x);
  }
  let seam = uniforms.archeSeam; let past = uv.x - seam.x;
  c = mix(c, vec3f(${SPACE_SCREEN.join(', ')}), select(seam.z * clamp(1.0 - past / max(seam.y, 1e-6), 0.0, 1.0), seam.w, past < 0.0));
  fragmentOutputs.color = vec4f(c, 1.0);
}`,
};

/** Noms sous lesquels les deux programmes sont confiés au magasin du moteur, d'où il les charge. */
export const EXTRACT_SHADER = 'archeExtract', FINAL_SHADER = 'archeFinal';

export function registerPostProcesses(webgpu: boolean): void {
  const store = webgpu ? ShaderStore.ShadersStoreWGSL : ShaderStore.ShadersStore, language = webgpu ? 'wgsl' : 'glsl';
  store[`${EXTRACT_SHADER}PixelShader`] = EXTRACT[language];
  store[`${FINAL_SHADER}PixelShader`] = FINAL[language];
}

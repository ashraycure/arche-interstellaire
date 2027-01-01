// Le moteur veut chaque morceau de shader en GLSL (WebGL 2) et en WGSL (WebGPU). Pour n'écrire les formules
// qu'une fois, on les écrit dans un GLSL restreint et on les traduit. Règles du sous-ensemble :
//   une déclaration typée par ligne, toujours initialisée ; pas de « ?: » (employer mix et step) ;
//   atan2 pour l'arc tangente à deux arguments ; pas de paramètre modifié dans la fonction ; uniformes et textures déclarés en tête du morceau.
const TYPES = { float: 'f32', int: 'i32', bool: 'bool', vec2: 'vec2f', vec3: 'vec3f', vec4: 'vec4f', mat3: 'mat3x3f', mat4: 'mat4x4f', ivec2: 'vec2i' };
const TYPE = `(${Object.keys(TYPES).join('|')})`;

export function toWgsl(glsl, external = []) {
  const uniforms = [...external];
  let code = glsl
    .replace(/uniform (?:highp )?sampler2D (\w+);/g, 'var $1: texture_2d<f32>;\nvar $1Sampler: sampler;')
    .replace(/uniform (?:highp )?sampler2DNearest (\w+);/g, 'var $1: texture_2d<uff>;')
    .replace(/uniform samplerCube (\w+);/g, 'var $1: texture_cube<f32>;\nvar $1Sampler: sampler;')
    .replace(new RegExp(`uniform ${TYPE} (\\w+);`, 'g'), (_, type, name) => { uniforms.push(name); return `uniform @@${name}: ${TYPES[type]};`; })
    .replace(new RegExp(`global ${TYPE} (\\w+);`, 'g'), (_, type, name) => `var<private> ${name}: ${TYPES[type]};`)
    .replace(new RegExp(`varying ${TYPE} (\\w+);`, 'g'), (_, type, name) => `varying ${name}: ${TYPES[type]};`)
    .replace(new RegExp(`attribute ${TYPE} (\\w+);`, 'g'), (_, type, name) => `attribute ${name}: ${TYPES[type]};`)
    .replace(new RegExp(`const ${TYPE} (\\w+) =`, 'g'), (_, type, name) => `const ${name}: ${TYPES[type]} =`)
    .replace(new RegExp(`^(\\s*)${TYPE} (\\w+)\\(([^)]*)\\) \\{`, 'gm'), (_, indent, type, name, parameters) => {
      const list = parameters.split(',').filter((p) => p.trim()).map((p) => { const [t, n] = p.trim().split(/\s+/); return `${n}: ${TYPES[t]}`; });
      return `${indent}fn ${name}(${list.join(', ')}) -> ${TYPES[type]} {`;
    })
    .replace(new RegExp(`\\b${TYPE} (\\w+) =`, 'g'), (_, type, name) => `var ${name}: ${TYPES[type]} =`)
    .replace(new RegExp(`\\b${TYPE}\\(`, 'g'), (_, type) => `${TYPES[type]}(`)
    .replace(/\btexelFetch\(/g, 'textureLoad(')
    .replace(/\btextureLod\((\w+), /g, 'textureSampleLevel($1, $1Sampler, ')
    .replace(/\btexture\((\w+), /g, 'textureSample($1, $1Sampler, ')
    .replace(/\bdFdx\(/g, 'dpdx(').replace(/\bdFdy\(/g, 'dpdy(').replace(/\binversesqrt\(/g, 'inverseSqrt(')
    .replace(/\bgl_InstanceID\b/g, 'i32(pcInstanceIndex)');
  for (const name of uniforms) code = code.replace(new RegExp(`(?<![\\w.@])${name}\\b`, 'g'), `uniform.${name}`);
  return code.replace(/@@/g, '');
}

/** external : uniformes déclarés ailleurs dans le shader, qu'il faut aussi préfixer en WGSL. */
export const both = (glsl, external) => ({ glsl: glsl.replace(/\bglobal /g, '').replace(/sampler2DNearest/g, 'sampler2D').replace(/\batan2\(/g, 'atan('), wgsl: toWgsl(glsl, external) });

/** Écrit un nombre avec un point décimal, exigé par les deux langages. */
export const number = (value) => (Number.isInteger(value) ? `${value}.0` : String(value));

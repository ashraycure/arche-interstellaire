// Voie « greffon » : matériau physique du moteur, et greffon sans expression régulière.
//
// La lumière directionnelle du moteur est noire : elle ne sert qu'à porter la carte d'ombres. Le greffon ajoute son propre
// éclairement au diffus final. Points d'insertion et variables locales du moteur employés : voir NOTES.md. Une variable
// renommée empêche la compilation, donc se voit ; un point d'insertion supprimé serait ignoré sans message.
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { archeFunctions } from './chunks.js';

const UNIFORMS = [
  { name: 'archeBody', size: 16, type: 'mat4' },
  ...['archeLight', 'archeDirection', 'archeAir', 'archeAirColor', 'archeSector', 'archePattern', 'archeSurface'].map((name) => ({ name, size: 4, type: 'vec4' })),
];

const DISCARD = {
  glsl: `
vec3 archePoint = (archeBody * vec4(vPositionW, 1.0)).xyz;
#ifdef ARCHE_CUT
if (archeInSector(archePoint, archeSector.xy)) discard;
#endif
`,
  wgsl: `
let archePoint = (uniforms.archeBody * vec4f(fragmentInputs.vPositionW, 1.0)).xyz;
#ifdef ARCHE_CUT
if (archeInSector(archePoint, uniforms.archeSector.xy)) { discard; }
#endif
`,
};

const RIDGES = {
  glsl: `
#ifdef ARCHE_RIDGES
normalW = archeRidges(normalW, vPositionW, dot(vMainUV1, archeSurface.zw), archePattern);
#endif
`,
  wgsl: `
#ifdef ARCHE_RIDGES
normalW = archeRidges(normalW, fragmentInputs.vPositionW, dot(fragmentInputs.vMainUV1, uniforms.archeSurface.zw), uniforms.archePattern);
#endif
`,
};

const LIGHT = {
  glsl: `
#ifdef ARCHE_LIT
#ifdef ARCHE_INTERIOR
mat3 archeTurn = mat3(archeBody);
finalDiffuse += archeReflect(archeTurn * normalW, archeTurn * viewDirectionW, archeToLight(archePoint, archeLight.w),
  archeLight.rgb * (archeGain(archePoint, archeAir.w) * shadow), surfaceAlbedo, specularEnvironmentR0, archeSurface.y, archeSurface.x);
#else
finalDiffuse += archeReflect(normalW, viewDirectionW, archeDirection.xyz, archeLight.rgb, surfaceAlbedo, specularEnvironmentR0, archeSurface.y, archeSurface.x);
#endif
#endif
`,
  wgsl: `
#ifdef ARCHE_LIT
#ifdef ARCHE_INTERIOR
let archeTurn = mat3x3f(uniforms.archeBody[0].xyz, uniforms.archeBody[1].xyz, uniforms.archeBody[2].xyz);
finalDiffuse += archeReflect(archeTurn * normalW, archeTurn * viewDirectionW, archeToLight(archePoint, uniforms.archeLight.w),
  uniforms.archeLight.rgb * (archeGain(archePoint, uniforms.archeAir.w) * shadow), surfaceAlbedo, specularEnvironmentR0, uniforms.archeSurface.y, uniforms.archeSurface.x);
#else
finalDiffuse += archeReflect(normalW, viewDirectionW, uniforms.archeDirection.xyz, uniforms.archeLight.rgb, surfaceAlbedo, specularEnvironmentR0, uniforms.archeSurface.y, uniforms.archeSurface.x);
#endif
#endif
`,
};

const VEIL = {
  glsl: `
#ifdef ARCHE_INTERIOR
finalColor.rgb = archeVeil(finalColor.rgb, archeBody[3].xyz, archePoint - archeBody[3].xyz, archeAir.xyz, archeAirColor.rgb);
#endif
`,
  wgsl: `
#ifdef ARCHE_INTERIOR
finalColor = vec4f(archeVeil(finalColor.rgb, uniforms.archeBody[3].xyz, archePoint - uniforms.archeBody[3].xyz, uniforms.archeAir.xyz, uniforms.archeAirColor.rgb), finalColor.a);
#endif
`,
};

class ArchePlugin extends MaterialPluginBase {
  constructor(material, shared, description, functions) {
    super(material, 'Arche', 200, { ARCHE_INTERIOR: false, ARCHE_LIT: false, ARCHE_CUT: false, ARCHE_RIDGES: false });
    Object.assign(this, { shared, description, functions, doNotSerialize: true });
    this._enable(true);
  }

  getClassName() { return 'ArchePlugin'; }

  isCompatible() { return true; } // sans elle, le moteur refuse le greffon en WGSL

  prepareDefinesBeforeAttributes(defines) {
    const { interior, lit, cut, ridges } = this.description;
    Object.assign(defines, { ARCHE_INTERIOR: interior, ARCHE_LIT: lit, ARCHE_CUT: cut, ARCHE_RIDGES: !!ridges });
    if (ridges) { defines._needUVs = true; defines.MAINUV1 = true; }
  }

  getUniforms() { return { ubo: UNIFORMS }; }

  bindForSubMesh(ubo) {
    const { shared, description: d } = this, { air, airColor, sector } = shared;
    ubo.updateMatrix('archeBody', shared.body);
    ubo.updateFloat4('archeLight', ...(d.interior ? shared.light : shared.spaceLight));
    ubo.updateFloat4('archeDirection', ...shared.spaceDirection);
    ubo.updateFloat4('archeAir', air.x, air.y, air.z, air.w);
    ubo.updateFloat4('archeAirColor', ...airColor, 0);
    ubo.updateFloat4('archeSector', sector.x, sector.y, 0, 0);
    if (d.ridges) ubo.updateFloat4('archePattern', d.ridges.period, d.ridges.height, ...d.ridges.fade);
    ubo.updateFloat4('archeSurface', d.roughness, d.specular, d.ridges?.axis === 'u' ? 1 : 0, d.ridges?.axis === 'v' ? 1 : 0);
  }

  /** Le moteur appelle cette méthode pendant super() : elle ne doit lire aucun champ de la classe. Les fonctions viennent donc d'ailleurs. */
  getCustomCode(shaderType, shaderLanguage) {
    if (shaderType !== 'fragment') return null;
    const key = shaderLanguage === 1 ? 'wgsl' : 'glsl';
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: ArchePlugin.functions[key],
      CUSTOM_FRAGMENT_MAIN_BEGIN: DISCARD[key],
      CUSTOM_FRAGMENT_BEFORE_LIGHTS: RIDGES[key],
      CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION: LIGHT[key],
      CUSTOM_FRAGMENT_BEFORE_FOG: VEIL[key],
    };
  }
}

export function createRoute(scene, shared, { sun }) {
  ArchePlugin.functions = archeFunctions(shared.profile);
  sun.diffuse = Color3.Black();
  sun.specular = Color3.Black();
  return {
    createMaterial(description) {
      const material = new PBRMaterial(description.id, scene), d = description;
      material.albedoColor = new Color3(...d.albedo);
      material.metallic = d.metalness;
      material.roughness = d.roughness;
      material.metallicF0Factor = d.specular;
      material.ambientColor = new Color3(...d.ambient).scale(shared.ambientScale);
      material.emissiveColor = new Color3(...d.emission);
      material.brdf.baseDiffuseModel = Constants.MATERIAL_DIFFUSE_MODEL_LAMBERT;
      material.maxSimultaneousLights = 1;
      material.disableLighting = !d.lit;
      material.sideOrientation = Material.CounterClockWiseSideOrientation;
      material.backFaceCulling = !d.doubleSided;
      material.twoSidedLighting = d.doubleSided;
      material.arche = new ArchePlugin(material, shared, d);
      return material;
    },
    shadowNames: () => undefined,
  };
}

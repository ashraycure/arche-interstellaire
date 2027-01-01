// Matériaux du moteur à partir de la table du socle : tous physiques, dans leurs variantes intérieure et extérieure.
import { CULLFACE_BACK, CULLFACE_NONE, Color, SHADERLANGUAGE_GLSL, SHADERLANGUAGE_WGSL, StandardMaterial, Texture } from 'playcanvas';

/** Couleur linéaire vers la couleur sRGB que le moteur attend, sans la quantifier. */
export const colorFromLinear = ([r, g, b]) => new Color(r, g, b).gamma();

export function setChunk(material, name, { glsl, wgsl }) {
  material.getShaderChunks(SHADERLANGUAGE_GLSL).set(name, glsl);
  material.getShaderChunks(SHADERLANGUAGE_WGSL).set(name, wgsl);
}

export class MaterialLibrary {
  constructor(device, ark, chunks) {
    this.device = device;
    this.ark = ark;
    this.chunks = chunks;
    this.cache = new Map();
  }

  /** thin : câble à épaisseur minimale ; colored : la géométrie ou les instances portent une couleur. */
  get(id, { thin = false, colored = false } = {}) {
    const key = `${id}|${thin}|${colored}`;
    if (!this.cache.has(key)) this.cache.set(key, this.create(this.ark.materials[id], thin, colored));
    return this.cache.get(key);
  }

  create(source, thin, colored) {
    const material = new StandardMaterial();
    material.name = source.id;
    material.useMetalness = true;
    material.metalness = source.metalness;
    material.gloss = 1 - source.roughness;
    material.diffuse = colorFromLinear(source.colorLinear);
    material.diffuseVertexColor = colored;
    material.cull = source.doubleSided ? CULLFACE_NONE : CULLFACE_BACK;
    material.twoSidedLighting = source.doubleSided;
    if (source.lighting === 'exterior') material.setDefine('ARK_EXTERIOR', '');
    if (thin) material.setDefine('ARK_THIN', '');
    if (source.emissive > 0) {
      material.emissive = colorFromLinear(source.colorLinear);
      material.emissiveIntensity = source.emissive;
      material.diffuse = new Color(0, 0, 0);
      material.useLighting = false;
    }
    if (source.pattern?.type === 'ridges') this.addRidges(material, source.pattern);
    if (source.pattern?.type === 'hexagons') this.addHexagons(material);
    material.update();
    return material;
  }

  addRidges(material, { axis }) {
    if (axis === 'v') material.setDefine('ARK_RIDGES_AXIAL', '');
    const { glsl, wgsl } = this.chunks.patterns;
    setChunk(material, 'normalMapPS', {
      glsl: `${glsl}\nvoid getNormal() { dNormalW = ridgeNormal(dVertexNormalW, vPositionW + uArkOrigin); }`,
      wgsl: `${wgsl}\nfn getNormal() { dNormalW = ridgeNormal(dVertexNormalW, vPositionW + uniform.uArkOrigin); }`,
    });
  }

  addHexagons(material) {
    // Une texture blanche d'un pixel : le moteur ne transmet les uv que si une texture les demande.
    material.emissiveMap = this.white ??= new Texture(this.device, { name: 'blanc', width: 1, height: 1, mipmaps: false, levels: [new Uint8Array([255, 255, 255, 255])] });
    const { glsl, wgsl } = this.chunks.patterns;
    setChunk(material, 'emissivePS', {
      glsl: `${glsl}\nuniform vec3 material_emissive;\nuniform float material_emissiveIntensity;
void getEmission() { dEmission = material_emissive * material_emissiveIntensity * hexagonOpening(vUv0); }`,
      wgsl: `${wgsl}\nuniform material_emissive: vec3f;\nuniform material_emissiveIntensity: f32;
fn getEmission() { dEmission = uniform.material_emissive * uniform.material_emissiveIntensity * hexagonOpening(vUv0); }`,
    });
  }
}

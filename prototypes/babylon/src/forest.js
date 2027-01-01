// Végétation : trois maillages d'arbre, instances compactes de 24 octets, tri par case puis par bloc de 120 m.
//
// Arbres proches (fin, moyen) : les blocs visibles sont recopiés bout à bout dans un tampon, seulement quand leur liste change.
// Arbres lointains : un appel par case, sur un tampon fixe ; le programme de sommets écarte les blocs trop proches ou trop loin.
// La position d'une case par rapport à la caméra, calculée en double précision, arrive par une petite texture.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { Buffer, VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';
import { ShadowDepthWrapper } from '@babylonjs/core/Materials/shadowDepthWrapper.js';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
import { buildTreeMeshes, rotateByQuaternion, treeBillboard } from '../../commun/index.mjs';
import { createMaterial, fillGeometry, sphereVisible } from './parts.js';

const STRIDE = 6, BLOCK_TEXTURE_WIDTH = 256;

const VERTEX = {
  glsl: {
    definitions: `
attribute vec4 treePlace;
attribute vec2 treeShape;
uniform highp sampler2D treeCases;
uniform highp sampler2D treeBlocks;
mat3 archeCaseFrame(float lon) {
  float c = cos(lon), s = sin(lon);
  return mat3(vec3(0.0, s, c), vec3(0.0, c, -s), vec3(-1.0, 0.0, 0.0));
}`,
    position: `
int treeBlock = int(treeShape.y + 0.5);
vec4 treeBlockData = texelFetch(treeBlocks, ivec2(treeBlock % ${BLOCK_TEXTURE_WIDTH}, treeBlock / ${BLOCK_TEXTURE_WIDTH}), 0);
int treeCase = int(treeBlockData.w + 0.5);
vec4 treeCaseData = texelFetch(treeCases, ivec2(treeCase, 0), 0);
vec3 treeTint = texelFetch(treeCases, ivec2(treeCase, 1), 0).rgb;
mat3 treeFrame = archeCaseFrame(treeCaseData.w);
float treeDistance = length(treeCaseData.xyz + treeFrame * treeBlockData.xyz);
float treeKeep = step(treeRange.x, treeDistance) * step(treeDistance, treeRange.y);
float treeTilt = atan(treePlace.x, treeRange.z - treePlace.y);
vec2 treeYaw = vec2(cos(treeShape.x), sin(treeShape.x));
vec2 treeLean = vec2(cos(treeTilt), sin(treeTilt));
mat3 treeTurn = mat3(vec3(treeLean.x * treeYaw.x, treeLean.y * treeYaw.x, -treeYaw.y), vec3(-treeLean.y, treeLean.x, 0.0), vec3(treeLean.x * treeYaw.y, treeLean.y * treeYaw.y, treeYaw.x));
positionUpdated = treeCaseData.xyz + treeFrame * (treePlace.xyz + treeTurn * (positionUpdated * treePlace.w * treeKeep));
`,
    normal: 'normalUpdated = treeFrame * (treeTurn * normalUpdated);\n',
    end: '#ifdef VERTEXCOLOR\nvColor.rgb *= treeTint;\n#endif\n',
  },
  wgsl: {
    definitions: `
attribute treePlace: vec4f;
attribute treeShape: vec2f;
var treeCases: texture_2d<f32>;
var treeBlocks: texture_2d<f32>;
fn archeCaseFrame(lon: f32) -> mat3x3f {
  let c = cos(lon);
  let s = sin(lon);
  return mat3x3f(vec3f(0.0, s, c), vec3f(0.0, c, -s), vec3f(-1.0, 0.0, 0.0));
}`,
    position: `
let treeBlock = i32(vertexInputs.treeShape.y + 0.5);
let treeBlockData = textureLoad(treeBlocks, vec2i(treeBlock % ${BLOCK_TEXTURE_WIDTH}, treeBlock / ${BLOCK_TEXTURE_WIDTH}), 0);
let treeCase = i32(treeBlockData.w + 0.5);
let treeCaseData = textureLoad(treeCases, vec2i(treeCase, 0), 0);
let treeTint = textureLoad(treeCases, vec2i(treeCase, 1), 0).rgb;
let treeFrame = archeCaseFrame(treeCaseData.w);
let treeDistance = length(treeCaseData.xyz + treeFrame * treeBlockData.xyz);
let treeKeep = step(uniforms.treeRange.x, treeDistance) * step(treeDistance, uniforms.treeRange.y);
let treeTilt = atan2(vertexInputs.treePlace.x, uniforms.treeRange.z - vertexInputs.treePlace.y);
let treeYaw = vec2f(cos(vertexInputs.treeShape.x), sin(vertexInputs.treeShape.x));
let treeLean = vec2f(cos(treeTilt), sin(treeTilt));
let treeTurn = mat3x3f(vec3f(treeLean.x * treeYaw.x, treeLean.y * treeYaw.x, -treeYaw.y), vec3f(-treeLean.y, treeLean.x, 0.0), vec3f(treeLean.x * treeYaw.y, treeLean.y * treeYaw.y, treeYaw.x));
positionUpdated = treeCaseData.xyz + treeFrame * (vertexInputs.treePlace.xyz + treeTurn * (positionUpdated * vertexInputs.treePlace.w * treeKeep));
`,
    normal: 'normalUpdated = treeFrame * (treeTurn * normalUpdated);\n',
    end: '#ifdef VERTEXCOLOR\nvertexOutputs.vColor = vec4f(vertexOutputs.vColor.rgb * treeTint, vertexOutputs.vColor.a);\n#endif\n',
  },
};

class TreePlugin extends MaterialPluginBase {
  /** @param range { from, to } : distances (m) hors desquelles un bloc n'est pas dessiné */
  constructor(material, forest, range) {
    super(material, 'ArcheTree', 150, { ARCHE_TREE: false });
    this.forest = forest;
    this.range = range;
    this._enable(true);
  }

  getClassName() { return 'TreePlugin'; }

  isCompatible() { return true; }

  prepareDefines(defines) { defines.ARCHE_TREE = true; }

  getAttributes(attributes) { attributes.push('treePlace', 'treeShape'); }

  getSamplers(samplers) { samplers.push('treeCases', 'treeBlocks'); }

  getUniforms() { return { ubo: [{ name: 'treeRange', size: 4, type: 'vec4' }] }; }

  bindForSubMesh(ubo) {
    ubo.updateFloat4('treeRange', this.range.from, this.range.to, this.forest.seaRadius, 0);
    ubo.setTexture('treeCases', this.forest.caseTexture);
    ubo.setTexture('treeBlocks', this.forest.blockTexture);
  }

  getCustomCode(shaderType, shaderLanguage) {
    if (shaderType !== 'vertex') return null;
    const code = VERTEX[shaderLanguage === 1 ? 'wgsl' : 'glsl'];
    return {
      CUSTOM_VERTEX_DEFINITIONS: code.definitions, CUSTOM_VERTEX_UPDATE_POSITION: code.position,
      CUSTOM_VERTEX_UPDATE_NORMAL: code.normal, CUSTOM_VERTEX_MAIN_END: code.end,
    };
  }
}

/** Tampon d'instances rempli à la demande avec les blocs choisis, et son maillage. */
class DynamicLayer {
  /** @param room nombre d'arbres prévu : le tampon ne grandit en vol que s'il le faut */
  constructor(forest, name, source, material, room) {
    this.forest = forest;
    this.mesh = forest.createMesh(name, source, material);
    this.allocate(Math.min(room, forest.treeCount));
    this.signature = '';
    this.count = 0;
  }

  allocate(capacity) {
    this.capacity = capacity;
    this.data = new Float32Array(capacity * STRIDE);
    this.buffer?.dispose();
    this.buffer = new Buffer(this.forest.engine, this.data, true, STRIDE, false, true);
    this.forest.attach(this.mesh, this.buffer);
  }

  /** @param ranges [tableau de la case, premier arbre, nombre] */
  update(ranges, signature) {
    if (signature === this.signature) return;
    this.signature = signature;
    let count = 0;
    for (const r of ranges) count += r[2];
    this.count = count;
    if (!count) return;
    if (count > this.capacity) this.allocate(Math.ceil(count * 1.5));
    let at = 0;
    for (const [data, start, n] of ranges) { this.data.set(data.subarray(start * STRIDE, (start + n) * STRIDE), at); at += n * STRIDE; }
    this.buffer.updateDirectly(this.data.subarray(0, at), 0, count);
    this.mesh.forcedInstanceCount = count;
  }
}

export class Forest {
  constructor(scene, ark, shared) {
    this.scene = scene;
    this.engine = scene.getEngine();
    this.ark = ark;
    this.shared = shared;
    this.seaRadius = ark.size.seaRadius;
    this.limits = { fine: ark.bench('lodFine'), medium: ark.bench('lodMedium'), low: ark.bench('lodLow') };
    this.cases = [];
    this.blocks = [];
    this.meshes = buildTreeMeshes(ark);
    this.treeCount = 0;
  }

  /** Ajoute les arbres d'une case (sortie de generateTrees ou generateDetailTrees). */
  add(trees) {
    if (!trees.count) return;
    const index = this.cases.length, blocks = [];
    for (const block of trees.blocks) {
      const id = this.blocks.length;
      this.blocks.push([...block.center, index]);
      for (let i = block.start; i < block.start + block.count; i++) trees.data[i * STRIDE + 5] = id;
      const c = rotateByQuaternion(block.center, trees.quaternion);
      blocks.push({ id, start: block.start, count: block.count, radius: block.radius, x: trees.anchor[0] + c[0], y: trees.anchor[1] + c[1], z: trees.anchor[2] + c[2] });
    }
    const center = [0, 0, 0];
    for (const b of blocks) { center[0] += b.x / blocks.length; center[1] += b.y / blocks.length; center[2] += b.z / blocks.length; }
    const reach = Math.max(...blocks.map((b) => Math.hypot(b.x - center[0], b.y - center[1], b.z - center[2])));
    const radius = Math.max(...blocks.map((b) => Math.hypot(b.x - center[0], b.y - center[1], b.z - center[2]) + b.radius));
    this.cases.push({ trees, blocks, center, reach, radius });
    this.treeCount += trees.count;
  }

  /** Téléverse tout. À appeler une fois les cases ajoutées. */
  build() {
    const { engine, scene, ark, shared } = this, n = this.cases.length;
    const float4 = (data, width, height) => new RawTexture(data, width, height, Constants.TEXTUREFORMAT_RGBA, scene, false, false, Texture.NEAREST_SAMPLINGMODE, Constants.TEXTURETYPE_FLOAT);
    this.caseData = new Float32Array(n * 2 * 4);
    this.cases.forEach((c, i) => this.caseData.set([...c.trees.tint, 1], (n + i) * 4));
    this.caseTexture = float4(this.caseData, n, 2);
    const rows = Math.ceil(this.blocks.length / BLOCK_TEXTURE_WIDTH), blockData = new Float32Array(BLOCK_TEXTURE_WIDTH * rows * 4);
    this.blocks.forEach((b, i) => blockData.set(b, 4 * i));
    this.blockTexture = float4(blockData, BLOCK_TEXTURE_WIDTH, rows);

    const near = createMaterial(scene, ark, shared, ark.materials.tree, 'tree');
    new TreePlugin(near, this, { from: 0, to: 1e9 });
    const casting = createMaterial(scene, ark, shared, ark.materials.tree, 'tree-shadow');
    new TreePlugin(casting, this, { from: 0, to: 1e9 });
    casting.shadowDepthWrapper = new ShadowDepthWrapper(casting, scene, { standalone: true });
    const far = createMaterial(scene, ark, shared, ark.materials.tree, 'tree-low');
    new TreePlugin(far, this, { from: this.limits.medium, to: this.limits.low });
    const picture = treeBillboard(ark, this.meshes);
    const texture = new RawTexture(picture.data, picture.size, picture.size, Constants.TEXTUREFORMAT_RGBA, scene, true, false, Texture.TRILINEAR_SAMPLINGMODE);
    texture.hasAlpha = true;
    texture.gammaSpace = true;
    texture.wrapU = texture.wrapV = Texture.CLAMP_ADDRESSMODE;
    far.albedoTexture = texture;
    far.useAlphaFromAlbedoTexture = true;
    far.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHATEST;
    far.alphaCutOff = 0.35; // sous 0,5 : les niveaux réduits de la texture perdraient sinon leurs arbres
    this.materials = { near, far, casting };

    this.fine = new DynamicLayer(this, 'tree-fine', this.meshes.fine, near, 10000);
    this.medium = new DynamicLayer(this, 'tree-medium', this.meshes.medium, near, 60000);
    this.casters = new DynamicLayer(this, 'tree-shadow', this.meshes.medium, casting, 30000);
    for (const c of this.cases) {
      c.mesh = this.createMesh(`tree-low-${c.trees.cell.id}`, this.meshes.low, far);
      this.attach(c.mesh, new Buffer(engine, c.trees.data, false, STRIDE, false, true));
      c.mesh.forcedInstanceCount = c.trees.count;
    }
  }

  createMesh(name, source, material) {
    const mesh = new Mesh(name, this.scene);
    fillGeometry(mesh, source);
    mesh.material = material;
    mesh.receiveShadows = true;
    mesh.isPickable = false;
    mesh.alwaysSelectAsActiveMesh = true;
    // « forcedInstanceCount » fait croire au moteur à des matrices par instance ; nos attributs compacts les remplacent.
    Object.defineProperty(mesh, 'hasThinInstances', { get: () => false });
    return mesh;
  }

  attach(mesh, buffer) {
    mesh.setVerticesBuffer(buffer.createVertexBuffer('treePlace', 0, 4, STRIDE, true));
    mesh.setVerticesBuffer(buffer.createVertexBuffer('treeShape', 4, 2, STRIDE, true));
  }

  /** Choisit ce qui est dessiné depuis cette pose, et l'ajoute aux listes de la passe opaque et de la carte d'ombres. */
  select(eye, planes, shadowCenter, opaque, casters, all = false) {
    const { fine, medium, low } = this.limits, lists = { fine: [], medium: [], casters: [] }, marks = { fine: '', medium: '', casters: '' };
    const shadowReach = this.ark.bench('shadowWidth') / Math.SQRT2;
    const push = (key, c, b) => {
      const list = lists[key], last = list[list.length - 1];
      if (last && last[0] === c.trees.data && last[1] + last[2] === b.start) last[2] += b.count;
      else list.push([c.trees.data, b.start, b.count]);
      marks[key] += `${b.id},`;
    };
    const placed = (mesh) => { mesh.position.copyFromFloats(eye[0], eye[1], eye[2]); mesh.computeWorldMatrix(true); opaque.add(mesh); };
    let nearest = Infinity;
    this.cases.forEach((c, i) => {
      const o = c.trees.anchor;
      this.caseData[4 * i] = o[0] - eye[0]; this.caseData[4 * i + 1] = o[1] - eye[1]; this.caseData[4 * i + 2] = o[2] - eye[2];
      this.caseData[4 * i + 3] = c.trees.cell.lon * Math.PI / 180;
      const x = c.center[0] - eye[0], y = c.center[1] - eye[1], z = c.center[2] - eye[2], d = Math.hypot(x, y, z);
      nearest = Math.min(nearest, d - c.reach);
      const seen = all || sphereVisible(planes, x, y, z, c.radius);
      if (all || (seen && d - c.reach < low && d + c.reach > medium)) placed(c.mesh);
      if (d - c.reach > medium && !all) return;
      for (const b of c.blocks) {
        const bx = b.x - eye[0], by = b.y - eye[1], bz = b.z - eye[2], bd = Math.hypot(bx, by, bz);
        if (bd < medium && seen && sphereVisible(planes, bx, by, bz, b.radius)) push(bd < fine ? 'fine' : 'medium', c, b);
        if (Math.hypot(b.x - shadowCenter[0], b.y - shadowCenter[1], b.z - shadowCenter[2]) < shadowReach + b.radius) push('casters', c, b);
      }
      if (all && !lists.fine.length) { push('fine', c, c.blocks[0]); push('medium', c, c.blocks[0]); push('casters', c, c.blocks[0]); }
    });
    this.caseTexture.update(this.caseData);
    this.fine.update(lists.fine, marks.fine);
    this.medium.update(lists.medium, marks.medium);
    if (this.fine.count) placed(this.fine.mesh);
    if (this.medium.count) placed(this.medium.mesh);
    this.casters.update(lists.casters, marks.casters);
    if (this.casters.count) {
      this.casters.mesh.position.copyFromFloats(eye[0], eye[1], eye[2]);
      this.casters.mesh.computeWorldMatrix(true);
      casters.add(this.casters.mesh);
    }
  }
}

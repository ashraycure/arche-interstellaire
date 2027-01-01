// Végétation en masse. Trois maillages : fin et moyen triés sur le processeur, arbre par arbre, dans un tampon refait à
// chaque image ; croix lointaines en tampons fixes, un par case, dont le shader écarte ce qui est hors de la tranche.
import {
  BoundingBox, BUFFER_DYNAMIC, BUFFER_STATIC, Entity, FILTER_LINEAR, FILTER_LINEAR_MIPMAP_LINEAR, MeshInstance, PIXELFORMAT_SRGBA8, Quat,
  SEMANTIC_ATTR11, SEMANTIC_ATTR12, Texture, TYPE_FLOAT32, Vec3, VertexBuffer, VertexFormat, ADDRESS_CLAMP_TO_EDGE,
} from 'playcanvas';
import { buildTreeMeshes, DEG, generateDetailTrees, generateTrees, levelCells, poseBasis, treeBillboard } from '../../commun/index.mjs';
import { both } from './dialect.js';
import { setChunk } from './materials.js';
import { createMesh } from './parts.js';

const STRIDE = 8; // x, y, z, échelle, rotation, inclinaison, teinte, 0 (tampons dynamiques)
const HUGE = 1e9;

// instance_line2.w vaut 1 quand l'attribut n'a que deux composantes : c'est ce qui distingue les tampons fixes.
const treeInstancing = both(`
attribute vec4 instance_line1;
attribute vec4 instance_line2;
global vec3 dInstanceColor;
uniform vec3 uArkEye;
uniform vec3 uArkOrigin;
uniform vec3 uTreeTint;
uniform vec2 uTreeRange;
mat4 getModelMatrix() {
    float packed = instance_line2.z;
    vec3 unpacked = vec3(floor(packed / 65536.0), floor(fract(packed / 65536.0) * 256.0), fract(packed / 256.0) * 256.0) / 255.0;
    dInstanceColor = mix(unpacked * unpacked, uTreeTint, step(0.5, instance_line2.w));
    vec3 foot = (matrix_model * vec4(instance_line1.xyz, 1.0)).xyz;
    float d = distance(foot, uArkEye - uArkOrigin);
    float s = instance_line1.w * step(uTreeRange.x, d) * (1.0 - step(uTreeRange.y, d));
    float cy = cos(instance_line2.x);
    float sy = sin(instance_line2.x);
    float ct = cos(instance_line2.y);
    float st = sin(instance_line2.y);
    return matrix_model * mat4(
        vec4(ct * cy * s, st * cy * s, -sy * s, 0.0),
        vec4(-st * s, ct * s, 0.0, 0.0),
        vec4(ct * sy * s, st * sy * s, cy * s, 0.0),
        vec4(instance_line1.xyz, 1.0));
}
`, ['matrix_model']);

/** Teinte linéaire rangée dans un flottant, en racine carrée sur 8 bits par composante. */
const packTint = (tint) => tint.reduce((sum, c) => sum * 256 + Math.round(Math.sqrt(Math.min(c, 1)) * 255), 0);

const hugeBounds = () => new BoundingBox(new Vec3(), new Vec3(HUGE, HUGE, HUGE));

export class Forest {
  static async create(stage, library, params) {
    const { ark } = library;
    const list = params.scene === 'exterieur' ? [generateDetailTrees(ark)] : [];
    if (params.scene !== 'exterieur') {
      for (const cell of levelCells(ark, params.vegetation)) {
        list.push(generateTrees(ark, cell));
        if (list.length % 20 === 0) await new Promise((resolve) => setTimeout(resolve));
      }
    }
    return new Forest(stage, library, list.filter((trees) => trees.count > 0));
  }

  constructor(stage, library, treeList) {
    const { ark } = library;
    this.device = stage.device;
    this.limits = { fine: ark.bench('lodFine'), medium: ark.bench('lodMedium'), low: ark.bench('lodLow') };
    this.shadowReach = ark.bench('shadowWidth') * Math.SQRT1_2;
    this.instances = 0;
    this.shadowCenter = null;
    const meshes = buildTreeMeshes(ark);

    const makeMaterial = () => {
      const material = library.create({ ...ark.materials.tree }, false, true);
      setChunk(material, 'transformInstancingVS', treeInstancing);
      // Avec un morceau propre au matériau, le moteur ne relie plus lui-même les attributs d'instance.
      material.setAttribute('instance_line1', SEMANTIC_ATTR11);
      material.setAttribute('instance_line2', SEMANTIC_ATTR12);
      return material;
    };
    const solid = makeMaterial();
    solid.update();
    const card = makeMaterial();
    const image = treeBillboard(ark, meshes);
    const texture = new Texture(this.device, {
      name: 'arbre-lointain', width: image.size, height: image.size, format: PIXELFORMAT_SRGBA8, mipmaps: true,
      minFilter: FILTER_LINEAR_MIPMAP_LINEAR, magFilter: FILTER_LINEAR, addressU: ADDRESS_CLAMP_TO_EDGE, addressV: ADDRESS_CLAMP_TO_EDGE,
      levels: [image.data],
    });
    card.diffuseMap = texture;
    card.opacityMap = texture;
    card.opacityMapChannel = 'a';
    card.alphaTest = 0.5;
    // Normales du socle (elles imitent la cime) : ne pas les retourner sur la face arrière des plans.
    card.twoSidedLighting = false;
    card.update();

    // --- Croix lointaines : un tampon fixe par case ---
    const lowMesh = createMesh(this.device, meshes.low, true);
    const staticFormat = new VertexFormat(this.device, [
      { semantic: SEMANTIC_ATTR11, components: 4, type: TYPE_FLOAT32 }, { semantic: SEMANTIC_ATTR12, components: 2, type: TYPE_FLOAT32 },
    ]);
    this.cells = treeList.map((trees) => this.createCell(stage, trees, lowMesh, card, staticFormat));

    // --- Maillages proches : tampons refaits à chaque image ---
    const dynamicFormat = new VertexFormat(this.device, [
      { semantic: SEMANTIC_ATTR11, components: 4, type: TYPE_FLOAT32 }, { semantic: SEMANTIC_ATTR12, components: 4, type: TYPE_FLOAT32 },
    ]);
    const density = ark.bench('forestDensity') / 1e4 * 1.15;
    const capacity = (radius) => Math.min(Math.ceil(Math.PI * radius ** 2 * density) + 1000, treeList.reduce((n, t) => n + t.count, 0) + 1);
    const frame = ark.surfaceFrame(0, 0).quaternion;
    const makeList = (name, mesh, radius, castShadows) => {
      const count = capacity(radius);
      const data = new Float32Array(STRIDE * count);
      const buffer = new VertexBuffer(this.device, dynamicFormat, count, { usage: BUFFER_DYNAMIC, data });
      const meshInstance = new MeshInstance(mesh, solid);
      meshInstance.setInstancing(buffer);
      meshInstance.setCustomAabb(hugeBounds());
      meshInstance.instancingCount = 0;
      meshInstance.setParameter('uTreeRange', [0, HUGE]);
      meshInstance.setParameter('uTreeTint', [1, 1, 1]);
      const entity = new Entity(name);
      entity.setLocalRotation(new Quat(...frame));
      if (castShadows) {
        // Ombre seule : dans la liste des porteurs d'ombre de la couche, sans être dessiné à l'image.
        meshInstance.node = entity;
        meshInstance.castShadows = true;
        meshInstance.setCustomAabb(new BoundingBox(new Vec3(), new Vec3(1, 1, 1)));
        stage.vegetationLayer.addShadowCasters([meshInstance]);
      } else {
        entity.addComponent('render', { meshInstances: [meshInstance], castShadows: false, layers: [stage.vegetationLayer.id] });
      }
      stage.app.root.addChild(entity);
      return { name, entity, meshInstance, buffer, data, count: 0, capacity: count };
    };
    const medium = createMesh(this.device, meshes.medium, true);
    this.fine = makeList('arbres-fins', createMesh(this.device, meshes.fine, true), this.limits.fine, false);
    this.medium = makeList('arbres-moyens', medium, this.limits.medium, false);
    this.shadow = makeList('arbres-ombres', medium, this.shadowReach, true);
  }

  createCell(stage, trees, mesh, material, format) {
    const lon = Math.atan2(trees.anchor[2], -trees.anchor[1]);
    const buffer = new VertexBuffer(this.device, format, trees.count, { usage: BUFFER_STATIC, data: trees.data });
    const meshInstance = new MeshInstance(mesh, material);
    meshInstance.setInstancing(buffer);
    meshInstance.setCustomAabb(hugeBounds());
    meshInstance.setParameter('uTreeRange', [this.limits.medium, this.limits.low]);
    meshInstance.setParameter('uTreeTint', trees.tint);
    const entity = new Entity(`croix-${trees.cell.id}`);
    entity.addComponent('render', { meshInstances: [meshInstance], castShadows: false, layers: [stage.vegetationLayer.id] });
    entity.setLocalRotation(new Quat(...trees.quaternion));
    stage.app.root.addChild(entity);
    stage.anchor(entity, trees.anchor);
    // Axes de la case dans le repère de l'arche : est et haut (le sud est -x).
    const east = [Math.sin(lon), Math.cos(lon)], up = [Math.cos(lon), -Math.sin(lon)];
    const toArk = ([x, y, z]) => [trees.anchor[0] - z, trees.anchor[1] + x * east[0] + y * up[0], trees.anchor[2] + x * east[1] + y * up[1]];
    const blocks = trees.blocks.map(({ start, count, center, radius }) => ({ start, count, center: toArk(center), radius }));
    const center = [0, 1, 2].map((a) => blocks.reduce((sum, b) => sum + b.center[a], 0) / blocks.length);
    const radius = Math.max(...blocks.map((b) => Math.hypot(b.center[0] - center[0], b.center[1] - center[1], b.center[2] - center[2]) + b.radius));
    return { trees, lon, east, up, blocks, center, radius, meshInstance, tint: packTint(trees.tint) };
  }

  /** Rend tout visible le temps de la précompilation, qui ignore ce qui est masqué. update() rétablit l'état juste. */
  reveal() {
    for (const cell of this.cells) cell.meshInstance.visible = true;
    for (const list of [this.fine, this.medium, this.shadow]) {
      list.meshInstance.visible = true;
      list.meshInstance.instancingCount = Math.max(1, list.count);
    }
    this.shadowCenter = null;
  }

  update(stage, pose) {
    const [ex, ey, ez] = pose.position;
    const planes = frustumPlanes(pose, stage.device.width / stage.device.height);
    const { fine, medium } = this;
    fine.count = medium.count = 0;
    let far = 0;
    for (const cell of this.cells) {
      const dx = cell.center[0] - ex, dy = cell.center[1] - ey, dz = cell.center[2] - ez, distance = Math.hypot(dx, dy, dz);
      const seen = inside(planes, dx, dy, dz, cell.radius);
      const low = seen && distance - cell.radius < this.limits.low && distance + cell.radius > this.limits.medium;
      if (cell.meshInstance.visible !== low) cell.meshInstance.visible = low;
      if (low) far += cell.trees.count;
      if (!seen || distance - cell.radius > this.limits.medium) continue;
      for (const block of cell.blocks) {
        const bx = block.center[0] - ex, by = block.center[1] - ey, bz = block.center[2] - ez, d = Math.hypot(bx, by, bz);
        if (d - block.radius > this.limits.medium || !inside(planes, bx, by, bz, block.radius)) continue;
        if (d - block.radius < this.limits.fine) this.append(stage, fine, cell, block, pose.position, 0, this.limits.fine);
        if (d + block.radius > this.limits.fine) this.append(stage, medium, cell, block, pose.position, this.limits.fine, this.limits.medium);
      }
    }
    this.upload(fine);
    this.upload(medium);
    this.updateShadow(stage, pose);
    this.instances = far + fine.count + medium.count;
  }

  /** Arbres de la zone d'ombre, dans tous les sens : refaits quand la caméra a bougé de 8 m ou que l'origine a changé. */
  updateShadow(stage, pose) {
    const { shadow, shadowCenter } = this, p = pose.position;
    if (shadowCenter && shadowCenter.origin === stage.origin && Math.hypot(p[0] - shadowCenter.p[0], p[1] - shadowCenter.p[1], p[2] - shadowCenter.p[2]) < 8) return;
    this.shadowCenter = { p: [...p], origin: stage.origin };
    shadow.count = 0;
    const r = Math.hypot(p[1], p[2]) || 1;
    for (const cell of this.cells) {
      // Point du sol sous la caméra, au rayon de la case.
      const ground = Math.hypot(cell.trees.anchor[1], cell.trees.anchor[2]) / r, g = [p[0], p[1] * ground, p[2] * ground];
      if (Math.hypot(cell.center[0] - g[0], cell.center[1] - g[1], cell.center[2] - g[2]) > this.shadowReach + cell.radius) continue;
      for (const block of cell.blocks) {
        if (Math.hypot(block.center[0] - g[0], block.center[1] - g[1], block.center[2] - g[2]) < this.shadowReach + block.radius) this.append(stage, shadow, cell, block, g, 0, this.shadowReach);
      }
    }
    this.upload(shadow);
    const half = new Vec3(this.shadowReach, this.shadowReach, this.shadowReach);
    // Boîte locale : le centre est exprimé dans le repère de l'entité (est, haut, sud à la longitude 0).
    const ground = this.groundRadius ??= Math.hypot(this.cells[0].trees.anchor[1], this.cells[0].trees.anchor[2]);
    const gx = p[0] - stage.origin[0], gy = p[1] * ground / r - stage.origin[1], gz = p[2] * ground / r - stage.origin[2];
    shadow.meshInstance.setCustomAabb(new BoundingBox(new Vec3(gz, gy, -gx), half));
  }

  /** Recopie les arbres du bloc dont la distance à `eye` est dans [near, far[, dans le repère du rendu. */
  append(stage, list, cell, block, eye, near, far) {
    const { data: source, anchor } = cell.trees, { data, capacity } = list, { east, up, lon, tint } = cell;
    const ox = anchor[0] - stage.origin[0], oy = anchor[1] - stage.origin[1], oz = anchor[2] - stage.origin[2];
    const ex = eye[0] - anchor[0], ey = eye[1] - anchor[1], ez = eye[2] - anchor[2], near2 = near * near, far2 = far * far;
    let out = STRIDE * list.count;
    const limit = STRIDE * capacity;
    for (let i = 6 * block.start, end = i + 6 * block.count; i < end && out < limit; i += 6) {
      const x = -source[i + 2], y = source[i] * east[0] + source[i + 1] * up[0], z = source[i] * east[1] + source[i + 1] * up[1];
      const dx = x - ex, dy = y - ey, dz = z - ez, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < near2 || d2 >= far2) continue;
      data[out] = z + oz; data[out + 1] = y + oy; data[out + 2] = -(x + ox); data[out + 3] = source[i + 3];
      data[out + 4] = source[i + 4]; data[out + 5] = source[i + 5] + lon; data[out + 6] = tint; data[out + 7] = 0;
      out += STRIDE;
    }
    list.count = out / STRIDE;
  }

  upload(list) {
    list.meshInstance.instancingCount = list.count;
    list.meshInstance.visible = list.count > 0;
    if (list.count) list.buffer.unlock(0, list.count * STRIDE * 4);
  }
}

/** Quatre plans latéraux passant par l'œil, normales vers l'intérieur (le plan lointain est inutile). */
function frustumPlanes(pose, aspect) {
  const { right, up, forward } = poseBasis(pose), t = Math.tan(pose.fov * DEG / 2), s = t * aspect;
  const plane = (axis, sign, slope) => { const k = 1 / Math.hypot(1, slope); return forward.map((f, a) => (f * slope + sign * axis[a]) * k); };
  return [plane(right, 1, s), plane(right, -1, s), plane(up, 1, t), plane(up, -1, t)];
}

function inside(planes, x, y, z, radius) {
  for (const p of planes) if (p[0] * x + p[1] * y + p[2] * z < -radius) return false;
  return true;
}

// Végétation : tri par case, puis par bloc, puis par arbre là où un seuil de distance coupe un bloc.
// - croix lointaines : une instance de maillage par case, tampon fixe, seuils appliqués dans le shader de sommets ;
// - maillages fin et moyen : listes exactes recopiées à chaque image pour les seules cases proches ;
// - ombres : maillage moyen, sur une couche que seule la caméra d'ombres voit.
import * as THREE from 'three/webgpu';
import { Fn, attribute, cos, float, floor, fract, lights, normalGeometry, normalLocal, positionGeometry, sin, texture, transformNormalToView, uniform, uv, vec3, vec4, vertexColor } from 'three/tsl';
import { buildTreeMeshes, levelCells, treeBillboard } from '../../commun/index.mjs';
import { YAW_STEPS } from './treePacking.js';
import { toGeometry } from './world.js';

const SHADOW_LAYER = 1;
const LISTS = ['fine', 'medium', 'shadow'];

/** Partage les cases entre plusieurs fils ; rend les arbres tassés. */
function generateAll(requests) {
  const workers = Math.min(requests.length, 8, Math.max(1, (navigator.hardwareConcurrency ?? 4) - 1));
  const results = [];
  let next = 0;
  return Promise.all(Array.from({ length: workers }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./treeWorker.js', import.meta.url), { type: 'module' });
    const feed = () => {
      if (next >= requests.length) { worker.terminate(); resolve(); return; }
      worker.postMessage(requests[next++]);
    };
    worker.onmessage = ({ data }) => { results.push(data); feed(); };
    worker.onerror = (event) => reject(new Error(`production des arbres : ${event.message}`));
    feed();
  }))).then(() => results.filter((trees) => trees.count));
}

export class Vegetation {
  static async create(ark, { world, light, ambient, level = null }) {
    const requests = level ? levelCells(ark, level).map(({ id }) => ({ id })) : [{ id: ark.detailCell.id, detail: true }];
    return new Vegetation(ark, { world, light, ambient, stands: await generateAll(requests) });
  }

  constructor(ark, { world, light, ambient, stands }) {
    this.limits = { fine: ark.bench('lodFine'), medium: ark.bench('lodMedium'), low: ark.bench('lodLow') };
    this.shadowHalf = ark.bench('shadowWidth') / 2;
    this.world = world;
    const meshes = buildTreeMeshes(ark);
    this.geometries = { fine: toGeometry(meshes.fine), medium: toGeometry(meshes.medium), low: toGeometry(meshes.low) };
    this.geometries.shadow = this.geometries.medium;
    this.treeHeight = ark.bench('treeHeight');

    const billboard = treeBillboard(ark, meshes);
    const map = new THREE.DataTexture(billboard.data, billboard.size, billboard.size);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;

    const radius = ark.size.seaRadius, tint = uniform(new THREE.Color()).onObjectUpdate(({ object }) => object.userData.tint);
    const eye = uniform(new THREE.Vector3()).onObjectUpdate(({ object }) => object.userData.eye);
    const place = (ranged) => Fn(() => {
      const tree = attribute('tree', 'vec4');
      const turn = floor(tree.w).mul(2 * Math.PI / YAW_STEPS), scale = fract(tree.w).mul(4);
      const c = cos(turn), s = sin(turn);
      // Rotation autour du tronc, puis bascule vers l'axe de l'arche.
      const level = float(radius).sub(tree.y), reach = level.mul(level).add(tree.x.mul(tree.x)).sqrt();
      const lean = tree.x.div(reach), upright = level.div(reach);
      const orient = (v) => {
        const spun = vec3(c.mul(v.x).add(s.mul(v.z)), v.y, c.mul(v.z).sub(s.mul(v.x)));
        return vec3(upright.mul(spun.x).sub(lean.mul(spun.y)), lean.mul(spun.x).add(upright.mul(spun.y)), spun.z);
      };
      normalLocal.assign(orient(normalGeometry));
      let size = scale;
      if (ranged) {
        const distance = tree.xyz.sub(eye).length();
        size = distance.greaterThanEqual(this.limits.medium).and(distance.lessThan(this.limits.low)).select(scale, 0);
      }
      return orient(positionGeometry).mul(size).add(tree.xyz);
    })();

    const createMaterial = (ranged) => {
      const source = ark.materials.tree;
      const material = new THREE.MeshStandardNodeMaterial({ roughness: source.roughness, metalness: source.metalness, side: THREE.DoubleSide });
      material.lightsNode = lights([light, ambient]);
      material.positionNode = place(ranged);
      return material;
    };
    this.solid = createMaterial(false);
    this.solid.colorNode = vec4(vertexColor().rgb.mul(tint), 1);
    this.solid.side = THREE.FrontSide;
    this.solid.shadowSide = THREE.DoubleSide;
    this.cross = createMaterial(true);
    const sample = texture(map, uv());
    this.cross.colorNode = vec4(sample.rgb.mul(tint), sample.a);
    // Normale du couvert, la même des deux côtés du plan : sans cela le moteur la retourne sur les faces arrière.
    this.cross.normalNode = transformNormalToView(normalLocal);
    this.cross.alphaTest = 0.35;
    this.cross.alphaToCoverage = true;

    this.stands = stands.map((stand) => this.createStand(stand));
    this.slots = [];
    this.total = stands.reduce((sum, stand) => sum + stand.count, 0);
  }

  createInstanced(kind, buffer, count, material) {
    const source = this.geometries[kind], geometry = new THREE.InstancedBufferGeometry();
    geometry.index = source.index;
    for (const name of Object.keys(source.attributes)) geometry.setAttribute(name, source.attributes[name]);
    geometry.setAttribute('tree', buffer);
    geometry.instanceCount = count;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = kind !== 'low';
    return mesh;
  }

  createStand(stand) {
    const min = new THREE.Vector3(Infinity, Infinity, Infinity), max = min.clone().negate();
    for (const { center, radius } of stand.blocks) {
      const middle = new THREE.Vector3(...center);
      min.min(middle.clone().subScalar(radius)); max.max(middle.addScalar(radius));
    }
    const sphere = new THREE.Box3(min, max).getBoundingSphere(new THREE.Sphere());
    const mesh = this.createInstanced('low', new THREE.InstancedBufferAttribute(stand.packed, 4), stand.count, this.cross);
    mesh.geometry.boundingSphere = sphere;
    mesh.quaternion.fromArray(stand.quaternion);
    mesh.userData = { tint: new THREE.Color(...stand.tint), eye: new THREE.Vector3() };
    mesh.name = `arbres ${stand.id}`;
    this.world.add(mesh, stand.anchor);
    return { ...stand, mesh, sphere, rotation: mesh.quaternion.clone().invert(), eye: mesh.userData.eye, shadowCenter: new THREE.Vector3(), slot: null };
  }

  /** Tampons dynamiques d'une case proche, réemployés d'une case à l'autre. */
  acquireSlot(stand) {
    let slot = this.slots.find((candidate) => !candidate.stand && candidate.capacity >= stand.count);
    if (!slot) {
      slot = { capacity: stand.count, stand: null, lists: {} };
      for (const kind of LISTS) {
        const buffer = new THREE.InstancedBufferAttribute(new Float32Array(stand.count * 4), 4).setUsage(THREE.DynamicDrawUsage);
        const mesh = this.createInstanced(kind, buffer, 0, this.solid);
        mesh.frustumCulled = false;
        if (kind === 'shadow') { mesh.castShadow = true; mesh.layers.set(SHADOW_LAYER); }
        slot.lists[kind] = { buffer, mesh, entry: null, count: 0 };
        this.world.add(mesh, [0, 0, 0]);
        slot.lists[kind].entry = this.world.anchored.at(-1);
      }
      this.slots.push(slot);
    }
    slot.stand = stand;
    stand.slot = slot;
    for (const { mesh, entry } of Object.values(slot.lists)) {
      mesh.quaternion.fromArray(stand.quaternion);
      mesh.userData = { tint: stand.mesh.userData.tint, eye: stand.eye };
      mesh.name = `${stand.mesh.name} (proches)`;
      entry.anchor = stand.anchor;
    }
    return slot;
  }

  releaseSlot(stand) {
    if (!stand.slot) return;
    for (const { mesh } of Object.values(stand.slot.lists)) mesh.visible = false;
    stand.slot.stand = null;
    stand.slot = null;
  }

  /** Avant FloatingWorld.follow. frustum : champ de la caméra, origine à la caméra ; shadowCenter : centre de la carte d'ombres. */
  update(position, frustum, shadowCenter) {
    const sphere = new THREE.Sphere(), { fine, medium, low } = this.limits;
    for (const stand of this.stands) {
      const offset = (point, out) => out.set(point[0] - stand.anchor[0], point[1] - stand.anchor[1], point[2] - stand.anchor[2]).applyQuaternion(stand.rotation);
      offset(position, stand.eye);
      const distance = stand.eye.distanceTo(stand.sphere.center);
      // Les croix : la case entière si une part tombe entre les deux seuils.
      stand.mesh.visible = distance - stand.sphere.radius < low && distance + stand.sphere.radius > medium;
      if (distance - stand.sphere.radius > medium) { this.releaseSlot(stand); continue; }
      offset(shadowCenter, stand.shadowCenter);
      const slot = stand.slot ?? this.acquireSlot(stand), { lists } = slot;
      for (const kind of LISTS) lists[kind].count = 0;
      const copy = (list, start, count) => {
        list.buffer.array.set(stand.packed.subarray(4 * start, 4 * (start + count)), 4 * list.count);
        list.count += count;
      };
      const reach = this.shadowHalf * Math.SQRT2;
      for (const block of stand.blocks) {
        const [x, y, z] = block.center;
        const gap = Math.hypot(x - stand.eye.x, y - stand.eye.y, z - stand.eye.z);
        if (Math.hypot(x - stand.shadowCenter.x, z - stand.shadowCenter.z) < reach + block.radius) copy(lists.shadow, block.start, block.count);
        if (gap - block.radius > medium) continue;
        sphere.center.set(x, y, z).applyQuaternion(stand.mesh.quaternion);
        for (let a = 0; a < 3; a++) sphere.center.setComponent(a, sphere.center.getComponent(a) + stand.anchor[a] - position[a]);
        sphere.radius = block.radius;
        if (!frustum.intersectsSphere(sphere)) continue;
        if (gap - block.radius >= fine && gap + block.radius < medium) { copy(lists.medium, block.start, block.count); continue; }
        if (gap + block.radius < fine) { copy(lists.fine, block.start, block.count); continue; }
        for (let i = block.start, end = i + block.count; i < end; i++) {
          const o = 4 * i, p = stand.packed;
          const d = Math.hypot(p[o] - stand.eye.x, p[o + 1] - stand.eye.y, p[o + 2] - stand.eye.z);
          if (d < fine) copy(lists.fine, i, 1); else if (d < medium) copy(lists.medium, i, 1);
        }
      }
      for (const kind of LISTS) {
        const { buffer, mesh, count } = lists[kind];
        mesh.visible = count > 0;
        mesh.geometry.instanceCount = count;
        if (!count) continue;
        buffer.clearUpdateRanges();
        buffer.addUpdateRange(0, count * 4);
        buffer.needsUpdate = true;
      }
    }
  }
}

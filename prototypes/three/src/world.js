// Pièces du socle → objets three.js. Les ancres restent en double précision ; à chaque image,
// seule la différence « ancre - caméra » part vers la carte graphique, et la caméra reste à l'origine.
import * as THREE from 'three/webgpu';
import { instanceMatrix } from '../../commun/index.mjs';

export function toGeometry(mesh) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(mesh.uvs, 2));
  if (mesh.colors) geometry.setAttribute('color', new THREE.BufferAttribute(mesh.colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
  const { center, radius } = mesh.bounds;
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(...center), radius);
  return geometry;
}

const SHADOW_CASTERS = new Set(['ground', 'relief', 'building', 'person', 'target']);

export class FloatingWorld {
  constructor(scene) {
    this.scene = scene;
    this.anchored = [];
  }

  /** Ajoute un objet dont la position est donnée en double précision dans le repère de l'arche. */
  add(object, anchor) {
    object.matrixAutoUpdate = true;
    this.anchored.push({ object, anchor });
    this.scene.add(object);
    return object;
  }

  addPart(part, material) {
    const { mesh, instances } = part, geometry = toGeometry(mesh), objects = [];
    if (instances.count === 1 || part.thin) {
      for (let i = 0; i < instances.count; i++) {
        let own = material;
        if (instances.colors) { own = material.clone(); own.color.multiply(new THREE.Color().fromArray(instances.colors, 3 * i)); }
        const object = new THREE.Mesh(geometry, own);
        object.quaternion.fromArray(instances.quaternions, 4 * i);
        object.scale.fromArray(instances.scales, 3 * i);
        objects.push(this.add(object, Array.from(instances.anchors.subarray(3 * i, 3 * i + 3))));
      }
    } else {
      const object = new THREE.InstancedMesh(geometry, material, instances.count);
      for (let i = 0; i < instances.count; i++) instanceMatrix(instances, i, [0, 0, 0], object.instanceMatrix.array, 16 * i);
      if (instances.colors) object.instanceColor = new THREE.InstancedBufferAttribute(instances.colors, 3);
      objects.push(this.add(object, [0, 0, 0]));
    }
    for (const object of objects) {
      object.name = part.id;
      object.receiveShadow = material.fog && !part.thin;
      object.castShadow = SHADOW_CASTERS.has(part.material);
    }
    return objects;
  }

  follow(position) {
    for (const { object, anchor } of this.anchored) {
      object.position.set(anchor[0] - position[0], anchor[1] - position[1], anchor[2] - position[2]);
    }
  }
}

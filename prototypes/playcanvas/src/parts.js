// Pièces du socle vers le moteur : un maillage, un matériau, une entité ; instances matérielles dès qu'il y en a deux.
import {
  BoundingBox, BUFFER_STATIC, Entity, Mesh, MeshInstance, Quat, SEMANTIC_ATTR11, SEMANTIC_ATTR12, SEMANTIC_ATTR14, SEMANTIC_ATTR15,
  TYPE_FLOAT32, Vec3, VertexBuffer, VertexFormat,
} from 'playcanvas';
import { instanceMatrix } from '../../commun/index.mjs';

// Ce qui ne doit pas porter d'ombre : surfaces sans relief utile, et ce qui est entre le fuseau et le sol.
const SHADOWLESS = new Set(['ocean', 'spindle', 'cap-air', 'column-air']);

export function createMesh(device, source, forceColors = false) {
  const mesh = new Mesh(device);
  mesh.setPositions(source.positions);
  mesh.setNormals(source.normals);
  mesh.setUvs(0, source.uvs);
  if (source.colors || forceColors) {
    const colors = new Float32Array(4 * source.vertexCount).fill(1);
    if (source.colors) for (let i = 0; i < source.vertexCount; i++) colors.set(source.colors.subarray(3 * i, 3 * i + 3), 4 * i);
    mesh.setColors(colors);
  }
  mesh.setIndices(source.indices);
  mesh.update();
  return mesh;
}

const bounds = (min, max) => {
  const box = new BoundingBox();
  box.setMinMax(new Vec3(...min), new Vec3(...max));
  return box;
};

export function addPart(stage, library, part) {
  const { device, app } = stage;
  const { mesh: source, instances, thin = false } = part;
  const info = library.ark.materials[source.material];
  const instanced = instances.count > 1 || thin;
  const colored = Boolean(source.colors || (instances.colors && instances.count > 0));
  const mesh = createMesh(device, source, colored);
  const material = library.get(source.material, { thin, colored });
  const meshInstance = new MeshInstance(mesh, material);
  const entity = new Entity(part.id);
  let customAabb = null;

  if (instanced || instances.colors) {
    // Matrices relatives à la première ancre : le déplacement de l'origine du rendu ne touche que l'entité.
    const anchor = Array.from(instances.anchors.subarray(0, 3));
    const data = new Float32Array(16 * instances.count);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < instances.count; i++) {
      instanceMatrix(instances, i, anchor, data, 16 * i);
      const scale = Math.max(...instances.scales.subarray(3 * i, 3 * i + 3));
      const reach = (source.bounds.radius + Math.hypot(...source.bounds.center)) * scale;
      for (let axis = 0; axis < 3; axis++) {
        const at = data[16 * i + 12 + axis];
        min[axis] = Math.min(min[axis], at - reach); max[axis] = Math.max(max[axis], at + reach);
        data[16 * i + 4 * axis + 3] = instances.colors ? instances.colors[3 * i + axis] : 1;
      }
    }
    const format = new VertexFormat(device, [SEMANTIC_ATTR11, SEMANTIC_ATTR12, SEMANTIC_ATTR14, SEMANTIC_ATTR15]
      .map((semantic) => ({ semantic, components: 4, type: TYPE_FLOAT32 })));
    meshInstance.setInstancing(new VertexBuffer(device, format, instances.count, { usage: BUFFER_STATIC, data }), true);
    customAabb = bounds(min, max);
    stage.anchor(entity, anchor);
  } else {
    entity.setLocalRotation(new Quat(...instances.quaternions.subarray(0, 4)));
    entity.setLocalScale(...instances.scales.subarray(0, 3));
    stage.anchor(entity, Array.from(instances.anchors.subarray(0, 3)));
  }
  entity.addComponent('render', {
    meshInstances: [meshInstance],
    castShadows: info.lighting === 'interior' && !SHADOWLESS.has(info.id), receiveShadows: info.lighting === 'interior',
    layers: [stage.worldLayer.id],
  });
  if (thin) meshInstance.setParameter('uThin', stage.thinParameter(part.radius));
  // À poser sur l'instance : donnée à addComponent en même temps que meshInstances, la boîte est ignorée.
  if (customAabb) meshInstance.setCustomAabb(customAabb);
  app.root.addChild(entity);
  return { part, entity, meshInstance, mesh };
}

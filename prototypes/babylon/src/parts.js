// Des pièces du socle commun (tableaux typés) aux maillages et matériaux de Babylon.js, et tri par pièce à chaque image.
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Quaternion } from '@babylonjs/core/Maths/math.vector.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import '@babylonjs/core/Meshes/instancedMesh.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { rotateByQuaternion } from '../../commun/index.mjs';
import { ArcheLightingPlugin } from './lighting.js';
import { ThinCablePlugin } from './cables.js';

/** Pièces qui portent une ombre (les autres sont trop loin, ou lumineuses). */
const CASTERS = new Set(['ground', 'border', 'relief', 'building', 'person', 'target']);

/** Géométrie seule : sommets, normales, coordonnées, couleurs par sommet. */
export function fillGeometry(mesh, source) {
  const engine = mesh.getScene().getEngine();
  const set = (kind, data, size) => mesh.setVerticesBuffer(new VertexBuffer(engine, data, kind, false, false, size));
  set(VertexBuffer.PositionKind, source.positions, 3);
  set(VertexBuffer.NormalKind, source.normals, 3);
  set(VertexBuffer.UVKind, source.uvs, 2);
  if (source.colors) set(VertexBuffer.ColorKind, source.colors, 3);
  mesh.setIndices(source.indices, source.vertexCount);
}

/** Matériau physique d'après la description du socle. */
export function createMaterial(scene, ark, shared, definition, id = definition.id) {
  const material = new PBRMaterial(id, scene);
  const interior = definition.lighting === 'interior';
  const [r, g, b] = definition.colorLinear;
  material.albedoColor = new Color3(r, g, b);
  material.brdf.baseDiffuseModel = Constants.MATERIAL_DIFFUSE_MODEL_LAMBERT; // recette commune : albédo / pi x E
  material.metallic = definition.metalness;
  material.roughness = definition.roughness;
  material.maxSimultaneousLights = 1;
  // Le socle tourne ses faces en sens direct ; en main droite, Babylon.js attend l'inverse par défaut.
  material.sideOrientation = Material.CounterClockWiseSideOrientation;
  material.backFaceCulling = !definition.doubleSided;
  material.twoSidedLighting = definition.doubleSided;
  // Ambiante : éclairement E, donc radiance E / pi sur un diffus. scene.ambientColor vaut 1.
  const ambient = (interior ? ark.bench('ambientIntensity') : ark.bench('spaceAmbientIntensity')) / Math.PI;
  material.ambientColor = new Color3(...ark.bench('ambientColor').map((v) => v * ambient));
  if (definition.emissive) {
    material.emissiveColor = new Color3(r, g, b);
    material.emissiveIntensity = definition.emissive;
    if (interior) { material.albedoColor = new Color3(0, 0, 0); material.disableLighting = true; }
    else material.albedoColor = new Color3(0.02, 0.02, 0.02);
  }
  material.arche = new ArcheLightingPlugin(material, shared, { interior, pattern: definition.pattern });
  return material;
}

/** Crée les maillages d'une scène. Rend la liste des objets à trier : centre en double précision, rayon, maillage. */
export function createParts(scene, ark, shared, parts) {
  const materials = new Map(), items = [];
  for (const part of parts) {
    const { instances } = part, key = part.thin ? `${part.material}-thin` : part.material;
    if (!materials.has(key)) {
      const material = createMaterial(scene, ark, shared, ark.materials[part.material], key);
      if (part.thin) material.thinCable = new ThinCablePlugin(material, shared, part.radius);
      materials.set(key, material);
    }
    const root = new Mesh(part.id, scene);
    fillGeometry(root, part.mesh);
    root.material = materials.get(key);
    root.receiveShadows = ark.materials[part.material].lighting === 'interior';
    // Une couleur par instance n'est branchée que s'il y en a : sinon le moteur la cherche en vain.
    const colored = !!instances.colors;
    if (colored && instances.count > 1) root.registerInstancedBuffer(VertexBuffer.ColorInstanceKind, 4);
    for (let i = 0; i < instances.count; i++) {
      const node = i === 0 ? root : root.createInstance(`${part.id}-${i}`);
      const anchor = instances.anchors.subarray(3 * i, 3 * i + 3), q = instances.quaternions.subarray(4 * i, 4 * i + 4), s = instances.scales.subarray(3 * i, 3 * i + 3);
      node.position.set(...anchor);
      node.rotationQuaternion = new Quaternion(...q);
      node.scaling.set(...s);
      node.freezeWorldMatrix();
      node.isPickable = false;
      if (colored) {
        const color = instances.colors.subarray(3 * i, 3 * i + 3);
        if (instances.count > 1) node.instancedBuffers[VertexBuffer.ColorInstanceKind] = new Color4(...color, 1);
        else {
          root.material = createMaterial(scene, ark, shared, ark.materials[part.material], `${key}-${part.id}`);
          root.material.albedoColor.multiplyInPlace(new Color3(...color));
        }
      }
      const c = part.mesh.bounds.center, center = rotateByQuaternion([c[0] * s[0], c[1] * s[1], c[2] * s[2]], q);
      items.push({
        node, part, caster: CASTERS.has(part.material),
        x: anchor[0] + center[0], y: anchor[1] + center[1], z: anchor[2] + center[2],
        radius: part.mesh.bounds.radius * Math.max(...s),
      });
    }
  }
  return { items, materials };
}

/** Plans latéraux du champ de la caméra (normales vers l'intérieur) ; le test se fait en double précision. */
export function frustumPlanes(pose, basis, aspect) {
  const t = Math.tan(pose.fov * Math.PI / 360), { right: r, up: u, forward: f } = basis;
  const plane = (axis, sign, slope) => {
    const n = [0, 1, 2].map((a) => f[a] * slope + axis[a] * sign), l = Math.hypot(...n);
    return n.map((v) => v / l);
  };
  return [plane(r, 1, t * aspect), plane(r, -1, t * aspect), plane(u, 1, t), plane(u, -1, t)];
}

export function sphereVisible(planes, x, y, z, radius) {
  for (const p of planes) if (p[0] * x + p[1] * y + p[2] * z < -radius) return false;
  return true;
}

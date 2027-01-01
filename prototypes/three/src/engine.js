// Moteur de rendu : création sur le mode demandé, sans repli silencieux, et chaîne d'image commune.
import * as THREE from 'three/webgpu';
import { pass, renderGroup, uniform } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';

/** Valeur commune à toute l'image. Hors de ce groupe, le moteur la range par objet et ne la renvoie pas toujours. */
export const frameUniform = (value) => uniform(value).setGroup(renderGroup);

/** Position de la caméra dans le repère de l'arche ; la scène, elle, est toujours dessinée autour de la caméra. */
export const cameraArk = frameUniform(new THREE.Vector3()).setName('cameraArk');

export async function createEngine({ canvas, backend, width, height, samples, exposure }) {
  const forceWebGL = backend === 'webgl2';
  if (!forceWebGL && !navigator.gpu) throw new Error('WebGPU demandé mais absent de ce navigateur');
  const renderer = new THREE.WebGPURenderer({
    canvas, antialias: true, samples, alpha: false, forceWebGL,
    reversedDepthBuffer: true, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;
  await renderer.init();

  const obtained = renderer.backend.isWebGPUBackend === true ? 'webgpu' : renderer.backend.isWebGLBackend === true ? 'webgl2' : 'inconnu';
  if (obtained !== backend) throw new Error(`mode de rendu demandé : ${backend}, obtenu : ${obtained}`);
  if (renderer.reversedDepthBuffer !== true) throw new Error('profondeur inversée indisponible (EXT_clip_control absent)');
  return { renderer, obtained };
}

// Réglé à l'œil et à la luminance moyenne sur la vue d'ensemble, pour un halo de même ampleur que chez Babylon.js.
const HALO_SCALE = 0.8;

/** Passe de scène MSAA ×4 en demi-flottants, halo, puis courbe ACES et conversion sRGB. */
export function createPipeline(renderer, scene, camera, { samples, bloomStrength, bloomRadius, bloomThreshold }) {
  const scenePass = pass(scene, camera, { samples });
  const color = scenePass.getTextureNode('output');
  // Le moteur additionne cinq flous dont les poids totalisent 3 : on ramène la somme à la force demandée.
  const glow = bloom(color, bloomStrength / 3 * HALO_SCALE, bloomRadius, bloomThreshold);
  const pipeline = new THREE.RenderPipeline(renderer);
  pipeline.outputNode = color.add(glow);
  return { pipeline, scenePass, glow };
}

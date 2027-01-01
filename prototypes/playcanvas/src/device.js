// Création du périphérique graphique, sans repli silencieux, et profondeur inversée sur les deux modes.
import { createGraphicsDevice, DepthState, FUNC_ALWAYS, CLEARFLAG_DEPTH } from 'playcanvas';

const ENGINE_TYPE = { webgl2: 'webgl2', webgpu: 'webgpu' };

export async function createDevice(canvas, backend) {
  const requested = ENGINE_TYPE[backend];
  if (!requested) throw new Error(`mode de rendu inconnu : ${backend}`);
  if (requested === 'webgpu' && !navigator.gpu) throw new Error('WebGPU absent de ce navigateur');
  // Le moteur ajoute toujours WebGL 2 à la liste des essais : on contrôle donc ce qu'il a créé.
  const device = await createGraphicsDevice(canvas, {
    deviceTypes: [requested],
    antialias: false,
    depth: false,
    stencil: false,
    // Ignorée par WebGPU sous Windows, avec un avertissement.
    ...(requested === 'webgl2' && { powerPreference: 'high-performance' }),
  });
  const obtained = device.isWebGPU ? 'webgpu' : 'webgl2';
  if (obtained !== backend) throw new Error(`mode demandé « ${backend} », obtenu « ${obtained} »`);
  if (!device.isWebGPU) enableReverseDepth(device);
  return device;
}

/**
 * Le moteur ne sait inverser la profondeur qu'en WebGPU. En WebGL 2, l'extension EXT_clip_control donne
 * l'intervalle 0..1 qui rend l'inversion utile ; il reste à inverser le test, l'effacement et le biais,
 * comme le fait le périphérique WebGPU du moteur. Le tampon est déjà en flottants 32 bits.
 */
function enableReverseDepth(device) {
  const { gl } = device;
  const extension = gl.getExtension('EXT_clip_control');
  if (!extension) {
    console.warn('EXT_clip_control absente : profondeur ordinaire, scintillement probable à grande distance');
    return;
  }
  const baseSetDepthState = device.setDepthState.bind(device);
  const baseClear = device.clear.bind(device);
  const reversedState = new DepthState();
  const requestedState = new DepthState();
  let reversed = false;

  // L'intervalle ne change que pour les passes inversées : ombres et post-traitements gardent la convention GL.
  const applyState = (state) => {
    if (reversed) {
      reversedState.copyReversed(state);
      // « pas de test mais écriture » : le périphérique GL le traduit lui-même par FUNC_ALWAYS.
      if (!state.test && state.write) reversedState.func = FUNC_ALWAYS;
      // La clé copiée est celle de l'état d'origine : le périphérique GL s'en sert pour éviter les doublons.
      reversedState.updateKey();
      baseSetDepthState(reversedState);
    } else {
      baseSetDepthState(state);
    }
  };
  device.supportsReverseZ = true;
  device.setDepthState = (state) => {
    requestedState.copy(state);
    applyState(state);
  };
  device.setReverseZ = (value) => {
    if (value === reversed) return;
    reversed = value;
    extension.clipControlEXT(extension.LOWER_LEFT_EXT, value ? extension.ZERO_TO_ONE_EXT : extension.NEGATIVE_ONE_TO_ONE_EXT);
    applyState(requestedState);
  };
  device.clear = (options) => {
    const flags = options?.flags ?? device.defaultClearOptions.flags;
    if (!(flags & CLEARFLAG_DEPTH) || !device.clearsReversed) return baseClear(options);
    const depth = options?.depth ?? device.defaultClearOptions.depth;
    return baseClear({ ...options, flags, color: options?.color ?? device.defaultClearOptions.color, depth: 1 - depth });
  };
  // L'effacement a lieu dans startRenderPass, avant setReverseZ : on lit la convention sur la passe.
  const baseStart = device.startRenderPass.bind(device);
  device.startRenderPass = (pass) => {
    device.clearsReversed = pass.reverseZ;
    device.setReverseZ(pass.reverseZ);
    baseStart(pass);
    device.clearsReversed = false;
  };
}

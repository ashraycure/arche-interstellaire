// Retenue de la cadence débridée sur la carte graphique.
//
// Sans synchronisation d'écran, Chromium rappelle requestAnimationFrame sans attendre que la carte ait fini : la page
// empile des images et l'intervalle mesuré ne dit plus rien du coût du rendu (éprouvé : 5000 « images par seconde »
// avec un programme qui occupe la carte plusieurs millisecondes par image). Cette fonction, exécutée dans la page avant
// tout autre script, ne laisse partir une image que si celle d'il y a `maxPending` images est finie sur la carte.
// Le moteur ne voit que son requestAnimationFrame habituel.
//
// - WebGPU : attente de queue.onSubmittedWorkDone(). Le processus graphique ne relève les travaux finis que lorsqu'il
//   reçoit une commande, sinon toutes les 16 ms environ : on lui envoie un lot vide toutes les 0,3 ms pendant l'attente.
// - WebGL 2 : lecture bloquante d'un pixel témoin écrit après chaque image. Une barrière (fenceSync) serait signalée
//   avec des dizaines de millisecondes de retard.
// Ces attentes occupent le fil principal et faussent les compteurs du navigateur : `callbacks` chronomètre à part le
// travail de la page dans ses rappels d'image, attente exclue.
// `log` garde quatre instants par image, dans un tableau réservé d'avance pour ne rien allouer : rappel du navigateur, départ de l'image
// (attente de la carte finie), fin du travail de la page, fin du marquage. Le banc en tire de quoi est fait un intervalle trop long.
// Un requestAnimationFrame où rien ne change à l'écran retombe à 60 par seconde, même débridé. Or le
// navigateur ne voit pas toujours à temps qu'une image WebGPU a changé, qu'elle parte hors du rappel ou non : des images de 16 à 18 ms, où
// ni la page ni la carte ne travaillaient, venaient de là. `touchPage` change un pixel de la page à chaque image WebGPU.
export function installFrameGate(maxPending) {
  const markers = new Map(); // contexte WebGL 2 → témoins de ses dernières images
  const devices = new Map(); // appareil WebGPU → promesses de ses dernières images
  // images ; attente de la carte et travail de la page, en ms ; instants des images (quatre par image)
  const gate = { frames: 0, waited: 0, callbacks: 0, log: new Float64Array(4 * 400000) };
  Object.defineProperty(window, '__gate', { value: gate });

  for (const type of [window.HTMLCanvasElement, window.OffscreenCanvas]) {
    if (!type) continue;
    const getContext = type.prototype.getContext;
    type.prototype.getContext = function (kind, ...rest) {
      const context = getContext.call(this, kind, ...rest);
      if (context && kind === 'webgl2' && !markers.has(context)) markers.set(context, { index: 0, framebuffer: null, buffers: [] });
      return context;
    };
  }
  if (window.GPUAdapter) {
    const requestDevice = GPUAdapter.prototype.requestDevice;
    GPUAdapter.prototype.requestDevice = async function (...args) {
      const device = await requestDevice.apply(this, args);
      devices.set(device, []);
      device.lost.then(() => devices.delete(device));
      return device;
    };
  }

  /** Exécute `work` et rend au contexte les liaisons que le moteur y avait laissées. */
  function keepBindings(gl, work) {
    const framebuffer = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
    const buffer = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING);
    work();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, framebuffer);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
  }

  function createMarker(gl, marker) {
    const renderbuffer = gl.createRenderbuffer();
    const previous = gl.getParameter(gl.RENDERBUFFER_BINDING);
    gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 1, 1);
    gl.bindRenderbuffer(gl.RENDERBUFFER, previous);
    marker.framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, marker.framebuffer);
    gl.framebufferRenderbuffer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, renderbuffer);
    for (let i = 0; i < maxPending; i++) {
      marker.buffers.push(gl.createBuffer());
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, marker.buffers[i]);
      gl.bufferData(gl.PIXEL_PACK_BUFFER, 4, gl.STREAM_READ);
    }
  }

  function markFrame() {
    for (const [gl, marker] of markers) {
      if (gl.isContextLost()) { markers.delete(gl); continue; }
      keepBindings(gl, () => {
        if (!marker.framebuffer) createMarker(gl, marker);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, marker.framebuffer);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, marker.buffers[marker.index % maxPending]);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      });
      marker.index++;
      gl.flush();
    }
    for (const [device, pending] of devices) {
      const entry = { done: false };
      device.queue.onSubmittedWorkDone().catch(() => {}).then(() => { entry.done = true; }); // perte de l'appareil : on n'attend plus
      pending.push(entry);
    }
  }

  const pixel = new Uint8Array(4);
  function blockOnWebgl() {
    const start = performance.now();
    for (const [gl, marker] of markers) {
      if (marker.index < maxPending || gl.isContextLost()) continue;
      keepBindings(gl, () => {
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, marker.buffers[marker.index % maxPending]);
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, pixel);
      });
    }
    return performance.now() - start;
  }

  const nativeRequest = window.requestAnimationFrame.bind(window);
  let callbacks = new Map();
  let nextId = 1;
  let armed = false;

  let called = 0;
  function run(now) {
    const row = 4 * gate.frames++;
    armed = false;
    const start = performance.now();
    const due = callbacks;
    callbacks = new Map();
    for (const callback of due.values()) {
      try { callback(now); } catch (error) { reportError(error); }
    }
    const worked = performance.now();
    gate.callbacks += worked - start;
    markFrame();
    gate.log[row] = called; gate.log[row + 1] = start; gate.log[row + 2] = worked; gate.log[row + 3] = performance.now();
  }

  const channel = new MessageChannel();
  let lastNudge = 0;
  let waiting = null;
  let waitStart = 0;
  channel.port1.onmessage = () => {
    const now = performance.now();
    if (waiting.every((entry) => entry.done)) { waiting = null; gate.waited += now - waitStart; run(now); return; }
    if (now - lastNudge > 0.3) {
      lastNudge = now;
      for (const device of devices.keys()) device.queue.submit([]);
    }
    channel.port2.postMessage(0);
  };

  let speck = null;
  function touchPage() {
    if (!speck?.isConnected) {
      speck = document.createElement('div');
      speck.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;z-index:2147483647;pointer-events:none';
      document.documentElement.append(speck);
    }
    speck.style.background = gate.frames % 2 ? '#000' : '#010101';
  }

  function tick() {
    called = performance.now();
    const blocked = blockOnWebgl();
    gate.waited += blocked;
    // Images d'avant les `maxPending` dernières : si l'une n'est pas finie, attendre la plus récente d'entre elles.
    const late = [];
    for (const pending of devices.values()) {
      while (pending.length && pending[0].done) pending.shift();
      if (pending.length >= maxPending) late.push(pending[pending.length - maxPending]);
    }
    if (devices.size) touchPage();
    if (late.length) { waiting = late; waitStart = performance.now(); channel.port2.postMessage(0); }
    // Toujours la même horloge que ci-dessus : mêler l'heure du navigateur et celle-ci faussait les intervalles de quelques millisecondes.
    else run(performance.now());
  }

  window.requestAnimationFrame = (callback) => {
    const id = nextId++;
    callbacks.set(id, callback);
    if (!armed) { armed = true; nativeRequest(tick); }
    return id;
  };
  window.cancelAnimationFrame = (id) => { callbacks.delete(id); };
}

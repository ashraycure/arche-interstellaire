// Banc d'une page : adresse, boucle d'images, chronométrage, window.__bench (brief 2.1, section 7). Aucun moteur ici.
import { createFlight } from './flight.mjs';
import { groupFor, listViews, pathOfGroup, pathPose, resolvePose } from './views.mjs';

const WARMUP_SECONDS = 3;
const CHOICES = { scene: ['exterieur', 'interieur'], ocean: ['0', '1'], vegetation: ['0', 'A', 'B', 'C'], backend: ['webgl2', 'webgpu'], mode: ['libre', 'vue', 'trajet'] };

/** Lit les paramètres de l'adresse. Une valeur inconnue est une erreur, jamais un repli. */
export function readParams(search = globalThis.location?.search ?? '') {
  const q = new URLSearchParams(search), pick = (key) => {
    const value = q.get(key) ?? (key === 'backend' ? 'webgl2' : CHOICES[key][0]);
    if (!CHOICES[key].includes(value)) throw new Error(`paramètre « ${key} » : « ${value} » n'est pas dans ${CHOICES[key].join(', ')}`);
    return value;
  };
  const size = /^(\d+)x(\d+)$/.exec(q.get('res') ?? '1920x1080');
  if (!size) throw new Error('paramètre « res » : attendu LARGEURxHAUTEUR');
  const number = (key, fallback) => { const v = Number(q.get(key) ?? fallback); if (!Number.isFinite(v)) throw new Error(`paramètre « ${key} » : nombre attendu`); return v; };
  return {
    scene: pick('scene'), ocean: pick('ocean') === '1', vegetation: pick('vegetation'), backend: pick('backend'), mode: pick('mode'),
    width: Number(size[1]), height: Number(size[2]), view: q.get('vue'), u: number('u', 0), duration: number('duree', 20), variant: q.get('variante'),
    hud: q.get('compteur') !== '0',
  };
}

/** Donne au canevas son tampon de dessin (paramètre res) et l'ajuste à la fenêtre sans le déformer. */
export function fitCanvas(canvas, params) {
  canvas.width = params.width; canvas.height = params.height;
  const apply = () => {
    const k = Math.min(innerWidth / params.width, innerHeight / params.height);
    Object.assign(canvas.style, { position: 'fixed', width: `${params.width * k}px`, height: `${params.height * k}px`, left: `${(innerWidth - params.width * k) / 2}px`, top: `${(innerHeight - params.height * k) / 2}px` });
  };
  addEventListener('resize', apply); apply();
  Object.assign(document.body.style, { margin: 0, overflow: 'hidden', background: '#000' });
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/**
 * Crée window.__bench dès l'appel (état « loading »). À faire en premier dans la page.
 * hooks :
 *   applyPose(pose, time)  place la caméra ; time : secondes pour les animations (constant quand elles sont figées)
 *   renderFrame()          dessine une image ; peut rendre une promesse (attendue hors de la boucle chronométrée)
 *   getCounters()          { drawCalls, triangles, instances } de la dernière image
 *   getInfo()              { engine, version, backend } ; backend réellement obtenu : 'webgl2' ou 'webgpu'
 *   settle()               facultatif : promesse tenue quand plus rien n'est en attente (programmes, textures, instances)
 * Rend { start, fail }. start(ark, canvas) s'appelle une fois la scène chargée.
 */
export function createBench(params, hooks) {
  let settleReady, rejectReady, running = false, generation = 0, flight = null, ark = null, hud = null, queue = Promise.resolve();
  const readyPromise = new Promise((resolve, reject) => { settleReady = resolve; rejectReady = reject; });
  readyPromise.catch(() => {});
  const counters = () => ({ drawCalls: 0, triangles: 0, instances: 0, ...hooks.getCounters?.() });
  const bench = {
    state: 'loading', error: null, ready: readyPromise, result: null,
    get info() { return { engine: null, version: null, backend: null, ...hooks.getInfo?.(), requestedBackend: params.backend, resolution: [params.width, params.height], ...counters() }; },
    setView(id, u = 0, epsilon = 0) {
      // Une demande à la fois, dans l'ordre ; arrête la boucle et fige les animations.
      queue = queue.catch(() => {}).then(async () => {
        await readyPromise;
        running = false; generation++;
        if (hud) hud.style.display = 'none';
        const pose = resolvePose(ark, id, u, epsilon, params.duration);
        await present(pose, 0);
      });
      return queue;
    },
  };
  globalThis.__bench = bench;

  function fail(error) {
    if (bench.state === 'error') return;
    running = false;
    bench.state = 'error'; bench.error = error?.stack || error?.message || String(error);
    console.error('[banc]', error);
    rejectReady(error instanceof Error ? error : new Error(String(error)));
    if (globalThis.document?.body) { const box = document.createElement('pre'); box.textContent = bench.error; box.style.cssText = 'position:fixed;inset:auto 0 0 0;margin:0;padding:12px;background:#400;color:#fff;white-space:pre-wrap;z-index:10'; document.body.append(box); }
  }
  globalThis.addEventListener?.('error', (e) => fail(e.error ?? e.message));
  globalThis.addEventListener?.('unhandledrejection', (e) => fail(e.reason));

  /** Dessine cette pose et attend que l'image soit présentée. Trois images : le moteur finit ses tris et ses téléversements. */
  async function present(pose, time) {
    for (let k = 0; k < 3; k++) {
      await nextFrame();
      hooks.applyPose(pose, time);
      await hooks.renderFrame();
      if (k === 0) await hooks.settle?.();
    }
    await nextFrame(); await nextFrame();
  }

  function createHud() {
    if (!params.hud) return;
    hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;left:8px;top:8px;padding:6px 9px;font:12px/1.4 ui-monospace,monospace;color:#dfe;background:#0009;border-radius:4px;pointer-events:none;white-space:pre;z-index:9';
    document.body.append(hud);
  }
  let hudTime = 0, hudFrames = 0;
  function refreshHud(now, pose) {
    hudFrames++;
    if (!hud || now - hudTime < 500) return;
    const i = bench.info, rate = hudFrames * 1000 / (now - hudTime);
    hudTime = now; hudFrames = 0;
    hud.textContent = `${i.engine} ${i.version} · ${i.backend}\n${rate.toFixed(0)} images/s · ${i.resolution.join('×')}\n${i.drawCalls} appels · ${(i.triangles / 1e6).toFixed(2)} M triangles · ${i.instances} instances`
      + (flight ? `\nobstacle à ${pose.clearance < 1000 ? pose.clearance.toFixed(1) + ' m' : (pose.clearance / 1000).toFixed(1) + ' km'} · vitesse ×${flight.speedFactor.toFixed(2)}\nZQSD/WASD, espace/C, glisser, molette, Maj` : '');
  }

  function loop(poseAt) {
    const mine = ++generation;
    running = true;
    let last = 0, first = 0;
    const tick = (now) => {
      if (!running || mine !== generation) return;
      try {
        if (!first) first = now;
        const dt = last ? (now - last) / 1000 : 0, time = (now - first) / 1000;
        last = now;
        const step = poseAt(time, dt, now);
        if (!step) { running = false; return; }
        hooks.applyPose(step, time);
        const drawn = hooks.renderFrame();
        drawn?.catch?.(fail);
        refreshHud(now, step);
      } catch (error) { fail(error); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function playPath(path) {
    const intervals = [], samples = { drawCalls: [], triangles: [], instances: [] };
    let started = null, previous = 0;
    bench.state = 'running';
    loop((time, dt, now) => {
      if (time < WARMUP_SECONDS) return pathPose(ark, path.id, 0, params.duration);
      if (started === null) { started = now; previous = now; }
      else {
        intervals.push(now - previous); previous = now;
        const c = counters();
        for (const key of Object.keys(samples)) samples[key].push(c[key]);
      }
      const elapsed = (now - started) / 1000;
      if (elapsed < params.duration) return pathPose(ark, path.id, elapsed / params.duration, params.duration);
      const sum = (a) => a.reduce((s, v) => s + v, 0);
      const stats = Object.fromEntries(Object.entries(samples).map(([k, a]) => [k, { min: Math.min(...a.slice(0, 1e5)), mean: sum(a) / a.length, max: Math.max(...a.slice(0, 1e5)) }]));
      bench.result = { path: path.id, scene: params.scene, ocean: params.ocean, vegetation: params.vegetation, warmup: WARMUP_SECONDS, duration: params.duration, intervals, counters: stats, info: bench.info };
      bench.state = 'done';
      return null;
    });
  }

  async function start(loadedArk, canvas) {
    try {
      ark = loadedArk;
      const obtained = hooks.getInfo().backend;
      if (obtained !== params.backend) throw new Error(`mode de rendu demandé : ${params.backend}, obtenu : ${obtained}`);
      const group = groupFor(params), path = pathOfGroup(ark, group), view = params.view ?? listViews(ark, group)[0].id;
      const initial = params.mode === 'trajet' ? resolvePose(ark, path.id, 0, 0, params.duration) : resolvePose(ark, view, params.u, 0, params.duration);
      await hooks.settle?.();
      await present(initial, 0);
      if (bench.state === 'error') return;
      createHud();
      bench.state = 'ready';
      settleReady(bench.info);
      if (params.mode === 'trajet') playPath(path);
      else if (params.mode === 'vue') loop(() => initial);
      else { flight = createFlight(ark, params.scene, initial, canvas); loop((time, dt) => flight.update(dt)); }
    } catch (error) { fail(error); }
  }

  return { start, fail };
}

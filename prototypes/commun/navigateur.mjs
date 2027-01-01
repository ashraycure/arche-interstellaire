// Lancement d'un navigateur installé et dialogue avec une page qui respecte le contrat du banc
// (docs/projet/briefs/2.1-comparatif-techno.md, section 7). Employé par capturer.mjs et mesurer.mjs.
//
// Sans fenêtre par défaut, pour ne gêner personne : ce mode garde la vraie carte graphique, WebGL 2, WebGPU et la
// cadence débridée. Le lancement échoue si le rendu est logiciel. Profil temporaire propre à chaque lancement,
// port de débogage choisi par le système : plusieurs lancements cohabitent.
// Variable NAVIGATEUR : chemin de l'exécutable si la détection échoue.
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { installFrameGate } from './cadence.mjs';

export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Images en calcul sur la carte au plus, en cadence débridée : deux, comme un affichage ordinaire à double tampon. */
const MAX_PENDING_FRAMES = 2;

const EXECUTABLES = {
  win32: () => {
    const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
    return ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe']
      .flatMap((relative) => roots.map((root) => join(root, relative)));
  },
  darwin: () => [
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ],
  linux: () => ['microsoft-edge', 'microsoft-edge-stable', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
    .flatMap((name) => (process.env.PATH ?? '').split(':').filter(Boolean).map((folder) => join(folder, name))),
};

export function findBrowser() {
  if (process.env.NAVIGATEUR) return process.env.NAVIGATEUR;
  const found = (EXECUTABLES[process.platform] ?? EXECUTABLES.linux)().find((path) => existsSync(path));
  if (!found) throw new Error('aucun navigateur trouvé : donner le chemin de l\'exécutable dans la variable NAVIGATEUR');
  return found;
}

/** '1920x1080' → { width, height } */
export function parseResolution(text) {
  const match = /^(\d+)x(\d+)$/i.exec(text ?? '');
  if (!match) throw new Error(`résolution illisible : « ${text} » (attendu : 1920x1080)`);
  return { width: Number(match[1]), height: Number(match[2]) };
}

/**
 * Ouvre un navigateur neuf et un onglet dont la zone d'affichage a exactement la taille demandée,
 * à un pixel d'écran par pixel de page, quelle que soit la taille réelle de la fenêtre.
 * `uncapped` débride la cadence, retenue par la carte graphique seule (cadence.mjs) ; `visible` ouvre une vraie fenêtre, seule façon d'être synchronisé sur l'écran ;
 * `extraArguments` : options de plus pour le navigateur. Rend { browser, page, cdp, log, pageErrors, graphics, close }.
 */
export async function openBrowser({ width, height, uncapped = false, visible = false, extraArguments = [] }) {
  const profile = mkdtempSync(join(tmpdir(), 'arche-banc-'));
  const removeProfile = (options = {}) => {
    try { rmSync(profile, { recursive: true, force: true, ...options }); } catch { /* fichier encore tenu : réessayé à la sortie */ }
  };
  const onExit = () => removeProfile();
  process.once('exit', onExit);

  const args = [
    '--no-default-browser-check', '--disable-sync', '--disable-extensions',
    // Fenêtre placée hors de l'écran : les essais ne doivent pas surgir devant la personne qui travaille.
    '--window-size=1600,960', '--window-position=40,40', '--force-device-scale-factor=1',
    // Une fenêtre recouverte par une autre doit continuer à dessiner à pleine cadence.
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion',
    // Portables à deux cartes graphiques : prendre la plus puissante.
    '--force_high_performance_gpu',
  ];
  // WebGPU est actif par défaut sous Windows et macOS ; sous Linux il faut le demander.
  if (process.platform === 'linux') args.push('--enable-unsafe-webgpu', '--enable-features=Vulkan');
  if (uncapped) args.push('--disable-frame-rate-limit', '--disable-gpu-vsync');
  args.push(...extraArguments);

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: findBrowser(), headless: !visible, userDataDir: profile, defaultViewport: null, args, protocolTimeout: 180000,
    });
  } catch (error) {
    removeProfile({ maxRetries: 5, retryDelay: 300 });
    throw error;
  }

  const close = async () => {
    const child = browser.process();
    await Promise.race([browser.close().catch(() => {}), pause(8000)]);
    if (child && child.exitCode === null) child.kill();
    for (let i = 0; i < 10 && existsSync(profile); i++) { removeProfile(); if (existsSync(profile)) await pause(400); }
    if (!existsSync(profile)) process.off('exit', onExit);
  };

  try {
    const graphics = await readGraphics(browser);
    const page = (await browser.pages())[0] ?? await browser.newPage();
    const cdp = await page.createCDPSession();
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

    const log = [];
    const pageErrors = [];
    page.on('console', (message) => { if (!message.location()?.url?.endsWith('/favicon.ico')) log.push({ type: message.type(), text: message.text() }); });
    page.on('pageerror', (error) => {
      const text = String(error?.stack ?? error?.message ?? error);
      pageErrors.push(text);
      log.push({ type: 'exception', text });
    });
    page.on('requestfailed', (request) => log.push({ type: 'réseau', text: `${request.url()} : ${request.failure()?.errorText}` }));
    page.on('response', (response) => { if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) log.push({ type: 'réseau', text: `${response.url()} : ${response.status()}` }); });
    page.on('error', (error) => pageErrors.push(`onglet planté : ${error.message}`));

    if (uncapped) await page.evaluateOnNewDocument(installFrameGate, MAX_PENDING_FRAMES);
    // S'accroche à window.__bench.ready dès qu'il existe, pour dater la fin du chargement dans l'horloge de la page.
    await page.evaluateOnNewDocument(() => {
      const probe = { ready: false, readyAt: null, failure: null };
      Object.defineProperty(window, '__probe', { value: probe });
      const timer = setInterval(() => {
        const ready = window.__bench?.ready;
        if (!ready) return;
        clearInterval(timer);
        Promise.resolve(ready).then(
          () => { probe.readyAt = performance.now(); probe.ready = true; },
          (error) => { probe.failure = String(error?.message ?? error); },
        );
      }, 10);
    });
    return { browser, page, cdp, log, pageErrors, graphics, close };
  } catch (error) {
    await close();
    throw error;
  }
}

export class BenchError extends Error {}

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|lavapipe|softpipe|basic render|warp|software/i;

/** Carte graphique employée par le navigateur ; lève une erreur si le rendu est logiciel. */
async function readGraphics(browser) {
  const target = await browser.target().createCDPSession();
  let gpu;
  for (let i = 0; i < 20; i++) {
    ({ gpu } = await target.send('SystemInfo.getInfo'));
    if (gpu.auxAttributes?.glRenderer) break;
    await pause(250);
  }
  await target.detach();
  const renderer = gpu.auxAttributes?.glRenderer ?? '';
  if (!renderer || SOFTWARE_RENDERER.test(renderer) || !String(gpu.featureStatus?.webgl).startsWith('enabled')) {
    throw new Error(`rendu logiciel, sans la carte graphique (moteur de rendu : ${renderer || 'aucun'}) : rien n'est mesuré ni capturé`);
  }
  const device = gpu.devices.find(({ deviceString }) => deviceString && renderer.includes(deviceString)) ?? gpu.devices[0];
  return { rendu_webgl: renderer, carte: device?.deviceString || null, pilote: device?.driverVersion || null };
}

/** En WebGPU, vérifie que l'adaptateur proposé aux pages est bien la carte graphique. */
export async function checkAdapter(page) {
  const adapter = await page.evaluate(async () => {
    const info = (await navigator.gpu?.requestAdapter())?.info;
    return info ? { vendor: info.vendor, architecture: info.architecture, description: info.description, fallback: info.isFallbackAdapter ?? false } : null;
  });
  if (!adapter) throw new BenchError('WebGPU : aucun adaptateur');
  if (adapter.fallback || SOFTWARE_RENDERER.test(`${adapter.vendor} ${adapter.architecture} ${adapter.description}`)) throw new BenchError('WebGPU : adaptateur logiciel, sans la carte graphique');
  return [adapter.vendor, adapter.architecture, adapter.description].filter(Boolean).join(' ');
}

const readStatus = (page) => page.evaluate(() => ({
  present: Boolean(window.__bench),
  state: window.__bench?.state ?? null,
  error: window.__bench?.error ? String(window.__bench.error?.message ?? window.__bench.error) : null,
  ready: window.__probe?.ready ?? false,
  readyAt: window.__probe?.readyAt ?? null,
  failure: window.__probe?.failure ?? null,
}));

/** Interroge la page jusqu'à ce que `test(status)` soit vrai ; lève BenchError en cas d'échec ou de délai. */
export async function waitForStatus(session, test, { timeout, what, interval = 50 }) {
  const start = Date.now();
  while (true) {
    const status = await readStatus(session.page);
    if (status.state === 'error' || status.error) throw new BenchError(status.error ?? 'la page signale une erreur sans message');
    if (status.failure) throw new BenchError(`promesse « ready » rejetée : ${status.failure}`);
    if (test(status)) return status;
    const elapsed = Date.now() - start;
    if (!status.present && elapsed > 5000 && session.pageErrors.length) throw new BenchError(`exception avant la mise en place du banc : ${session.pageErrors[0]}`);
    if (elapsed > timeout) {
      const detail = status.present ? `état « ${status.state} »` : 'window.__bench absent';
      throw new BenchError(`délai de ${timeout / 1000} s dépassé en attendant ${what} (${detail})`);
    }
    await pause(interval);
  }
}

/** Ouvre l'adresse et attend que la scène soit prête. */
export async function openScene(session, url, { timeout = 120000 } = {}) {
  const response = await session.page.goto(url, { waitUntil: 'domcontentloaded', timeout });
  if (response && response.status() >= 400) throw new BenchError(`${url} : réponse ${response.status()}`);
  return waitForStatus(session, (status) => status.ready, { timeout, what: 'window.__bench.ready' });
}

export const readInfo = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__bench?.info ?? null)));

/** Message si le mode de rendu obtenu n'est pas celui demandé, sinon null. */
export function backendMismatch(requested, info) {
  const obtained = info?.backend;
  if (!requested || obtained === requested) return null;
  return `mode de rendu demandé « ${requested} », obtenu « ${obtained ?? 'non déclaré'} »`;
}

/** Masque ce qui n'est pas le canevas (compteur, aide) et l'étale à un pixel d'écran par pixel du tampon. */
export async function isolateCanvas(page) {
  return page.evaluate(() => {
    const canvas = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (!canvas) return null;
    canvas.dataset.benchCapture = '1';
    const style = document.createElement('style');
    style.textContent = `
      body *:not(canvas[data-bench-capture]):not(:has(canvas[data-bench-capture])) { visibility: hidden !important; }
      canvas[data-bench-capture] { position: fixed !important; left: 0 !important; top: 0 !important; margin: 0 !important;
        width: ${canvas.width}px !important; height: ${canvas.height}px !important; max-width: none !important; max-height: none !important; }`;
    document.head.append(style);
    return { width: canvas.width, height: canvas.height };
  });
}

/** Capture PNG (Buffer) de la zone d'affichage ou du rectangle donné. */
export async function screenshot(session, size) {
  const settings = {
    format: 'png', fromSurface: true, captureBeyondViewport: false,
    ...(size && { clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 } }),
  };
  for (let attempt = 1; ; attempt++) {
    try {
      return Buffer.from((await session.cdp.send('Page.captureScreenshot', settings)).data, 'base64');
    } catch (error) {
      // Refus passager du navigateur, vu en 3840×2160 quand la mémoire de la carte graphique est presque pleine.
      if (attempt === 4 || !/Unable to capture/.test(error.message)) throw error;
      await pause(500 * attempt);
    }
  }
}

export const formatLog = (log) => log.map(({ type, text }) => `  [${type}] ${text}`).join('\n');

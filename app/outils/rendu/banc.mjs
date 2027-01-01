// Ce que les outils du rendu partagent : construction de la page de développement dans un dossier de cache, serveur, navigateur sans fenêtre.
import { resolve } from 'node:path';
import { build } from 'vite';
import { openBrowser, pause } from '../navigateur.mjs';
import { startServer } from '../servir.mjs';

const APP = resolve(import.meta.dirname, '../..');
export const MODES = ['webgl2', 'webgpu'];

/** Construit la page, la sert et l'ouvre. Rend { session, call, close } ; call(nom, …arguments) appelle window.__rendu. */
export async function openPage({ width = 1280, height = 720, uncapped = false } = {}) {
  const folder = resolve(APP, 'node_modules/.cache/arche-rendu');
  await build({
    root: APP, logLevel: 'error',
    build: { outDir: folder, emptyOutDir: true, rollupOptions: { input: [resolve(APP, 'index.html'), resolve(APP, 'dev-rendu.html')] } },
  });
  const server = await startServer(0, folder);
  let session;
  try { session = await openBrowser({ width, height, uncapped }); } catch (error) { await server.close(); throw error; }
  const close = async () => { await session.close(); await server.close(); };
  try {
    await session.page.goto(`${server.origin}/dev-rendu.html?attendre=1`, { waitUntil: 'load' });
    for (let k = 0; k < 200 && await session.page.evaluate(() => window.__rendu?.status) !== 'ready'; k++) await pause(50);
  } catch (error) { await close(); throw error; }
  const call = async (name, ...args) => {
    try { return await session.page.evaluate((n, a) => window.__rendu[n](...a), name, args); } catch (error) {
      const text = session.log.filter(({ type }) => !['log', 'info', 'debug'].includes(type)).slice(-8).map(({ type, text: t }) => `[${type}] ${t.slice(0, 1500)}`).join('\n');
      throw new Error(`${name} : ${error.message}\n${text}`);
    }
  };
  return { session, call, close };
}

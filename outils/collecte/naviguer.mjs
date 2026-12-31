// Ouvre des adresses une par une dans un navigateur installé et rend les octets reçus.
// Lancé par medias.py --navigateur, qui décide des adresses, du rythme et des contrôles.
//
// Entrée standard : une adresse par ligne. Sortie standard : une ligne JSON par adresse
// { url, finale, statut, type, b64 } ou { url, erreur }. Fin de l'entrée : fermeture du navigateur.
//
// Fenêtre réduite, profil temporaire supprimé à la fin. Chaque adresse est une navigation
// ordinaire : pas de mode sans affichage, pas d'en-tête modifié, rien n'est dissimulé au site.
// Variable NAVIGATEUR : chemin de l'exécutable si la détection échoue.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const TIMEOUT_MS = 60000;
const MAX_BYTES = 50 * 1024 * 1024;
export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export function findBrowser() {
  if (process.env.NAVIGATEUR) return process.env.NAVIGATEUR;
  const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const relativePaths = ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'];
  for (const rel of relativePaths) for (const r of roots) if (existsSync(join(r, rel))) return join(r, rel);
  throw new Error('aucun navigateur trouvé, définir NAVIGATEUR');
}

export async function connect(profile) {
  const file = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 60 && !existsSync(file); i++) await pause(500);
  const port = readFileSync(file, 'utf8').split('\n')[0].trim();
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((c) => c.type === 'page' && c.url === 'about:blank');
    if (!target) await pause(500);
  }
  if (!target) throw new Error('onglet introuvable');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('connexion au navigateur refusée')); });
  let nextId = 0;
  const pending = new Map();
  const session = { listener: null, port };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { pending.get(m.id)?.(m); pending.delete(m.id); } else session.listener?.(m.method, m.params);
  };
  ws.onclose = () => { for (const f of pending.values()) f({ error: { message: 'navigateur fermé' } }); };
  session.send = (method, params = {}) => new Promise((ok, ko) => {
    if (ws.readyState !== WebSocket.OPEN) return ko(new Error('navigateur fermé'));
    const id = ++nextId;
    pending.set(id, (m) => (m.error ? ko(new Error(m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  return session;
}

async function openUrl(session, frameId, url) {
  let requestId = null;
  let response = null;
  let timer;
  const finished = new Promise((ok, ko) => {
    timer = setTimeout(() => ko(new Error('délai dépassé')), TIMEOUT_MS);
    session.listener = (method, p) => {
      if (method === 'Network.requestWillBeSent' && p.type === 'Document' && p.frameId === frameId) requestId = p.requestId;
      else if (p.requestId !== requestId || requestId === null) return;
      else if (method === 'Network.responseReceived') response = p.response;
      else if (method === 'Network.loadingFinished') ok(p.encodedDataLength);
      else if (method === 'Network.loadingFailed') ko(new Error(p.errorText || 'chargement interrompu'));
    };
  });
  finished.catch(() => {});
  try {
    const nav = await session.send('Page.navigate', { url });
    if (nav.errorText) throw new Error(nav.errorText);
    if (await finished > MAX_BYTES) throw new Error('fichier au-delà du plafond');
    const body = await session.send('Network.getResponseBody', { requestId: requestId });
    const b64 = body.base64Encoded ? body.body : Buffer.from(body.body, 'utf8').toString('base64');
    return { url, finale: response.url, statut: response.status, type: response.mimeType, b64 };
  } catch (e) {
    return { url, erreur: e.message };
  } finally {
    clearTimeout(timer);
    session.listener = null;
  }
}

async function main() {
  const profile = mkdtempSync(join(tmpdir(), 'arche-medias-'));
  const browser = spawn(findBrowser(), [
    `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
    '--guest', '--disable-sync', '--disable-extensions',
    '--start-minimized', 'about:blank',
  ], { stdio: 'ignore' });
  let session;
  try {
    session = await connect(profile);
    const { windowId } = await session.send('Browser.getWindowForTarget');
    await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
    await session.send('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
    await session.send('Network.enable', { maxTotalBufferSize: 2 * MAX_BYTES, maxResourceBufferSize: MAX_BYTES });
    await session.send('Page.enable');
    const frameId = (await session.send('Page.getFrameTree')).frameTree.frame.id;
    for await (const line of createInterface({ input: process.stdin })) {
      if (!line.trim()) continue;
      const r = await openUrl(session, frameId, line.trim());
      process.stdout.write(JSON.stringify(r) + '\n');
    }
  } finally {
    if (session) await session.send('Browser.close').catch(() => {});
    else browser.kill();
    await pause(2000);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); }
    catch { console.error('profil temporaire non supprimé (dossier arche-medias-* du répertoire temporaire)'); }
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });

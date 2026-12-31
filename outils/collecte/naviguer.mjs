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

const DELAI_MS = 60000;
const PLAFOND = 50 * 1024 * 1024;
export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export function trouverNavigateur() {
  if (process.env.NAVIGATEUR) return process.env.NAVIGATEUR;
  const racines = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const relatifs = ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'];
  for (const rel of relatifs) for (const r of racines) if (existsSync(join(r, rel))) return join(r, rel);
  throw new Error('aucun navigateur trouvé, définir NAVIGATEUR');
}

export async function connecter(profil) {
  const fichier = join(profil, 'DevToolsActivePort');
  for (let i = 0; i < 60 && !existsSync(fichier); i++) await pause(500);
  const port = readFileSync(fichier, 'utf8').split('\n')[0].trim();
  let cible;
  for (let i = 0; i < 40 && !cible; i++) {
    cible = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((c) => c.type === 'page' && c.url === 'about:blank');
    if (!cible) await pause(500);
  }
  if (!cible) throw new Error('onglet introuvable');
  const ws = new WebSocket(cible.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('connexion au navigateur refusée')); });
  let suivant = 0;
  const attente = new Map();
  const session = { ecouteur: null, port };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { attente.get(m.id)?.(m); attente.delete(m.id); } else session.ecouteur?.(m.method, m.params);
  };
  ws.onclose = () => { for (const f of attente.values()) f({ error: { message: 'navigateur fermé' } }); };
  session.envoyer = (method, params = {}) => new Promise((ok, ko) => {
    if (ws.readyState !== WebSocket.OPEN) return ko(new Error('navigateur fermé'));
    const id = ++suivant;
    attente.set(id, (m) => (m.error ? ko(new Error(m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  return session;
}

async function ouvrir(session, cadre, url) {
  let requete = null;
  let reponse = null;
  let minuterie;
  const fini = new Promise((ok, ko) => {
    minuterie = setTimeout(() => ko(new Error('délai dépassé')), DELAI_MS);
    session.ecouteur = (methode, p) => {
      if (methode === 'Network.requestWillBeSent' && p.type === 'Document' && p.frameId === cadre) requete = p.requestId;
      else if (p.requestId !== requete || requete === null) return;
      else if (methode === 'Network.responseReceived') reponse = p.response;
      else if (methode === 'Network.loadingFinished') ok(p.encodedDataLength);
      else if (methode === 'Network.loadingFailed') ko(new Error(p.errorText || 'chargement interrompu'));
    };
  });
  fini.catch(() => {});
  try {
    const nav = await session.envoyer('Page.navigate', { url });
    if (nav.errorText) throw new Error(nav.errorText);
    if (await fini > PLAFOND) throw new Error('fichier au-delà du plafond');
    const corps = await session.envoyer('Network.getResponseBody', { requestId: requete });
    const b64 = corps.base64Encoded ? corps.body : Buffer.from(corps.body, 'utf8').toString('base64');
    return { url, finale: reponse.url, statut: reponse.status, type: reponse.mimeType, b64 };
  } catch (e) {
    return { url, erreur: e.message };
  } finally {
    clearTimeout(minuterie);
    session.ecouteur = null;
  }
}

async function principal() {
  const profil = mkdtempSync(join(tmpdir(), 'arche-medias-'));
  const navigateur = spawn(trouverNavigateur(), [
    `--user-data-dir=${profil}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
    '--start-minimized', 'about:blank',
  ], { stdio: 'ignore' });
  let session;
  try {
    session = await connecter(profil);
    const { windowId } = await session.envoyer('Browser.getWindowForTarget');
    await session.envoyer('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
    await session.envoyer('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
    await session.envoyer('Network.enable', { maxTotalBufferSize: 2 * PLAFOND, maxResourceBufferSize: PLAFOND });
    await session.envoyer('Page.enable');
    const cadre = (await session.envoyer('Page.getFrameTree')).frameTree.frame.id;
    for await (const ligne of createInterface({ input: process.stdin })) {
      if (!ligne.trim()) continue;
      const r = await ouvrir(session, cadre, ligne.trim());
      process.stdout.write(JSON.stringify(r) + '\n');
    }
  } finally {
    if (session) await session.envoyer('Browser.close').catch(() => {});
    else navigateur.kill();
    await pause(2000);
    try { rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); }
    catch { console.error('profil temporaire non supprimé (dossier arche-medias-* du répertoire temporaire)'); }
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) principal().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });

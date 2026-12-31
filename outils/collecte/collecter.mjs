// Archive les pages du fil, octet pour octet, dans sources/hfr/raw/.
//
// Ouvre un navigateur installé (Edge, Chrome ou Brave), fenêtre réduite, avec un profil temporaire,
// et le pilote par son interface de débogage. Rien n'est dissimulé au site. Une seule requête
// à la fois, pause entre deux pages, arrêt au premier refus ou à la première vérification.
//
// Usage, depuis la racine du projet (Node 22 ou plus récent, sans dépendance) :
//   node outils/collecte/collecter.mjs                 mise à jour (première page manquante, ou dernière archivée)
//   node outils/collecte/collecter.mjs --de 1          tout reprendre
//   node outils/collecte/collecter.mjs --de 1 --a 1    une seule page
// Variable NAVIGATEUR : chemin de l'exécutable si la détection échoue.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEST = fileURLToPath(new URL('../../sources/hfr/raw/', import.meta.url));
const BASE = 'https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_';
const PAUSE_MS = 2000; // au moins 1500
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const option = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : Number(process.argv[i + 1]); };

function findBrowser() {
  if (process.env.NAVIGATEUR) return process.env.NAVIGATEUR;
  const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const relativePaths = ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'];
  for (const rel of relativePaths) for (const r of roots) if (existsSync(join(r, rel))) return join(r, rel);
  throw new Error('aucun navigateur trouvé, définir NAVIGATEUR');
}

function archivedPages() {
  return existsSync(DEST) ? readdirSync(DEST).map((f) => /^page-(\d+)\.html$/.exec(f)).filter(Boolean).map((m) => +m[1]) : [];
}

async function connect(profile) {
  const file = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 60 && !existsSync(file); i++) await pause(500);
  const port = readFileSync(file, 'utf8').split('\n')[0].trim();
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    target = list.find((c) => c.type === 'page' && c.url.startsWith('https://forum.hardware.fr/'));
    if (!target) await pause(500);
  }
  if (!target) throw new Error('onglet du forum introuvable');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('connexion au navigateur refusée')); });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id); };
  ws.onclose = () => { for (const f of pending.values()) f({ error: { message: 'navigateur fermé' } }); };
  const send = (method, params = {}) => new Promise((ok, ko) => {
    if (ws.readyState !== WebSocket.OPEN) return ko(new Error('navigateur fermé pendant la collecte'));
    const id = ++nextId;
    pending.set(id, (m) => (m.error ? ko(new Error(m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  return { send, evaluate };
}

// Exécuté dans la page : requête de même origine, corps rendu en base64 avec son empreinte.
const readPage = (url) => `(async () => {
  const rep = await fetch(${JSON.stringify(url)}, { cache: 'no-store' });
  const o = new Uint8Array(await rep.arrayBuffer());
  const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map((x) => x.toString(16).padStart(2, '0')).join('');
  let s = '';
  for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768));
  return { statut: rep.status, redirige: rep.redirected, sha, b64: btoa(s) };
})()`;

async function main() {
  const archived = archivedPages();
  // Reprise : première page manquante, sinon la dernière archivée (elle a pu se compléter).
  let missing = 1;
  while (archived.includes(missing)) missing++;
  const start = option('--de') ?? (archived.some((n) => n > missing) ? missing : Math.max(1, ...archived));
  let end = option('--a');
  mkdirSync(DEST, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), 'arche-collecte-'));
  const browser = spawn(findBrowser(), [
    `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
    '--guest', '--disable-sync', '--disable-extensions',
    `${BASE}${start}.htm`,
  ], { stdio: 'ignore' });
  let session;
  try {
    session = await connect(profile);
    // Fenêtre réduite dans la barre des tâches pour ne pas gêner (navigateur normal, pas de mode sans affichage).
    const { windowId } = await session.send('Browser.getWindowForTarget');
    await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
    const { bounds } = await session.send('Browser.getWindowBounds', { windowId });
    console.log(`fenêtre : ${bounds.windowState}`);
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) {
      await pause(500);
      ready = await session.evaluate("document.readyState !== 'loading' && !!document.querySelector('table.messagetable')").catch(() => false);
    }
    if (!ready) {
      const title = await session.evaluate('document.title').catch(() => '?');
      throw new Error(`la page du fil ne s'affiche pas (titre : « ${title} ») ; vérification anti-robot probable, arrêt`);
    }
    for (let n = start; end === null || n <= end; n++) {
      await pause(PAUSE_MS);
      const r = await session.evaluate(readPage(`${BASE}${n}.htm`));
      const data = Buffer.from(r.b64, 'base64');
      if (r.statut !== 200) throw new Error(`page ${n} : statut ${r.statut}, arrêt`);
      if (r.redirige) throw new Error(`page ${n} : redirection inattendue, arrêt`);
      if (createHash('sha256').update(data).digest('hex') !== r.sha) throw new Error(`page ${n} : empreinte différente`);
      const html = data.toString('utf8');
      if (!html.includes('messagetable')) throw new Error(`page ${n} : aucun message, arrêt`);
      if (end === null) end = Math.max(n, ...[...html.matchAll(/sujet_55411_(\d+)\.htm" class="cHeader"/g)].map((m) => +m[1]));
      const target = join(DEST, `page-${String(n).padStart(3, '0')}.html`);
      writeFileSync(target + '.tmp', data);
      renameSync(target + '.tmp', target);
      console.log(`page ${n}/${end} : ${data.length} octets`);
    }
  } finally {
    if (session) await session.send('Browser.close').catch(() => {});
    else browser.kill();
    await pause(2000);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); }
    catch { console.error('profil temporaire non supprimé (dossier arche-collecte-* du répertoire temporaire)'); }
  }
}

process.exitCode = 1; // reste à 1 si le script se termine sans être allé au bout
main().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });

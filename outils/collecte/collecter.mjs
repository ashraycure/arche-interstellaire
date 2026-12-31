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
const option = (nom) => { const i = process.argv.indexOf(nom); return i < 0 ? null : Number(process.argv[i + 1]); };

function trouverNavigateur() {
  if (process.env.NAVIGATEUR) return process.env.NAVIGATEUR;
  const racines = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const relatifs = ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'];
  for (const rel of relatifs) for (const r of racines) if (existsSync(join(r, rel))) return join(r, rel);
  throw new Error('aucun navigateur trouvé, définir NAVIGATEUR');
}

function archivees() {
  return existsSync(DEST) ? readdirSync(DEST).map((f) => /^page-(\d+)\.html$/.exec(f)).filter(Boolean).map((m) => +m[1]) : [];
}

async function connecter(profil) {
  const fichier = join(profil, 'DevToolsActivePort');
  for (let i = 0; i < 60 && !existsSync(fichier); i++) await pause(500);
  const port = readFileSync(fichier, 'utf8').split('\n')[0].trim();
  let cible;
  for (let i = 0; i < 40 && !cible; i++) {
    const liste = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    cible = liste.find((c) => c.type === 'page' && c.url.startsWith('https://forum.hardware.fr/'));
    if (!cible) await pause(500);
  }
  if (!cible) throw new Error('onglet du forum introuvable');
  const ws = new WebSocket(cible.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('connexion au navigateur refusée')); });
  let suivant = 0;
  const attente = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); attente.get(m.id)?.(m); attente.delete(m.id); };
  ws.onclose = () => { for (const f of attente.values()) f({ error: { message: 'navigateur fermé' } }); };
  const envoyer = (method, params = {}) => new Promise((ok, ko) => {
    if (ws.readyState !== WebSocket.OPEN) return ko(new Error('navigateur fermé pendant la collecte'));
    const id = ++suivant;
    attente.set(id, (m) => (m.error ? ko(new Error(m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluer = async (expression) => {
    const r = await envoyer('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  return { envoyer, evaluer };
}

// Exécuté dans la page : requête de même origine, corps rendu en base64 avec son empreinte.
const lirePage = (url) => `(async () => {
  const rep = await fetch(${JSON.stringify(url)}, { cache: 'no-store' });
  const o = new Uint8Array(await rep.arrayBuffer());
  const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map((x) => x.toString(16).padStart(2, '0')).join('');
  let s = '';
  for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768));
  return { statut: rep.status, redirige: rep.redirected, sha, b64: btoa(s) };
})()`;

async function principal() {
  const deja = archivees();
  // Reprise : première page manquante, sinon la dernière archivée (elle a pu se compléter).
  let manquante = 1;
  while (deja.includes(manquante)) manquante++;
  const debut = option('--de') ?? (deja.some((n) => n > manquante) ? manquante : Math.max(1, ...deja));
  let fin = option('--a');
  mkdirSync(DEST, { recursive: true });
  const profil = mkdtempSync(join(tmpdir(), 'arche-collecte-'));
  const navigateur = spawn(trouverNavigateur(), [
    `--user-data-dir=${profil}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
    `${BASE}${debut}.htm`,
  ], { stdio: 'ignore' });
  let session;
  try {
    session = await connecter(profil);
    // Fenêtre réduite dans la barre des tâches pour ne pas gêner (navigateur normal, pas de mode sans affichage).
    const { windowId } = await session.envoyer('Browser.getWindowForTarget');
    await session.envoyer('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
    const { bounds } = await session.envoyer('Browser.getWindowBounds', { windowId });
    console.log(`fenêtre : ${bounds.windowState}`);
    let prete = false;
    for (let i = 0; i < 60 && !prete; i++) {
      await pause(500);
      prete = await session.evaluer("document.readyState !== 'loading' && !!document.querySelector('table.messagetable')").catch(() => false);
    }
    if (!prete) {
      const titre = await session.evaluer('document.title').catch(() => '?');
      throw new Error(`la page du fil ne s'affiche pas (titre : « ${titre} ») ; vérification anti-robot probable, arrêt`);
    }
    for (let n = debut; fin === null || n <= fin; n++) {
      await pause(PAUSE_MS);
      const r = await session.evaluer(lirePage(`${BASE}${n}.htm`));
      const octets = Buffer.from(r.b64, 'base64');
      if (r.statut !== 200) throw new Error(`page ${n} : statut ${r.statut}, arrêt`);
      if (r.redirige) throw new Error(`page ${n} : redirection inattendue, arrêt`);
      if (createHash('sha256').update(octets).digest('hex') !== r.sha) throw new Error(`page ${n} : empreinte différente`);
      const html = octets.toString('utf8');
      if (!html.includes('messagetable')) throw new Error(`page ${n} : aucun message, arrêt`);
      if (fin === null) fin = Math.max(n, ...[...html.matchAll(/sujet_55411_(\d+)\.htm" class="cHeader"/g)].map((m) => +m[1]));
      const cible = join(DEST, `page-${String(n).padStart(3, '0')}.html`);
      writeFileSync(cible + '.tmp', octets);
      renameSync(cible + '.tmp', cible);
      console.log(`page ${n}/${fin} : ${octets.length} octets`);
    }
  } finally {
    if (session) await session.envoyer('Browser.close').catch(() => {});
    else navigateur.kill();
    await pause(2000);
    try { rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); }
    catch { console.error('profil temporaire non supprimé (dossier arche-collecte-* du répertoire temporaire)'); }
  }
}

process.exitCode = 1; // reste à 1 si le script se termine sans être allé au bout
principal().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });

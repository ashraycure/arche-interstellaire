// Lit des pages du fil comme un lecteur et rend les images d'un hébergeur telles que le navigateur les a reçues.
// Lancé par medias.py --pages, qui décide des pages, du rythme et des contrôles.
//
// Certains hébergeurs ne servent leurs images que lorsqu'elles sont affichées dans une page du forum.
// Chaque page est ouverte par une navigation ordinaire et défile jusqu'en bas ; aucun en-tête
// n'est modifié. Une fenêtre réduite, un profil temporaire supprimé à la fin.
//
// Entrée standard, une ligne JSON par page : { page, hote, liens, mortes } (liens : adresses à ouvrir
// d'un clic ; mortes : [{ morte, essais }], images disparues et autres adresses à essayer à leur place).
// Sortie standard, une ligne JSON : { page, statut, titre, messages, images, clics, reparations }.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { connecter, pause, trouverNavigateur } from './naviguer.mjs';

const CHARGEMENT_MS = 45000;
const CALME_MS = 1500;

async function evaluer(session, expression, geste = false) {
  const r = await session.envoyer('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: geste });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
}

const estDe = (url, hote) => { try { return new URL(url).hostname === hote; } catch { return false; } };

async function lirePage(session, cadre, page, hote) {
  const images = new Map(); // requestId -> suivi
  let document = null;
  let statut = null;
  let activite = Date.now();
  session.ecouteur = (methode, p) => {
    if (methode === 'Network.requestWillBeSent') {
      if (p.type === 'Document' && p.frameId === cadre) document = p.requestId;
      else if (estDe(p.request.url, hote) && !images.has(p.requestId)) images.set(p.requestId, { url: p.request.url, etat: 'attente' });
    } else if (methode === 'Network.responseReceived') {
      if (p.requestId === document) statut = p.response.status;
      const i = images.get(p.requestId);
      if (i) Object.assign(i, { finale: p.response.url, statut: p.response.status, type: p.response.mimeType });
    } else if (methode === 'Network.loadingFinished' || methode === 'Network.loadingFailed') {
      const i = images.get(p.requestId);
      if (!i) return;
      i.etat = 'fini';
      if (p.errorText) i.erreur = p.errorText;
    } else return;
    activite = Date.now();
  };
  const nav = await session.envoyer('Page.navigate', { url: page });
  if (nav.errorText) throw new Error(nav.errorText);
  const fin = Date.now() + CHARGEMENT_MS;
  while (Date.now() < fin && (await evaluer(session, 'document.readyState').catch(() => '')) === 'loading') await pause(300);
  // Défilement, pour les images à chargement différé.
  await evaluer(session, `(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 1200) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
  })()`).catch(() => {});
  const enCours = () => [...images.values()].some((i) => i.etat === 'attente');
  while (Date.now() < fin && (enCours() || Date.now() - activite < CALME_MS)) await pause(300);
  const sortie = [];
  for (const [id, i] of images) {
    if (i.etat === 'attente') i.erreur = 'délai dépassé';
    if (!i.erreur) {
      try {
        const c = await session.envoyer('Network.getResponseBody', { requestId: id });
        i.b64 = c.base64Encoded ? c.body : Buffer.from(c.body, 'utf8').toString('base64');
      } catch (e) { i.erreur = e.message; }
    }
    sortie.push(i);
  }
  session.ecouteur = null;
  const vue = await evaluer(session, "({ titre: document.title, messages: document.querySelectorAll('table.messagetable').length })");
  return { page, statut, ...vue, images: sortie };
}

// Répare une image morte de la page : essaie d'autres adresses dans la même balise, comme le font
// les scripts de lecteurs. Si l'adresse n'est présente que comme lien, l'aperçu est placé après le lien.
// S'arrête à la première image reçue ou au premier refus.
async function reparer(session, morte, essais) {
  const recues = [];
  for (const url of essais) {
    let id = null;
    let rep = null;
    let etat = null;
    let erreur = null;
    session.ecouteur = (methode, p) => {
      if (methode === 'Network.requestWillBeSent' && p.request.url === url) id = p.requestId;
      else if (id === null || p.requestId !== id) return;
      else if (methode === 'Network.responseReceived') rep = p.response;
      else if (methode === 'Network.loadingFinished') etat = 'fini';
      else if (methode === 'Network.loadingFailed') { etat = 'fini'; erreur = p.errorText; }
    };
    const trouve = await evaluer(session, `(() => {
      const sans = (u) => (u ?? '').trim().replace(/^https?:/, '');
      const cles = (window.__mortes ??= new Map());
      const morte = ${JSON.stringify(morte)};
      let img = cles.get(morte) ?? [...document.querySelectorAll('div[id^="para"] img')].find((i) => sans(i.getAttribute('src')) === sans(morte));
      if (!img) {
        const a = [...document.querySelectorAll('div[id^="para"] a')].find((x) => sans(x.getAttribute('href')) === sans(morte));
        if (!a) return false;
        a.after(img = document.createElement('img'));
      }
      cles.set(morte, img);
      img.src = ${JSON.stringify(url)};
      return true;
    })()`);
    if (!trouve) { session.ecouteur = null; return { morte, erreur: 'image absente de la page', recues }; }
    const fin = Date.now() + 20000;
    while (Date.now() < fin && etat === null) await pause(100);
    const i = { url, statut: rep?.status, type: rep?.mimeType, finale: rep?.url, erreur: erreur ?? (etat ? undefined : 'délai dépassé') };
    if (!i.erreur) {
      try {
        const c = await session.envoyer('Network.getResponseBody', { requestId: id });
        i.b64 = c.base64Encoded ? c.body : Buffer.from(c.body, 'utf8').toString('base64');
      } catch (e) { i.erreur = e.message; }
    }
    session.ecouteur = null;
    recues.push(i);
    await pause(1000);
    if (i.statut === 200 && i.type?.startsWith('image/') && i.b64) break;
    if (i.statut === 403 || i.statut === 429) break;
  }
  return { morte, recues };
}

// Clique un lien de la page et lit l'image affichée dans l'onglet qui s'ouvre (ou dans le même).
async function cliquer(session, page, url, hote) {
  const onglets = async () => (await (await fetch(`http://127.0.0.1:${session.port}/json`)).json()).filter((c) => c.type === 'page');
  const avant = new Set((await onglets()).map((c) => c.id));
  const trouve = await evaluer(session, `(() => {
    const a = [...document.querySelectorAll('div[id^="para"] a')].find((x) => x.href === ${JSON.stringify(url)});
    if (a) { a.scrollIntoView(); a.click(); }
    return !!a;
  })()`, true);
  if (!trouve) return { url, erreur: 'lien absent de la page' };
  await pause(6000);
  const apres = await onglets();
  const nouveau = apres.find((c) => !avant.has(c.id));
  const cible = nouveau ?? apres.find((c) => estDe(c.url, hote));
  if (!cible) return { url, erreur: 'le clic n\'a rien ouvert' };
  const ws = new WebSocket(cible.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('onglet inaccessible')); });
  let n = 0;
  const demander = (method, params = {}) => new Promise((ok, ko) => {
    const id = ++n;
    const recu = (e) => {
      const m = JSON.parse(e.data);
      if (m.id !== id) return;
      ws.removeEventListener('message', recu);
      m.error ? ko(new Error(m.error.message)) : ok(m.result);
    };
    ws.addEventListener('message', recu);
    ws.send(JSON.stringify({ id, method, params }));
  });
  try {
    await demander('Page.enable');
    const { frameTree } = await demander('Page.getResourceTree');
    const candidats = [{ url: frameTree.frame.url, mimeType: frameTree.frame.mimeType }, ...frameTree.resources]
      .filter((x) => estDe(x.url, hote) && x.mimeType.startsWith('image/'));
    const images = [];
    for (const x of candidats) {
      const c = await demander('Page.getResourceContent', { frameId: frameTree.frame.id, url: x.url });
      images.push({ url: x.url, type: x.mimeType, b64: c.base64Encoded ? c.content : Buffer.from(c.content, 'utf8').toString('base64') });
    }
    return { url, ouverte: frameTree.frame.url, type: frameTree.frame.mimeType, images };
  } catch (e) {
    return { url, erreur: e.message };
  } finally {
    ws.close();
    if (nouveau) await fetch(`http://127.0.0.1:${session.port}/json/close/${nouveau.id}`).catch(() => {});
    else await session.envoyer('Page.navigate', { url: page }).then(() => pause(4000));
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
    await session.envoyer('Network.enable', { maxTotalBufferSize: 200 * 1024 * 1024, maxResourceBufferSize: 50 * 1024 * 1024 });
    await session.envoyer('Page.enable');
    const cadre = (await session.envoyer('Page.getFrameTree')).frameTree.frame.id;
    for await (const ligne of createInterface({ input: process.stdin })) {
      if (!ligne.trim()) continue;
      const d = JSON.parse(ligne);
      let r;
      try {
        r = await lirePage(session, cadre, d.page, d.hote);
        r.clics = [];
        r.reparations = [];
        if (r.statut === 200 && r.messages) {
          for (const x of d.mortes ?? []) r.reparations.push(await reparer(session, x.morte, x.essais));
          for (const u of d.liens ?? []) {
            await pause(3000);
            r.clics.push(await cliquer(session, d.page, u, d.hote).catch((e) => ({ url: u, erreur: e.message })));
          }
        }
      } catch (e) { r = { page: d.page, erreur: e.message }; }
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

principal().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });

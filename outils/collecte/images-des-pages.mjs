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
import { connect, pause, findBrowser } from './naviguer.mjs';

const LOADING_MS = 45000;
const QUIET_MS = 1500;

async function evaluate(session, expression, gesture = false) {
  const r = await session.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: gesture });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
}

const isFrom = (url, host) => { try { return new URL(url).hostname === host; } catch { return false; } };

async function readPage(session, frameId, page, host) {
  const images = new Map(); // requestId -> suivi
  let document = null;
  let statut = null;
  let lastActivity = Date.now();
  session.listener = (method, p) => {
    if (method === 'Network.requestWillBeSent') {
      if (p.type === 'Document' && p.frameId === frameId) document = p.requestId;
      else if (isFrom(p.request.url, host) && !images.has(p.requestId)) images.set(p.requestId, { url: p.request.url, etat: 'attente' });
    } else if (method === 'Network.responseReceived') {
      if (p.requestId === document) statut = p.response.status;
      const i = images.get(p.requestId);
      if (i) Object.assign(i, { finale: p.response.url, statut: p.response.status, type: p.response.mimeType });
    } else if (method === 'Network.loadingFinished' || method === 'Network.loadingFailed') {
      const i = images.get(p.requestId);
      if (!i) return;
      i.etat = 'fini';
      if (p.errorText) i.erreur = p.errorText;
    } else return;
    lastActivity = Date.now();
  };
  const nav = await session.send('Page.navigate', { url: page });
  if (nav.errorText) throw new Error(nav.errorText);
  const end = Date.now() + LOADING_MS;
  while (Date.now() < end && (await evaluate(session, 'document.readyState').catch(() => '')) === 'loading') await pause(300);
  // Défilement, pour les images à chargement différé.
  await evaluate(session, `(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 1200) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
  })()`).catch(() => {});
  const inProgress = () => [...images.values()].some((i) => i.etat === 'attente');
  while (Date.now() < end && (inProgress() || Date.now() - lastActivity < QUIET_MS)) await pause(300);
  const output = [];
  for (const [id, i] of images) {
    if (i.etat === 'attente') i.erreur = 'délai dépassé';
    if (!i.erreur) {
      try {
        const c = await session.send('Network.getResponseBody', { requestId: id });
        i.b64 = c.base64Encoded ? c.body : Buffer.from(c.body, 'utf8').toString('base64');
      } catch (e) { i.erreur = e.message; }
    }
    output.push(i);
  }
  session.listener = null;
  const view = await evaluate(session, "({ titre: document.title, messages: document.querySelectorAll('table.messagetable').length })");
  return { page, statut, ...view, images: output };
}

// Répare une image morte de la page : essaie d'autres adresses dans la même balise, comme le font
// les scripts de lecteurs. Si l'adresse n'est présente que comme lien, l'aperçu est placé après le lien.
// S'arrête à la première image reçue ou au premier refus.
async function repair(session, morte, attempts) {
  const recues = [];
  for (const url of attempts) {
    let id = null;
    let response = null;
    let state = null;
    let error = null;
    session.listener = (method, p) => {
      if (method === 'Network.requestWillBeSent' && p.request.url === url) id = p.requestId;
      else if (id === null || p.requestId !== id) return;
      else if (method === 'Network.responseReceived') response = p.response;
      else if (method === 'Network.loadingFinished') state = 'fini';
      else if (method === 'Network.loadingFailed') { state = 'fini'; error = p.errorText; }
    };
    const found = await evaluate(session, `(() => {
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
    if (!found) { session.listener = null; return { morte, erreur: 'image absente de la page', recues }; }
    const end = Date.now() + 20000;
    while (Date.now() < end && state === null) await pause(100);
    const i = { url, statut: response?.status, type: response?.mimeType, finale: response?.url, erreur: error ?? (state ? undefined : 'délai dépassé') };
    if (!i.erreur) {
      try {
        const c = await session.send('Network.getResponseBody', { requestId: id });
        i.b64 = c.base64Encoded ? c.body : Buffer.from(c.body, 'utf8').toString('base64');
      } catch (e) { i.erreur = e.message; }
    }
    session.listener = null;
    recues.push(i);
    await pause(1000);
    if (i.statut === 200 && i.type?.startsWith('image/') && i.b64) break;
    if (i.statut === 403 || i.statut === 429) break;
  }
  return { morte, recues };
}

// Clique un lien de la page et lit l'image affichée dans l'onglet qui s'ouvre (ou dans le même).
async function clickLink(session, page, url, host) {
  const listTabs = async () => (await (await fetch(`http://127.0.0.1:${session.port}/json`)).json()).filter((c) => c.type === 'page');
  const before = new Set((await listTabs()).map((c) => c.id));
  const found = await evaluate(session, `(() => {
    const a = [...document.querySelectorAll('div[id^="para"] a')].find((x) => x.href === ${JSON.stringify(url)});
    if (a) { a.scrollIntoView(); a.click(); }
    return !!a;
  })()`, true);
  if (!found) return { url, erreur: 'lien absent de la page' };
  await pause(6000);
  const after = await listTabs();
  const newTab = after.find((c) => !before.has(c.id));
  const target = newTab ?? after.find((c) => isFrom(c.url, host));
  if (!target) return { url, erreur: 'le clic n\'a rien ouvert' };
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('onglet inaccessible')); });
  let n = 0;
  const request = (method, params = {}) => new Promise((ok, ko) => {
    const id = ++n;
    const onMessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id !== id) return;
      ws.removeEventListener('message', onMessage);
      m.error ? ko(new Error(m.error.message)) : ok(m.result);
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method, params }));
  });
  try {
    await request('Page.enable');
    const { frameTree } = await request('Page.getResourceTree');
    const candidates = [{ url: frameTree.frame.url, mimeType: frameTree.frame.mimeType }, ...frameTree.resources]
      .filter((x) => isFrom(x.url, host) && x.mimeType.startsWith('image/'));
    const images = [];
    for (const x of candidates) {
      const c = await request('Page.getResourceContent', { frameId: frameTree.frame.id, url: x.url });
      images.push({ url: x.url, type: x.mimeType, b64: c.base64Encoded ? c.content : Buffer.from(c.content, 'utf8').toString('base64') });
    }
    return { url, ouverte: frameTree.frame.url, type: frameTree.frame.mimeType, images };
  } catch (e) {
    return { url, erreur: e.message };
  } finally {
    ws.close();
    if (newTab) await fetch(`http://127.0.0.1:${session.port}/json/close/${newTab.id}`).catch(() => {});
    else await session.send('Page.navigate', { url: page }).then(() => pause(4000));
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
    await session.send('Network.enable', { maxTotalBufferSize: 200 * 1024 * 1024, maxResourceBufferSize: 50 * 1024 * 1024 });
    await session.send('Page.enable');
    const frameId = (await session.send('Page.getFrameTree')).frameTree.frame.id;
    for await (const line of createInterface({ input: process.stdin })) {
      if (!line.trim()) continue;
      const d = JSON.parse(line);
      let r;
      try {
        r = await readPage(session, frameId, d.page, d.hote);
        r.clics = [];
        r.reparations = [];
        if (r.statut === 200 && r.messages) {
          for (const x of d.mortes ?? []) r.reparations.push(await repair(session, x.morte, x.essais));
          for (const u of d.liens ?? []) {
            await pause(3000);
            r.clics.push(await clickLink(session, d.page, u, d.hote).catch((e) => ({ url: u, erreur: e.message })));
          }
        }
      } catch (e) { r = { page: d.page, erreur: e.message }; }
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

main().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });

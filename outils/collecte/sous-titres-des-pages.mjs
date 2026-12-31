// Relève les sous-titres français des vidéos de l'auteur dans le panneau « Transcription » de leurs pages.
//
// Les adresses de sous-titres ne répondent pas à un script (voir videos_auteur.py) ; la page, elle, affiche
// le texte à tout visiteur. Chaque page est ouverte dans un navigateur installé, fenêtre réduite, son coupé,
// profil temporaire supprimé à la fin, et l'on y fait les gestes d'un lecteur : déplier la description,
// ouvrir la transcription, lire. Rien n'est dissimulé au site, aucune vidéo n'est enregistrée.
// Le navigateur est lancé en mode invité : sinon Edge ouvre le profil neuf avec le compte de la session
// Windows et y installe les extensions de l'utilisateur.
//
// Usage, depuis la racine du projet (Node 22 ou plus récent, sans dépendance) :
//   node outils/collecte/sous-titres-des-pages.mjs                         ce qui manque
//   node outils/collecte/sous-titres-des-pages.mjs --video <identifiant>   une seule vidéo
// Puis : python -I -X utf8 outils/collecte/videos_auteur.py --extraire
// Pour relire une vidéo, supprimer d'abord ses fichiers. Variable NAVIGATEUR : chemin de l'exécutable.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect, findBrowser, pause } from './naviguer.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const RECORDS = join(ROOT, 'sources/videos-auteur.jsonl');
const RAW = join(ROOT, 'sources/videos/raw');
const SUBTITLES = join(ROOT, 'sources/videos/sous-titres');
const LANGUAGE = 'fr';
const PAUSE_MS = 5000; // entre deux pages, au moins 4000
const LOADING_MS = 45000;
const READINGS = 3; // lectures d'une même page ouverte : il arrive qu'elle se recharge d'elle-même

class Blocked extends Error {}

export function listVideos() {
  return readFileSync(RECORDS, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((v) => v.sous_titres.length);
}

const rawFile = (video) => join(RAW, `transcription-${video}.txt`);

// Même convention que videos_auteur.py : l'automatique prend le nom simple si elle est seule dans sa langue.
function subtitleFile(record, automatic) {
  const tracks = record.sous_titres.filter((t) => t.langue === LANGUAGE);
  if (!tracks.some((t) => t.automatique === automatic)) throw new Error('piste affichée absente de l\'inventaire');
  return join(SUBTITLES, `${record.video}.${LANGUAGE}${automatic && tracks.length > 1 ? '-auto' : ''}.txt`);
}

const isDone = (record) => existsSync(rawFile(record.video))
  && ['', '-auto'].some((x) => existsSync(join(SUBTITLES, `${record.video}.${LANGUAGE}${x}.txt`)));

async function evaluate(session, expression) {
  const r = await session.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0] ?? r.exceptionDetails.text);
  return r.result.value;
}

// Exécuté dans la page. État affiché ; à l'écran de consentement, la seule réponse donnée est « Tout refuser ».
const PAGE_STATE = `(() => {
  const visible = (e) => e.getClientRects().length > 0;
  const text = document.body?.innerText ?? '';
  const refuse = [...document.querySelectorAll('button')].find((b) => visible(b) && /^\\s*Tout refuser\\s*$/i.test(b.innerText));
  if (refuse) { refuse.click(); return { etat: 'consentement' }; }
  const consent = location.hostname.startsWith('consent.');
  const check = location.pathname.startsWith('/sorry') || location.hostname === 'accounts.google.com'
    || /pas un robot|not a robot|trafic exceptionnel|Connectez-vous pour confirmer/i.test(text);
  if (consent || check) return { etat: 'bloque', titre: document.title, texte: text.slice(0, 400) };
  document.querySelector('video')?.pause();
  const ready = document.querySelector('ytd-watch-metadata #expand') && document.querySelector('ytd-video-description-transcript-section-renderer button');
  return { etat: ready ? 'pret' : 'attente', titre: document.title, adresse: location.href, texte: text.slice(0, 400) };
})()`;

// Exécuté dans la page : ouvre le panneau, relève la langue dans ses paramètres, choisit le français au besoin, lit.
async function readPanel() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const visible = (e) => e.getClientRects().length > 0;
  const until = async (find, what, ms = 15000) => {
    for (const end = Date.now() + ms; Date.now() < end; await wait(250)) { const x = find(); if (x) return x; }
    throw new Error(`${what} : introuvable`);
  };
  const SEGMENT = 'transcript-segment-view-model';
  const openPanel = () => [...document.querySelectorAll('ytd-engagement-panel-section-list-renderer')]
    .find((p) => p.getAttribute('visibility') === 'ENGAGEMENT_PANEL_VISIBILITY_EXPANDED' && p.querySelector(SEGMENT));
  const read = async () => {
    let panel;
    for (let previous = -1, stable = 0; stable < 4; await wait(500)) {
      panel = await until(openPanel, 'panneau de transcription rempli');
      const size = panel.innerText.length;
      stable = size === previous ? stable + 1 : 0;
      previous = size;
    }
    const lines = [...panel.querySelectorAll(`timeline-chapter-view-model, ${SEGMENT}`)].map((e) => (e.matches(SEGMENT)
      ? { heure: e.querySelector('[class*="SegmentViewModelTimestamp"]').textContent.trim(), texte: e.querySelector(':scope > span').textContent }
      : { chapitre: e.textContent }));
    return { texte: panel.innerText, lignes: lines };
  };
  const buttons = (selector) => [...document.querySelectorAll(selector)].filter(visible);
  if (!openPanel()) {
    const section = 'ytd-video-description-transcript-section-renderer button';
    if (!buttons(section).length) document.querySelector('ytd-watch-metadata #expand').click();
    (await until(() => buttons(section)[0], 'bouton « Afficher la transcription »')).click();
  }
  let result = await read();
  // Les paramètres nomment la langue affichée ; le choix n'y est proposé que s'il y a plusieurs pistes.
  const SETTINGS = 'yt-transcript-settings-view-model';
  const menuItems = () => [...document.querySelectorAll('ytd-popup-container [role="menuitemradio"]')];
  const readLanguage = async () => {
    if (!document.querySelector(SETTINGS)) {
      // Le bouton des paramètres manque à certaines visites, sans raison apparente.
      const find = () => [...openPanel().querySelectorAll('button')].find((b) => /^Paramètres/.test(b.getAttribute('aria-label') ?? ''));
      const button = await until(find, 'bouton des paramètres', 5000).catch(() => null);
      const names = [...openPanel().querySelectorAll('button')].map((b) => b.getAttribute('aria-label') ?? '');
      if (!button) return { langue: null, choices: [], parametres: `pas de bouton de paramètres, boutons : ${names.join(', ')}` };
      button.click();
    }
    const settings = await until(() => document.querySelector(SETTINGS), 'paramètres de la transcription', 5000).catch(() => null);
    if (!settings) return { langue: null, choices: [], parametres: 'paramètres non affichés' };
    const item = [...settings.querySelectorAll('yt-list-item-view-model')].find((e) => e.textContent.trim().startsWith('Langue'));
    const shown = item?.textContent.trim().replace(/^Langue\s*/, '') || null;
    (item?.querySelector('.ytListItemViewModelTappable') ?? item)?.click();
    if (item) await until(() => menuItems().length, 'menu de langue', 4000).catch(() => {});
    const choices = menuItems().map((e) => ({ e, nom: e.textContent.trim(), affichee: e.getAttribute('aria-checked') === 'true' }));
    return { langue: choices.find((x) => x.affichee)?.nom ?? shown, choices, parametres: settings.textContent.trim() };
  };
  let menu = await readLanguage();
  if (menu.langue && !menu.langue.startsWith('Français')) {
    const french = menu.choices.filter((x) => x.nom.startsWith('Français')).sort((a, b) => /automatiquement/.test(a.nom) - /automatiquement/.test(b.nom))[0];
    if (!french) throw new Error(`pas de piste française au menu (${menu.langue} ; ${menu.choices.map((x) => x.nom).join(', ')})`);
    const before = result.texte;
    (french.e.querySelector('input') ?? french.e).click();
    await until(() => openPanel() && openPanel().innerText !== before, 'texte français');
    result = await read();
    menu = await readLanguage();
  }
  return { ...result, langue: menu.langue, menu: menu.choices.map((x) => x.nom), parametres: menu.parametres };
}

const toSeconds = (time) => time.split(':').reduce((s, x) => s * 60 + Number(x), 0);
const clean = (text) => text.replace(/\s+/g, ' ').trim();

function stamp(seconds) {
  const two = (n) => String(n).padStart(2, '0');
  return `[${two(Math.floor(seconds / 60))}:${two(seconds % 60)}]`;
}

// Lit la page déjà ouverte et écrit les deux fichiers de la vidéo.
export async function collectOpenPage(session, record) {
  let state = null;
  for (const end = Date.now() + LOADING_MS; Date.now() < end && state?.etat !== 'pret'; await pause(1000)) {
    state = await evaluate(session, PAGE_STATE).catch(() => state);
    if (state?.etat === 'bloque') throw new Blocked(`« ${state.titre} » : ${clean(state.texte)}`);
  }
  if (state?.etat !== 'pret') throw new Error(`pas de bouton de transcription ; la page affiche « ${state?.titre} » : ${clean(state?.texte ?? '')}`);
  if (new URL(state.adresse).searchParams.get('v') !== record.video) throw new Error('la page ouverte est celle d\'une autre vidéo');
  let panel;
  for (let n = 1; !panel; n++) {
    try { panel = await evaluate(session, `(${readPanel})()`); } catch (e) {
      if (n === READINGS) throw e;
      console.log(`  lecture ${n} interrompue (${e.message}), nouvelle lecture de la même page`);
      await pause(3000);
    }
  }
  mkdirSync(RAW, { recursive: true });
  writeFileSync(rawFile(record.video), panel.texte + '\n');
  // Sans langue affichée, l'inventaire tranche s'il n'annonce qu'une piste, et qu'elle est française.
  const [track, ...others] = record.sous_titres;
  const deduced = !panel.langue && !others.length && track.langue === LANGUAGE;
  if (!deduced && !panel.langue?.startsWith('Français')) throw new Error(`langue affichée : ${panel.langue} (paramètres : ${clean(panel.parametres)})`);
  const automatic = deduced ? track.automatique : /automatiquement/.test(panel.langue);
  const segments = panel.lignes.filter((l) => l.heure).map((l) => ({ start: toSeconds(l.heure), text: clean(l.texte) }));
  const starts = segments.map((s) => s.start);
  if (starts.some((s, i) => !Number.isInteger(s) || s < (starts[i - 1] ?? 0) || s > record.duree)) throw new Error('horodatages incohérents');
  const lines = panel.lignes.map((l) => (l.heure ? `${stamp(toSeconds(l.heure))} ${clean(l.texte)}` : clean(l.chapitre)));
  const target = subtitleFile(record, automatic);
  mkdirSync(SUBTITLES, { recursive: true });
  writeFileSync(target, lines.join('\n') + '\n');
  console.log(`  ${panel.langue ?? `langue non affichée, seule piste annoncée : ${LANGUAGE}${automatic ? ' automatique' : ''}`} : ${segments.length} segments, ${lines.length - segments.length} chapitres, `
    + `${segments.reduce((n, s) => n + s.text.length, 0)} caractères, de ${stamp(starts[0])} à ${stamp(starts.at(-1))} pour ${stamp(record.duree)}`
    + ` ; langues au menu : ${panel.menu.join(', ') || `pas de choix (${clean(panel.parametres)})`}`);
}

async function main() {
  const i = process.argv.indexOf('--video');
  const only = i < 0 ? null : process.argv[i + 1];
  const videos = listVideos().filter((v) => i < 0 || v.video === only);
  if (!videos.length) throw new Error('aucune vidéo avec sous-titres à ce nom');
  const todo = videos.filter((v) => !isDone(v));
  console.log(`${todo.length} page(s) à lire, ${videos.length - todo.length} déjà lue(s)`);
  if (!todo.length) return;
  const profile = mkdtempSync(join(tmpdir(), 'arche-sous-titres-'));
  const browser = spawn(findBrowser(), [
    `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
    '--guest', '--disable-sync', '--disable-extensions', '--mute-audio', '--start-minimized', 'about:blank',
  ], { stdio: 'ignore' });
  let session;
  let failures = 0;
  try {
    session = await connect(profile);
    const { windowId } = await session.send('Browser.getWindowForTarget');
    await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
    await session.send('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
    for (const [n, v] of todo.entries()) {
      if (n) await pause(PAUSE_MS);
      console.log(`${v.video} ${v.titre}`);
      try {
        const nav = await session.send('Page.navigate', { url: `${v.url}&hl=${LANGUAGE}` });
        if (nav.errorText) throw new Error(nav.errorText);
        await pause(3000);
        await collectOpenPage(session, v);
      } catch (e) {
        if (e instanceof Blocked) throw new Error(`la plateforme interpose un écran, arrêt. ${e.message}`);
        failures++;
        console.log(`  ÉCHEC : ${e.message}`);
      }
    }
  } finally {
    if (session) await session.send('Browser.close').catch(() => {});
    else browser.kill();
    await pause(2000);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); }
    catch { console.error('profil temporaire non supprimé (dossier arche-sous-titres-* du répertoire temporaire)'); }
  }
  if (failures) throw new Error(`${failures} vidéo(s) non lue(s)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().then(() => process.exit(0), (e) => { console.error('ERREUR :', e.message); process.exit(1); });
}

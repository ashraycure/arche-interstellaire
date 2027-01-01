// Campagne de mesures d'un candidat (docs/projet/briefs/2.1-comparatif-techno.md, section 4).
//
//   node prototypes/commun/mesurer.mjs --candidat three [options]
//
// Mode d'emploi et options : LISEZMOI-mesure.md. Un fichier JSON par passage ; un passage qui échoue est
// consigné (« statut »: « echec ») et n'arrête pas la campagne.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus, homedir, hostname, release, totalmem } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArguments } from './arguments.mjs';
import { BACKENDS, CANDIDATES, PASSES, PROTOTYPES, candidateFolder, isBuilt, pageQuery } from './catalogue.mjs';
import { BenchError, backendMismatch, checkAdapter, isolateCanvas, openBrowser, openScene, parseResolution, pause, readInfo, screenshot, waitForStatus } from './navigateur.mjs';
import { preload, startServer } from './servir.mjs';
import { compareImages, folderWeight, frameStatistics, isUniform, summarize } from './statistiques.mjs';
import { passViews } from './vues.mjs';

const REGIMES = {
  poids: {},
  chargement: { resolutions: ['1920x1080'] },
  libre: { resolutions: ['1920x1080', '3840x2160'], uncapped: true },
  ecran: { resolutions: ['1920x1080'], sampleGpu: true, visible: true },
  cpu4: { resolutions: ['1280x720'], uncapped: true, throttling: 4 },
  vues: { resolutions: ['1920x1080'] },
};
const VIEW_EPSILON = 1e-7;
const WARMUP_S = 3;
const BUSY_PERCENT = 15;
const BUSY_MEMORY_PERCENT = 50;
const GPU_FIELDS = ['charge_pct', 'memoire_mio', 'frequence_mhz', 'puissance_w'];
const GPU_QUERY = ['--query-gpu=utilization.gpu,memory.used,clocks.gr,power.draw', '--format=csv,noheader,nounits', '--id=0'];

// --- État de la machine -------------------------------------------------------------------------

async function cpuLoad(duration = 1000) {
  const read = () => cpus().reduce((sum, { times }) => ({
    idle: sum.idle + times.idle, total: sum.total + Object.values(times).reduce((a, b) => a + b, 0),
  }), { idle: 0, total: 0 });
  const before = read();
  await pause(duration);
  const after = read();
  return Number((100 * (1 - (after.idle - before.idle) / (after.total - before.total))).toFixed(1));
}

function parseGpuLine(line) {
  const values = line.split(',').map((text) => Number.parseFloat(text));
  return Number.isFinite(values[0]) ? Object.fromEntries(GPU_FIELDS.map((field, i) => [field, Number.isFinite(values[i]) ? values[i] : null])) : null;
}

function readGpu() {
  const query = (args) => {
    const { status, stdout } = spawnSync('nvidia-smi', args, { encoding: 'utf8', windowsHide: true, timeout: 10000 });
    return status === 0 ? stdout : null;
  };
  const line = query(GPU_QUERY);
  const state = line && parseGpuLine(line);
  if (!state) return null;
  const total = Number.parseFloat(query(['--query-gpu=memory.total', '--format=csv,noheader,nounits', '--id=0']));
  return { ...state, memoire_pct: Number.isFinite(total) ? Math.round(100 * state.memoire_mio / total) : null };
}

/** Relève la carte graphique toutes les 500 ms ; `stop(from, to)` rend le résumé entre deux dates. */
function sampleGpu() {
  const samples = [];
  let pending = '';
  const child = spawn('nvidia-smi', [...GPU_QUERY, '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  const kill = () => child.kill();
  process.once('exit', kill);
  child.on('error', () => {});
  child.stdout.on('data', (chunk) => {
    const lines = (pending + chunk).split('\n');
    pending = lines.pop();
    for (const line of lines) { const sample = parseGpuLine(line); if (sample) samples.push({ at: Date.now(), ...sample }); }
  });
  return {
    kill: () => { process.off('exit', kill); kill(); },
    summary: (from, to) => {
      const kept = samples.filter(({ at }) => at >= from && at <= to);
      return kept.length ? { releves: kept.length, ...Object.fromEntries(GPU_FIELDS.map((field) => [field, summarize(kept.map((s) => s[field] ?? NaN))])) } : null;
    },
  };
}

// --- Passages -----------------------------------------------------------------------------------

const readMetrics = async ({ cdp, page }) => ({
  ...Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value])),
  gate: await page.evaluate(() => (window.__gate ? { ...window.__gate } : null)),
});

async function checkBackend(session, job, result) {
  const info = await readInfo(session.page);
  const mismatch = backendMismatch(job.backend, info);
  if (mismatch) throw new BenchError(mismatch);
  if (job.backend === 'webgpu') result.navigateur.adaptateur_webgpu = await checkAdapter(session.page);
  return info;
}

async function checkCanvas(session, job) {
  const size = await session.page.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => `${c.width}x${c.height}`));
  if (!size.includes(job.resolution)) throw new BenchError(`canevas de ${size.join(', ') || 'taille inconnue'}, demandé ${job.resolution}`);
}

async function runPath(session, job, settings, result) {
  const regime = REGIMES[job.regime];
  const gpu = regime.sampleGpu ? sampleGpu() : null;
  try {
    await session.cdp.send('Performance.enable');
    const { readyAt } = await openScene(session, job.url, { timeout: settings.timeout });
    // Le ralentissement commence après le chargement, pendant la chauffe : il porte sur le trajet seul.
    if (regime.throttling) await session.cdp.send('Emulation.setCPUThrottlingRate', { rate: regime.throttling });
    result.pret_ms = Math.round(readyAt);
    await checkBackend(session, job, result);
    await checkCanvas(session, job);

    await waitForStatus(session, ({ state }) => state === 'running' || state === 'done', { timeout: (WARMUP_S + 30) * 1000, what: 'le début du trajet', interval: 20 });
    // « running » commence avec la chauffe ; la fenêtre de mesure s'ouvre quand elle est finie.
    const pageClock = await session.page.evaluate(() => performance.now());
    await pause(Math.max(0, readyAt + WARMUP_S * 1000 + 50 - pageClock));
    const before = await readMetrics(session);
    const from = Date.now();
    await pause(Math.max(0, settings.duration * 1000 - 500));
    await waitForStatus(session, ({ state }) => state === 'done', { timeout: 60000, what: 'la fin du trajet', interval: 20 });
    const after = await readMetrics(session);
    const to = Date.now();

    const raw = await session.page.evaluate(() => JSON.parse(JSON.stringify(window.__bench.result)));
    const { intervals, counters, info } = raw ?? {};
    result.images = frameStatistics(intervals);
    const ratio = (name) => (after[name] - before[name]) / (after.Timestamp - before.Timestamp);
    const share = (name) => Number((100 * ratio(name)).toFixed(1));
    const perFrame = (name) => Number((ratio(name) * result.images.duree_ms / result.images.images).toFixed(3));
    result.processeur = {
      fenetre_s: Number((after.Timestamp - before.Timestamp).toFixed(2)),
      script_ms_par_image: perFrame('ScriptDuration'), tache_ms_par_image: perFrame('TaskDuration'),
      script_pct: share('ScriptDuration'), tache_pct: share('TaskDuration'),
    };
    // Part du temps passée à attendre la carte : élevée, la carte limite la cadence ; près de 0, c'est le processeur.
    if (after.gate) {
      const frames = Math.max(1, after.gate.frames - before.gate.frames);
      result.attente_carte_pct = Number((0.1 * (after.gate.waited - before.gate.waited) / (after.Timestamp - before.Timestamp)).toFixed(1));
      result.processeur.rappels_ms_par_image = Number(((after.gate.callbacks - before.gate.callbacks) / frames).toFixed(3));
    }
    result.tas_js_mio = Number((after.JSHeapUsedSize / 2 ** 20).toFixed(1));
    if (gpu) result.carte_graphique = gpu.summary(from, to);
    result.compteurs = counters ?? null;
    result.info = info ?? await readInfo(session.page);
    result.intervalles_ms = intervals.map((value) => Number(value.toFixed(2)));
  } finally {
    gpu?.kill();
  }
}

async function runLoad(session, job, settings, result) {
  const requests = new Map();
  let bytes = 0;
  let count = 0;
  const byType = {};
  session.cdp.on('Network.responseReceived', ({ requestId, type }) => requests.set(requestId, type));
  session.cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    bytes += encodedDataLength;
    count++;
    const type = requests.get(requestId) ?? 'Autre';
    byType[type] = (byType[type] ?? 0) + encodedDataLength;
  });
  await session.cdp.send('Network.enable');
  await pause(1500); // le démarrage du navigateur ne doit pas compter dans le chargement
  const { readyAt } = await openScene(session, job.url, { timeout: settings.timeout });
  const info = await checkBackend(session, job, result);
  result.pret_ms = Math.round(readyAt);
  result.transfert = { octets: bytes, requetes: count, par_type: byType };
  result.info = info;
}

async function runViews(session, job, settings, result) {
  await openScene(session, job.url, { timeout: settings.timeout });
  await checkBackend(session, job, result);
  await checkCanvas(session, job);
  const size = await isolateCanvas(session.page);
  const folder = join(settings.output, 'captures', job.candidate);
  mkdirSync(folder, { recursive: true });
  const shoot = async (id, epsilon) => {
    await session.page.evaluate((...args) => window.__bench.setView(...args), id, 0, epsilon);
    await pause(150);
    return screenshot(session, size);
  };
  result.vues = {};
  for (const view of job.views) {
    try {
      const reference = await shoot(view.id, 0);
      const control = await shoot(view.id, 0);
      const moved = await shoot(view.id, VIEW_EPSILON);
      const file = `${job.pass.id}-${view.id}-${job.backend}.png`;
      writeFileSync(join(folder, file), reference);
      result.vues[view.id] = {
        nom: view.name, capture: `captures/${job.candidate}/${file}`, image_unie: isUniform(reference),
        stabilite: compareImages(reference, moved), temoin: compareImages(reference, control), info: await readInfo(session.page),
      };
    } catch (error) {
      result.vues[view.id] = { nom: view.name, erreur: error.message };
    }
  }
  const failures = Object.entries(result.vues).filter(([, view]) => view.erreur);
  if (failures.length) throw new BenchError(`vues en échec : ${failures.map(([id, view]) => `${id} (${view.erreur})`).join(' ; ')}`);
}

const RUNNERS = { libre: runPath, ecran: runPath, cpu4: runPath, chargement: runLoad, vues: runViews };

/** Lance `work` avec une échéance ; passé le délai, ferme le navigateur, ce qui interrompt tout appel en cours. */
async function withDeadline(work, close, ms) {
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => { reject(new BenchError(`passage interrompu après ${Math.round(ms / 1000)} s`)); close(); }, ms);
  });
  try { return await Promise.race([work, deadline]); } finally { clearTimeout(timer); work.catch(() => {}); }
}

async function runJob(job, settings) {
  const regime = REGIMES[job.regime];
  const result = {
    candidat: job.candidate, regime: job.regime, passage: job.pass.id, mode_de_rendu: job.backend, resolution: job.resolution,
    ...(job.repetition && { repetition: job.repetition }), date: new Date().toISOString(), statut: 'echec',
    duree_trajet_s: settings.duration, parametres: new URL(job.url).search.slice(1), machine: settings.machine,
    avant: { processeur_pct: await cpuLoad(), carte_graphique: readGpu() },
  };
  result.machine_occupee = result.avant.processeur_pct > BUSY_PERCENT || (result.avant.carte_graphique?.charge_pct ?? 0) > BUSY_PERCENT
    || (result.avant.carte_graphique?.memoire_pct ?? 0) > BUSY_MEMORY_PERCENT;
  let session;
  try {
    session = await openBrowser({ ...parseResolution(job.resolution), uncapped: regime.uncapped, visible: regime.visible });
    result.navigateur = { version: await session.browser.version(), fenetre: Boolean(regime.visible), ...session.graphics };
    const limit = settings.timeout + (settings.duration + 60) * 1000 + job.views.length * 20000;
    await withDeadline(RUNNERS[job.regime](session, job, settings, result), session.close, limit);
    result.statut = 'ok';
  } catch (error) {
    result.erreur = error.message;
  } finally {
    await session?.close();
  }
  const notable = [...new Set((session?.log ?? []).filter(({ type }) => !['log', 'info', 'debug'].includes(type)).map(({ type, text }) => `[${type}] ${text}`))];
  if (notable.length) result.console = notable.slice(0, 30).map((text) => text.slice(0, 1000));
  return result;
}

// --- Écriture -----------------------------------------------------------------------------------

/** Retire de tout texte enregistré ce qui identifierait le poste : chemins absolus, nom de la machine, adresse locale. */
function anonymize(value, origin) {
  if (Array.isArray(value)) return value.map((item) => anonymize(item, origin));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, anonymize(item, origin)]));
  if (typeof value !== 'string') return value;
  let text = value;
  const replacements = [[origin, ''], [resolve(PROTOTYPES, '..'), '<depot>'], [homedir(), '<personnel>'], [hostname(), '<poste>']];
  for (const [secret, replacement] of replacements) {
    for (const form of new Set([secret, secret.replaceAll('\\', '/'), secret.replaceAll('\\', '\\\\')])) if (form) text = text.replaceAll(form, replacement);
  }
  return text;
}

/** JSON indenté, sauf les longues listes de nombres, sur une ligne. */
function writeResult(file, result, origin) {
  const text = JSON.stringify(anonymize(result, origin), null, 2).replace(/\[\s+(-?[\d.e+-]+(?:,\s+-?[\d.e+-]+)*)\s+\]/g, (_, list) => `[${list.replace(/\s+/g, '')}]`);
  writeFileSync(file, `${text}\n`);
}

function describe(result) {
  if (result.statut !== 'ok') return `ÉCHEC : ${result.erreur}`;
  if (result.images) {
    const gpu = result.carte_graphique?.charge_pct;
    return `${result.images.ips_medianes} images/s (centième le plus lent ${result.images.ips_centieme_le_plus_lent}), pire ${result.images.pire_ms} ms, page ${result.processeur.rappels_ms_par_image ?? result.processeur.script_ms_par_image} ms/image${result.attente_carte_pct === undefined ? '' : `, attente de la carte ${result.attente_carte_pct} %`}${gpu ? `, carte ${gpu.mediane} %` : ''}`;
  }
  if (result.transfert) return `prête en ${result.pret_ms} ms, ${(result.transfert.octets / 1e6).toFixed(2)} Mo`;
  const worst = Math.max(...Object.values(result.vues).map((view) => view.stabilite.part));
  return `${Object.keys(result.vues).length} vues, instabilité la plus forte ${(100 * worst).toFixed(3)} %`;
}

// --- Campagne -----------------------------------------------------------------------------------

const USAGE = `usage : node prototypes/commun/mesurer.mjs --candidat <${CANDIDATES.map(({ id }) => id).join('|')}> [--backend …] [--scene …] [--regime …] [--res LxH]
  [--duree s] [--repetitions n] [--delai s] [--variante nom] [--sortie dossier] [--visible] [--reprendre] [--liste]
  --scene  : ${PASSES.map(({ id }) => id).join(', ')}
  --regime : ${Object.keys(REGIMES).join(', ')}
  --visible : autorise l'ouverture d'une fenêtre pour le régime « ecran », le seul qui en a besoin ; sans elle il est omis.
  Plusieurs valeurs se séparent par des virgules.`;

function select(text, allowed, what) {
  if (!text) return allowed;
  const wanted = text.split(',');
  const unknown = wanted.filter((id) => !allowed.includes(id));
  if (unknown.length) throw new Error(`${what} inconnu : ${unknown.join(', ')} (possibles : ${allowed.join(', ')})`);
  return allowed.filter((id) => wanted.includes(id));
}

function positive(text, fallback, name) {
  const value = Number(text ?? fallback);
  if (!(value > 0)) throw new Error(`--${name} attend un nombre positif`);
  return value;
}

function planJobs(options, candidate, repetitions, duration, origin) {
  const regimes = select(options.regime, Object.keys(REGIMES), 'régime').filter((id) => id !== 'poids');
  if (regimes.includes('ecran') && !options.visible) {
    if (options.regime) throw new Error('le régime « ecran » se synchronise sur l\'écran réel et ouvre une fenêtre : ajouter --visible');
    console.log('régime « ecran » omis : il ouvre une fenêtre, l\'autoriser avec --visible');
    regimes.splice(regimes.indexOf('ecran'), 1);
  }
  const passes = select(options.scene, PASSES.map(({ id }) => id), 'passage').map((id) => PASSES.find((pass) => pass.id === id));
  const backends = select(options.backend, BACKENDS.map(({ id }) => id), 'mode de rendu');
  if (options.res) parseResolution(options.res);
  const jobs = [];
  for (const regime of regimes) for (const pass of passes) {
    const views = regime !== 'vues' ? [] : passViews(pass);
    if (regime === 'vues' && !views.length) { console.log(`vues / ${pass.id} : aucune vue dans scene.json, passage omis`); continue; }
    for (const resolution of options.res ? [options.res] : REGIMES[regime].resolutions) for (const backend of backends) {
      for (let n = 1; n <= (regime === 'chargement' ? repetitions : 1); n++) {
        const extra = { res: resolution, compteur: '0', ...(options.variante && { variante: options.variante }) };
        if (regime === 'vues') Object.assign(extra, { mode: 'vue', vue: views[0].id });
        else if (regime === 'chargement') extra.mode = 'libre';
        else Object.assign(extra, { mode: 'trajet', duree: duration });
        const repetition = regime === 'chargement' ? n : null;
        jobs.push({
          candidate, regime, pass, backend, resolution, views, repetition,
          url: `${origin}/${candidate}/index.html?${pageQuery(pass, backend, extra)}`,
          name: [regime, pass.id, backend, resolution, options.variante, repetition].filter(Boolean).join('_'),
        });
      }
    }
  }
  return jobs;
}

async function main() {
  const { options, positional } = parseArguments(process.argv.slice(2), {
    values: ['candidat', 'backend', 'scene', 'regime', 'res', 'duree', 'repetitions', 'delai', 'variante', 'sortie'], flags: ['reprendre', 'liste', 'aide', 'visible'],
  });
  if (options.aide) { console.log(USAGE); return 0; }
  const candidate = options.candidat;
  if (!candidate || positional.length || ![...CANDIDATES.map(({ id }) => id), 'factice'].includes(candidate)) throw new Error(`il faut un candidat, et un seul\n${USAGE}`);
  if (!isBuilt(candidate)) throw new Error(`${candidate} n'est pas construit : npm run build --prefix prototypes/${candidate}`);

  const duration = positive(options.duree, 20, 'duree');
  const settings = {
    duration, timeout: positive(options.delai, 120, 'delai') * 1000,
    output: options.sortie ? resolve(options.sortie) : join(PROTOTYPES, 'mesures'),
    machine: { processeur: cpus()[0].model.trim(), fils: cpus().length, memoire_gio: Math.round(totalmem() / 2 ** 30), systeme: `${process.platform} ${release()}` },
  };
  const server = await startServer();
  try {
    const jobs = planJobs(options, candidate, positive(options.repetitions, 3, 'repetitions'), duration, server.origin);
    if (options.liste) { for (const { name } of jobs) console.log(name); console.log(`${jobs.length} passages`); return 0; }
    const folder = join(settings.output, 'resultats', candidate);
    mkdirSync(folder, { recursive: true });
    await preload(candidate);

    if (select(options.regime, Object.keys(REGIMES), 'régime').includes('poids')) {
      const weight = folderWeight(candidateFolder(candidate));
      writeResult(join(folder, 'poids.json'), { candidat: candidate, regime: 'poids', statut: 'ok', date: new Date().toISOString(), ...weight }, server.origin);
      console.log(`poids : ${weight.total.fichiers} fichiers, ${(weight.total.brut / 1e6).toFixed(2)} Mo bruts, ${(weight.total.gzip / 1e6).toFixed(2)} gzip, ${(weight.total.brotli / 1e6).toFixed(2)} brotli`);
    }

    const start = Date.now();
    let failures = 0;
    let busy = 0;
    for (const [index, job] of jobs.entries()) {
      const file = join(folder, `${job.name}.json`);
      const label = `[${index + 1}/${jobs.length}] ${job.name}`;
      if (options.reprendre && existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).statut === 'ok') { console.log(`${label} : déjà fait`); continue; }
      const result = await runJob(job, settings);
      writeResult(file, result, server.origin);
      if (result.statut !== 'ok') failures++;
      if (result.machine_occupee) busy++;
      console.log(`${label} : ${describe(result)}${result.machine_occupee ? `  (machine occupée avant le passage : processeur ${result.avant.processeur_pct} %, carte ${result.avant.carte_graphique?.charge_pct ?? '?'} %, mémoire de la carte ${result.avant.carte_graphique?.memoire_pct ?? '?'} %)` : ''}`);
    }
    console.log(`terminé en ${((Date.now() - start) / 60000).toFixed(1)} min : ${jobs.length} passages, ${failures} échec(s), ${busy} sur machine occupée`);
    return failures ? 2 : 0;
  } finally {
    await server.close();
  }
}

main().then((code) => process.exit(code), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });

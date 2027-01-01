// Fluidité du parcours guidé entier, contre le budget (docs/projet/architecture.md, 10.2) : npm run mesurer, après npm run build
//
//   node outils/mesurer.mjs [--regimes 4k,cpu4,1080] [--rendu webgpu,webgl2] [--passages 3] [--de s] [--a s]
//                           [--adresse http://…] [--sortie fichier.json] [--sans-seuil]
//
// Chaque passage ouvre un navigateur neuf, rejoue le parcours en temps réel et relève un intervalle par image. On juge sur la moyenne,
// et l'on garde le moins bon des passages. Machine au repos : rien d'autre ne doit occuper la carte graphique.
// --adresse : une page déjà servie, au lieu de dist/. --de, --a : une partie du parcours, en secondes, pour un essai rapide.
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus, release } from 'node:os';
import { dirname, resolve } from 'node:path';
import { parseArguments } from './banc/arguments.mjs';
import { backendMismatch, checkAdapter, formatLog, openBrowser, openScene, parseResolution, pause, readInfo } from './navigateur.mjs';
import { preload, startServer } from './servir.mjs';

/** Seuils du budget. `fps` : images par seconde en moyenne, au moins ; les autres, en millisecondes, au plus. */
const REGIMES = {
  '4k': { resolution: '3840x2160', uncapped: true, limits: { fps: 120, worst: 25 } },
  cpu4: { resolution: '1280x720', uncapped: true, slowdown: 4, limits: { fps: 90, worst: 33 } },
  1080: { resolution: '1920x1080', limits: { work: 3, task: 50 } },
};
const LIMITS = { drawCalls: 400, triangles: 3e6, memory: 400 };
const MODES = ['webgpu', 'webgl2'];

const mean = (values) => values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
const most = (values) => values.reduce((a, b) => Math.max(a, b), 0);
const round = (value, digits = 2) => (Number.isFinite(value) ? Number(value.toFixed(digits)) : null);
const ranked = (values, share) => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(share * values.length))];

/** Étape vers laquelle on va, ou que l'on montre, à un instant du parcours. */
const stepAt = (steps, time) => steps.find((s) => time <= s.time + 1e-9)?.id ?? steps.at(-1).id;

async function measure(url, mode, regime, from, to) {
  const session = await openBrowser({ ...parseResolution(regime.resolution), uncapped: regime.uncapped });
  try {
    const { page, cdp } = session, address = new URL(url);
    if (mode) address.searchParams.set('rendu', mode);
    const { readyAt } = await openScene(session, address.href), info = await readInfo(page), mismatch = backendMismatch(mode, info);
    if (mismatch) throw new Error(mismatch);
    if (info.mode === 'webgpu') await checkAdapter(page);
    await page.evaluate(() => window.__arche.setQuality('haut'));
    const { steps, duration } = await page.evaluate(() => ({ steps: window.__arche.steps, duration: window.__arche.duration }));
    const start = from ?? 0, end = Math.min(to ?? duration, duration);
    // Trajets calculés d'avance et mémoire du chargement ramassée : ce que le démarrage laisse derrière lui ne doit pas tomber dans la
    // mesure. Tout ce que le parcours lui-même alloue, et les ramassages que cela provoque, restent comptés.
    await page.evaluate(async (time, last) => { await window.__arche.seek(last); await window.__arche.seek(time); }, start, duration);
    await cdp.send('HeapProfiler.collectGarbage');
    await pause(1500); // programmes compilés, tampons en place
    if (regime.slowdown) await cdp.send('Emulation.setCPUThrottlingRate', { rate: regime.slowdown });
    const result = await page.evaluate(async (a, b) => {
      // Les premières images comprennent le calcul d'avance des trajets : seules comptent les tâches longues d'après.
      const tasks = [], watcher = new PerformanceObserver((list) => tasks.push(...list.getEntries().map((e) => ({ start: e.startTime, duration: e.duration }))));
      try { watcher.observe({ type: 'longtask' }); } catch { /* navigateur qui ne les compte pas */ }
      const run = await window.__arche.play(a, b), finished = performance.now();
      await new Promise((done) => setTimeout(done, 100));
      watcher.disconnect();
      const begun = finished - run.intervals.reduce((s, v) => s + v, 0);
      return { ...run, tasks: tasks.filter((t) => t.start >= begun).map((t) => t.duration), memory: performance.memory ? performance.memory.usedJSHeapSize / 2 ** 20 : null, waited: window.__gate?.waited ?? null };
    }, start, end);
    if (result.intervals.length < 2) throw new Error('aucune image mesurée');
    const worst = most(result.intervals), at = start + result.intervals.slice(0, result.intervals.indexOf(worst)).reduce((s, v) => s + v, 0) / 1000;
    return {
      images: result.intervals.length, ips_moyennes: round(1000 / mean(result.intervals), 1), intervalle_centile_99_ms: round(ranked(result.intervals, 0.99)),
      pire_image_ms: round(worst), pire_image_vers: stepAt(steps, at), travail_moyen_ms: round(mean(result.work)), travail_pire_ms: round(most(result.work)),
      plus_longue_tache_ms: round(most(result.tasks), 0), appels_dessin_max: result.counters.max.drawCalls, triangles_max: Math.round(result.counters.max.triangles),
      memoire_script_mo: round(result.memory, 0), pret_ms: round(readyAt, 0), moteur: `${info.engine} ${info.version}`, mode: info.mode, carte: session.graphics.carte ?? info.adapter,
    };
  } catch (error) {
    throw new Error(`${error.message}${session.log.length ? `\n${formatLog(session.log.slice(-8))}` : ''}`);
  } finally { await session.close(); }
}

/** Ce qui dépasse le budget dans un passage. */
function excesses(pass, { limits }) {
  const out = [];
  if (limits.fps && pass.ips_moyennes < limits.fps) out.push(`${pass.ips_moyennes} images par seconde (au moins ${limits.fps})`);
  if (limits.worst && pass.pire_image_ms > limits.worst) out.push(`une image de ${pass.pire_image_ms} ms vers « ${pass.pire_image_vers} » (au plus ${limits.worst})`);
  if (limits.work && pass.travail_moyen_ms > limits.work) out.push(`${pass.travail_moyen_ms} ms de travail par image (au plus ${limits.work})`);
  if (limits.task && pass.plus_longue_tache_ms > limits.task) out.push(`une tâche de ${pass.plus_longue_tache_ms} ms (au plus ${limits.task})`);
  if (pass.appels_dessin_max > LIMITS.drawCalls) out.push(`${pass.appels_dessin_max} appels de dessin (au plus ${LIMITS.drawCalls})`);
  if (pass.triangles_max > LIMITS.triangles) out.push(`${pass.triangles_max} triangles (au plus ${LIMITS.triangles})`);
  if (pass.memoire_script_mo > LIMITS.memory) out.push(`${pass.memoire_script_mo} Mo de mémoire du script (au plus ${LIMITS.memory})`);
  return out;
}

const { options } = parseArguments(process.argv.slice(2), { values: ['regimes', 'rendu', 'passages', 'de', 'a', 'adresse', 'sortie'], flags: ['sans-seuil'] });
let server = null, failed = false;
try {
  const regimes = options.regimes?.split(',') ?? Object.keys(REGIMES), passes = Number(options.passages ?? 3);
  for (const name of regimes) if (!REGIMES[name]) throw new Error(`régime inconnu : ${name} (connus : ${Object.keys(REGIMES).join(', ')})`);
  if (!(passes >= 1)) throw new Error('--passages attend un nombre d\'au moins 1');
  if (!options.adresse) { await preload(); server = await startServer(); }
  const url = options.adresse ?? `${server.origin}/`, modes = options.rendu?.split(',') ?? (options.adresse ? [null] : MODES), report = [];
  const from = options.de === undefined ? null : Number(options.de), to = options.a === undefined ? null : Number(options.a);
  for (const mode of modes) for (const name of regimes) {
    const regime = REGIMES[name], list = [];
    for (let i = 1; i <= passes; i++) {
      const pass = await measure(url, mode, regime, from, to);
      list.push(pass);
      console.log(`${pass.mode}, ${name}, passage ${i} : ${pass.ips_moyennes} im/s en moyenne, pire ${pass.pire_image_ms} ms vers « ${pass.pire_image_vers} », travail ${pass.travail_moyen_ms} ms, ${pass.appels_dessin_max} dessins, ${pass.triangles_max} triangles`);
    }
    // Le moins bon passage : le plus lent en moyenne ; les dépassements se cherchent dans tous.
    const kept = list.reduce((a, b) => (b.ips_moyennes < a.ips_moyennes ? b : a)), over = [...new Set(list.flatMap((p) => excesses(p, regime)))];
    report.push({ regime: name, resolution: regime.resolution, processeur_ralenti: regime.slowdown ?? 1, retenu: kept, depassements: over, passages: list });
    console.log(over.length ? `  hors budget : ${over.join(' ; ')}` : '  dans le budget');
    if (over.length && !options['sans-seuil']) failed = true;
  }
  if (options.sortie) {
    const file = resolve(options.sortie);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ date: new Date().toISOString().slice(0, 10), machine: { processeur: cpus()[0]?.model.trim(), systeme: `${process.platform} ${release()}` }, partiel: from !== null || to !== null, mesures: report }, null, 2)}\n`);
    console.log(`résultats : ${options.sortie}`);
  }
} catch (error) {
  failed = true;
  console.error(`ERREUR : ${error.message}`);
} finally { await server?.close(); }
process.exit(failed ? 1 : 0);

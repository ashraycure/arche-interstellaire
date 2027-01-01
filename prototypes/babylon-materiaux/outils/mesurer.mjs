// Cadence et chargement des voies, comparés au prototype de référence (p1) et au témoin, dans la même séance, sans fenêtre.
//
//   node prototypes/babylon-materiaux/outils/mesurer.mjs [--tours 3] [--duree 20] [--res 1920x1080] [--sortie fichier.json]
//
// Même méthode que le régime « libre » du banc commun : trajet-interieur, cadence débridée, retenue par la carte. Un navigateur et un
// profil neufs par passage. Les candidats alternent à chaque tour, pour que la charge de la machine pèse sur tous ; on garde la médiane.
import { writeFileSync } from 'node:fs';
import { parseArguments } from '../../commun/arguments.mjs';
import { parseResolution, pause, waitForStatus } from '../../commun/navigateur.mjs';
import { preload } from '../../commun/servir.mjs';
import { frameStatistics, median } from '../../commun/statistiques.mjs';
import { BACKENDS, ROUTES, address, open, openBrowser, openServer } from './banc.mjs';

const WARMUP_S = 3;

async function runOnce(server, id, backend, { resolution, duration }) {
  const session = await openBrowser({ ...parseResolution(resolution), uncapped: true });
  try {
    const query = { scene: 'interieur', backend, mode: 'trajet', res: resolution, duree: duration };
    const { readyAt, info } = await open(session, address(server, id === 'p1' ? 'babylon' : 'babylon-materiaux', id === 'p1' ? query : { ...query, voie: id }));
    const gate = () => session.page.evaluate(() => ({ ...window.__gate }));
    await pause(WARMUP_S * 1000);
    const before = await gate();
    await waitForStatus(session, ({ state }) => state === 'done', { timeout: (duration + 60) * 1000, what: 'la fin du trajet' });
    const after = await gate(), { intervals, counters } = await session.page.evaluate(() => JSON.parse(JSON.stringify(window.__bench.result)));
    const frames = frameStatistics(intervals);
    return {
      ips: frames.ips_moyennes, lent: frames.ips_centieme_le_plus_lent, page: (after.callbacks - before.callbacks) / (after.frames - before.frames),
      pret: readyAt, materiaux: info.materialsMs ?? NaN, compilation: info.compileMs ?? NaN, programmes: info.programmes ?? NaN,
      appels: counters.drawCalls.mean, triangles: counters.triangles.mean,
    };
  } finally { await session.close(); }
}

async function main() {
  const { options } = parseArguments(process.argv.slice(2), { values: ['tours', 'duree', 'res', 'sortie'] });
  const rounds = Number(options.tours ?? 3), settings = { resolution: options.res ?? '1920x1080', duration: Number(options.duree ?? 20) };
  const server = await openServer(), runs = new Map();
  try {
    for (const candidate of ['babylon', 'babylon-materiaux']) await preload(candidate);
    for (let round = 0; round < rounds; round++) for (const backend of BACKENDS) for (const id of ['p1', 'temoin', ...ROUTES]) {
      const key = `${id} ${backend}`;
      if (!runs.has(key)) runs.set(key, []);
      runs.get(key).push(await runOnce(server, id, backend, settings));
    }
  } finally { await server.close(); }
  const columns = ['ips', 'lent', 'page', 'pret', 'materiaux', 'compilation', 'programmes', 'appels', 'triangles'];
  console.log(`trajet-interieur, ${settings.resolution}, ${settings.duration} s, médiane de ${rounds} tours [minimum à maximum des images/s]`);
  console.log(['', ...columns].join(' | '));
  const summary = {};
  for (const [key, list] of runs) {
    summary[key] = Object.fromEntries(columns.map((c) => [c, Number(median(list.map((r) => r[c]))?.toPrecision(4))]));
    const rates = list.map((r) => r.ips);
    console.log([key, ...columns.map((c) => summary[key][c]), `[${Math.min(...rates)} à ${Math.max(...rates)}]`].join(' | '));
  }
  if (options.sortie) writeFileSync(options.sortie, `${JSON.stringify({ settings, rounds, summary, runs: Object.fromEntries(runs) }, null, 1)}\n`);
}

main().then(() => process.exit(0), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });

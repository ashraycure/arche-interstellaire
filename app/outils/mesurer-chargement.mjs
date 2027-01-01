// Temps de chargement de l'application entière, de l'ouverture de la page à la première image complète, et où il passe.
//
//   npm run build, puis node outils/mesurer-chargement.mjs [--rendu webgpu,webgl2] [--passages 3] [--adresse …] [--profil]
//
// Chaque passage ouvre un navigateur neuf : aucun programme gardé d'une visite à l'autre, le cas le plus lent. Les étapes sont celles de
// `src/app/loading.ts`, repères `performance.mark`. La charge du reste de la machine est relevée. Contrôle aussi la barre : elle avance
// sans reculer, son texte suit, elle finit et disparaît ; code de sortie 1 sinon. --profil : fonctions les plus longues.
import { parseArguments } from './banc/arguments.mjs';
import { watchLoad } from './banc/charge.mjs';
import { openBrowser, pause } from './navigateur.mjs';
import { preload, startServer } from './servir.mjs';

const { options } = parseArguments(process.argv.slice(2), { values: ['rendu', 'passages', 'adresse'], flags: ['profil'] });
let server = null, failed = false;
if (!options.adresse) { await preload(); server = await startServer(); }
const url = options.adresse ?? `${server.origin}/`, rows = new Map();
for (const mode of options.rendu?.split(',') ?? ['webgpu', 'webgl2']) for (let k = 0; k < Number(options.passages ?? 3); k++) {
  const session = await openBrowser({ width: 1920, height: 1080 });
  try {
    const { page, cdp } = session, load = await watchLoad(session.browser), address = new URL(url);
    address.searchParams.set('rendu', mode);
    // Ce que la barre montre, relevé à chaque image du navigateur : seule compte une valeur que le visiteur a pu voir.
    await page.evaluateOnNewDocument(() => {
      const seen = window.__barre = [];
      const look = () => { const bar = document.querySelector('.loading-bar'), line = [...document.querySelectorAll('#loading p [lang]')].find((e) => e.offsetParent); if (bar) { const box = bar.getBoundingClientRect(), fill = bar.firstElementChild.getBoundingClientRect(), hidden = bar.closest('#loading').hidden; seen.push([performance.now(), box.width > 100 && box.height >= 4 && fill.height >= 3 ? Math.round(100 * fill.width / (box.width - 2)) : -1, line?.textContent ?? '', hidden]); } if (!seen.at(-1)?.[3]) requestAnimationFrame(look); };
      requestAnimationFrame(look);
    });
    if (options.profil) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
    await page.goto(address.href, { waitUntil: 'domcontentloaded' });
    for (let n = 0; n < 1200 && await page.evaluate(() => window.__arche?.status ?? 'loading') === 'loading'; n++) await pause(50);
    const { status, error, marks, weight } = await page.evaluate(() => ({
      status: window.__arche.status, error: window.__arche.error, marks: performance.getEntriesByType('mark').filter((m) => m.name.startsWith('arche:')).map((m) => [m.name.slice(6), m.startTime]),
      weight: performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation')).reduce((s, r) => s + r.encodedBodySize, 0),
    })), machine = await load.stop();
    if (status !== 'ready') throw new Error(error ?? 'chargement trop long');
    await pause(900);
    const bar = await page.evaluate(() => window.__barre.filter(([, , , hidden], i, all) => !hidden || i === all.length - 1)), last = bar.pop(), values = [...new Set(bar.map(([, v]) => v))], end = marks.at(-1)[1], during = bar.filter(([at]) => at <= end);
    const frozen = Math.round(during.slice(1).reduce((worst, [at], i) => Math.max(worst, at - during[i][0]), 0)), faults = [];
    if (bar.some(([, v], i) => i && v < bar[i - 1][1])) faults.push('la barre recule');
    if (values.length < 12) faults.push(`${values.length} valeurs seulement vues`);
    if (bar.at(-1)[1] < 95) faults.push(`arrêtée à ${bar.at(-1)[1]} %`);
    if (values.includes(-1)) faults.push('barre invisible');
    if (!last[3]) faults.push('écran de chargement encore là');
    if (new Set(bar.map(([, , text]) => text)).size < 5) faults.push('le texte ne suit pas');
    if (faults.length) failed = true;
    const steps = marks.map(([name, at], i) => [name, Math.round((marks[i + 1]?.[1] ?? at) - at)]).slice(0, -1), total = Math.round(marks.at(-1)[1]);
    console.log(`${mode}, passage ${k + 1} : ${total} ms ; avant le script ${Math.round(marks[0][1])} ; ${steps.map(([n, ms]) => `${n} ${ms}`).join(' ; ')} ; ${Math.round(weight / 1000)} ko ; autre charge ${machine.autre_moyenne_pct} % ; barre : ${values.length} valeurs, page figée ${frozen} ms au plus${faults.length ? ` ; ÉCHEC : ${faults.join(', ')}` : ''}`);
    rows.set(mode, [...rows.get(mode) ?? [], total]);
    if (options.profil) {
      const { profile } = await cdp.send('Profiler.stop'), self = new Map(), by = new Map(profile.nodes.map((n) => [n.id, n]));
      profile.samples.forEach((id, i) => { const f = by.get(id).callFrame, key = `${f.functionName || '(anonyme)'} ${f.url.split('/').pop()}:${f.lineNumber}:${f.columnNumber}`; self.set(key, (self.get(key) ?? 0) + profile.timeDeltas[i] / 1000); });
      for (const [key, ms] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`  ${String(Math.round(ms)).padStart(6)} ms  ${key}`);
    }
  } finally { await session.close(); }
}
for (const [mode, totals] of rows) console.log(`${mode} : de ${Math.min(...totals)} à ${Math.max(...totals)} ms`);
await server?.close();
process.exit(failed ? 1 : 0);

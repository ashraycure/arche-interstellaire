// Capture les vues de développement du rendu (src/render/dev/views/), sans fenêtre, et donne leurs comptes.
//
//   node outils/vues-rendu.mjs --dossier <dossier> [--rendu webgpu|webgl2] [--vues a,b] [--qualite haut] [--taille 1280x720] [--cadence]
//   node outils/vues-rendu.mjs --dossier <dossier> --detail [--pieces propulsion,coque] [--distances 50m,contact] […]
//
// --detail : chaque pièce déclarée par les groupes (`closeUps`), à 45 km, 5 km, 50 m et au contact. --pieces les choisit, par groupe ou par
// nom, et suppose --detail. Les comptes vont aussi dans <dossier>/comptes-<rendu>.json. Code de sortie 1 si une pièce n'est pas dans son image.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArguments } from './banc/arguments.mjs';
import { parseResolution, screenshot } from './navigateur.mjs';
import { openPage } from './rendu/banc.mjs';

const { options } = parseArguments(process.argv.slice(2), { values: ['dossier', 'rendu', 'vues', 'qualite', 'taille', 'pieces', 'distances'], flags: ['cadence', 'detail'] });
if (!options.dossier && !options.cadence) throw new Error('donner --dossier : où écrire les images');
const size = parseResolution(options.taille ?? '1280x720'), mode = options.rendu ?? 'webgpu', { session, call, close } = await openPage({ ...size, uncapped: options.cadence });
let missing = 0;

async function captureViews() {
  for (const name of options.vues?.split(',') ?? await session.page.evaluate(() => window.__rendu.views)) {
    const counts = await call('showView', name);
    if (options.dossier) writeFileSync(join(options.dossier, `${name}-${mode}.png`), await screenshot(session, size));
    const pace = options.cadence ? await call('measure', name, 300) : null;
    console.log(`${name.padEnd(26)} ${String(counts.drawCalls).padStart(3)} appels, ${String(counts.triangles).padStart(8)} triangles${pace ? `, ${(1000 / pace.interval).toFixed(0)} images/s, page ${pace.work.toFixed(2)} ms, pire ${pace.worst.toFixed(1)} ms` : ''}`);
  }
}

async function captureDetails() {
  const all = await session.page.evaluate(() => window.__rendu.closeUps), asked = options.pieces?.split(',') ?? null, kept = options.distances?.split(',') ?? null, rows = [];
  for (const name of asked ?? []) if (!all.some((c) => c.name === name || c.group === name)) throw new Error(`ni groupe ni pièce : ${name} (connus : ${[...new Set(all.map((c) => c.group)), ...all.map((c) => c.name)].join(', ')})`);
  for (const { group, name, part, distances } of all) if (!asked || asked.includes(group) || asked.includes(name)) for (const distance of distances) {
    if (kept && !kept.includes(distance)) continue;
    const { shown, ...counts } = await call('showCloseUp', name, distance);
    if (options.dossier) writeFileSync(join(options.dossier, `${group}-${name}-${distance}-${mode}.png`), await screenshot(session, size));
    rows.push({ groupe: group, piece: name, distance, triangles: counts.triangles, appels: counts.drawCalls, programmes: counts.materials, exemplaires: counts.instances, visible: shown });
    // De 45 km, une pièce intérieure ou à portée n'a pas à être dans l'image.
    const absent = !shown && distance !== '45km';
    if (absent) missing++;
    console.log(`${group.padEnd(12)} ${name.padEnd(18)} ${distance.padEnd(8)} ${String(counts.triangles).padStart(8)} triangles, ${String(counts.drawCalls).padStart(3)} appels, ${String(counts.materials).padStart(2)} programmes, ${String(counts.instances).padStart(5)} exemplaires${absent ? `   ABSENTE : ${part}` : ''}`);
  }
  if (options.dossier) writeFileSync(join(options.dossier, `comptes-${mode}.json`), `${JSON.stringify(rows, null, 1)}\n`);
  const worst = (key) => rows.reduce((a, b) => (b[key] > a[key] ? b : a));
  if (rows.length) console.log(`Au pire : ${['triangles', 'appels', 'programmes'].map((key) => { const row = worst(key); return `${row[key]} ${key} (${row.piece}, ${row.distance})`; }).join(' ; ')}`);
}

try {
  if (options.dossier) mkdirSync(options.dossier, { recursive: true });
  console.log(`prête en ${Math.round(await call('open', { mode, quality: options.qualite ?? 'haut' }))} ms`, await session.page.evaluate(() => window.__rendu.info));
  if (options.detail || options.pieces) await captureDetails(); else await captureViews();
  for (const { type, text } of session.log) if (!['log', 'info', 'debug'].includes(type)) console.log(`[${type}] ${text.slice(0, 1500)}`);
} finally { await close(); }
if (missing) { console.error(`${missing} vue(s) où la pièce n'est pas dessinée`); process.exit(1); }

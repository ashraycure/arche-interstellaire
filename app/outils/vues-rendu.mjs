// Capture les vues de contrôle du rendu (src/render/dev/views.ts), sans fenêtre, et donne leurs comptes.
//
//   node outils/vues-rendu.mjs --dossier <dossier> [--rendu webgpu|webgl2] [--vues a,b] [--qualite haut] [--taille 1280x720] [--cadence]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArguments } from './banc/arguments.mjs';
import { parseResolution, screenshot } from './navigateur.mjs';
import { openPage } from './rendu/banc.mjs';

const { options } = parseArguments(process.argv.slice(2), { values: ['dossier', 'rendu', 'vues', 'qualite', 'taille'], flags: ['cadence'] });
if (!options.dossier && !options.cadence) throw new Error('donner --dossier : où écrire les images');
const size = parseResolution(options.taille ?? '1280x720'), mode = options.rendu ?? 'webgpu', { session, call, close } = await openPage({ ...size, uncapped: options.cadence });
try {
  if (options.dossier) mkdirSync(options.dossier, { recursive: true });
  console.log(`prête en ${Math.round(await call('open', { mode, quality: options.qualite ?? 'haut' }))} ms`, await session.page.evaluate(() => window.__rendu.info));
  for (const name of options.vues?.split(',') ?? await session.page.evaluate(() => window.__rendu.views)) {
    const counts = await call('showView', name);
    if (options.dossier) writeFileSync(join(options.dossier, `${name}-${mode}.png`), await screenshot(session, size));
    const pace = options.cadence ? await call('measure', name, 300) : null;
    console.log(`${name.padEnd(26)} ${String(counts.drawCalls).padStart(3)} appels, ${String(counts.triangles).padStart(8)} triangles${pace ? `, ${(1000 / pace.interval).toFixed(0)} images/s, page ${pace.work.toFixed(2)} ms, pire ${pace.worst.toFixed(1)} ms` : ''}`);
  }
  for (const { type, text } of session.log) if (!['log', 'info', 'debug'].includes(type)) console.log(`[${type}] ${text.slice(0, 1500)}`);
} finally { await close(); }

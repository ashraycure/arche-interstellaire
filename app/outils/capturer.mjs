// Une image par étape du parcours guidé, à relire : npm run capturer (l'application doit être construite : npm run build)
//
//   node outils/capturer.mjs [--etapes id,id] [--res 1920x1080] [--rendu webgpu|webgl2] [--langue fr|en] [--qualite haut]
//                            [--sans-interface] [--sortie dossier] [--adresse http://…]
//
// Sortie par défaut : app/captures/, hors dépôt. --adresse : une page déjà servie, au lieu de dist/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArguments } from './banc/arguments.mjs';
import { backendMismatch, checkAdapter, formatLog, isolateCanvas, openBrowser, openScene, parseResolution, pause, readInfo, screenshot } from './navigateur.mjs';
import { startServer } from './servir.mjs';

const { options } = parseArguments(process.argv.slice(2), { values: ['etapes', 'res', 'rendu', 'langue', 'qualite', 'sortie', 'adresse'], flags: ['sans-interface'] });
const resolution = parseResolution(options.res ?? '1920x1080'), folder = resolve(options.sortie ?? join(import.meta.dirname, '../captures'));
let server = null, session = null, failed = false;
try {
  if (!options.adresse) server = await startServer();
  const url = new URL(options.adresse ?? `${server.origin}/`);
  if (options.rendu) url.searchParams.set('rendu', options.rendu);
  session = await openBrowser({ ...resolution, language: options.langue === 'en' ? 'en-US' : 'fr-FR' });
  const { page } = session;
  await openScene(session, url.href);
  const info = await readInfo(page), mismatch = backendMismatch(options.rendu, info);
  if (mismatch) throw new Error(mismatch);
  if (info.mode === 'webgpu') await checkAdapter(page);
  if (options.qualite) await page.evaluate((level) => window.__arche.setQuality(level), options.qualite);
  const known = await page.evaluate(() => window.__arche.steps.map((s) => s.id)), asked = options.etapes?.split(',') ?? known;
  for (const id of asked) if (!known.includes(id)) throw new Error(`étape inconnue : ${id} (connues : ${known.join(', ')})`);
  mkdirSync(folder, { recursive: true });
  let canvas = null;
  for (const id of asked) {
    await page.evaluate((step) => window.__arche.showStep(step), id);
    if (options['sans-interface'] && !canvas) canvas = await isolateCanvas(page);
    await pause(150); // laisse le navigateur composer la page
    const file = `${String(known.indexOf(id) + 1).padStart(2, '0')}-${id}.png`;
    writeFileSync(join(folder, file), await screenshot(session, canvas ?? resolution));
    console.log(`  ${file}`);
  }
  console.log(`${asked.length} capture(s) en ${info.mode}, ${resolution.width}×${resolution.height}, dans ${options.sortie ?? 'app/captures/'}`);
} catch (error) {
  failed = true;
  console.error(`ERREUR : ${error.message}`);
} finally {
  const notable = session?.log.filter(({ type }) => !['log', 'info', 'debug', 'endGroup', 'startGroup'].includes(type)) ?? [];
  if (notable.length) { failed ||= notable.some(({ type }) => ['error', 'exception'].includes(type)); console.error(`console de la page :\n${formatLog(notable)}`); }
  await session?.close();
  await server?.close();
}
process.exit(failed ? 1 : 0);

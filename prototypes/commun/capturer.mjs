// Ouvre une page du comparatif dans le navigateur installé, attend qu'elle soit prête, enregistre le canevas.
//
//   node prototypes/commun/capturer.mjs <adresse> <fichier.png> [--attente ms] [--res LxH] [--delai s] [--interface] [--visible]
//
// --attente   pause entre « ready » et la capture, en millisecondes (300 par défaut)
// --res       résolution du tampon de dessin, ajoutée à l'adresse si elle n'y est pas (1920x1080 par défaut)
// --delai     attente maximale du chargement, en secondes (120 par défaut)
// --interface garde le compteur et l'aide dans l'image, au lieu du canevas seul
// --visible   ouvre une vraie fenêtre ; par défaut rien ne s'affiche à l'écran
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArguments } from './arguments.mjs';
import { backendMismatch, checkAdapter, formatLog, isolateCanvas, openBrowser, openScene, parseResolution, pause, readInfo, screenshot } from './navigateur.mjs';

const USAGE = 'usage : node prototypes/commun/capturer.mjs <adresse> <fichier.png> [--attente ms] [--res LxH] [--delai s] [--interface] [--visible]';

async function main() {
  const { options, positional } = parseArguments(process.argv.slice(2), { values: ['attente', 'res', 'delai'], flags: ['interface', 'visible'] });
  if (positional.length !== 2) throw new Error(USAGE);
  const [address, file] = positional;
  const url = new URL(address);
  if (options.res) url.searchParams.set('res', options.res);
  else if (!url.searchParams.has('res')) url.searchParams.set('res', '1920x1080');
  const resolution = parseResolution(url.searchParams.get('res'));

  const session = await openBrowser({ ...resolution, visible: options.visible });
  let failed = false;
  try {
    const { readyAt } = await openScene(session, url.href, { timeout: Number(options.delai ?? 120) * 1000 });
    await pause(Number(options.attente ?? 300));
    if (url.searchParams.get('backend') === 'webgpu') await checkAdapter(session.page);
    const info = await readInfo(session.page);
    const canvas = options.interface ? null : await isolateCanvas(session.page);
    if (!options.interface && !canvas) throw new Error('aucun canevas dans la page');
    await pause(200);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, await screenshot(session, canvas ?? resolution));
    console.log(`capture enregistrée : ${file} (prête en ${(readyAt / 1000).toFixed(1)} s)`);
    console.log(JSON.stringify(info, null, 2));
    const mismatch = backendMismatch(url.searchParams.get('backend'), info);
    if (mismatch) { console.error(`ERREUR : ${mismatch}`); failed = true; }
    if (canvas && (canvas.width !== resolution.width || canvas.height !== resolution.height)) {
      console.error(`ATTENTION : canevas de ${canvas.width}x${canvas.height}, demandé ${resolution.width}x${resolution.height}`);
    }
    const notable = session.log.filter(({ type }) => !['log', 'info', 'debug'].includes(type));
    if (notable.length) console.error(`console de la page (avertissements et erreurs) :\n${formatLog(notable)}`);
  } catch (error) {
    failed = true;
    console.error(`ERREUR : ${error.message}`);
    console.error(session.log.length ? `console de la page :\n${formatLog(session.log)}` : 'console de la page : vide');
  } finally {
    await session.close();
  }
  return failed ? 1 : 0;
}

main().then((code) => process.exit(code), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });

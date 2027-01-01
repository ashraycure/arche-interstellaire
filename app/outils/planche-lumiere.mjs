// Planche des partis de lumière du dehors : les mêmes vues de l'arche sous chaque parti de representation/lumiere.yaml, sans fenêtre.
//
//   node outils/planche-lumiere.mjs --dossier <dossier> [--rendu webgpu|webgl2] [--partis oeil_nu,relais] [--vues coque-50m,profil-allume] [--taille 1600x900]
//
// Un seul afficheur : on passe d'un parti à l'autre sans rien compiler, et le nombre de programmes le vérifie. Fichiers : <vue>__<parti>.png.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArguments } from './banc/arguments.mjs';
import { parseResolution, screenshot } from './navigateur.mjs';
import { openPage } from './rendu/banc.mjs';

const VIEWS = ['profil-vol-libre', 'profil-allume', 'corolle-trois-quarts-allume', 'proue-glace-vol-libre', 'coque-5km-vol-libre'];
const EVE = ['profil-depart', 'profil-depart-allume', 'corolle-trois-quarts-depart', 'proue-glace-depart', 'coque-5km-depart'];
/** Le Soleil réel ne montre l'arche qu'au Départ. */
const viewsFor = (scheme) => (scheme === 'soleil' ? [...EVE, 'profil-vol-libre'] : ['oeil_nu', 'relais', 'relais_relief'].includes(scheme) ? [...VIEWS, 'profil-depart', 'coque-5km-depart'] : VIEWS);

const { options } = parseArguments(process.argv.slice(2), { values: ['dossier', 'rendu', 'partis', 'vues', 'taille'], flags: [] });
if (!options.dossier) throw new Error('donner --dossier : où écrire les images');
const size = parseResolution(options.taille ?? '1600x900'), { session, call, close } = await openPage(size);
try {
  mkdirSync(options.dossier, { recursive: true });
  const schemes = options.partis?.split(',') ?? await call('lightings');
  await call('open', { mode: options.rendu ?? 'webgpu', lighting: 'relais', ...size });
  const programs = await session.page.evaluate(() => window.__rendu.programs());
  for (const scheme of schemes) {
    await call('setLighting', scheme);
    for (const view of options.vues?.split(',') ?? viewsFor(scheme)) {
      const { triangles, drawCalls } = await call('showView', view);
      writeFileSync(join(options.dossier, `${view}__${scheme}.png`), await screenshot(session, size));
      console.log(`${scheme.padEnd(12)} ${view.padEnd(30)} ${drawCalls} appels, ${triangles} triangles`);
    }
  }
  console.log(`programmes compilés en changeant de parti : ${await session.page.evaluate(() => window.__rendu.programs()) - programs}`);
  for (const { type, text } of session.log) if (!['log', 'info', 'debug'].includes(type)) console.log(`[${type}] ${text.slice(0, 1500)}`);
} finally { await close(); }

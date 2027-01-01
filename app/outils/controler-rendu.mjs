// Contrôles chiffrés du rendu, dans les deux modes, sans fenêtre : ce que l'écran montre contre les formules de référence du modèle.
//
//   npm run controler-rendu [-- --groupes corps,propulsion] [--rendu webgl2|webgpu] [--sans-images]
//                           [--panne corps|profil|air|bourrelets|secteur|moteurs|cables|croisement|voiles|cadrage|decoupe|couture|avant|tons|portee|fondu|suiveuse|grain|etoiles|ombre-soleil|lueur|ciel-devant|reflet|alveoles|caillebotis|torons|glace|segments|caissons|enroulement|stries]
//
// Code de sortie 1 si un contrôle dépasse sa limite. --panne introduit une faute volontaire : le contrôle concerné doit alors échouer.
// Surfaces de mesure : plaques blanches et mates, posées là où la référence est connue exactement, et pièces réelles de l'arche.
// Les contrôles eux-mêmes : rendu/controles/, un fichier par groupe de pièces.
import { parseArguments } from './banc/arguments.mjs';
import { screenshot } from './navigateur.mjs';
import { MODES, openPage } from './rendu/banc.mjs';
import { context, failures, report } from './rendu/controles/commun.mjs';
import { GROUPES } from './rendu/controles/index.mjs';

/** Part des pixels qui diffèrent de plus de 8 niveaux entre les deux modes. */
const MODE_LIMIT = 0.0005;
/** Vue où l'ombre portée se voit. */
const ROUND_TRIP = 'sol-silhouette';

/** Part des pixels dont une composante diffère de plus de 8 niveaux, et pire écart : comparés dans la page, qui sait lire un PNG. */
const compare = (page, a, b) => page.evaluate(async (first, second) => {
  const pixels = async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), c = new OffscreenCanvas(image.width, image.height).getContext('2d');
    c.drawImage(image, 0, 0);
    return c.getImageData(0, 0, image.width, image.height).data;
  };
  const [p, q] = [await pixels(first), await pixels(second)];
  let count = 0, worst = 0;
  for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d > 8) count++; if (d > worst) worst = d; }
  return { part: count / (p.length / 4), count, worst };
}, a.toString('base64'), b.toString('base64'));

async function main() {
  const { options } = parseArguments(process.argv.slice(2), { values: ['rendu', 'panne', 'groupes'], flags: ['sans-images'] }), fault = options.panne ?? null;
  const names = options.groupes?.split(',') ?? Object.keys(GROUPES), views = [...new Set(names.flatMap((name) => { if (!GROUPES[name]) throw new Error(`groupe inconnu : ${name} (connus : ${Object.keys(GROUPES).join(', ')})`); return GROUPES[name].vues; }))];
  const modes = options.rendu ? [options.rendu] : MODES, { session, call, close } = await openPage();
  try {
    for (const mode of modes) {
      context.mode = mode;
      console.log(mode);
      for (const name of names) await GROUPES[name].controler({ call, mode, fault });
    }
    if (!options['sans-images'] && modes.length === 2) {
      const shots = {};
      for (const mode of modes) {
        context.mode = mode;
        await call('open', { mode, fault });
        shots[mode] = {};
        const shoot = async (view) => { await call('showView', view); return screenshot(session, { width: 1280, height: 720 }); };
        for (const view of new Set([...views, ROUND_TRIP])) shots[mode][view] = await shoot(view);
        // Aller et retour de qualité et de taille : l'image doit revenir à l'identique, ombres comprises.
        console.log(mode);
        for (const level of ['bas', 'moyen']) { await call('setQuality', level); await shoot(ROUND_TRIP); }
        await call('resize', 900, 500); await shoot(ROUND_TRIP);
        await call('resize', 1280, 720); await call('setQuality', 'haut');
        const { part, worst } = await compare(session.page, shots[mode][ROUND_TRIP], await shoot(ROUND_TRIP));
        report('même image après un aller et retour de qualité et de taille', part, 0, ` ; pire écart ${worst}`);
      }
      context.mode = 'les deux modes';
      console.log(`${context.mode}, part des pixels qui diffèrent de plus de 8/255`);
      for (const view of views) { const { part, count, worst } = await compare(session.page, shots.webgl2[view], shots.webgpu[view]); report(view, part, MODE_LIMIT, ` ; ${count} pixels, pire écart ${worst}`); }
    }
    const noise = session.log.filter(({ type }) => ['error', 'exception', 'réseau'].includes(type));
    context.mode = 'page';
    report('erreurs dans la console', noise.length, 0, noise.slice(0, 3).map(({ text }) => `\n    ${text.slice(0, 400)}`).join(''));
  } finally { await close(); }
  console.log(failures.length ? `\n${failures.length} contrôle(s) en échec :\n  ${failures.join('\n  ')}` : '\nTout est bon.');
  return failures.length ? 1 : 0;
}

main().then((code) => process.exit(code), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });

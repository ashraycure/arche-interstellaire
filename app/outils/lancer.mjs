// Menu de lancement : ce qu'il faut pour voir l'arche, la contrôler et la mesurer, sans connaître les commandes.
//
//   lancer.cmd, à la racine du dépôt (double-clic), ou : node app/outils/lancer.mjs [choix] [--sans-ouvrir]
//
// Sans choix, le menu s'affiche et revient après chaque action. Avec un choix (« lancer.cmd 4 »), l'action se fait seule et son code
// de sortie est rendu. --sans-ouvrir : n'ouvre pas le navigateur, l'adresse est seulement affichée.
// Ctrl+C arrête l'action en cours et ramène au menu.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';

const APP = resolve(import.meta.dirname, '..'), ROOT = resolve(APP, '..');
const VITE = resolve(APP, 'node_modules/vite/bin/vite.js');
const args = process.argv.slice(2), openBrowser = !args.includes('--sans-ouvrir'), direct = args.find((arg) => !arg.startsWith('--')) ?? null;

/** Lance un programme dans la même fenêtre et attend sa fin ; rend son code de sortie. `command` seul : une ligne de commande. */
function run(command, parameters = null, folder = APP) {
  return new Promise((done) => {
    const child = parameters ? spawn(command, parameters, { cwd: folder, stdio: 'inherit' }) : spawn(command, { cwd: folder, stdio: 'inherit', shell: true });
    child.on('error', (error) => { console.error(`impossible de lancer « ${command} » : ${error.message}`); done(1); });
    child.on('exit', (code) => done(code ?? 1));
  });
}
const node = (script, ...parameters) => run(process.execPath, [script, ...parameters]);
const build = () => node(VITE, 'build');

/** Lignes reçues quand la saisie ne vient pas d'un clavier (essais, enchaînement de commandes) : lues une à une, dans l'ordre. */
const piped = process.stdin.isTTY ? null : createInterface({ input: process.stdin })[Symbol.asyncIterator]();

/** Pose une question ; rend la réponse, ou null si la saisie est fermée (Ctrl+C, fin de l'entrée). */
async function ask(question) {
  if (piped) {
    process.stdout.write(question);
    const { value, done } = await piped.next();
    console.log(done ? '' : value);
    return done ? null : value.trim();
  }
  // Une saisie par question, refermée aussitôt : le clavier revient entier au programme lancé ensuite, Ctrl+C compris.
  return new Promise((done) => {
    const input = createInterface({ input: process.stdin, output: process.stdout });
    let answered = false;
    input.question(question, (answer) => { answered = true; input.close(); done(answer.trim()); });
    input.on('SIGINT', () => input.close());
    input.on('close', () => { if (!answered) done(null); });
  });
}

/** Ouvre une adresse dans le navigateur par défaut. */
function show(url) {
  console.log(`\n  ${url}\n`);
  if (!openBrowser) return;
  const [command, parameters] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  spawn(command, parameters, { stdio: 'ignore', detached: true }).on('error', () => console.log('Navigateur introuvable : ouvrir cette adresse à la main.')).unref();
}

/** Prépare les fichiers à publier (dist/), les sert comme le ferait un hébergement, et attend qu'on arrête. */
async function serveBuilt(query = '') {
  const code = await build();
  if (code) return code;
  const { startServer } = await import('./servir.mjs');
  const server = await startServer();
  show(`${server.origin}/${query}`);
  await ask('Entrée pour arrêter le serveur. ');
  await server.close();
  return 0;
}

async function checkDocumentation() {
  const tools = 'outils/documentation';
  for (const script of ['valider_registres.py', 'lier_documents.py', 'generer_vues.py', 'valider_documents.py']) {
    const code = await run(`python -X utf8 ${tools}/${script}`, null, ROOT);
    if (code) { console.log(`\nArrêt sur ${script}. Python 3.9 ou plus et PyYAML sont nécessaires : ${tools}/LISEZMOI.md.`); return code; }
  }
  return 0;
}

async function measure() {
  console.log('\nCampagne complète : 18 passages du parcours, près d\'une heure. Ne rien faire d\'autre sur la machine pendant ce temps.');
  if (direct === null && !/^o/i.test((await ask('Commencer ? (o/N) ')) ?? '')) return 0;
  return (await build()) || node('outils/mesurer.mjs');
}

const CHOICES = [
  { key: '1', label: 'Voir l\'arche', detail: 'pour regarder et travailler : se recharge quand un fichier change', action: () => node(VITE, ...(openBrowser ? ['--open'] : [])) },
  { key: '2', label: 'Essayer la version à publier', detail: 'la même arche, dans les fichiers tels qu\'ils iraient en ligne', action: () => serveBuilt() },
  { key: '3', label: 'Mesurer cette machine', detail: 'banc intégré, environ 3 minutes', action: () => serveBuilt('?banc=1') },
  { key: '4', label: 'Tout contrôler', detail: 'données, types, tests', action: () => run('npm test') },
  { key: '5', label: 'Contrôler le rendu', detail: 'sans fenêtre, deux modes', action: () => node('outils/controler-rendu.mjs') },
  { key: '6', label: 'Capturer le parcours', detail: 'une image par étape, dans app/captures/', action: async () => (await build()) || node('outils/capturer.mjs') },
  { key: '7', label: 'Mesurer la fluidité', detail: 'campagne complète, machine au repos', action: measure },
  { key: '8', label: 'Contrôler la documentation', detail: 'après un changement dans docs/arche/', action: checkDocumentation },
  { key: '9', label: 'Réinstaller les dépendances', detail: '', action: () => run('npm ci') },
];

/** Vérifie la version de Node et installe les dépendances si elles manquent. Rend false si l'on ne peut pas continuer. */
async function prepare() {
  const wanted = JSON.parse(readFileSync(resolve(APP, 'package.json'), 'utf8')).engines.node.replace(/[^\d.]/g, '').split('.').map(Number);
  const have = process.versions.node.split('.').map(Number);
  const lacking = wanted.findIndex((part, i) => have[i] !== part);
  if (lacking >= 0 && have[lacking] < wanted[lacking]) {
    console.error(`Node ${wanted.join('.')} ou plus récent est nécessaire ; cette machine a Node ${process.versions.node}. https://nodejs.org`);
    return false;
  }
  if (existsSync(VITE)) return true;
  console.log('Première utilisation : installation des dépendances.\n');
  return (await run('npm ci')) === 0;
}

async function perform(choice) {
  // Ctrl+C va aussi au programme lancé : on le laisse s'arrêter, puis on revient au menu.
  const ignore = () => {};
  process.on('SIGINT', ignore);
  try { return await choice.action(); } catch (error) { console.error(error.message); return 1; } finally { process.off('SIGINT', ignore); }
}

function printMenu() {
  const width = Math.max(...CHOICES.map((choice) => choice.label.length)) + 3;
  console.log('\nArche interstellaire : que voulez-vous faire ?\n');
  for (const { key, label, detail } of CHOICES) console.log(` ${key}  ${label.padEnd(width)}${detail}`);
  console.log(' 0  Quitter\n');
}

if (!(await prepare())) process.exit(1);
if (direct !== null) {
  const choice = CHOICES.find(({ key }) => key === direct);
  if (!choice) { console.error(`Choix inconnu : ${direct}. Choix possibles : ${CHOICES.map(({ key }) => key).join(', ')}.`); process.exit(1); }
  process.exit(await perform(choice));
}
for (;;) {
  printMenu();
  const answer = await ask('Votre choix [1] : ');
  if (answer === null || answer === '0' || /^q/i.test(answer)) break;
  const choice = CHOICES.find(({ key }) => key === (answer || '1'));
  if (!choice) { console.log(`Choix inconnu : ${answer}.`); continue; }
  const code = await perform(choice);
  console.log(code ? `\nTerminé avec une erreur (code ${code}).` : '\nTerminé.');
}
process.exit(0);

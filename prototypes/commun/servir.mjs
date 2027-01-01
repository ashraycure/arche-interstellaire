// Sert les prototypes construits et une page d'accueil qui ouvre chaque démonstration d'un clic.
//
//   node prototypes/commun/servir.mjs [--port 5180]
//
// Adresses : / (accueil), /<candidat>/ (prototypes/<candidat>/dist/), /commun/ (prototypes/commun/).
// Les textes sont envoyés en gzip, comme le ferait un hébergement statique. Écoute sur la machine locale seulement.
import { readFile, stat } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { BACKENDS, CANDIDATES, COMMON, PASSES, candidateFolder, isBuilt, pageQuery } from './catalogue.mjs';
import { passViews } from './vues.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.csv': 'text/csv; charset=utf-8',
  '.map': 'application/json', '.wgsl': 'text/plain; charset=utf-8', '.glsl': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.hdr': 'application/octet-stream', '.ktx2': 'image/ktx2',
};
const COMPRESSED = new Set(['.html', '.js', '.mjs', '.css', '.json', '.csv', '.wgsl', '.glsl', '.txt', '.md', '.wasm', '.svg', '.bin', '.glb']);
const compress = promisify(gzip);

/** Fichiers comprimés gardés en mémoire, pour que la compression ne compte pas dans les délais mesurés. */
const cache = new Map();

async function loadFile(path) {
  const { mtimeMs, size } = await stat(path);
  const key = `${mtimeMs}-${size}`;
  const known = cache.get(path);
  if (known?.key === key) return known;
  const raw = await readFile(path);
  const entry = { key, raw, zipped: COMPRESSED.has(extname(path)) ? await compress(raw) : null };
  cache.set(path, entry);
  return entry;
}

/** Lit et comprime d'avance tous les fichiers d'un candidat. */
export async function preload(candidate) {
  const folder = candidateFolder(candidate);
  for (const item of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (item.isFile()) await loadFile(join(item.parentPath, item.name));
  }
}

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function homePage() {
  const link = (candidate, pass, backend, extra, text) =>
    `<a href="/${candidate.id}/?${escapeHtml(pageQuery(pass, backend.id, extra))}">${escapeHtml(text)}</a>`;
  const cell = (candidate, pass, backend) => {
    const views = passViews(pass).map((view) => `<li>${link(candidate, pass, backend, { mode: 'vue', vue: view.id }, view.name)}</li>`).join('');
    return `<td><p class="main">${link(candidate, pass, backend, { mode: 'libre' }, 'Vol libre')} ${link(candidate, pass, backend, { mode: 'trajet' }, 'Trajet')}</p>
      ${views ? `<details><summary>Vues fixes</summary><ul>${views}</ul></details>` : ''}</td>`;
  };
  const section = (candidate) => `<section><h2>${escapeHtml(candidate.name)}</h2>${isBuilt(candidate.id)
    ? `<table><thead><tr><th>Scène</th>${BACKENDS.map((b) => `<th>${b.name}</th>`).join('')}</tr></thead><tbody>${
      PASSES.map((pass) => `<tr><th>${escapeHtml(pass.name)}</th>${BACKENDS.map((b) => cell(candidate, pass, b)).join('')}</tr>`).join('')}</tbody></table>`
    : `<p>Pas encore construit : <code>npm ci --prefix prototypes/${candidate.id}</code>, puis <code>npm run build --prefix prototypes/${candidate.id}</code>.</p>`}</section>`;
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Arche : comparatif des moteurs 3D</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 62rem; margin: 2rem auto; padding: 0 1rem; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; vertical-align: top; padding: .5rem .75rem; border-bottom: 1px solid #8886; }
  .main { margin: 0; } .main a { margin-right: 1rem; font-weight: 600; }
  ul { margin: .25rem 0; padding-left: 1.25rem; } summary { cursor: pointer; }
</style></head><body>
<h1>Arche : comparatif des moteurs 3D</h1>
<p>Arche conçue par Gilgamesh d'Uruk (alias Gilga). Prototypes jetables : les mêmes scènes, construites avec trois moteurs, sur deux modes de rendu.</p>
<p>Vol libre : ZQSD (ou WASD) pour avancer et se décaler, espace et C pour monter et descendre, glisser la souris pour regarder, molette pour régler la vitesse, Maj pour accélérer. Trajet : vol rejoué à l'identique, celui des mesures. Le retour du navigateur ramène ici.</p>
${CANDIDATES.map(section).join('\n')}
</body></html>`;
}

/** Chemin du fichier demandé, ou null s'il sort des dossiers servis. */
function resolveFile(pathname) {
  const [, first, ...rest] = pathname.split('/');
  let root;
  try { root = first === 'commun' ? COMMON : candidateFolder(first); } catch { return null; }
  const path = resolve(root, rest.join('/') || 'index.html');
  return path.startsWith(root + sep) ? path : null;
}

async function respond(request, response) {
  const send = (status, headers, body) => {
    response.writeHead(status, { 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body), ...headers });
    response.end(request.method === 'HEAD' ? undefined : body);
  };
  const html = { 'Content-Type': TYPES['.html'] };
  const text = { 'Content-Type': TYPES['.txt'] };
  if (!['GET', 'HEAD'].includes(request.method)) return send(405, text, 'méthode refusée');
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); } catch { return send(400, text, 'adresse illisible'); }
  if (pathname === '/') return send(200, html, homePage());
  if (pathname === '/favicon.ico') return send(204, {}, '');
  if (/^\/[a-z0-9-]+$/.test(pathname)) return send(302, { Location: `${pathname}/` }, '');
  const path = resolveFile(pathname);
  if (!path) return send(404, text, 'introuvable');
  try {
    const { raw, zipped } = await loadFile(path);
    const headers = { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' };
    if (zipped && /\bgzip\b/.test(request.headers['accept-encoding'] ?? '')) return send(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }, zipped);
    return send(200, headers, raw);
  } catch (error) {
    return ['ENOENT', 'EISDIR', 'EPERM'].includes(error.code) ? send(404, text, 'introuvable') : send(500, text, 'erreur de lecture');
  }
}

/** Démarre le serveur ; port 0 : choisi par le système. Rend { origin, close }. */
export async function startServer(port = 0) {
  const server = createServer((request, response) => {
    respond(request, response).catch((error) => { console.error(`serveur : ${error.message}`); response.destroy(); });
  });
  await new Promise((ok, ko) => { server.once('error', ko); server.listen(port, '127.0.0.1', ok); });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((done) => { server.close(done); server.closeAllConnections(); }),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { parseArguments } = await import('./arguments.mjs');
  try {
    const { options } = parseArguments(process.argv.slice(2), { values: ['port'] });
    const { origin } = await startServer(Number(options.port ?? 5180));
    console.log(`Démonstrations : ${origin}/   (Ctrl+C pour arrêter)`);
  } catch (error) {
    console.error(`ERREUR : ${error.code === 'EADDRINUSE' ? 'port déjà pris, en choisir un autre avec --port' : error.message}`);
    process.exit(1);
  }
}

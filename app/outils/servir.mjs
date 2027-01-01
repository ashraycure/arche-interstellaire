// Sert l'application construite (dist/), comme le ferait un hébergement statique : textes envoyés en gzip.
//
//   npm run build, puis node outils/servir.mjs [--port 5180] [--dossier dist]
//
// Écoute sur la machine locale seulement. Porté de prototypes/commun/servir.mjs, même interface : startServer(port) → { origin, close }.
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

/** Dossier servi par défaut : l'application construite. */
export const DIST = resolve(import.meta.dirname, '../dist');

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

/** Lit et comprime d'avance tous les fichiers du dossier. */
export async function preload(folder = DIST) {
  for (const item of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (item.isFile()) await loadFile(join(item.parentPath, item.name));
  }
}

/** Chemin du fichier demandé, ou null s'il sort du dossier servi. */
function resolveFile(folder, pathname) {
  const path = resolve(folder, `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`);
  return path.startsWith(folder + sep) ? path : null;
}

async function respond(folder, request, response) {
  const send = (status, headers, body) => {
    response.writeHead(status, { 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body), ...headers });
    response.end(request.method === 'HEAD' ? undefined : body);
  };
  const text = { 'Content-Type': TYPES['.txt'] };
  if (!['GET', 'HEAD'].includes(request.method)) return send(405, text, 'méthode refusée');
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); } catch { return send(400, text, 'adresse illisible'); }
  if (pathname === '/favicon.ico') return send(204, {}, '');
  const path = resolveFile(folder, pathname);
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

/** Démarre le serveur ; port 0 : choisi par le système. Lève une erreur si l'application n'est pas construite. Rend { origin, close }. */
export async function startServer(port = 0, folder = DIST) {
  if (!existsSync(join(folder, 'index.html'))) throw new Error('application pas encore construite : lancer « npm run build »');
  const server = createServer((request, response) => {
    respond(folder, request, response).catch((error) => { console.error(`serveur : ${error.message}`); response.destroy(); });
  });
  await new Promise((ok, ko) => { server.once('error', ko); server.listen(port, '127.0.0.1', ok); });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((done) => { server.close(done); server.closeAllConnections(); }),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { parseArguments } = await import('./banc/arguments.mjs');
  try {
    const { options } = parseArguments(process.argv.slice(2), { values: ['port', 'dossier'] });
    const { origin } = await startServer(Number(options.port ?? 5180), options.dossier ? resolve(options.dossier) : DIST);
    console.log(`Application : ${origin}/   (Ctrl+C pour arrêter)`);
  } catch (error) {
    console.error(`ERREUR : ${error.code === 'EADDRINUSE' ? 'port déjà pris, en choisir un autre avec --port' : error.message}`);
    process.exit(1);
  }
}

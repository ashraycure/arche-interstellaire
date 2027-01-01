import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const root = import.meta.dirname;
const sources = [resolve(root, 'contenu'), resolve(root, '../docs/arche')];

/** Recompile les données au lancement, à la construction, et dès qu'un fichier source change : corriger une valeur recharge l'arche. */
function compiledData(): Plugin {
  const compile = (): string | null => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [resolve(root, 'outils/compiler-donnees.mjs')], { encoding: 'utf8' });
    console.log(stdout.trim());
    return status === 0 ? null : stderr.trim();
  };
  return {
    name: 'arche-donnees',
    buildStart() {
      if (process.env['VITEST']) return;
      const problem = compile();
      if (problem) this.error(problem);
    },
    configureServer(server) {
      let timer: NodeJS.Timeout | undefined;
      server.watcher.add(sources);
      server.watcher.on('all', (_, path) => {
        const file = resolve(path);
        if (!/\.(yaml|csv)$/.test(file) || !sources.some((folder) => file.startsWith(folder))) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          const problem = compile();
          if (problem) { console.error(problem); server.ws.send({ type: 'error', err: { message: problem, stack: '' } }); } else server.ws.send({ type: 'full-reload' });
        }, 100);
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [compiledData()],
  // Le cœur du moteur tient en un fichier d'environ 1 Mo, 260 ko une fois compressé : le couper n'allégerait rien.
  build: { target: 'es2023', chunkSizeWarningLimit: 1200 },
});

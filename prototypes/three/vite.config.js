import { defineConfig } from 'vite';

// Le socle commun est hors du dossier du paquet : le serveur de développement doit pouvoir le lire.
export default defineConfig({
  base: './',
  server: { port: 5171, strictPort: true, fs: { allow: ['..'] } },
  build: { target: 'esnext', chunkSizeWarningLimit: 4000, assetsInlineLimit: 0 },
});

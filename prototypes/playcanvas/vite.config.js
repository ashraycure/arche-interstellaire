import { defineConfig } from 'vite';

// Le socle commun est hors du paquet : on autorise sa lecture par le serveur de développement.
export default defineConfig({
  base: './',
  server: { port: 5173, strictPort: true, fs: { allow: ['..'] } },
  preview: { port: 5173, strictPort: true },
  build: { target: 'esnext', chunkSizeWarningLimit: 4000 },
});

import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // « fs.allow » ouvre le dossier du socle commun au serveur de développement.
  server: { port: 5172, strictPort: true, open: false, fs: { allow: ['..'] } },
  preview: { port: 5172, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
});

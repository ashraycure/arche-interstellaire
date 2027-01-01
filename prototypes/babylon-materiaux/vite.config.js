import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // Une seule copie du moteur, y compris pour les fichiers repris de ../babylon/src.
  resolve: { dedupe: ['@babylonjs/core'] },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
});

import { defineConfig } from 'vitest/config';

// Les contrôles tournent sous node, sur les données déjà compilées (npm test compile d'abord).
export default defineConfig({ test: { include: ['tests/**/*.test.ts'], environment: 'node' } });

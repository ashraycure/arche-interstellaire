import { defineConfig } from 'vitest/config';

// Les contrôles tournent sous node, sur les données déjà compilées (npm test compile d'abord).
// Délai unique, large exprès : il n'est là que pour arrêter un contrôle qui ne finirait pas. Une machine occupée à autre chose ne doit pas faire
// échouer un contrôle qui prend quelques secondes ; la durée normale est dans LISEZMOI.md.
const PATIENCE = 600000;
export default defineConfig({ test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: PATIENCE, hookTimeout: PATIENCE } });

import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  test: {
    include: ['src/**/*.test.{ts,js}'],
    exclude: ['e2e/**', 'node_modules/**'],
    // Einige Tests sprechen die echte API an (z. B. 40 Runden im gemischten Modus); auf GitHub-Runnern dauert das länger als 5 s.
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      reporter: ['text-summary', 'lcov', 'json-summary'],
      // Coverage-Ratsche (K1): Untergrenzen = gemessener Stand (abgerundet, alle src/**/*.ts, ohne .svelte); nur anheben, nie senken.
      thresholds: { statements: 61, branches: 59, functions: 60, lines: 61 },
    },
  },
});

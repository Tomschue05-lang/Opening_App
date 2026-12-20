import { defineConfig } from '@playwright/test';

// Eigener Port, nie 8000 (dort läuft die Vorschau des Nutzers).
const PORT = Number(process.env.E2E_PORT ?? 8147);
if (PORT === 8000) throw new Error('E2E darf nicht auf Port 8000 laufen');

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    launchOptions: { args: ['--mute-audio'] },
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', headless: true } }],
  webServer: {
    command: `node frontend/e2e/ensure-dist.mjs && uv run trainer --no-browser --port ${PORT}`,
    cwd: '..',
    url: `http://127.0.0.1:${PORT}/api/openings`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});

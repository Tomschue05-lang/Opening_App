import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from '@playwright/test';

// Eigener Port, nie 8000 (dort läuft die Vorschau des Nutzers).
const PORT = Number(process.env.E2E_PORT ?? 8147);
if (PORT === 8000) throw new Error('E2E darf nicht auf Port 8000 laufen');
// CI: Server läuft schon, dann nur gegen diese URL testen (kein eigener webServer).
const EXTERNAL = process.env.E2E_BASE_URL;

// Testserver bekommt frische Temp-Ordner und kein Netz: echte data/ und Cache bleiben unberührt.
const TMP = EXTERNAL ? '' : mkdtempSync(join(tmpdir(), 'opening-trainer-e2e-'));

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: EXTERNAL ?? `http://127.0.0.1:${PORT}`,
    trace: process.env.CI ? 'retain-on-failure' : 'off',
    screenshot: process.env.CI ? 'only-on-failure' : 'off',
    launchOptions: { args: ['--mute-audio'] },
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', headless: true } }],
  webServer: EXTERNAL
    ? undefined
    : {
        command: `node frontend/e2e/ensure-dist.mjs && uv run trainer --no-browser --port ${PORT}`,
        cwd: '..',
        url: `http://127.0.0.1:${PORT}/api/openings`,
        env: {
          OPENING_TRAINER_DATA: join(TMP, 'daten'),
          OPENING_TRAINER_CACHE: join(TMP, 'cache'),
          OPENING_TRAINER_OFFLINE: '1',
        },
        reuseExistingServer: false,
        timeout: 120_000,
      },
});

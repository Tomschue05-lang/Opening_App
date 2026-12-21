import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from '@playwright/test';

// Server-Modus (M2b): eigener Server mit Konten, eigener Port, frischer Temp-Ordner. Nie Port 8000.
const PORT = Number(process.env.E2E_SERVER_PORT ?? 8148);
if (PORT === 8000) throw new Error('E2E darf nicht auf Port 8000 laufen');
const TMP = mkdtempSync(join(tmpdir(), 'opening-trainer-e2e-server-'));
// Der Server-Modus verlangt https (Secure-Cookie, öffentliche https-URL): selbstsigniertes Zertifikat nur für diesen Lauf.
const KEY = join(TMP, 'key.pem');
const CERT = join(TMP, 'cert.pem');
// eslint-disable-next-line sonarjs/no-os-command-from-path -- openssl aus dem PATH, nur im Test-Setup
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', KEY, '-out', CERT, '-days', '1',
  '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1'], { stdio: 'ignore' });

export default defineConfig({
  testDir: './e2e-server',
  timeout: 60_000,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-server' }]] : 'list',
  use: {
    baseURL: `https://localhost:${PORT}`,
    ignoreHTTPSErrors: true,
    trace: process.env.CI ? 'retain-on-failure' : 'off',
    launchOptions: { args: ['--mute-audio'] },
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', headless: true } }],
  webServer: {
    command: `node frontend/e2e/ensure-dist.mjs && uv run uvicorn opening_trainer.app:create_app --factory --host 127.0.0.1 --port ${PORT} --ssl-keyfile ${KEY} --ssl-certfile ${CERT} --log-level warning`,
    cwd: '..',
    url: `https://localhost:${PORT}/healthz`,
    ignoreHTTPSErrors: true,
    env: {
      OPENING_TRAINER_DATA: join(TMP, 'daten'),
      OPENING_TRAINER_CACHE: join(TMP, 'cache'),
      OPENING_TRAINER_OFFLINE: '1',
      OPENING_TRAINER_MODE: 'server',
      OPENING_TRAINER_REGISTRATION: 'open',
      OPENING_TRAINER_PUBLIC_BASE_URL: `https://localhost:${PORT}`,
      OPENING_TRAINER_SECRET: 'e2e-server-secret-nur-fuer-tests-0123456789',
      TRAINER_ALLOWED_HOSTS: 'localhost',
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});

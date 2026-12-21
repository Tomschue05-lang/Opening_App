import { test, expect, type Page } from '@playwright/test';

// Server-Modus: registrieren → abmelden → falsches Passwort → anmelden → geschützte Seite → überall abmelden.
const PORT = Number(process.env.E2E_SERVER_PORT ?? 8148);
const EMAIL = 'e2e@example.org';
const PW = 'richtig-langes-passwort';

// Aus der Seite heraus, damit das Cookie (Secure) wie im Browser mitgeschickt wird.
const status = (page: Page) => page.evaluate(() => fetch('/api/openings').then((r) => r.status));

test('Konto: Registrieren, Anmelden, Überall abmelden', async ({ page, browser }) => {
  // geschützt: ohne Sitzung 401, Oberfläche zeigt die Anmeldung
  await page.goto('/');
  expect(await status(page)).toBe(401);
  await expect(page.getByRole('heading', { name: 'Anmelden' })).toBeVisible();

  // registrieren (meldet direkt an)
  await page.getByRole('radio', { name: 'Registrieren' }).click();
  await page.getByLabel('E-Mail').fill(EMAIL);
  await page.getByLabel('Passwort', { exact: true }).fill(PW);
  await page.getByRole('button', { name: 'Konto erstellen' }).click();
  await expect(page.getByRole('button', { name: 'Konto', exact: true })).toBeVisible();
  expect(await status(page)).toBe(200);

  // abmelden
  await page.getByRole('button', { name: 'Konto', exact: true }).click();
  await page.getByRole('button', { name: 'Abmelden', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Anmelden' })).toBeVisible();
  expect(await status(page)).toBe(401);

  // falsches Passwort
  await page.getByRole('radio', { name: 'Anmelden' }).click();
  await page.getByLabel('E-Mail').fill(EMAIL);
  await page.getByLabel('Passwort', { exact: true }).fill('falsches-passwort-123');
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('E-Mail oder Passwort stimmt nicht');

  // anmelden, geschützte Seite
  await page.getByLabel('Passwort', { exact: true }).fill(PW);
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Konto', exact: true })).toBeVisible();
  await page.goto('/#/rating');
  await expect(page.getByRole('button', { name: 'Konto', exact: true })).toBeVisible();
  expect(await status(page)).toBe(200);

  // zweite Sitzung (anderes Gerät), dann überall abmelden: auch sie ist danach weg
  const other = (await browser.newContext({ ignoreHTTPSErrors: true })).request;
  const base = `https://localhost:${PORT}`;
  const r = await other.post(`${base}/api/auth/login`, { headers: { Origin: base }, data: { email: EMAIL, password: PW } });
  expect(r.status()).toBe(200);
  expect((await other.get(`${base}/api/auth/me`)).status()).toBe(200);
  await page.getByRole('button', { name: 'Konto', exact: true }).click();
  await page.getByRole('button', { name: 'Überall abmelden' }).click();
  await expect(page.getByRole('heading', { name: 'Anmelden' })).toBeVisible();
  expect(await status(page)).toBe(401);
  expect((await other.get(`${base}/api/auth/me`)).status()).toBe(401);
});

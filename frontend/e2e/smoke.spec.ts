import { test, expect, type Page } from '@playwright/test';
import { Chess } from 'chess.js';

// Meldungen, die keine App-Fehler sind (jeweils begründet):
const HARMLOS: RegExp[] = [
  /favicon/i, // Browser fragt ein Favicon an, das nicht jede Route ausliefert
];

function beobachte(page: Page) {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !HARMLOS.some((r) => r.test(m.text()))) fehler.push(`console: ${m.text()}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 500) fehler.push(`http ${r.status()}: ${r.url()}`);
  });
  return fehler;
}

async function ersteVariation(page: Page) {
  const r = await page.request.get('/api/openings/pirc');
  expect(r.ok()).toBeTruthy();
  return (await r.json()) as {
    variations: {
      id: string;
      side: 'w' | 'b';
      moves: { uci: string; color: 'w' | 'b'; alternatives: { uci: string; verdict: string }[] }[];
    }[];
  };
}

test.describe('Routen ohne Konsolenfehler', () => {
  const routen = [
    '#/',
    '#/z/e4',
    '#/liste',
    '#/o/pirc',
    '#/o/pirc/uebersicht',
    '#/mixed',
    '#/mixed/pirc',
    '#/play',
    '#/rating',
    '#/review', // alte Adresse leitet zu Perfektionieren
    '#/perfect/pirc',
    '#/insights',
    '#/insights/o/w/Pirc%20Defense',
    '#/analyse',
  ];
  for (const route of routen) {
    test(route, async ({ page }) => {
      const fehler = beobachte(page);
      await page.goto('/' + route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);
      await expect(page.locator('body')).not.toBeEmpty();
      expect(fehler).toEqual([]);
    });
  }

  test('Analyse mit unbekannter Kennung zeigt den Hinweis (404 erwartet)', async ({ page }) => {
    await page.goto('/#/analyse/chesscom%3Aunbekannt');
    await expect(page.getByRole('heading', { name: 'Partie nicht geladen' })).toBeVisible();
  });

  test('Variation (erste aus pirc)', async ({ page }) => {
    const fehler = beobachte(page);
    const o = await ersteVariation(page);
    await page.goto(`/#/o/pirc/v/${o.variations[0].id}`);
    await page.waitForSelector('cg-board');
    await page.waitForTimeout(500);
    expect(fehler).toEqual([]);
  });
});

test.describe('Repertoire-Baum', () => {
  /** Klick auf ein Feld des Baum-Bretts (Weiß unten) */
  async function klick(page: Page, sq: string) {
    const box = (await page.locator('[data-board]').boundingBox())!;
    const s = box.width / 8;
    await page.mouse.click(box.x + (sq.charCodeAt(0) - 97 + 0.5) * s, box.y + (8 - Number(sq[1]) + 0.5) * s);
  }

  test('Klick auf das Zielfeld geht direkt in den Zug, zurück geht es mit der Zurück-Taste', async ({ page }) => {
    const fehler = beobachte(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: 'Erster Zug' })).toBeVisible();
    await page.waitForTimeout(600); // Auftritt abwarten: Das Brett steht erst dann an seinem Platz
    await klick(page, 'e4');
    await expect(page).toHaveURL(/#\/z\/e4$/);
    await page.waitForTimeout(600);
    await klick(page, 'c5');
    await expect(page).toHaveURL(/#\/o\/sicilian$/);
    await page.goBack();
    await expect(page).toHaveURL(/#\/z\/e4$/);
    await expect(page.locator('[data-card]').first()).toBeVisible();
    expect(fehler).toEqual([]);
  });

  test('am Opening endet der Baum: Liste der Variationen, ein Klick startet das Training', async ({ page }) => {
    const fehler = beobachte(page);
    const o = await ersteVariation(page);
    await page.goto('/#/o/pirc');
    const zeilen = page.getByRole('region', { name: 'Variationen' }).getByRole('listitem');
    await expect(zeilen).toHaveCount(o.variations.length);
    await zeilen.first().getByRole('link').first().click();
    await expect(page).toHaveURL(/#\/o\/pirc\/v\//);
    await page.waitForSelector('cg-board piece');
    await expect(page.getByRole('link', { name: 'Pirc Defense' })).toHaveAttribute('href', '#/o/pirc');
    expect(fehler).toEqual([]);
  });

  test('Suche springt zum Opening', async ({ page }) => {
    await page.goto('/#/');
    await page.getByRole('searchbox').fill('caro');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/o\/caro-kann/);
  });
});

test('alte Adresse #/partien landet auf Insights', async ({ page }) => {
  await page.goto('/#/partien');
  await expect(page).toHaveURL(/#\/insights/);
});

/** Mittelpunkt eines Feldes (z. B. "e2") in Seitenkoordinaten, berücksichtigt die Brettdrehung. */
async function feld(page: Page, sq: string) {
  const box = (await page.locator('cg-board').boundingBox())!;
  const schwarzUnten = await page
    .locator('.cg-wrap')
    .first()
    .evaluate((el) => el.classList.contains('orientation-black'));
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  const s = box.width / 8;
  const x = schwarzUnten ? 7 - f : f;
  const y = schwarzUnten ? r : 7 - r;
  return { x: box.x + (x + 0.5) * s, y: box.y + (y + 0.5) * s };
}

async function zieh(page: Page, uci: string) {
  const a = await feld(page, uci.slice(0, 2));
  const b = await feld(page, uci.slice(2, 4));
  await page.mouse.click(a.x, a.y);
  await page.mouse.click(b.x, b.y);
}

test.describe('Training', () => {
  test('3 richtige Züge und ein falscher Zug', async ({ page }) => {
    const fehler = beobachte(page);
    const o = await ersteVariation(page);
    const v = o.variations[0];
    await page.goto(`/#/o/pirc/v/${v.id}`);
    await page.waitForSelector('cg-board piece');
    await page.waitForTimeout(1500);
    const meine = v.moves.map((m, i) => ({ ...m, i })).filter((m) => m.color === v.side);
    for (const m of meine.slice(0, 3)) {
      await zieh(page, m.uci);
      await expect(page.locator('.coach.good, .coach.done').first()).toBeVisible({ timeout: 5000 });
      await page.waitForTimeout(1800); // Antwort des Gegners abwarten
    }
    // Falscher Zug: legaler Randbauernzug, der weder Linienzug noch bekannte Alternative an dieser Stelle ist
    const n = meine[3];
    expect(n).toBeTruthy();
    const brett = new Chess();
    for (const m of v.moves.slice(0, n.i)) brett.move({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), promotion: m.uci[4] });
    const bekannt = new Set([n.uci, ...n.alternatives.map((x) => x.uci)]);
    const schlecht = brett
      .moves({ verbose: true })
      .filter((z) => z.piece === 'p' && /^[ah]/.test(z.from))
      .map((z) => z.from + z.to)
      .find((u) => !bekannt.has(u));
    expect(schlecht, 'kein geeigneter Testzug gefunden').toBeTruthy();
    await zieh(page, schlecht!);
    await expect(page.locator('.coach.bad').first()).toBeVisible({ timeout: 5000 });
    expect(fehler).toEqual([]);
  });
});

test.describe('Handy 390x844', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const route of ['#/', '#/z/e4', '#/liste', '#/o/pirc', '#/insights']) {
    test(`kein waagerechtes Scrollen auf ${route}`, async ({ page }) => {
      await page.goto('/' + route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);
      const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
      expect(sw).toBeLessThanOrEqual(iw);
    });
  }
});

test('Design-Menü wechselt das Design und merkt es sich', async ({ page }) => {
  await page.goto('/#/');
  const design = () => page.evaluate(() => document.documentElement.dataset.theme);
  const waehle = async (name: string) => {
    await page.getByRole('button', { name: 'Design' }).click();
    await page.getByRole('menuitemradio', { name }).click();
  };
  await waehle('Neon');
  await expect.poll(design).toBe('neon');
  await page.reload();
  expect(await design()).toBe('neon');
  await waehle('Hell');
  await expect.poll(design).toBe('light');
});

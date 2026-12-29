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
  /** Klick auf ein Feld des Baum-Bretts; `schwarz`: Schwarz steht unten, `mal`: 2 für einen Doppelklick */
  async function klick(page: Page, sq: string, { schwarz = false, mal = 1 } = {}) {
    const box = (await page.locator('[data-board]').boundingBox())!;
    const s = box.width / 8;
    const [f, r] = [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];
    const [x, y] = schwarz ? [7 - f, r] : [f, 7 - r];
    await page.mouse.click(box.x + (x + 0.5) * s, box.y + (y + 0.5) * s, { clickCount: mal, delay: 20 });
  }

  test('Klick auf das Zielfeld geht direkt in den Zug, zurück geht es mit der Zurück-Taste', async ({ page }) => {
    const fehler = beobachte(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: 'Erster Zug' })).toBeVisible();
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

  test('beim Ziehen steht das Brett still, nur der Baum daneben wechselt', async ({ page }) => {
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: 'Erster Zug' })).toBeVisible();
    // Platz und Größe aller großen Bretter in jedem Bild mitschreiben
    await page.evaluate(() => {
      const plaetze = new Set<string>();
      Object.assign(window, { plaetze });
      const bild = () => {
        for (const b of document.querySelectorAll('[data-board]')) {
          const r = b.getBoundingClientRect();
          plaetze.add([r.x, r.y, r.width].map(Math.round).join(' '));
        }
        requestAnimationFrame(bild);
      };
      bild();
    });
    await klick(page, 'e4');
    await expect(page).toHaveURL(/#\/z\/e4$/);
    await page.waitForTimeout(500);
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-card].active')).toContainText('1.e4');
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => [...(window as unknown as { plaetze: Set<string> }).plaetze])).toHaveLength(1);
  });

  test('Klick auf das markierte Feld nimmt den Zug zurück, ein Doppelklick zählt einmal', async ({ page }) => {
    const fehler = beobachte(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: 'Erster Zug' })).toBeVisible();
    await page.waitForTimeout(600);
    await klick(page, 'd4', { mal: 2 });
    await page.waitForTimeout(700);
    await expect(page).toHaveURL(/#\/z\/d4$/);
    await klick(page, 'd4');
    await expect(page).toHaveURL(/#\/$/);
    // Die Karte, aus der man kommt, bleibt hervorgehoben
    await expect(page.locator('[data-card].active')).toContainText('1.d4');
    expect(fehler).toEqual([]);
  });

  test('Suche springt zum Opening', async ({ page }) => {
    await page.goto('/#/');
    await page.getByRole('searchbox').fill('caro');
    await expect(page.getByRole('option').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/o\/caro-kann/);
  });
});

test.describe('Opening-Seite', () => {
  /** Platz des Bretts und Stellung in jedem Bild mitschreiben */
  const mitschreiben = (page: Page) =>
    page.addInitScript(() => {
      const bilder: { x: number; y: number; w: number; figuren: string }[] = [];
      Object.assign(window, { bilder });
      const bild = () => {
        const brett = document.querySelector('.lesson-board .cg-wrap');
        if (brett) {
          const r = brett.getBoundingClientRect();
          const figuren = [...brett.querySelectorAll('piece')].map((p) => (p as HTMLElement).style.transform).join();
          bilder.push({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), figuren });
        }
        requestAnimationFrame(bild);
      };
      requestAnimationFrame(bild);
    });
  const bilder = (page: Page) =>
    page.evaluate(() => (window as unknown as { bilder: { x: number; y: number; w: number; figuren: string }[] }).bilder);

  test('Brett gleitet einmal von rechts herein, ohne Zoom, dann ziehen nur die Figuren', async ({ page }) => {
    const fehler = beobachte(page);
    await mitschreiben(page);
    await page.goto('/#/liste');
    await page.getByRole('link', { name: 'Caro-Kann Defense', exact: false }).first().click();
    await expect(page.locator('.lesson-stage[data-ready="true"]')).toBeVisible();
    await page.waitForTimeout(400);
    const alle = await bilder(page);
    const ziel = alle.at(-1)!;
    expect(new Set(alle.map((b) => b.w)).size).toBe(1);
    expect(new Set(alle.map((b) => b.y)).size).toBe(1);
    expect(alle[0].x).toBeGreaterThan(ziel.x + 200);
    // Nur nach links, nie zurück
    expect(alle.every((b, i) => !i || b.x <= alle[i - 1].x)).toBe(true);
    // Solange das Brett gleitet, steht die Grundstellung; erst danach ziehen die Figuren
    const angekommen = alle.findIndex((b) => b.x === ziel.x);
    expect(new Set(alle.slice(0, angekommen).map((b) => b.figuren)).size).toBe(1);
    expect(ziel.figuren).not.toBe(alle[0].figuren);
    expect(fehler).toEqual([]);
  });

  test('ohne Bewegung steht die Stellung sofort', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mitschreiben(page);
    await page.goto('/#/o/caro-kann');
    await expect(page.locator('.lesson-stage[data-ready="true"]')).toBeVisible();
    await page.waitForTimeout(500);
    const alle = await bilder(page);
    expect(new Set(alle.map((b) => b.x)).size).toBe(1);
  });

  test('Lernen und die übrigen Übungen sind erreichbar', async ({ page }) => {
    await page.goto('/#/o/pirc');
    await expect(page.getByRole('heading', { name: 'Pirc Defense' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Lernen', exact: true })).toHaveAttribute('href', '#/lernen/pirc');
    const mehr = page.getByRole('navigation', { name: 'Weitere Übungen' });
    await expect(mehr.getByRole('link', { name: 'Gemischt' })).toHaveAttribute('href', '#/mixed/pirc');
    await expect(mehr.getByRole('link', { name: 'Puzzles' })).toHaveAttribute('href', '#/puzzles/go/pirc');
    await expect(mehr.getByRole('link', { name: 'Konzepte' })).toHaveAttribute('href', '#/o/pirc/uebersicht');
    await expect(mehr.getByText('Schwachstellen')).toHaveCount(0);
    await mehr.getByRole('button', { name: 'Gegen Maia' }).click();
    await expect(page).toHaveURL(/#\/play$/);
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

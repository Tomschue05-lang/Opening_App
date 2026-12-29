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

test.describe('Liste', () => {
  const kachel = (page: Page, id: string) => page.locator(`a.card[href="#/o/${id}"]`);

  for (const alt of ['#/liste', '#/z/e4,e5']) {
    test(`alte Adresse ${alt} landet auf der Liste`, async ({ page }) => {
      const fehler = beobachte(page);
      await page.goto('/' + alt);
      await expect(page).toHaveURL(/#\/$/);
      await expect(page.locator('a.card').first()).toBeVisible();
      expect(fehler).toEqual([]);
    });
  }

  test('Kachel zeigt den Kapitelstand', async ({ page }) => {
    // Teil 4 ist die Partie und zählt nicht als Kapitel
    await page.addInitScript(() => {
      localStorage.setItem('opening-trainer-v2', JSON.stringify({ v: 2, lessons: { pirc: { parts: [0, 1, 4], lines: [] } } }));
    });
    await page.goto('/#/');
    await expect(kachel(page, 'pirc')).toContainText('2/4 Kapitel');
    await expect(kachel(page, 'caro-kann')).toContainText('0/4 Kapitel');
  });

  test('Suche findet ein Opening', async ({ page }) => {
    await page.goto('/#/');
    await page.getByRole('searchbox').fill('caro');
    await expect(kachel(page, 'caro-kann')).toBeVisible();
    await expect(kachel(page, 'pirc')).toHaveCount(0);
  });

  test('Suche findet eine Variation und führt zu ihrem Opening', async ({ page }) => {
    const r = await page.request.get('/api/openings');
    const { openings } = (await r.json()) as {
      openings: { id: string; name: string; titles: { title: string }[] }[];
    };
    // ein Titel aus Worten, der nicht schon im Namen des Openings steckt
    const o = openings.find((x) => x.id === 'pirc')!;
    const titel = o.titles.map((t) => t.title).find((t) => /^[A-Za-zÄÖÜäöüß -]{12,}$/.test(t) && !t.startsWith('Falle'))!;
    expect(titel, 'kein geeigneter Variationstitel gefunden').toBeTruthy();
    await page.goto('/#/');
    await page.getByRole('searchbox').fill(titel);
    await expect(kachel(page, o.id)).toContainText(titel);
    await kachel(page, o.id).click();
    await expect(page).toHaveURL(new RegExp(`#/o/${o.id}$`));
  });

  test('zurück aus einem Opening steht die Liste an derselben Stelle', async ({ page }) => {
    await page.goto('/#/');
    const letzte = page.locator('a.card').last();
    await letzte.scrollIntoViewIfNeeded();
    await letzte.click();
    await expect(page).toHaveURL(/#\/o\//);
    await page.goBack();
    await expect(page.locator('a.card').last()).toBeInViewport();
  });

  test('Filter Schwarz blendet Weiß-Openings aus', async ({ page }) => {
    await page.goto('/#/');
    await expect(kachel(page, 'italian')).toBeVisible();
    await page.getByRole('radio', { name: 'Schwarz' }).click();
    await expect(kachel(page, 'italian')).toHaveCount(0);
    await expect(kachel(page, 'pirc')).toBeVisible();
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
    await page.goto('/#/');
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

  test('beim Klick auf Lernen und zurück bleibt das Brett an seinem Platz', async ({ page }) => {
    await mitschreiben(page);
    await page.goto('/#/o/caro-kann');
    await expect(page.locator('.lesson-stage[data-ready="true"]')).toBeVisible();
    const vorher = (await bilder(page)).length;
    await page.getByRole('link', { name: 'Lernen', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Kapitel' })).toBeVisible();
    await page.waitForTimeout(400);
    await page.goBack();
    await expect(page.getByRole('link', { name: 'Lernen', exact: true })).toBeVisible();
    await page.waitForTimeout(600);
    const plaetze = (await bilder(page)).slice(vorher - 1).map((b) => `${b.x} ${b.y} ${b.w}`);
    expect([...new Set(plaetze)]).toHaveLength(1);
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
  for (const route of ['#/', '#/o/pirc', '#/insights']) {
    test(`kein waagerechtes Scrollen auf ${route}`, async ({ page }) => {
      await page.goto('/' + route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);
      const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
      expect(sw).toBeLessThanOrEqual(iw);
    });
  }
});

test('ohne eigene Wahl gilt Dunkel, auch wenn das System hell ist', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(20, 26, 23)');
  expect(await page.evaluate(() => localStorage.getItem('opening-trainer-theme'))).toBeNull();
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

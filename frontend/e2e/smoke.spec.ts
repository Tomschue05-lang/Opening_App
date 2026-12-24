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
    '#/liste/pirc',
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

  test('am Opening: Zeigt ein Pfeil auf das markierte Feld, geht es weiter, das andere nimmt zurück', async ({ page }) => {
    const schwarz = { schwarz: true };
    const anzahl = page.locator('header .sub');
    await page.goto('/#/o/caro-kann');
    await expect(page.getByRole('region', { name: 'Variationen' }).getByRole('listitem').first()).toBeVisible();
    await page.waitForTimeout(600);
    await klick(page, 'd4', schwarz); // 2.d4 d5: markiert sind d7 und d5, auf d5 schlägt 3.exd5
    await expect(anzahl).toContainText(' von ');
    const nachD4 = (await anzahl.textContent())!;
    await page.waitForTimeout(600);
    await klick(page, 'd5', schwarz); // 3.exd5 cxd5: markiert sind c6 und d5
    await expect(anzahl).not.toHaveText(nachD4);
    await expect(anzahl).toContainText(' von ');
    await page.waitForTimeout(600);
    await klick(page, 'c6', schwarz);
    await expect(anzahl).toHaveText(nachD4);
    await page.waitForTimeout(500);
    await klick(page, 'd7', schwarz);
    await expect(anzahl).not.toContainText(' von ');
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
    await expect(page.getByRole('option').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/o\/caro-kann/);
  });
});

test.describe('Liste', () => {
  /** Klick auf die Pirc-Kachel in #/liste: führt zur langen Liste der Variationen */
  async function oeffnePirc(page: Page) {
    await page.goto('/#/liste');
    await page.locator('a.card[href="#/liste/pirc"]').click();
    await expect(page).toHaveURL(/#\/liste\/pirc$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Pirc Defense' })).toBeVisible();
  }

  test('Klick auf die Kachel öffnet die lange Liste, ohne Baum', async ({ page }) => {
    const fehler = beobachte(page);
    const o = await ersteVariation(page);
    await oeffnePirc(page);
    await expect(page.getByRole('link', { name: 'Übersicht: Konzepte und Pläne' })).toHaveAttribute('href', '#/o/pirc/uebersicht');
    await expect(page.locator('li.var')).toHaveCount(o.variations.length);
    await expect(page.locator('[data-board], [data-card], [data-row]')).toHaveCount(0);
    expect(fehler).toEqual([]);
  });

  test('aus dem Training zurück bleibt man in der Liste, aus dem Baum im Baum', async ({ page }) => {
    const fehler = beobachte(page);
    const zurueck = page.getByTitle('Zurück zum Opening');
    const tab = page.getByRole('link', { name: 'Openings', exact: true });
    await oeffnePirc(page);
    await page.locator('li.var a.main').first().click();
    await expect(page).toHaveURL(/#\/o\/pirc\/v\//);
    await expect(zurueck).toHaveAttribute('href', '#/liste/pirc');

    // Die Ansicht übersteht ein Neuladen
    await page.reload();
    await expect(zurueck).toHaveAttribute('href', '#/liste/pirc');
    await expect(tab).toHaveAttribute('href', '#/liste');
    await zurueck.click();
    await expect(page).toHaveURL(/#\/liste\/pirc$/);
    await page.locator('li.var a.main').first().click();
    await expect(page).toHaveURL(/#\/o\/pirc\/v\//);
    await tab.click();
    await expect(page).toHaveURL(/#\/liste$/);

    await page.getByRole('link', { name: 'Baum', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Erster Zug' })).toBeVisible();
    await page.getByRole('searchbox').fill('pirc');
    await expect(page.getByRole('option').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/o\/pirc$/);
    await page.getByRole('region', { name: 'Variationen' }).getByRole('listitem').first().getByRole('link').first().click();
    await expect(page).toHaveURL(/#\/o\/pirc\/v\//);
    await expect(zurueck).toHaveAttribute('href', '#/o/pirc');
    await expect(tab).toHaveAttribute('href', '#/');
    expect(fehler).toEqual([]);
  });

  test('die Suche auf der Opening-Seite grenzt die Variationen ein', async ({ page }) => {
    const fehler = beobachte(page);
    await oeffnePirc(page);
    const suche = page.getByRole('searchbox', { name: 'Variationen suchen' });
    await suche.fill('Sf3');
    await expect(page.locator('li.var').first()).toBeVisible();
    await suche.fill('qqqxyz');
    await expect(page.getByText('Keine Variation passt')).toBeVisible();
    await expect(page.locator('li.var')).toHaveCount(0);
    expect(fehler).toEqual([]);
  });
});

test('zwei schnelle Schritte zurück: Die Seite passt zur Adresse', async ({ page }) => {
  await page.goto('/#/liste');
  await expect(page.locator('a.card').first()).toBeVisible();
  for (const [id, name] of [
    ['pirc', 'Pirc Defense'],
    ['larsen', 'Nimzo-Larsen Attack'],
  ]) {
    await page.evaluate((x) => (location.hash = `#/liste/${x}`), id);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute('data-vt'); // Überblendung ist fertig
  }
  await page.evaluate(async () => {
    history.back();
    await new Promise((weiter) => addEventListener('hashchange', weiter, { once: true }));
    history.back();
  });
  await expect(page).toHaveURL(/#\/liste$/);
  await expect(page.locator('a.card').first()).toBeVisible();
});

test.describe('Gemeistert', () => {
  /** IDs der Variationen je Opening */
  async function variationen(page: Page, ...openings: string[]) {
    const r = await page.request.get('/api/openings');
    expect(r.ok()).toBeTruthy();
    const alle = ((await r.json()) as { openings: { id: string; titles: { id: string }[] }[] }).openings;
    return openings.map((id) => {
      const ids = alle.find((o) => o.id === id)?.titles.map((t) => t.id) ?? [];
      expect(ids.length, `Variationen von ${id}`).toBeGreaterThan(0);
      return ids.map((v) => `${id}/${v}`);
    });
  }

  /** Lernstand vor dem Laden der Seite setzen: Diese Variationen („<opening>/<variation>“) sind gemeistert */
  async function meistere(page: Page, keys: string[]) {
    const rec = { stars: 3, plays: 1, perfect: '2026-12-01', weak: {} };
    const store = { v: 2, variations: Object.fromEntries(keys.map((k) => [k, rec])) };
    await page.addInitScript((s) => localStorage.setItem('opening-trainer-v2', s), JSON.stringify(store));
  }

  const GOLD = /(^|\s)gold(\s|$)/;

  test('eine Kachel ist erst golden, wenn alle Openings dahinter gemeistert sind; der Filter zählt mit', async ({ page }) => {
    const fehler = beobachte(page);
    const [larsen, english] = await variationen(page, 'larsen', 'english');
    await meistere(page, [...larsen, ...english]);
    await page.goto('/#/');
    const b3 = page.locator('[data-card="b3"]');
    const c4 = page.locator('[data-card="c4"]');
    await expect(b3).toHaveClass(GOLD);
    await expect(c4).toBeVisible();
    await expect(c4).not.toHaveClass(GOLD);
    await page.getByRole('radio', { name: 'Weiß' }).click();
    await expect(c4).toHaveClass(GOLD);
    expect(fehler).toEqual([]);
  });

  test('mit beiden English-Openings ist c4 auch ohne Filter golden', async ({ page }) => {
    const fehler = beobachte(page);
    const keys = await variationen(page, 'larsen', 'english', 'english-black');
    await meistere(page, keys.flat());
    await page.goto('/#/');
    await expect(page.locator('[data-card="c4"]')).toHaveClass(GOLD);
    expect(fehler).toEqual([]);
  });

  test('am Opening sind genau die gemeisterten Variationen golden', async ({ page }) => {
    const fehler = beobachte(page);
    const [larsen] = await variationen(page, 'larsen');
    const [offen, ...gemeistert] = larsen;
    await meistere(page, gemeistert);
    await page.goto('/#/o/larsen');
    await expect(page.locator('[data-row]')).toHaveCount(larsen.length);
    await expect(page.locator(`[data-row="${offen.split('/')[1]}"]`)).not.toHaveClass(GOLD);
    await expect(page.locator('[data-row].gold')).toHaveCount(gemeistert.length);
    expect(fehler).toEqual([]);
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
  for (const route of ['#/', '#/z/e4', '#/liste', '#/liste/pirc', '#/o/pirc', '#/insights']) {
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

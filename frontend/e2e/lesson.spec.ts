import { test, expect, type Page } from '@playwright/test';

// Lernseite (#/lernen/<id>): spielt wie ein Lernender. Was gezeigt wurde, merkt er sich je Stellung, sonst drückt er h.
// Er zieht erst, wenn er dran ist; Fragen beantwortet er mit zwei Klicks auf e4 (der erste ist falsch, der zweite beendet sie).

/** Mitte eines Felds; schwarz = Schwarz steht unten */
async function klick(page: Page, sq: string, schwarz: boolean) {
  const box = (await page.locator('.lesson-board .board').boundingBox())!;
  const s = box.width / 8;
  const x = sq.charCodeAt(0) - 97;
  const y = Number(sq[1]) - 1;
  await page.mouse.click(box.x + ((schwarz ? 7 - x : x) + 0.5) * s, box.y + ((schwarz ? y : 7 - y) + 0.5) * s);
}

const lies = (page: Page) =>
  page.evaluate(() => {
    // chessground entfernt unbenutzte Felder nicht, es versteckt sie
    const feld = (q: string) =>
      [...document.querySelectorAll<HTMLElement & { cgKey?: string }>(`.lesson-board square.${q}`)].find((e) => e.style.display !== 'none')
        ?.cgKey;
    return {
      stellung: [...document.querySelectorAll<HTMLElement & { cgKey?: string }>('.lesson-board piece:not(.fading, .ghost)')]
        .map((p) => p.cgKey + p.className.replace(/ (anim|dragging|selected)/g, ''))
        .sort()
        .join(),
      von: feld('cue-figure'),
      nach: feld('cue-target'),
      frage: !!document.querySelector('.lesson-board .asking'),
      knoepfe: [...document.querySelectorAll('.say button')].map((b) => b.textContent ?? ''),
    };
  });

/** Spielt, bis ein Knopf zu `ende` passt; liefert, wie oft Hilfe nötig war und wie viele Fragen kamen. */
async function lerne(page: Page, schwarz: boolean, ende = /^(Weiter:|Jetzt die Partie)/) {
  const wissen = new Map<string, [string, string]>();
  let hilfe = 0;
  let klicks = 0;
  await expect(async () => {
    const b = await lies(page);
    if (b.knoepfe.some((t) => ende.test(t))) return;
    const dran = b.knoepfe.includes('Zeig’s mir');
    if (b.frage) {
      klicks++;
      await klick(page, 'e4', schwarz);
    } else if (b.knoepfe.includes('Verstanden')) await page.keyboard.press('Enter');
    else if (dran || (b.von && b.nach)) {
      if (b.von && b.nach) wissen.set(b.stellung, [b.von, b.nach]);
      const zug = wissen.get(b.stellung);
      if (zug) for (const sq of zug) await klick(page, sq, schwarz);
      else {
        hilfe++;
        await page.keyboard.press('h');
      }
    }
    throw new Error('noch nicht fertig');
  }).toPass({ intervals: [120], timeout: 110_000 });
  return { hilfe, fragen: klicks / 2 };
}

const gelernt = (page: Page, id: string) =>
  page.evaluate((x) => JSON.parse(localStorage.getItem('opening-trainer-v2') ?? '{}').lessons?.[x], id);

test('Kapitel von Anfang bis Ende, der Stand übersteht das Neuladen', async ({ page }) => {
  test.setTimeout(130_000);
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.goto('/#/lernen/caro-kann');
  // Erster Aufruf nach dem Serverstart: Der Server liest dann erst alle Inhalte ein (in der CI 4,5 s)
  await expect(page.locator('.say strong')).toHaveText('Dieser Bauer bewacht gleich die Mitte', { timeout: 20_000 });
  expect(await lerne(page, true)).toEqual({ hilfe: 0, fragen: 1 });
  expect(await gelernt(page, 'caro-kann')).toEqual({ parts: [0], lines: [] });
  await page.reload();
  await expect(page.locator('nav [aria-current] b')).toHaveText('2');
  await expect(page.getByRole('img', { name: 'Gelernt' })).toHaveCount(1);
  expect(fehler).toEqual([]);
});

test('Alte Variation von Anfang bis Ende', async ({ page }) => {
  test.setTimeout(130_000);
  await page.addInitScript(() =>
    localStorage.setItem('opening-trainer-v2', JSON.stringify({ v: 2, lessons: { 'caro-kann': { parts: [0, 1, 2, 3], lines: [] } } })),
  );
  await page.goto('/#/lernen/caro-kann');
  await expect(page.locator('.say strong')).not.toBeEmpty();
  const gruppe = page.locator('details', { hasText: 'Seltene Antworten' });
  // Läuft von selbst mit, sobald Liste 2 extra.ts füllt
  test.skip(!(await gruppe.count()), 'extraLines liefert noch nichts (Z10)');
  await gruppe.locator('summary').click();
  await gruppe.locator('li button').first().click();
  await lerne(page, true);
  expect((await gelernt(page, 'caro-kann')).lines).toHaveLength(1);
});

test('Partie: nach der Eröffnung geht es frei weiter', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('opening-trainer-v2', JSON.stringify({ v: 2, lessons: { 'caro-kann': { parts: [0, 1, 2, 3], lines: [] } } })),
  );
  await page.goto('/#/lernen/caro-kann');
  await page.locator('nav li button', { hasText: 'Partie' }).click();
  await lerne(page, true, /^Was droht/);
  expect((await gelernt(page, 'caro-kann')).parts).toEqual([0, 1, 2, 3, 4]);
  await page.getByRole('button', { name: 'Was droht?' }).click();
  await expect(page.locator('.say strong')).toHaveText(/^(Diese Figur kann er schlagen|Gerade droht nichts|Dein König steht im Schach)$/);
});

test('Tastatur: Enter beginnt den gewählten Eintrag nicht neu, Esc führt zum Opening', async ({ page }) => {
  await page.goto('/#/lernen/caro-kann');
  await page.locator('nav li button').nth(1).click();
  await expect(page.locator('nav [aria-current] b')).toHaveText('2');
  await expect(page.locator('.say')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/o\/caro-kann$/);
});

for (const [breite, hoehe] of [
  [360, 640],
  [390, 844],
  [768, 1024],
  [1024, 700],
  [1920, 962],
])
  test(`Nichts läuft über bei ${breite} × ${hoehe}`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: hoehe });
    await page.goto('/#/lernen/caro-kann');
    await expect(page.locator('.lesson-board cg-board')).toBeVisible();
    const quer = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(await quer()).toBeLessThanOrEqual(0);
    const brett = (await page.locator('.lesson-board .board').boundingBox())!;
    expect(brett.x).toBeGreaterThanOrEqual(0);
    expect(brett.x + brett.width).toBeLessThanOrEqual(breite);
    if (breite >= 1024) expect(brett.y + brett.height).toBeLessThanOrEqual(hoehe);
  });

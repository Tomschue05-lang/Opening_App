import { describe, expect, it, test, vi } from 'vitest';
import { LessonRun, PARTIE, danach, eintraege, offen, runde, type Bild } from './lesson-run';
import { START } from './texts/start';
import { MORE } from './texts/more';
import type { ExtraLine, Lesson } from './types';

const CARO = START['caro-kann'];
const ALLE = Object.entries({ ...START, ...MORE });
const tick = () => new Promise<void>((ok) => queueMicrotask(ok));

/** Lektion mit schneller Uhr: Jede Pause ist sofort vorbei. */
function lauf(lesson: Lesson, o: { fertig?: (number | string)[]; extra?: ExtraLine[] } = {}) {
  const bilder: Bild[] = [],
    geschafft: (number | string)[] = [];
  const r = new LessonRun(lesson, o.extra ?? [], o.fertig ?? [], {
    zeige: (b) => bilder.push(b),
    fertig: (id) => geschafft.push(id),
    wecker: (f) => {
      queueMicrotask(f);
      return () => {};
    },
  });
  return { r, bilder, geschafft };
}
const knopf = (r: LessonRun, text: string) => r.bild.knoepfe.find((k) => k.text === text);
/** Spielt, bis wahr() stimmt: richtige Züge, richtige Antworten, „Verstanden“. */
async function spiele(
  r: LessonRun,
  wahr: () => boolean,
  zug = (z: { from: string; to: string; promotion?: string }) => r.ziehe(z.from, z.to, z.promotion),
) {
  for (let i = 0; i < 100_000; i++) {
    if (wahr()) return;
    const e = r.erwartet;
    if (e.zug) zug(e.zug);
    else if (e.frage) r.klick(e.frage);
    else knopf(r, 'Verstanden')?.tun();
    await tick();
  }
  throw new Error(`Bleibt stehen bei „${r.bild.satz}“`);
}

test('Runden: erst drei neue Züge, dann je zwei, am Ende der ganze Weg', () => {
  const eigene = [1, 3, 5, 7, 9, 11],
    kennt = new Set<number>(),
    folge = [];
  for (let i = 0; i < 4; i++) {
    const r = runde(eigene, (x) => kennt.has(x));
    r.neu.forEach((x) => kennt.add(x));
    folge.push([r.neu.length, r.bis]);
  }
  expect(folge).toEqual([
    [3, 5],
    [2, 9],
    [1, 11],
    [0, 11],
  ]);
});

describe('Liste', () => {
  const extra: ExtraLine[] = [
    { id: 'a', zu: 1, titel: 'A', zuege: '', weg: 'e4 c6', custom: false },
    { id: 'b', zu: null, titel: 'B', zuege: '', weg: 'e4 c6', custom: false },
    { id: 'c', zu: null, titel: 'C', zuege: '', weg: 'e4 c6', custom: true },
  ];
  const alle = eintraege(CARO, extra),
    sichtbar = (fertig: (number | string)[]) => alle.filter((e) => offen(e, new Set(fertig))).map((e) => e.id);
  it('Linien erscheinen, sobald ihr Kapitel sitzt, eigene immer', () => {
    expect(sichtbar([])).toEqual([0, 1, 2, 3, PARTIE, 'c']);
    expect(sichtbar([1])).toEqual([0, 1, 2, 3, PARTIE, 6, 9, 'a', 'c']);
    expect(sichtbar([0, 1, 2, 3])).toHaveLength(alle.length);
  });
  it('nach dem Kapitel kommt das nächste, dann die Partie, dann die häufigste offene Linie', () => {
    expect(danach(alle, new Set([0]), 0)).toBe(1);
    expect(danach(alle, new Set([0, 1, 2, 3]), 3)).toBe(PARTIE);
    expect(danach(alle, new Set([0, 1, 2, 3, PARTIE]), PARTIE)).toBe(5);
    expect(danach(alle, new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), 11)).toBe('a');
    expect(danach(alle, new Set(alle.map((e) => e.id)), 'c')).toBe(PARTIE);
  });
});

test.each(ALLE)('%s: Alle Kapitel und Linien lassen sich durchspielen', async (_, lesson) => {
  const { r, geschafft } = lauf(lesson);
  for (const e of r.alle.filter((x) => x.art !== 'partie')) {
    r.beginne(e.id);
    await spiele(r, () => geschafft.at(-1) === e.id);
    const w = e.teil.wege.at(-1)!.split(' ');
    expect(
      r.weg.map((x) => x.san),
      e.teil.titel,
    ).toEqual(w.filter((_, i) => i % 2 === (lesson.side === 'w' ? 0 : 1)));
    expect(
      r.bild.kette.every((g) => g.stand === 'da' && g.figur),
      e.teil.titel,
    ).toBe(true);
    expect(r.bild.satz).toBe(e.teil.merk);
  }
  expect(geschafft).toEqual([0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11]);
});

describe('Ablauf', () => {
  it('zeigt neue Züge mit Figur, Ziel und Pfeil und sagt erst am Ende des Häppchens „Verstanden“', async () => {
    const { r, bilder } = lauf(CARO);
    r.start();
    await spiele(r, () => !!knopf(r, 'Verstanden'));
    const gezeigt = bilder.filter((b) => b.vormachen && b.dran);
    expect(gezeigt.map((b) => `${b.figur}${b.ziel}`)).toEqual(['c7c6', 'd7d5', 'c6d5']);
    expect(gezeigt[0].satz).toBe('Dieser Bauer bewacht gleich die Mitte');
    expect(gezeigt[0].pfeile).toEqual([{ von: 'c7', nach: 'c6', art: 'hint' }]);
    expect(r.bild.zusatz).toBe('Gleich spielst du das allein.');
  });
  it('falscher Zug: Er bleibt stehen, die Folge kommt, danach steht wieder die alte Stellung', async () => {
    const { r } = lauf(CARO);
    r.start();
    // bis zum ersten Zug ohne Hilfe an Halbzug 5 (cxd5)
    await spiele(r, () => r.erwartet.zug?.san === 'cxd5' && !r.bild.vormachen);
    const vor = r.bild.fen;
    r.ziehe('d8', 'd5');
    expect(r.bild.fen).not.toBe(vor);
    expect(r.bild.satz).toBe('Deine Dame wird sofort gejagt');
    expect(r.erwartet.zug).toBeUndefined();
    await vi.waitFor(() => expect(knopf(r, 'Verstanden')).toBeTruthy());
    expect(r.bild.letzter).toEqual(['b1', 'c3']);
    knopf(r, 'Verstanden')!.tun();
    await tick();
    await tick();
    expect(r.bild.fen).toBe(vor);
    expect(r.bild.zusatz).toBe('Noch ein Versuch.');
    expect(r.bild.figur).toBeUndefined();
    // der zweite Fehler zeigt den Zug
    r.ziehe('g8', 'f6');
    await vi.waitFor(() => expect(knopf(r, 'Verstanden')).toBeTruthy());
    knopf(r, 'Verstanden')!.tun();
    await tick();
    await tick();
    expect([r.bild.figur, r.bild.ziel]).toEqual(['c6', 'd5']);
  });
  it('Hilfe zeigt den Zug, und er kommt danach noch einmal allein dran', async () => {
    const { r, bilder, geschafft } = lauf(CARO);
    r.start();
    await spiele(r, () => r.bild.satz === 'Jetzt alles allein');
    await spiele(r, () => !!r.erwartet.zug);
    expect(r.taste('h')).toBe(true);
    expect([r.bild.figur, r.bild.ziel]).toEqual(['c7', 'c6']);
    await spiele(r, () => geschafft.length > 0);
    expect(bilder.some((b) => b.satz === 'Noch einmal, gleich sitzt es')).toBe(true);
    expect(r.taste('h')).toBe(false);
  });
  it('Wer immer Hilfe braucht, kommt nach drei vollen Versuchen trotzdem weiter', async () => {
    const { r, geschafft, bilder } = lauf(CARO);
    r.start();
    await spiele(
      r,
      () => geschafft.length > 0,
      (z) => {
        r.taste('h');
        r.ziehe(z.from, z.to);
      },
    );
    expect(bilder.filter((b, i) => b.satz === 'Noch einmal, gleich sitzt es' && bilder[i - 1]?.satz !== b.satz)).toHaveLength(2);
  });
  it('Frage: falsches Feld wird rot, der zweite Versuch geht immer weiter', async () => {
    const { r } = lauf(CARO);
    r.start();
    await spiele(r, () => !!r.erwartet.frage);
    expect(r.bild).toMatchObject({ frage: true, dran: false, voraus: false, satz: 'Welche Figur greift sein Läufer an?' });
    r.klick('a1');
    expect(r.bild.falsch).toEqual(['a1']);
    r.klick('h1');
    await tick();
    expect(r.bild).toMatchObject({ frage: false, satz: 'Genau hier', gefahr: ['c6'], pfeile: [{ von: 'b5', nach: 'c6', art: 'threat' }] });
  });
  it('Abbruch: Der alte Ablauf ändert nichts mehr', async () => {
    const { r, bilder } = lauf(CARO);
    r.start();
    await spiele(r, () => !!r.erwartet.zug);
    r.beginne(1);
    r.stopp();
    const n = bilder.length;
    for (let i = 0; i < 50; i++) await tick();
    expect(bilder).toHaveLength(n);
    r.ziehe('c7', 'c6');
    expect(r.c.history()).not.toContain('c6');
  });
  it('Vertiefen zeigt nur, was neu ist', async () => {
    const { r, bilder, geschafft } = lauf(CARO, { fertig: [0, 1, 2, 3] });
    r.beginne(6);
    await spiele(r, () => geschafft.length > 0);
    const gezeigt = new Set(bilder.filter((b) => b.vormachen).map((b) => b.figur! + b.ziel!));
    expect([...gezeigt]).toEqual(['f5d3', 'e7e6', 'c6c5', 'b8c6']);
    expect(r.bild.zusatz).toBe('4 neue Züge in dieser Linie.');
  });
  it('Alte Variation: läuft ohne eigene Texte, mit berechneten Sätzen und dem Satz des Kapitels bei gleicher Stellung', async () => {
    const extra = [
      { id: 'g1', zu: 0, titel: 'Er bringt den Läufer', zuege: '', weg: 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6', custom: false },
    ];
    const { r, bilder, geschafft } = lauf(CARO, { extra });
    r.beginne('g1');
    await spiele(r, () => geschafft.includes('g1'));
    const saetze = bilder.filter((b) => b.vormachen && b.dran).map((b) => b.satz);
    expect(saetze).toContain('Dein Springer greift seinen Bauern an');
    expect(r.bild.satz).toBe('Diese Züge sitzen');
  });
});

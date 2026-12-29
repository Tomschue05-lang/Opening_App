import { Chess } from 'chess.js';
import { afterEach, beforeEach, describe, expect, it, test, vi } from 'vitest';
import { playApi } from '../play-api';
import { LessonRun, PARTIE, type Bild } from './lesson-run';
import { antwort, partie } from './opponent';
import { START } from './texts/start';
import type { ExtraLine, Lesson } from './types';

vi.mock('../play-api', () => ({ playApi: { warmup: vi.fn(), move: vi.fn() } }));
const maia = vi.mocked(playApi.move);
type Zug = Awaited<ReturnType<typeof playApi.move>>;
const zug = (uci: string | null): Zug => ({ uci, san: null, source: 'maia', win_prob: null });

const CARO = START['caro-kann'];
const ALLE = Object.entries(START);
const tick = () => new Promise<void>((ok) => queueMicrotask(ok));
const mitte = () => 0.5;
/** Zufall mit festem Anfang (Park und Miller). */
function wuerfel(n: number) {
  return () => {
    n = (n * 48271) % 2147483647;
    return n / 2147483647;
  };
}
const stellung = (weg: string) => {
  const c = new Chess();
  weg.split(' ').forEach((s) => c.move(s));
  return c;
};

beforeEach(() => {
  maia.mockReset().mockRejectedValue(new Error('Maia fehlt'));
});
afterEach(() => {
  vi.useRealTimers();
});

/** Partie mit schneller Uhr. */
function lauf(lesson: Lesson, o: { fertig?: (number | string)[]; extra?: ExtraLine[]; zufall?: () => number } = {}) {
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
  r.partie = (x) => partie(x, o.zufall ?? mitte);
  r.beginne(PARTIE);
  return { r, bilder, geschafft };
}
/** Spielt, bis wahr() stimmt: im Buch die richtigen Züge, danach die des Ersatzes. */
async function spiele(r: LessonRun, wahr: () => boolean, warte = tick) {
  const zufall = wuerfel(7);
  for (let i = 0; i < 100_000; i++) {
    if (wahr()) return;
    const z = r.erwartet.zug ?? (r.erwartet.frei ? antwort(r.c, zufall) : undefined);
    if (z) r.ziehe(z.from, z.to, z.promotion);
    await warte();
  }
  throw new Error(`Bleibt stehen bei „${r.bild.satz}“`);
}
const texte = (r: LessonRun) => r.bild.knoepfe.map((k) => k.text);
const druecke = (r: LessonRun, text: string) => r.bild.knoepfe.find((k) => k.text === text)!.tun();
const frei = (r: LessonRun) => () => r.erwartet.frei;
/** Eine Lektion, deren Partie genau diesem Weg folgt. */
const nur = (weg: string, side: 'w' | 'b' = 'b'): Lesson => ({ ...CARO, side, partie: [[1, weg]] });
const extra = (weg: string): ExtraLine => ({ id: 'x', zu: 0, titel: 'X', zuege: '', weg, custom: false });
const FREI = 'e4 c6 d4 d5 exd5 cxd5'; // Weiß ist dran, Halbzug 6

describe('Eröffnung', () => {
  test.each(ALLE)('%s: Der Gegner folgt einem Weg aus dem Buch', async (_, lesson) => {
    const { r, geschafft } = lauf(lesson, { zufall: wuerfel(lesson.partie.length + 1) });
    await spiele(r, () => geschafft.length > 0);
    expect(lesson.partie.map((x) => x[1])).toContain(r.c.history().join(' '));
    const n = Math.ceil((r.c.history().length - (lesson.side === 'b' ? 1 : 0)) / 2);
    expect(r.bild).toMatchObject({ satz: 'Ab hier spielst du frei', zusatz: `${n} von ${n} Zügen allein. Dein Plan: ${lesson.plan}.` });
  });

  it('wählt nach Häufigkeit und gelernte Wege doppelt so oft', async () => {
    const lesson: Lesson = {
      ...CARO,
      kapitel: [{ ...CARO.kapitel[0], wege: ['d4 d5'] }],
      partie: [
        [2, 'e4 c6'],
        [1, 'd4 d5'],
      ],
    };
    const erster = async (x: number, fertig: number[]) => {
      const { r } = lauf(lesson, { zufall: () => x, fertig });
      await spiele(r, () => !!r.erwartet.zug);
      return r.c.history()[0];
    };
    expect([await erster(0.6, []), await erster(0.7, [])]).toEqual(['e4', 'd4']); // 2 : 1
    expect([await erster(0.45, [0]), await erster(0.55, [0])]).toEqual(['e4', 'd4']); // 2 : 2
  });

  it('gelernte alte Variationen kommen vor, mit berechnetem Satz; nicht gelernte nie', async () => {
    const weg = 'e4 c6 Nc3 d5 Nf3 Bg4',
      o = { extra: [extra(weg)], zufall: () => 0.999 };
    const { r, geschafft } = lauf(nur(FREI), { ...o, fertig: ['x'] });
    await spiele(r, () => r.erwartet.zug?.san === 'Bg4');
    r.taste('h');
    expect(r.bild.satz).toBe('Dein Läufer zielt auf seinen Springer');
    await spiele(r, () => geschafft.length > 0);
    expect(r.c.history().join(' ')).toBe(weg);
    const ohne = lauf(nur(FREI), o);
    await spiele(ohne.r, () => ohne.geschafft.length > 0);
    expect(ohne.r.c.history().join(' ')).toBe(FREI);
  });

  it('Hilfe zählt nicht als allein', async () => {
    const { r, geschafft } = lauf(nur(FREI));
    await spiele(r, () => !!r.erwartet.zug);
    r.taste('h');
    await spiele(r, () => geschafft.length > 0);
    expect(r.bild.zusatz).toContain('2 von 3 Zügen allein.');
  });

  it('Endet das Buch mit seinem Zug, ist man sofort frei dran', async () => {
    const { r } = lauf(nur('e4 c6 d4'));
    await spiele(r, frei(r));
    expect(r.bild).toMatchObject({ satz: 'Ab hier spielst du frei', dran: true });
    expect(texte(r)).toEqual(['Was droht?', 'Neue Partie']);
  });

  it.each([
    ['b', 'Matt. Du hast gewonnen'],
    ['w', 'Er setzt dich matt'],
  ] as const)('Endet die Partie schon im Buch, kommt gleich das Ergebnis (%s)', async (side, satz) => {
    const { r, bilder, geschafft } = lauf(nur('f3 e5 g4 Qh4#', side));
    await spiele(r, () => texte(r).includes('Neue Partie'));
    expect(r.bild).toMatchObject({ satz, zusatz: '2 von 2 Zügen allein.', dran: false, voraus: false });
    expect(texte(r)).toEqual(['Neue Partie']);
    expect(bilder.some((b) => b.satz === 'Ab hier spielst du frei')).toBe(false);
    expect(geschafft).toEqual([PARTIE]);
  });
});

describe('Ganze Partie', () => {
  const ENDE = ['Er setzt dich matt', 'Matt. Du hast gewonnen', 'Unentschieden'];
  async function bisZumEnde(o: Parameters<typeof lauf>[1], warte = tick, lesson = CARO) {
    const l = lauf(lesson, o);
    await spiele(l.r, () => ENDE.includes(l.r.bild.satz), warte);
    expect(l.r.c.isGameOver()).toBe(true);
    expect(l.r.bild).toMatchObject({ dran: false, voraus: false });
    expect(l.geschafft).toEqual([PARTIE]);
    return l;
  }

  it('mit Maia: Ihr Zug kommt aufs Brett, sie wählt nur unter brauchbaren Zügen', async () => {
    const zufall = wuerfel(3),
      gewollt: string[] = [];
    maia.mockImplementation(async ({ restrict }) => {
      gewollt.push(restrict![Math.floor(zufall() * restrict!.length)]);
      return zug(gewollt.at(-1)!);
    });
    const { r } = await bisZumEnde({ zufall });
    const ihre = r.c
      .history({ verbose: true })
      .filter((m) => m.color === 'w')
      .slice(-gewollt.length);
    expect(gewollt.length).toBeGreaterThan(5);
    expect(ihre.map((m) => m.lan)).toEqual(gewollt);
    expect(maia.mock.calls[0][0]).toMatchObject({ elo: 1100, elo_self: 1100 });
  });
  it.each([
    ['meldet einen Fehler', () => Promise.reject(new Error('503'))],
    ['kennt keinen Zug', () => Promise.resolve(zug(null))],
    ['nennt einen unmöglichen Zug', () => Promise.resolve(zug('a1a8'))],
  ])('Maia %s: Der Ersatz spielt zu Ende', async (_, tut) => {
    maia.mockImplementation(tut);
    await bisZumEnde({ zufall: wuerfel(11), fertig: [0] });
    expect(maia).toHaveBeenCalled();
  });
  it('auch mit Weiß', async () => {
    await bisZumEnde({ zufall: wuerfel(5) }, tick, ALLE.find(([, l]) => l.side === 'w')![1]);
  });
  it('Maia antwortet nicht: Nach vier Sekunden zieht der Ersatz, bis zum Ende', async () => {
    vi.useFakeTimers();
    maia.mockReturnValue(new Promise(() => {}));
    const { r } = lauf(CARO);
    await spiele(r, () => maia.mock.calls.length > 0);
    const n = r.c.history().length;
    await vi.advanceTimersByTimeAsync(3999);
    expect(r.c.history()).toHaveLength(n);
    await vi.advanceTimersByTimeAsync(1);
    expect(r.c.history()).toHaveLength(n + 1);
    r.stopp();
    await bisZumEnde({ zufall: wuerfel(13) }, () => vi.advanceTimersByTimeAsync(4000).then(() => {}));
  });
  it('Am Ende geht es zur nächsten offenen Linie oder in eine neue Partie', async () => {
    const { r } = await bisZumEnde({ zufall: wuerfel(11), fertig: [0] });
    expect(texte(r)).toEqual(['Nächste Linie', 'Neue Partie', 'Zug zurück']);
    expect(r.bild.knoepfe[0].haupt).toBe(true);
    druecke(r, 'Nächste Linie');
    expect(r.alle.find((e) => e.id === r.aktuell)).toMatchObject({ art: 'tief', zu: 0 });
  });
  it('Patt ist unentschieden', async () => {
    // Sam Loyd: Patt nach zehn Zügen
    const weg = 'e3 a5 Qh5 Ra6 Qxa5 h5 h4 Rah6 Qxc7 f6 Qxd7+ Kf7 Qxb7 Qd3 Qxb8 Qh7 Qxc8 Kg6 Qe6';
    const { r } = await bisZumEnde({}, tick, nur(weg));
    expect(r.c.isStalemate()).toBe(true);
    expect(r.bild.satz).toBe('Unentschieden');
  });
});

describe('Zug des Gegners', () => {
  it('Der Ersatz nimmt das Matt und die freie Dame, wandelt in eine Dame um', () => {
    expect(antwort(stellung('f3 e5 g4'), mitte).san).toBe('Qh4#');
    expect(antwort(stellung('e4 e5 Nf3 Qg5'), mitte).san).toBe('Nxg5');
    expect(antwort(new Chess('8/P6k/8/8/8/8/8/K7 w - - 0 60'), mitte).san).toBe('a8=Q');
  });
  it('Maia darf nichts Großes verschenken, eine Leichtfigur schon', async () => {
    const { r } = lauf(nur('e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nc6 d3 e5', 'w'));
    await spiele(r, frei(r));
    r.ziehe('c1', 'd2');
    await spiele(r, () => maia.mock.calls.length > 0);
    const { restrict } = maia.mock.calls[0][0];
    expect(restrict).toEqual(expect.arrayContaining(['a5b6', 'c8h3']));
    for (const m of ['a5a2', 'a5c3']) expect(restrict).not.toContain(m);
  });
  it('Verschenkt jeder Zug etwas, bleibt trotzdem einer übrig', () => {
    expect(antwort(new Chess('6k1/8/Q7/8/8/8/6PP/4r2K w - - 0 40'), mitte).san).toBe('Qf1');
  });
});

describe('Was droht?', () => {
  async function frage(weg: string) {
    const { r } = lauf(nur(weg));
    await spiele(r, frei(r));
    druecke(r, 'Was droht?');
    return r;
  }
  it('zeigt die Figur und wer sie schlagen kann', async () => {
    const r = await frage('e4 d5 exd5 Qxd5 Nc3');
    expect(r.bild).toMatchObject({
      satz: 'Diese Figur kann er schlagen',
      zusatz: '',
      gefahr: ['d5'],
      pfeile: [{ von: 'c3', nach: 'd5', art: 'threat' }],
      dran: true,
    });
    expect(texte(r)).toEqual(['Was droht?', 'Neue Partie']);
  });
  it('sagt, wenn nichts droht', async () => {
    expect((await frage('e4 e5 d3')).bild).toMatchObject({ satz: 'Gerade droht nichts', gefahr: [], pfeile: [] });
  });
  it('nennt das Schach', async () => {
    expect((await frage('e4 e5 Qh5 Nc6 Qxf7+')).bild).toMatchObject({ satz: 'Dein König steht im Schach', gefahr: [], pfeile: [] });
  });
  it('meint auch dann seine Drohung, wenn er gerade überlegt', async () => {
    maia.mockReturnValue(new Promise(() => {}));
    const { r } = lauf(nur('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6 a3'));
    await spiele(r, frei(r));
    r.ziehe('f6', 'e4');
    await spiele(r, () => maia.mock.calls.length > 0);
    druecke(r, 'Was droht?');
    expect(r.bild).toMatchObject({ gefahr: ['e4'], pfeile: [{ von: 'd3', nach: 'e4', art: 'threat' }] });
    r.stopp();
  });
});

describe('Zug zurück und Abbruch', () => {
  /** Partie, in der man nach dem Buch einmal frei gezogen hat und Maia überlegt. */
  async function maiaUeberlegt() {
    let sag!: (z: Zug) => void;
    maia.mockReturnValueOnce(new Promise((ok) => (sag = ok)));
    const l = lauf(nur('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6 a3'));
    await spiele(l.r, frei(l.r));
    const vor = l.r.c.fen();
    l.r.ziehe('a7', 'a6');
    await spiele(l.r, () => maia.mock.calls.length > 0);
    for (let i = 0; i < 20; i++) await tick();
    return { ...l, vor, sag: () => sag(zug('b1c3')) };
  }
  const ruhig = async () => {
    for (let i = 0; i < 50; i++) await tick();
  };

  it('geht vor den eigenen letzten Zug zurück, mehrmals, bis zum Ende des Buchs', async () => {
    const { r } = lauf(nur(FREI + ' Bd3'));
    await spiele(r, frei(r));
    const fens = [r.c.fen()];
    expect(texte(r)).not.toContain('Zug zurück');
    for (let i = 0; i < 2; i++) {
      const m = antwort(r.c, mitte);
      r.ziehe(m.from, m.to);
      await spiele(r, frei(r));
      fens.push(r.c.fen());
    }
    for (const fen of [fens[1], fens[0]]) {
      druecke(r, 'Zug zurück');
      await spiele(r, frei(r));
      expect([r.bild.fen, r.c.fen()]).toEqual([fen, fen]);
      expect(r.bild).toMatchObject({ satz: 'Zurück. Was spielst du?', zusatz: '', dran: true, letzter: undefined });
    }
    expect(texte(r)).toEqual(['Was droht?', 'Neue Partie']);
    // und es geht weiter
    r.ziehe('b8', 'c6');
    await spiele(r, frei(r));
    expect(r.c.history()).toHaveLength(2);
  });
  it('geht auch nach dem Matt', async () => {
    const { r, geschafft } = lauf(nur('f3 e5 g4'));
    await spiele(r, frei(r));
    const vor = r.c.fen();
    r.ziehe('d8', 'h4');
    await spiele(r, () => r.bild.satz === 'Matt. Du hast gewonnen');
    druecke(r, 'Zug zurück');
    await spiele(r, frei(r));
    expect(r.c.fen()).toBe(vor);
    expect(geschafft).toEqual([PARTIE]);
  });
  it('geht auch, während Maia überlegt; ihr Zug kommt nicht mehr', async () => {
    const { r, vor, sag } = await maiaUeberlegt();
    druecke(r, 'Zug zurück');
    sag();
    await ruhig();
    expect(r.c.fen()).toBe(vor);
    expect(r.bild).toMatchObject({ fen: vor, dran: true });
  });
  it('stopp, während Maia überlegt: Es kommt kein Zug mehr', async () => {
    const { r, bilder, sag } = await maiaUeberlegt();
    const fen = r.c.fen(),
      n = bilder.length;
    r.stopp();
    sag();
    await ruhig();
    expect(r.c.fen()).toBe(fen);
    expect(bilder).toHaveLength(n);
  });
  it('Neue Partie, während Maia überlegt: beginnt von vorn und meldet sich erst wieder nach dem Buch', async () => {
    const { r, geschafft, sag } = await maiaUeberlegt();
    druecke(r, 'Neue Partie');
    sag();
    await spiele(r, () => geschafft.length > 1);
    expect(r.c.history()).toHaveLength(9);
    expect(geschafft).toEqual([PARTIE, PARTIE]);
  });
});

import type { Run } from './progress-core';
import { describe, expect, it } from 'vitest';
import {
  KEY_V1,
  KEY_V2,
  daysBetween,
  defaultStore,
  loadStore,
  migrate,
  plyLabel,
  recordRun,
  today,
  weakPlies,
  weakQueue,
  weakStart,
  relDay,
  latestPlayed,
  isStale,
  newRecord,
  dayPlus,
  nextStep,
  dueVariations,
  isDue,
  isNeverPlayed,
  normalize,
} from './progress-core';

describe('migrate', () => {
  it('übernimmt Sterne und Einstellungen', () => {
    const s = migrate({ stars: { 'pirc/g1': 3, 'pirc/g2': 1 }, bothSides: true, showEngine: false, sound: false });
    expect(s.v).toBe(2);
    expect(s.variations['pirc/g1']).toMatchObject({ stars: 3, plays: 0, step: 0, weak: {} });
    expect(s.variations['pirc/g2'].stars).toBe(1);
    expect(s.settings).toMatchObject({ bothSides: true, showEngine: false, sound: false });
  });
  it('verträgt leere und kaputte Eingaben', () => {
    expect(migrate(null)).toEqual(defaultStore());
    expect(migrate({ stars: { a: 'x', b: 0, c: 7 }, sound: 'ja' }).variations).toEqual({ c: expect.objectContaining({ stars: 3 }) });
  });
  it('loadStore: v1 wird übernommen und nicht verändert, v2 hat Vorrang', () => {
    const data: Record<string, string> = { [KEY_V1]: JSON.stringify({ stars: { 'x/y': 2 } }) };
    const st = { getItem: (k: string) => data[k] ?? null };
    expect(loadStore(st).variations['x/y'].stars).toBe(2);
    expect(data[KEY_V1]).toBe(JSON.stringify({ stars: { 'x/y': 2 } }));
    data[KEY_V2] = JSON.stringify({ ...defaultStore(), variations: { 'a/b': { stars: 1 } } });
    const s2 = loadStore(st);
    expect(s2.variations['a/b']).toMatchObject({ stars: 1, plays: 0, weak: {} });
    expect(s2.variations['x/y']).toBeUndefined();
    data[KEY_V2] = '{kaputt';
    expect(loadStore(st)).toEqual(defaultStore());
  });
});

describe('daysBetween', () => {
  it('zählt Kalendertage, nicht 24-Stunden-Blöcke (über Mitternacht)', () => {
    expect(daysBetween(new Date(2026, 11, 18, 23, 59), new Date(2026, 11, 19, 0, 1))).toBe(1);
    expect(daysBetween(new Date(2026, 11, 19, 0, 1), new Date(2026, 11, 19, 23, 59))).toBe(0);
    expect(daysBetween('2026-12-19', '2026-12-26')).toBe(7);
    expect(daysBetween('2026-12-26', '2026-12-19')).toBe(-7);
  });
  it('Sommerzeit: Umstellungstage haben 23 bzw. 25 Stunden, zählen aber einen Tag', () => {
    expect(daysBetween(new Date(2026, 2, 28, 12), new Date(2026, 2, 29, 12))).toBe(1); // Frühjahr (Europa)
    expect(daysBetween(new Date(2026, 9, 24, 12), new Date(2026, 9, 25, 12))).toBe(1); // Herbst
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
    expect(daysBetween(new Date(2026, 2, 28, 23, 30), new Date(2026, 2, 29, 23, 30))).toBe(1);
  });
  it('versteht ISO-Zeitpunkte (lokaler Tag)', () => {
    const a = new Date(2026, 11, 18, 23, 30).toISOString();
    const b = new Date(2026, 11, 19, 0, 30).toISOString();
    expect(daysBetween(a, b)).toBe(1);
    expect(daysBetween(a, '2026-12-18')).toBe(0);
  });
  it('today liefert den lokalen Tag', () => {
    expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(today(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
  });
});

describe('recordRun', () => {
  const now = new Date(2026, 11, 19, 10, 0);
  const run = { stars: 2, errors: 1, hints: 0, mode: 'train' as const, wrongPlies: [3] };
  it('legt Datensatz an und zählt', () => {
    const s = defaultStore();
    const r = recordRun(s, 'pirc/g1', run, now);
    expect(r).toMatchObject({ stars: 2, plays: 1, step: 1, lastPlayed: now.toISOString() });
    expect(r.weak[3]).toEqual({ n: 1, last: '2026-12-19' });
  });
  it('behält beste Sterne und summiert Schwachstellen', () => {
    const s = defaultStore();
    recordRun(s, 'k', { ...run, stars: 3 }, now);
    const r = recordRun(s, 'k', { ...run, stars: 1, wrongPlies: [3, 5] }, now);
    expect(r.stars).toBe(3);
    expect(r.plays).toBe(2);
    expect(r.weak[3].n).toBe(2);
    expect(r.weak[5].n).toBe(1);
  });
  it('perfect nur im Modus perfect ohne Fehler und Tipps', () => {
    const s = defaultStore();
    expect(recordRun(s, 'k', { ...run, mode: 'perfect' }, now).perfect).toBeUndefined();
    const r = recordRun(s, 'k', { stars: 3, errors: 0, hints: 0, mode: 'perfect', wrongPlies: [] }, now);
    expect(r.perfect).toBe('2026-12-19');
  });
  it('failed zählt keinen Durchgang, merkt aber die Schwachstelle', () => {
    const s = defaultStore();
    const r = recordRun(s, 'k', { ...run, mode: 'perfect', failed: true }, now);
    expect(r.plays).toBe(0);
    expect(r.stars).toBe(0);
    expect(r.perfect).toBeUndefined();
    expect(r.weak[3].n).toBe(1);
  });
});

describe('relDay', () => {
  const now = new Date(2026, 11, 19, 10, 0);
  const ago = (n: number, h = 23) => new Date(2026, 11, 19 - n, h, 30).toISOString();
  it('Tage, Wochen, Monate', () => {
    expect(relDay(undefined, now)).toBe('noch nie geübt');
    expect(relDay(ago(0, 1), now)).toBe('heute');
    expect(relDay(ago(1), now)).toBe('gestern');
    expect(relDay(ago(2), now)).toBe('vor 2 Tagen');
    expect(relDay(ago(13), now)).toBe('vor 13 Tagen');
    expect(relDay(ago(14), now)).toBe('vor 2 Wochen');
    expect(relDay(ago(59), now)).toBe('vor 8 Wochen');
    expect(relDay(ago(60), now)).toBe('vor 2 Monaten');
    expect(relDay(ago(200), now)).toBe('vor 6 Monaten');
  });
  it('Zukunft und Müll', () => {
    expect(relDay(new Date(2026, 11, 25).toISOString(), now)).toBe('heute');
    expect(relDay('kaputt', now)).toBe('noch nie geübt');
  });
  it('latestPlayed und isStale', () => {
    const s = defaultStore();
    s.variations['a/1'] = { ...newRecord(), lastPlayed: ago(30) };
    s.variations['a/2'] = { ...newRecord(), lastPlayed: ago(3) };
    s.variations['b/1'] = { ...newRecord(), lastPlayed: ago(1) };
    s.variations['a/3'] = newRecord();
    expect(latestPlayed(s, 'a/')).toBe(ago(3));
    expect(latestPlayed(s, 'c/')).toBeUndefined();
    expect(isStale(ago(14), now)).toBe(false);
    expect(isStale(ago(15), now)).toBe(true);
    expect(isStale(undefined, now)).toBe(false);
  });
});

describe('Schwachstellen (C4)', () => {
  const now = new Date(2026, 11, 19, 12);
  const run = (wrong: number[], right: number[] = []) => ({
    stars: 1,
    errors: wrong.length,
    hints: 0,
    mode: 'train' as const,
    wrongPlies: wrong,
    rightPlies: right,
  });

  it('zählt Fehler hoch und baut sie mit richtigen Zügen ab, bei 0 wird gelöscht', () => {
    const s = defaultStore();
    recordRun(s, 'a/b', run([4]), now);
    recordRun(s, 'a/b', run([4]), now);
    expect(s.variations['a/b'].weak[4].n).toBe(2);
    recordRun(s, 'a/b', run([], [4]), now);
    expect(s.variations['a/b'].weak[4].n).toBe(1);
    recordRun(s, 'a/b', run([], [4, 6]), now);
    expect(s.variations['a/b'].weak[4]).toBeUndefined();
    expect(s.variations['a/b'].weak[6]).toBeUndefined();
  });

  it('ein Fehler im selben Durchgang zählt nicht als gelöst', () => {
    const s = defaultStore();
    recordRun(s, 'a/b', run([4]), now);
    recordRun(s, 'a/b', run([4], [4]), now);
    expect(s.variations['a/b'].weak[4].n).toBe(2);
  });

  it('Abnahme: ein Fehler, nach zwei richtigen Durchgängen weg', () => {
    const s = defaultStore();
    recordRun(s, 'a/b', run([8]), now);
    recordRun(s, 'a/b', run([], [8]), now);
    expect(weakPlies(s.variations['a/b'])).toEqual([]);
  });

  it('sortiert häufigste zuerst und filtert Stellen hinter dem Linienende', () => {
    const s = defaultStore();
    recordRun(s, 'o/x', run([2, 4, 4, 30]), now);
    recordRun(s, 'o/x', run([4]), now);
    recordRun(s, 'o/y', run([6, 6, 6, 6]), now);
    expect(weakPlies(s.variations['o/x'])).toEqual([4, 2, 30]);
    const q = weakQueue(s, 'o', { x: 10, y: 10 });
    expect(q.map((i) => `${i.variation}${i.ply}`)).toEqual(['y6', 'x4', 'x2']);
  });

  it('Start und Beschriftung', () => {
    expect(weakStart(0)).toBe(0);
    expect(weakStart(10)).toBe(9);
    expect(plyLabel(10, 'Lc4')).toBe('6.Lc4');
    expect(plyLabel(17, 'Dd5')).toBe('9...Dd5');
  });
});

describe('verteilte Wiederholung', () => {
  const run = (o: Partial<Run> = {}): Run => ({ stars: 3, errors: 0, hints: 0, mode: 'train', wrongPlies: [], ...o });
  const day = new Date(2026, 0, 10, 12);
  it('Stufen: neu -> 1, fehlerfrei hoch, 1–2 gleich, mehr oder gescheitert zurück', () => {
    expect(nextStep(0, run())).toBe(1);
    expect(nextStep(1, run())).toBe(2);
    expect(nextStep(7, run())).toBe(7);
    expect(nextStep(3, run({ errors: 1, hints: 1 }))).toBe(3);
    expect(nextStep(3, run({ errors: 3 }))).toBe(1);
    expect(nextStep(4, run({ failed: true }))).toBe(1);
  });
  it('recordRun setzt step und due; erst nach 3 Tagen wieder fällig', () => {
    const s = defaultStore();
    recordRun(s, 'a/x', run(), day);
    expect(s.variations['a/x']).toMatchObject({ step: 1, due: '2026-01-11' });
    const d2 = new Date(2026, 0, 11, 9);
    expect(dueVariations(s, d2)).toEqual(['a/x']);
    recordRun(s, 'a/x', run({ mode: 'review' }), d2);
    expect(s.variations['a/x']).toMatchObject({ step: 2, due: '2026-01-14' });
    expect(dueVariations(s, new Date(2026, 0, 13, 23))).toEqual([]);
    expect(dueVariations(s, new Date(2026, 0, 14, 0, 5))).toEqual(['a/x']);
    expect(isDue(undefined)).toBe(false);
  });
  it('Fehler und Scheitern', () => {
    const s = defaultStore();
    recordRun(s, 'a/x', run(), day);
    recordRun(s, 'a/x', run({ errors: 2 }), day);
    expect(s.variations['a/x'].step).toBe(1);
    recordRun(s, 'a/x', run(), new Date(2026, 0, 11));
    recordRun(s, 'a/x', run(), new Date(2026, 0, 12));
    expect(s.variations['a/x'].step).toBe(3);
    recordRun(s, 'a/x', run({ mode: 'perfect', failed: true, errors: 1 }), day);
    expect(s.variations['a/x']).toMatchObject({ step: 1, due: '2026-01-11' });
  });
  it('Schwachstellen-Durchgang ändert den Plan nicht', () => {
    const s = defaultStore();
    recordRun(s, 'a/x', run(), day);
    recordRun(s, 'a/x', run({ mode: 'weak' }), day);
    expect(s.variations['a/x'].step).toBe(1);
  });
  it('Monatsgrenze und Sommerzeit', () => {
    expect(dayPlus(3, new Date(2026, 0, 30, 20))).toBe('2026-02-02');
    expect(dayPlus(120, new Date(2026, 11, 19))).toBe('2027-04-18');
    expect(dayPlus(1, new Date(2026, 2, 28, 23, 30))).toBe('2026-03-29'); // Umstellung in Europa
    expect(dayPlus(1, new Date(2026, 2, 29, 23, 30))).toBe('2026-03-30');
    expect(dayPlus(7, new Date(2026, 9, 24, 12))).toBe('2026-10-31');
  });
});

describe('isNeverPlayed', () => {
  it('erkennt nie geübte Linien', () => {
    const s = defaultStore();
    expect(isNeverPlayed(s, 'pirc', 'g1')).toBe(true);
    s.variations['pirc/g1'] = { ...newRecord(), plays: 1 };
    expect(isNeverPlayed(s, 'pirc', 'g1')).toBe(false);
    s.variations['pirc/g2'] = { ...newRecord(), stars: 2 };
    expect(isNeverPlayed(s, 'pirc', 'g2')).toBe(false);
    s.variations['pirc/g3'] = newRecord();
    expect(isNeverPlayed(s, 'pirc', 'g3')).toBe(true);
  });
});

describe('Robustheit (O2)', () => {
  it('normalize repariert kaputte Rating- und Variationseinträge', () => {
    const raw = {
      v: 2,
      rating: {
        overall: { rating: 'x', history: 5 },
        perOpening: { pirc: { rating: 1300 }, bad: 7, ok: { rating: 1250, games: 2, history: [{ date: 'd', rating: 1250 }, { nope: 1 }] } },
      },
      variations: {
        'a/b': { stars: 'viel', plays: -3, step: 99, weak: { '3': { n: 2, last: 'd' }, x: { n: 1 }, '4': { n: 'z' } } },
        'c/d': 5,
      },
    };
    const s = normalize(raw);
    expect(s.rating.overall).toEqual({ rating: 1200, games: 0, history: [] });
    expect(s.rating.perOpening.pirc.history).toEqual([]);
    expect(s.rating.perOpening.bad.rating).toBe(1200);
    expect(s.rating.perOpening.ok.history).toEqual([{ date: 'd', rating: 1250 }]);
    expect(s.variations['a/b']).toMatchObject({ stars: 0, plays: 0, step: 7, weak: { 3: { n: 2, last: 'd' } } });
    expect(Object.keys(s.variations['a/b'].weak)).toEqual(['3']);
    expect(s.variations['c/d']).toMatchObject({ stars: 0, step: 0, weak: {} });
  });

  it('höchstens ein Stufenaufstieg pro Linie und Tag', () => {
    const s = defaultStore();
    const now = new Date(2026, 0, 10, 9);
    const run = { stars: 3, errors: 0, hints: 0, mode: 'review' as const, wrongPlies: [] };
    recordRun(s, 'a/b', run, now);
    recordRun(s, 'a/b', run, now);
    expect(s.variations['a/b'].step).toBe(1);
    recordRun(s, 'a/b', run, new Date(2026, 0, 11));
    expect(s.variations['a/b'].step).toBe(2);
    recordRun(s, 'a/b', run, new Date(2026, 0, 11, 20));
    expect(s.variations['a/b'].step).toBe(2);
  });
});

describe('Opening-Puzzles im Store', () => {
  it('Standardwerte, auch für alte Stände ohne Felder und aus v1', () => {
    const empty = { stats: {}, best: 0, streak: 0, today: { day: '', n: 0, ok: 0 } };
    for (const s of [defaultStore(), normalize({ v: 2 }), migrate({ stars: {} })]) {
      expect(s.puzzles).toEqual(empty);
      expect(s.settings.puzzleSelection).toEqual([]);
    }
  });
  it('normalize verwirft kaputte Einträge', () => {
    const s = normalize({
      v: 2,
      settings: { puzzleSelection: ['pirc', 7, null] },
      puzzles: {
        stats: { a: { n: 3, ok: 9, last: '2026-12-01', again: 'ja' }, b: 5, c: { n: 0, last: 'd' }, d: { n: 1 } },
        streak: 4,
        best: 'x',
        today: { day: '2026-12-21', n: 2, ok: -1 },
      },
    });
    expect(s.settings.puzzleSelection).toEqual(['pirc']);
    expect(s.puzzles).toEqual({
      stats: { a: { n: 3, ok: 3, last: '2026-12-01', again: false } },
      streak: 4,
      best: 4,
      today: { day: '2026-12-21', n: 2, ok: 0 },
    });
    expect(normalize({ v: 2, settings: { puzzleSelection: 'x' }, puzzles: 3 }).settings.puzzleSelection).toEqual([]);
  });
  it('höchstens 2000 Einträge', () => {
    const stats = Object.fromEntries(
      Array.from({ length: 2005 }, (_, i) => [`k${i}`, { n: 1, ok: 1, last: i < 5 ? '2026-01-01' : '2026-02-01', again: false }]),
    );
    const s = normalize({ v: 2, puzzles: { stats } });
    expect(Object.keys(s.puzzles.stats)).toHaveLength(2000);
    expect(s.puzzles.stats.k0).toBeUndefined();
    expect(s.puzzles.stats.k5).toBeDefined();
  });
});

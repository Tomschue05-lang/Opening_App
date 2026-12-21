import { describe, expect, it } from 'vitest';
import { fixtureAccuracy, fixtureGames } from './chesscom-fixture';
import {
  aggregateOpenings,
  autoAnalyse,
  canLearn,
  deviations,
  formatDate,
  gamesFor,
  LOAD_MONTHS,
  moveLabel,
  syncDue,
  SYNC_INTERVAL_MS,
  practiceHref,
  score,
  sortRows,
  totals,
  wdl,
  weakGames,
  wider,
} from './partien-core';

const games = fixtureGames();

describe('partien-core', () => {
  it('zählt Siege, Remis, Niederlagen und die Gewinnquote', () => {
    const w = wdl([{ result: 'win' }, { result: 'draw' }, { result: 'loss' }, { result: 'win' }]);
    expect(w).toEqual({ win: 2, draw: 1, loss: 1 });
    expect(score(w)).toBe(62.5);
    expect(score({ win: 0, draw: 0, loss: 0 })).toBe(0);
  });

  it('trennt Weiß und Schwarz in den Gesamtwerten', () => {
    const t = totals(games);
    expect(t.games).toBe(games.length);
    expect(t.white.games + t.black.games).toBe(t.games);
    expect(t.win + t.draw + t.loss).toBe(t.games);
  });

  it('gruppiert je Opening und Seite', () => {
    const rows = aggregateOpenings(games, fixtureAccuracy);
    expect(rows.reduce((a, r) => a + r.games, 0)).toBe(games.length);
    expect(rows[0].games).toBeGreaterThanOrEqual(rows[1].games);
    const sic = rows.find((r) => r.id === 'sicilian')!;
    expect(sic.inRepertoire).toBe(true);
    expect(sic.side).toBe('b');
    expect(sic.accuracy).toBeGreaterThan(0);
  });

  it('markiert oft gespielte Openings außerhalb des Repertoires', () => {
    const rows = aggregateOpenings(games);
    expect(rows.find((r) => r.name === 'Londoner System')!.suggest).toBe(true);
    expect(rows.find((r) => r.name === 'Réti-Eröffnung')!.suggest).toBe(false);
    expect(rows.find((r) => r.id === 'sicilian')!.suggest).toBe(false);
  });

  it('sortiert, fehlende Genauigkeit bleibt unten', () => {
    const rows = aggregateOpenings(games, (id) => (id === games[0].id ? 80 : undefined));
    const asc = sortRows(rows, 'accuracy', 'asc');
    expect(asc[0].accuracy).toBeDefined();
    expect(asc[asc.length - 1].accuracy).toBeUndefined();
    const byScore = sortRows(rows, 'score', 'desc');
    for (let i = 1; i < byScore.length; i++) expect(byScore[i - 1].score).toBeGreaterThanOrEqual(byScore[i].score);
  });

  it('findet die häufigsten Abweichungen', () => {
    const d = deviations(games);
    expect(d.length).toBeGreaterThan(0);
    for (let i = 1; i < d.length; i++) expect(d[i - 1].count).toBeGreaterThanOrEqual(d[i].count);
  });

  it('merkt sich die Züge bis zur Abweichung', () => {
    const d = deviations(games);
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x.moves).toHaveLength(x.ply); // ply 1-basiert: inkl. abweichendem Zug
  });

  it('bietet „Antwort lernen“ nur bei Gegner-Abweichungen ab 2 Partien (I6)', () => {
    const base = { by: 'opponent' as const, count: 2, ply: 3, moves: ['e4', 'd6', 'Nc3'] };
    expect(canLearn(base)).toBe(true);
    expect(canLearn({ ...base, by: 'me' })).toBe(false);
    expect(canLearn({ ...base, count: 1 })).toBe(false);
    expect(canLearn({ ...base, moves: undefined })).toBe(false);
    expect(canLearn({ ...base, moves: ['e4'] })).toBe(false); // Züge passen nicht zur Stelle
  });

  it('formatiert Züge, Links und Datum', () => {
    expect(moveLabel(9, 'a6')).toBe('5.a6');
    expect(moveLabel(12, 'Sbd7')).toBe('6...Sbd7');
    expect(practiceHref({ opening: 'pirc', variation: 'a1', ply: 12 })).toBe('#/o/pirc/v/a1/ab/11');
    expect(practiceHref({ opening: 'pirc', ply: 12 })).toBe('#/o/pirc');
    expect(formatDate('2026-12-05')).toBe('05.12.26');
  });

  it('filtert nach Zeitraum, Zeitkontrolle und Farbe der Insights-Filter', () => {
    const g = (date: string, time_class: string, side: string) => ({ date, time_class, side }) as never;
    const list = [g('2026-12-01', 'blitz', 'w'), g('2026-09-19', 'daily', 'b'), g('2026-09-18', 'rapid', 'w')];
    const now = new Date(2026, 11, 19, 0, 30); // lokale Kalendertage, auch um Mitternacht
    const f = { tc: [], period: 'all' as const, color: null };
    expect(gamesFor(list, f, now)).toHaveLength(3);
    expect(gamesFor(list, { ...f, period: '3m' }, now)).toEqual([list[0], list[1]]);
    expect(gamesFor(list, { ...f, tc: ['daily'] }, now)).toEqual([list[1]]);
    expect(gamesFor(list, { ...f, color: 'w' }, now)).toEqual([list[0], list[2]]);
  });

  it('bucht ohne Auswahl keine Daily-Partien', () => {
    const list = [{ time_class: 'blitz' }, { time_class: 'daily' }] as never[];
    expect(weakGames(list)).toEqual([list[0]]);
    expect(weakGames(list, ['daily'])).toEqual([list[1]]);
  });

  it('lädt nach, wenn ein längerer Zeitraum gewählt wird', () => {
    expect(LOAD_MONTHS.all).toBe(0);
    expect(wider(2, undefined)).toBe(true);
    expect(wider(13, 2)).toBe(true);
    expect(wider(0, 13)).toBe(true);
    expect(wider(2, 13)).toBe(false);
    expect(wider(0, 0)).toBe(false);
    expect(wider(13, 0)).toBe(false);
  });

  it('gleicht höchstens alle 10 Minuten automatisch ab', () => {
    expect(syncDue(undefined, 1000)).toBe(true);
    expect(syncDue(1000, 1000 + SYNC_INTERVAL_MS - 1)).toBe(false);
    expect(syncDue(1000, 1000 + SYNC_INTERVAL_MS)).toBe(true);
    expect(syncDue(5000, 1000)).toBe(true); // Uhr zurückgestellt
  });
});

describe('autoAnalyse', () => {
  const g = (date: string, time_class = 'blitz') => ({ ...games[0], date, time_class }) as (typeof games)[number];
  const today = new Date(2026, 11, 21);

  it('nimmt nur die letzten 6 Monate ohne Daily', () => {
    const list = [g('2026-12-01'), g('2026-05-01'), g('2026-12-02', 'daily')];
    expect(autoAnalyse(list, [], today)).toEqual([list[0]]);
    expect(autoAnalyse(list, ['daily'], today)).toEqual([list[2]]);
  });
});

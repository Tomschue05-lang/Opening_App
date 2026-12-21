import { describe, expect, it, vi } from 'vitest';
import { apiParams, dateRange, DEFAULT_FILTERS, insightsPath, isDefault, parseQuery, toggle, toQuery } from './insights-filters';
import {
  appliesOpening,
  bars,
  rowBuckets,
  extremes,
  nextSort,
  pct,
  repertoireId,
  signed,
  sortRows,
  tickEvery,
  wdlParts,
  sideTotals,
  type Bucket,
  type OpeningRow,
} from './insights-core';
import { parse } from './router-core';
import {
  appendPage,
  EMPTY_GAMES,
  fmtDate,
  gamesParams,
  hasMore,
  pollSync,
  resultLabel,
  safeUrl,
  syncErrorText,
  syncLabel,
  syncPercent,
  timeClassLabel,
  type CcStatus,
  type GameRow,
} from './insights-games';

vi.stubGlobal('window', globalThis);
const { direction } = await import('./page-transition');

const row = (o: Partial<OpeningRow> & { opening: string }): OpeningRow => ({
  color: 'w',
  in_repertoire: false,
  games: 10,
  wins: 5,
  draws: 0,
  losses: 5,
  score: 0.5,
  avg_elo_diff: 0,
  avg_book_exit_move: 3,
  after_book: { own_deviation: { games: 0, score: null }, opponent_deviation: { games: 0, score: null } },
  ...o,
});

describe('Filter ↔ Hash', () => {
  it('Standard ergibt eine leere Abfrage und zurück', () => {
    expect(toQuery(DEFAULT_FILTERS)).toBe('');
    expect(parseQuery('')).toEqual(DEFAULT_FILTERS);
    expect(isDefault(parseQuery(''))).toBe(true);
  });
  it('Rundreise mit allen Filtern, kanonische Reihenfolge', () => {
    const f = { tc: ['rapid', 'bullet'] as const, period: '3m' as const, color: 'b' as const, accounts: ['lichess:b', 'chesscom:a'] };
    const q = toQuery({ ...f, tc: [...f.tc] });
    expect(q).toBe('tc=bullet,rapid&p=3m&c=b&a=chesscom:a,lichess:b');
    expect(parseQuery(q)).toEqual({ tc: ['bullet', 'rapid'], period: '3m', color: 'b', accounts: ['chesscom:a', 'lichess:b'] });
  });
  it('jede Kombination der Zeitklassen übersteht die Rundreise', () => {
    const all = ['bullet', 'blitz', 'rapid', 'daily'] as const;
    for (let m = 1; m < 16; m++) {
      const tc = all.filter((_, i) => m & (1 << i));
      const back = parseQuery(toQuery({ ...DEFAULT_FILTERS, tc: [...tc] })).tc;
      expect(back).toEqual(tc.length === 4 ? [] : tc);
    }
  });
  it('kaputte Werte fallen auf den Standard', () => {
    expect(parseQuery('tc=foo,blitz&p=7j&c=x&a=a%20b,ok')).toEqual({ tc: ['blitz'], period: 'all', color: null, accounts: ['ok'] });
  });
  it('Pfad für Übersicht und Opening', () => {
    expect(insightsPath(DEFAULT_FILTERS)).toBe('/insights');
    expect(insightsPath({ ...DEFAULT_FILTERS, tc: ['blitz'] }, { name: 'Pirc Defense', color: 'b' })).toBe(
      '/insights/o/b/Pirc%20Defense?tc=blitz',
    );
  });
  it('toggle', () => {
    expect(toggle(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggle(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('Zeitraum und API-Parameter', () => {
  const today = new Date(2026, 11, 21);
  it('Schnellwahl als lokale Tage', () => {
    expect(dateRange('all', today)).toEqual({});
    expect(dateRange('30d', today)).toEqual({ from: '2026-11-22', to: '2026-12-21' });
    expect(dateRange('3m', today)).toEqual({ from: '2026-09-21', to: '2026-12-21' });
    expect(dateRange('12m', today)).toEqual({ from: '2025-12-21', to: '2026-12-21' });
  });
  it('mehrfache Parameter, Farbe überschreibbar', () => {
    const f = {
      tc: ['blitz', 'rapid'] as ('blitz' | 'rapid')[],
      period: '30d' as const,
      color: 'w' as const,
      accounts: ['chesscom:a', 'lichess:b'],
    };
    const q = apiParams(f, today);
    expect(q.getAll('time_class')).toEqual(['blitz', 'rapid']);
    expect(q.getAll('account')).toEqual(['chesscom:a', 'lichess:b']);
    expect(q.get('color')).toBe('w');
    expect(q.get('from')).toBe('2026-11-22');
    const d = apiParams(f, today, { color: 'b', opening: 'Pirc Defense' });
    expect(d.get('color')).toBe('b');
    expect(d.get('opening')).toBe('Pirc Defense');
    expect(apiParams(DEFAULT_FILTERS, today).toString()).toBe('');
  });
});

describe('Router und Übergang', () => {
  it('liest Übersicht und Opening mit Filtern', () => {
    expect(parse('#/insights')).toEqual({ page: 'insights', query: '' });
    expect(parse('#/insights?tc=blitz&c=w')).toEqual({ page: 'insights', query: 'tc=blitz&c=w' });
    expect(parse('#/insights/o/b/Caro-Kann%20Defense%3A%20Alien%20Gambit?p=3m')).toEqual({
      page: 'insight',
      color: 'b',
      opening: 'Caro-Kann Defense: Alien Gambit',
      query: 'p=3m',
    });
    expect(parse('#/insights/o/x/Foo')).toEqual({ page: 'insights', query: '' });
    expect(parse('#/insights/o/w/%E0%A4%A')).toEqual({ page: 'home' });
  });
  it('eigener Bereich, Opening eine Ebene tiefer', () => {
    expect(direction({ page: 'play' }, { page: 'insights', query: '' })).toBe('tab');
    expect(direction({ page: 'insights', query: '' }, { page: 'insight', color: 'w', opening: 'a', query: '' })).toBe('forward');
    expect(direction({ page: 'insight', color: 'w', opening: 'a', query: '' }, { page: 'insights', query: '' })).toBe('back');
  });
});

describe('Kennzahlen', () => {
  it('Prozent und Vorzeichen', () => {
    expect(pct(0.5054)).toBe(51);
    expect(pct(null)).toBeNull();
    expect(signed(-16.8)).toBe('−17');
    expect(signed(19.5, 1)).toBe('+19,5');
    expect(signed(0)).toBe('±0');
    expect(signed(null)).toBe('–');
  });
  it('S/R/N ergeben zusammen 100', () => {
    expect(wdlParts({ wins: 448, draws: 35, losses: 438 })).toEqual([49, 4, 47]);
    expect(wdlParts({ wins: 1, draws: 1, losses: 1 }).reduce((a, b) => a + b)).toBe(100);
    expect(wdlParts({ wins: 0, draws: 0, losses: 0 })).toEqual([0, 0, 0]);
  });
});

describe('Sortierung', () => {
  const rows = [
    row({ opening: 'B', games: 5, score: 0.9, avg_elo_diff: null }),
    row({ opening: 'A', games: 50, score: 0.4, avg_elo_diff: 20 }),
    row({ opening: 'C', games: 20, score: null, avg_elo_diff: -5 }),
  ];
  it('Zahlen absteigend, leere ans Ende', () => {
    expect(sortRows(rows, 'score', 'desc').map((r) => r.opening)).toEqual(['B', 'A', 'C']);
    expect(sortRows(rows, 'score', 'asc').map((r) => r.opening)).toEqual(['A', 'B', 'C']);
    expect(sortRows(rows, 'elo', 'asc').map((r) => r.opening)).toEqual(['C', 'A', 'B']);
  });
  it('Name A–Z', () => {
    expect(sortRows(rows, 'opening', 'asc').map((r) => r.opening)).toEqual(['A', 'B', 'C']);
  });
  it('Abweichung ohne Partien zählt als leer', () => {
    const r = [
      row({ opening: 'X' }),
      row({ opening: 'Y', after_book: { own_deviation: { games: 3, score: 0 }, opponent_deviation: { games: 0, score: null } } }),
    ];
    expect(sortRows(r, 'own', 'desc').map((x) => x.opening)).toEqual(['Y', 'X']);
  });
  it('Klick: neue Spalte mit erster Richtung, gleiche Spalte dreht', () => {
    expect(nextSort({ key: 'games', dir: 'desc' }, 'opening')).toEqual({ key: 'opening', dir: 'asc' });
    expect(nextSort({ key: 'games', dir: 'desc' }, 'games')).toEqual({ key: 'games', dir: 'asc' });
  });
});

describe('Repertoire und API-Fähigkeit', () => {
  const list = [
    { id: 'pirc', name: 'Pirc Defense', side: 'b' as const },
    { id: 'scandinavian-white', name: 'Scandinavian Defense', side: 'w' as const },
  ];
  it('findet die ID über Name und Seite', () => {
    expect(repertoireId({ opening: 'Pirc Defense', color: 'b', in_repertoire: true }, list)).toBe('pirc');
    expect(repertoireId({ opening: 'Pirc Defense', color: 'w', in_repertoire: true }, list)).toBeUndefined();
    expect(repertoireId({ opening: 'Pirc Defense', color: 'b', in_repertoire: false }, list)).toBeUndefined();
  });
  it('erkennt, ob die API nach Opening filtert', () => {
    expect(appliesOpening({ filters: { color: 'w' } })).toBe(false);
    expect(appliesOpening({ filters: { opening: 'Pirc Defense' } })).toBe(true);
  });
});

describe('Balken', () => {
  const b = (key: number, games: number, score: number | null): Bucket => ({
    key,
    label: `${key}:00`,
    games,
    wins: 0,
    draws: 0,
    losses: 0,
    score,
  });
  it('Höhe = Score auf fester Skala, leere Stufen flach', () => {
    const r = bars('hour', [b(0, 20, 0.75), b(1, 0, null), b(2, 5, 1.2)]);
    expect(r.map((x) => x.h)).toEqual([0.75, 0, 1]);
    expect(r.map((x) => x.thin)).toEqual([false, true, true]);
  });
  it('Beschriftung nur jede n-te Stufe', () => {
    expect(tickEvery(24, 240, 28)).toBe(3);
    expect(tickEvery(7, 400, 28)).toBe(1);
    const r = bars('hour', [b(0, 1, 0.5), b(1, 1, 0.5), b(2, 1, 0.5), b(3, 1, 0.5)], 3);
    expect(r.map((x) => x.tick)).toEqual(['0', '', '', '3']);
  });
  it('Elo-Stufen kurz als Untergrenze', () => {
    const labels = ['≤ -200', '-200 bis -101', '-50 bis -1', '0 bis 49', '50 bis 99', '≥ 200'];
    const r = bars(
      'elo_diff',
      labels.map((label, key) => ({ key, label, games: 1, wins: 0, draws: 0, losses: 0, score: 0 })),
    );
    expect(r.map((x) => x.tick)).toEqual(['≤−200', '−200', '−50', '0', '+50', '≥200']);
  });
  it('Stufen aus Einzelabfragen, fehlende Zeile = 0 Partien', () => {
    const r = rowBuckets([{ label: 'Blitz' }, { label: 'Rapid' }], [row({ opening: 'A', games: 12, score: 0.6 }), undefined]);
    expect(r).toEqual([
      { key: 0, label: 'Blitz', games: 12, wins: 5, draws: 0, losses: 5, score: 0.6 },
      { key: 1, label: 'Rapid', games: 0, wins: 0, draws: 0, losses: 0, score: null },
    ]);
  });
  it('stärkste und schwächste Stufe nur mit genug Partien', () => {
    const e = extremes([b(0, 20, 0.7), b(1, 30, 0.4), b(2, 3, 1)]);
    expect(e.best?.key).toBe(0);
    expect(e.worst?.key).toBe(1);
    expect(extremes([b(0, 20, 0.5)])).toEqual({});
  });
});

describe('Partienliste (L9b)', () => {
  const g = (k: string): GameRow => ({
    game_key: k,
    date: '2026-12-21',
    color: 'w',
    opp_rating: 1500,
    my_rating: 1520,
    result: 'win',
    time_class: 'blitz',
    opening: 'Pirc Defense',
    book_exit_move: 5,
    url: null,
    platform: 'chesscom',
    account: 'x',
  });
  it('Parameter: Opening, Farbe und Seite zusätzlich zu den Filtern', () => {
    const q = gamesParams({ ...DEFAULT_FILTERS, tc: ['blitz'] }, new Date(2026, 11, 21), { name: 'Pirc Defense', color: 'b' }, 100);
    expect(q.get('opening')).toBe('Pirc Defense');
    expect(q.get('color')).toBe('b');
    expect(q.getAll('time_class')).toEqual(['blitz']);
    expect([q.get('limit'), q.get('offset')]).toEqual(['50', '100']);
  });
  it('Seiten werden angehängt, Doppelte fallen weg, hasMore folgt der Gesamtzahl', () => {
    let s = appendPage(EMPTY_GAMES, { total: 3, limit: 2, offset: 0, games: [g('a'), g('b')] });
    expect(hasMore(s)).toBe(true);
    s = appendPage(s, { total: 3, limit: 2, offset: 2, games: [g('b'), g('c')] });
    expect(s.rows.map((r) => r.game_key)).toEqual(['a', 'b', 'c']);
    expect(hasMore(s)).toBe(false);
  });
  it('Anzeige: Datum, Ergebnis, Zeitklasse, nur https-Links', () => {
    expect(fmtDate('2026-12-21')).toBe('21.12.2026');
    expect(fmtDate(null)).toBe('–');
    expect(resultLabel('draw')).toBe('Remis');
    expect(timeClassLabel('rapid')).toBe('Rapid');
    expect(safeUrl('https://www.chess.com/game/live/1')).toBe('https://www.chess.com/game/live/1');
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl(null)).toBeNull();
  });
});

describe('chess.com-Sync (L9b)', () => {
  const noSleep = async () => {};
  it('Fortschritt und Beschriftung', () => {
    expect(syncPercent({ state: 'running' })).toBeNull();
    expect(syncPercent({ state: 'running', months_done: 3, months_total: 6 })).toBe(50);
    expect(syncLabel({ state: 'running' })).toBe('Verbinde mit chess.com …');
    expect(syncLabel({ state: 'running', months_done: 2, months_total: 6 })).toBe('Monat 2 von 6');
    expect(syncLabel({ state: 'done', result: { games_new: 1 } })).toBe('Fertig: 1 neue Partie.');
    expect(syncLabel({ state: 'error', message: 'Konto nicht gefunden' })).toBe('Konto nicht gefunden');
  });
  it('Fehlertexte je Statuscode', () => {
    expect(syncErrorText(409)).toMatch(/läuft schon/);
    expect(syncErrorText(503)).toMatch(/Netz/);
    expect(syncErrorText(422)).toMatch(/ungültig/);
    expect(syncErrorText(undefined)).toMatch(/Verbindung/);
    expect(syncErrorText(500)).toMatch(/fehlgeschlagen/);
  });
  it('Polling läuft bis done und meldet jeden Zwischenstand', async () => {
    const seq: CcStatus[] = [
      { state: 'running' },
      { state: 'running', months_done: 1, months_total: 2 },
      { state: 'done', result: { games_new: 4 } },
    ];
    const ticks: CcStatus[] = [];
    const r = await pollSync(
      async () => seq.shift()!,
      (s) => ticks.push(s),
      { sleep: noSleep },
    );
    expect(r?.kind).toBe('done');
    expect(ticks).toHaveLength(3);
  });
  it('Polling: error, idle, Abbruch und Obergrenze', async () => {
    expect(
      await pollSync(
        async () => ({ state: 'error', message: 'kaputt' }),
        () => {},
        { sleep: noSleep },
      ),
    ).toEqual({ kind: 'error', message: 'kaputt' });
    expect(
      (
        await pollSync(
          async () => ({ state: 'idle' }),
          () => {},
          { sleep: noSleep },
        )
      )?.kind,
    ).toBe('error');
    expect(
      await pollSync(
        async () => ({ state: 'running' }),
        () => {},
        { sleep: noSleep, stop: () => true },
      ),
    ).toBeNull();
    expect(
      (
        await pollSync(
          async () => ({ state: 'running' }),
          () => {},
          { sleep: noSleep, maxPolls: 3 },
        )
      )?.kind,
    ).toBe('error');
  });
});

describe('sideTotals', () => {
  it('summiert die Opening-Zeilen je Farbe', () => {
    const row = (color: 'w' | 'b', wins: number, draws: number, losses: number) =>
      ({ color, games: wins + draws + losses, wins, draws, losses }) as OpeningRow;
    const s = sideTotals([row('w', 2, 1, 1), row('w', 0, 1, 1), row('b', 1, 0, 0)]);
    expect(s.w).toEqual({ games: 6, wins: 2, draws: 2, losses: 2, score: 0.5 });
    expect(s.b.score).toBe(1);
    expect(sideTotals([]).w).toEqual({ games: 0, wins: 0, draws: 0, losses: 0, score: null });
  });
});

import { describe, expect, it } from 'vitest';
import { analysisGame, dayOf, chartScale, hasRating, lastPoints, openingRows, recentGames, trend } from './rating-view';

const hist = (rs: number[]) => rs.map((rating, i) => ({ date: `2026-12-${String(i + 1).padStart(2, '0')}`, rating }));

describe('rating-view', () => {
  it('trend ohne Verlauf ist 0, mit wenigen Partien gegen Start-Elo', () => {
    expect(trend([])).toBe(0);
    expect(trend(undefined)).toBe(0);
    expect(trend(hist([1210, 1225]))).toBe(25);
  });
  it('trend über die letzten 10 Partien', () => {
    const h = hist([1200, 1210, 1220, 1230, 1240, 1250, 1260, 1270, 1280, 1290, 1300, 1280]);
    expect(trend(h, 10)).toBe(1280 - 1210);
  });
  it('lastPoints kürzt und ignoriert Müll', () => {
    expect(lastPoints(hist([1, 2, 3, 4]), 2).map((p) => p.rating)).toEqual([3, 4]);
    expect(lastPoints([{ date: 'x', rating: NaN }])).toEqual([]);
  });
  it('openingRows sortiert und findet zuletzt gespielt', () => {
    const rows = openingRows(
      { a: { rating: 1250, games: 2, history: [] }, b: { rating: 1190, games: 5, history: [] } },
      [
        { date: '2026-12-01', opening: 'a' },
        { date: '2026-12-05', opening: 'a' },
      ],
    );
    expect(rows.map((r) => r.id)).toEqual(['b', 'a']);
    expect(rows[1].lastPlayed).toBe('2026-12-05');
    expect(rows[0].lastPlayed).toBeUndefined();
    expect(openingRows(undefined, undefined)).toEqual([]);
  });
  it('recentGames neueste zuerst', () => {
    expect(recentGames([{ date: '1' }, { date: '2' }, { date: '3' }], 2).map((g) => g.date)).toEqual(['3', '2']);
  });
  it('analysisGame', () => {
    expect(analysisGame({ date: 'x' })).toBeUndefined();
    expect(analysisGame({ date: 'x', moves: [] })).toBeUndefined();
    expect(analysisGame({ date: 'x', moves: ['e4', 'e5'], side: 'b', eloOpp: 1500, theoryEnd: 1 })).toEqual({
      moves: ['e4', 'e5'],
      side: 'b',
      title: 'Gegen Maia, 1500',
      startPly: 1,
    });
    expect(analysisGame({ date: 'x', moves: ['e4'], theoryEnd: null })?.startPly).toBeUndefined();
  });
  it('dayOf: Altdaten bleiben, ISO-Zeitpunkt wird lokaler Tag', () => {
    expect(dayOf('2026-12-05')).toBe('2026-12-05');
    const iso = new Date(2026, 11, 5, 0, 30).toISOString(); // lokal 00:30, in UTC evtl. Vortag
    expect(dayOf(iso)).toBe('2026-12-05');
    expect(dayOf('kaputt')).toBe('kaputt');
  });
  it('chartScale hat Luft auch bei flachem Verlauf', () => {
    const s = chartScale(hist([1200, 1200]));
    expect(s.max - s.min).toBeGreaterThanOrEqual(40);
    expect(s.min).toBeLessThan(1200);
  });
  it('hasRating', () => {
    expect(hasRating({ rating: { overall: { rating: 1200, games: 0, history: [] }, perOpening: {} }, games: [] })).toBe(false);
    expect(hasRating({ rating: { overall: { rating: 1200, games: 1, history: [] }, perOpening: {} }, games: [] })).toBe(true);
  });
});

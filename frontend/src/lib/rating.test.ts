import { describe, expect, it } from 'vitest';
import { defaultStore, normalize } from './progress-core';
import { applyGame, bookScore, eloDelta, expectedScore, kFactor, positionScore, winChance, type RatingInput } from './rating';

const base = (o: Partial<RatingInput> = {}): RatingInput => ({
  date: '2026-12-19T10:00:00.000Z',
  side: 'w',
  eloOpp: 1200,
  moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
  theoryEnd: 8,
  deviatedBy: 'opponent',
  cpEnd: 0,
  ownBookMoves: 8,
  ownRepertoireMoves: 8,
  ownMovesUntilTheoryEnd: 8,
  openingId: 'italian',
  ...o,
});

describe('Formeln', () => {
  it('winChance', () => {
    expect(winChance(0)).toBeCloseTo(0.5);
    expect(winChance(100)).toBeCloseTo(0.591, 3);
    expect(winChance(-100)).toBeCloseTo(1 - winChance(100));
  });
  it('Matt: P = 1 bzw. 0', () => {
    expect(positionScore(0, 1)).toBe(1);
    expect(positionScore(0, -1)).toBe(0);
    expect(positionScore(100000)).toBe(1);
    expect(positionScore(-100000)).toBe(0);
  });
  it('B gewichtet und ohne eigenen Zug 0', () => {
    expect(bookScore({ ownBookMoves: 8, ownRepertoireMoves: 8, ownMovesUntilTheoryEnd: 8 })).toBe(1);
    expect(bookScore({ ownBookMoves: 8, ownRepertoireMoves: 0, ownMovesUntilTheoryEnd: 8 })).toBeCloseTo(0.8);
    expect(bookScore({ ownBookMoves: 6, ownRepertoireMoves: 4, ownMovesUntilTheoryEnd: 8 })).toBeCloseTo((4 + 1.6) / 8);
    expect(bookScore({ ownBookMoves: 0, ownRepertoireMoves: 0, ownMovesUntilTheoryEnd: 0 })).toBe(0);
  });
  it('E und K', () => {
    expect(expectedScore(1500, 1500)).toBeCloseTo(0.5);
    expect(expectedScore(1200, 1600)).toBeCloseTo(1 / 11, 2);
    expect(kFactor(0)).toBe(40);
    expect(kFactor(9)).toBe(40);
    expect(kFactor(10)).toBe(20);
    expect(eloDelta(40, 0.7, 0.5)).toBe(8);
  });
});

describe('applyGame', () => {
  it('ausgeglichen und alles Buch gegen gleich starken Gegner: positiv', () => {
    const r = applyGame(defaultStore(), base());
    expect(r.breakdown.S).toBeCloseTo(0.7);
    expect(r.delta).toBe(8);
    expect(r.newRating).toBe(1208);
  });
  it('sofort raus und schlechter stehen: negativ', () => {
    const r = applyGame(
      defaultStore(),
      base({ cpEnd: -300, ownBookMoves: 0, ownRepertoireMoves: 0, ownMovesUntilTheoryEnd: 1, theoryEnd: 1, deviatedBy: 'me' }),
    );
    expect(r.delta).toBeLessThan(0);
  });
  it('Matt für mich: P = 1', () => {
    const r = applyGame(defaultStore(), base({ cpEnd: 0, mate: 1 }));
    expect(r.breakdown.P).toBe(1);
  });
  it('K wechselt nach 10 Partien', () => {
    const s = defaultStore();
    const ks: number[] = [];
    for (let i = 0; i < 12; i++) ks.push(applyGame(s, base()).breakdown.K);
    expect(ks.slice(0, 10).every((k) => k === 40)).toBe(true);
    expect(ks[10]).toBe(20);
    expect(s.rating.overall.games).toBe(12);
    expect(s.rating.overall.history).toHaveLength(12);
  });
  it('Opening-Zuordnung erst ab 3 eigenen Zügen', () => {
    const s = defaultStore();
    expect(applyGame(s, base({ ownMovesUntilTheoryEnd: 2, ownBookMoves: 2, ownRepertoireMoves: 2 })).perOpening).toBeUndefined();
    expect(applyGame(s, base({ openingId: undefined })).perOpening).toBeUndefined();
    const r = applyGame(s, base());
    expect(r.perOpening?.id).toBe('italian');
    expect(s.rating.perOpening.italian.games).toBe(1);
    expect(s.rating.perOpening.italian.rating).toBe(r.perOpening!.newRating);
  });
  it('speichert höchstens 200 Partien und übersteht normalize', () => {
    const s = defaultStore();
    for (let i = 0; i < 205; i++) applyGame(s, base());
    expect(s.games).toHaveLength(200);
    const n = normalize(JSON.parse(JSON.stringify(s)));
    expect(n.games).toHaveLength(200);
    expect(n.games[0].S).toBeCloseTo(0.7);
  });
});

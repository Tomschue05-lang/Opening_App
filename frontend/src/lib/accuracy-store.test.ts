import { describe, expect, it } from 'vitest';
import * as A from './accuracy';
import { cleanAll, cleanResult, countAnalyzed, LEGACY_VERSION, mergeStored, missingRemote, type AccuracyResult } from './accuracy-store';
import vectors from './accuracy-vectors.json';

const V = A.ACCURACY_VERSION;
const res = (id: string, accuracy: number, v = V): AccuracyResult => ({ id, accuracy, perMove: [{ ply: 0, san: 'e4', acc: accuracy }], v });

describe('gemeinsame Testvektoren (gleich in tests/test_accuracy.py)', () => {
  it('Version und Konstanten', () => {
    expect(vectors.version).toBe(V);
    expect(vectors.max_opening_moves).toBe(A.MAX_OPENING_MOVES);
  });
  it('Formeln', () => {
    for (const [cp, w] of vectors.win_percent) expect(A.winPercent(cp)).toBeCloseTo(w, 9);
    for (const [s, v] of vectors.cp_from_score) expect(A.cpFromScore(s as { cp?: number; mate?: number })).toBe(v);
    for (const [a, b, r] of vectors.move_accuracy) expect(A.moveAccuracy(a, b)).toBeCloseTo(r, 9);
    for (const [xs, r] of vectors.game_accuracy) expect(A.gameAccuracy(xs as number[])).toBeCloseTo(r as number, 9);
    for (const [n, s, t, r] of vectors.opening_plies)
      expect(
        A.openingPlies(
          Array.from({ length: n as number }, () => 'x'),
          s as 'w' | 'b',
          t as number | null,
        ),
      ).toEqual(r);
  });
  it('ganze Partien aus Bewertungen', () => {
    for (const g of vectors.games) {
      const plies = A.openingPlies(g.moves, g.side as 'w' | 'b', g.theoryEnd ?? g.moves.length);
      expect(plies).toEqual(g.plies);
      expect(A.neededPlies(plies)).toEqual(g.needed);
      const evals = g.evals as Record<string, number>;
      const r = A.accuracyFromEvals(g.moves, g.side as 'w' | 'b', plies, (i) => evals[i]);
      expect(r.accuracy).toBeCloseTo(g.expected.accuracy, 9);
      expect(r.perMove.map((m) => m.san)).toEqual(g.expected.perMove.map((m) => m.san));
    }
  });
});

describe('accuracy-store', () => {
  it('cleanResult prüft Format und ergänzt die alte Version', () => {
    expect(cleanResult('a', { accuracy: 90, perMove: [] })?.v).toBe(LEGACY_VERSION);
    expect(cleanResult('a', { accuracy: 120, perMove: [] })).toBeNull();
    expect(cleanResult('a', { accuracy: 90 })).toBeNull();
    expect(cleanResult('a', { accuracy: 90, perMove: [{ ply: 0, san: 1, acc: 3 }] })).toBeNull();
    expect(cleanResult('', { accuracy: 90, perMove: [] })).toBeNull();
    expect(cleanResult('x'.repeat(201), { accuracy: 90, perMove: [] })).toBeNull();
    expect(Object.keys(cleanAll({ a: { accuracy: 1, perMove: [] }, b: 'kaputt' }))).toEqual(['a']);
    expect(cleanAll(null)).toEqual({});
  });
  it('mergeStored übernimmt nur aktuelle Ergebnisse, die lokal fehlen oder veraltet sind', () => {
    const local = { a: res('a', 80), b: res('b', 70, 'alt') };
    const remote = { a: res('a', 10), b: res('b', 60), c: res('c', 50), d: res('d', 40, 'alt') };
    expect(mergeStored(local, remote)).toBe(2);
    expect(local.a.accuracy).toBe(80); // lokal aktuell: bleibt
    expect((local as Record<string, AccuracyResult>).b.accuracy).toBe(60);
    expect((local as Record<string, AccuracyResult>).c.accuracy).toBe(50);
    expect('d' in local).toBe(false);
  });
  it('missingRemote und countAnalyzed', () => {
    const local = { a: res('a', 80), b: res('b', 70), c: res('c', 60, 'alt') };
    expect(missingRemote(local, new Set(['a']), ['a', 'b', 'c', 'x']).map((r) => r.id)).toEqual(['b']);
    expect(countAnalyzed(local, ['a', 'b', 'c', 'x'])).toBe(2);
  });
});

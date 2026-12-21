import { describe, expect, it } from 'vitest';
import { kindFromLoss, positionsOf, reviewMoves, summarize, theoryJumpPly, whiteWin } from './game-analysis';

describe('positionsOf', () => {
  it('nimmt SAN und UCI', () => {
    const p = positionsOf(['e4', 'e7e5', 'Nf3']);
    expect(p.sans).toEqual(['e4', 'e5', 'Nf3']);
    expect(p.ucis).toEqual(['e2e4', 'e7e5', 'g1f3']);
    expect(p.fens).toHaveLength(4);
  });
  it('bricht bei unlegalem Zug ab', () => {
    expect(positionsOf(['e4', 'e4', 'd4']).sans).toEqual(['e4']);
  });
});

describe('kindFromLoss', () => {
  it('Grenzen wie chess.com (5/10/20)', () => {
    expect(kindFromLoss(0, true)).toBe('best');
    expect(kindFromLoss(4.9, false)).toBe('good');
    expect(kindFromLoss(5, false)).toBe('inacc');
    expect(kindFromLoss(10, false)).toBe('mistake');
    expect(kindFromLoss(19.9, false)).toBe('mistake');
    expect(kindFromLoss(20, false)).toBe('blunder');
  });
});

describe('reviewMoves', () => {
  it('rechnet aus Sicht des Ziehenden', () => {
    // Weiß fällt von 50 auf 20, Schwarz (steht danach 80 für Weiß = 20 für Schwarz) ist beste Antwort gewählt
    const r = reviewMoves(['e2e4', 'e7e5'], [50, 20, 20], ['d2d4', 'e7e5']);
    expect(r[0]?.kind).toBe('blunder');
    expect(r[0]?.better).toBe('d2d4');
    expect(r[1]?.loss).toBe(0);
    expect(r[1]?.kind).toBe('best');
  });
  it('unbekannte Werte bleiben offen', () => {
    expect(reviewMoves(['e2e4'], [50, undefined], [])[0]).toBeUndefined();
  });
});

describe('summarize', () => {
  it('zählt Fehler je Seite', () => {
    const r = reviewMoves(['e2e4', 'e7e5', 'g1f3'], [50, 20, 20, 20], []);
    const s = summarize(r);
    expect(s.w.blunder).toBe(1);
    expect(s.b.moves).toBe(1);
    expect(s.w.accuracy).toBeGreaterThan(0);
  });
});

describe('whiteWin und Theorie', () => {
  it('Matt entscheidet', () => {
    const p = positionsOf(['f3', 'e5', 'g4', 'Qh4#']);
    expect(whiteWin(p.fens[4])).toBe(0);
  });
  it('Sprung zum Theorie-Ende', () => {
    expect(theoryJumpPly(6, 20)).toBe(6);
    expect(theoryJumpPly(null, 20)).toBeNull();
    expect(theoryJumpPly(30, 20)).toBe(20);
  });
});

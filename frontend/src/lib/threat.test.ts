import { describe, expect, it } from 'vitest';
import { describeThreat, nullFen } from './threat';

describe('nullFen', () => {
  it('tauscht das Zugrecht und leert en passant', () => {
    expect(nullFen('rnbqkbnr/pppp1ppp/8/4pP2/8/8/PPPPP1PP/RNBQKBNR w KQkq e6 0 3')).toBe(
      'rnbqkbnr/pppp1ppp/8/4pP2/8/8/PPPPP1PP/RNBQKBNR b KQkq - 0 3',
    );
  });
  it('null im Schach', () => {
    expect(nullFen('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1')).toBeNull();
  });
  it('null bei kaputter FEN', () => {
    expect(nullFen('quatsch')).toBeNull();
  });
});

describe('describeThreat', () => {
  // Schwarz droht Sxe4 (Bauer hängt), Weiß am Zug
  const fen = 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3';
  it('Materialgewinn durch Schlagzug', () => {
    const fen2 = 'rnbqkbnr/pppp1ppp/8/8/3Pp3/5N2/PPP1PPPP/RNBQKB1R w KQkq - 0 3';
    const r = describeThreat(fen2, { score: { cp: -100 }, pv: ['e4f3'], depth: 14 }, { cp: 0 });
    expect(r.text).toBe('Droht exf3 und gewinnt einen Springer');
    expect(r.arrow).toEqual({ from: 'e4', to: 'f3' });
    expect(r.real).toBe(true);
  });
  it('keine Drohung bei kleinem Unterschied', () => {
    const r = describeThreat(fen, { score: { cp: -30 }, pv: ['b8c6'], depth: 14 }, { cp: 20 });
    expect(r.text).toBe('Keine direkte Drohung');
    expect(r.arrow).toBeUndefined();
  });
  it('Matt', () => {
    const f = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3';
    // Null-Stellung: Weiß am Zug, Dh5xf7#
    const r = describeThreat(f.replace(' b ', ' b '), { score: { mate: 1 }, pv: ['h5f7'], depth: 14 }, { cp: 300 });
    expect(r.text).toContain('Matt');
    expect(r.real).toBe(true);
  });
  it('Angriff auf Figur', () => {
    const f = 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1';
    const r = describeThreat(f, { score: { cp: 150 }, pv: ['f3g5'], depth: 14 }, { cp: 0 });
    expect(r.text.startsWith('Droht Sg5')).toBe(true);
  });
  it('ohne Linie', () => {
    expect(describeThreat(fen, undefined).real).toBe(false);
  });
});

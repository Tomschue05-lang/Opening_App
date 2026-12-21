import { describe, expect, it } from 'vitest';
import type { ChesscomGame } from './chesscom-api';
import { bookPartienWeak, bookedCount, MAX_BOOKED } from './partien-weak';
import { defaultStore, dueVariations, normalize, today } from './progress-core';

const NOW = new Date(2026, 11, 20, 12);
const known = (o: string, v: string) => o === 'pirc' && v !== 'weg';
const day = (back: number) => today(new Date(2026, 11, 20 - back));

function game(
  id: string,
  over: Partial<ChesscomGame> = {},
  left: Partial<NonNullable<ChesscomGame['left_repertoire_at']>> | null = {},
): ChesscomGame {
  return {
    id,
    date: day(2),
    side: 'b',
    opponent: { name: 'Fantasia', rating: 1200 },
    result: 'loss',
    time_class: 'blitz',
    moves: [],
    url: '',
    opening: { id: 'pirc', name: 'Pirc', in_repertoire: true },
    theory_end: 6,
    left_repertoire_at: left === null ? undefined : { ply: 6, played: 'Lc4', expected: 'Sf3', by: 'me', variation: 'klassisch', ...left },
    ...over,
  };
}

describe('partien-weak', () => {
  it('bucht eigene Abweichung als Schwachstelle (0-basiert) und setzt fällig heute', () => {
    const s = defaultStore();
    expect(bookPartienWeak(s, [game('a')], known, NOW)).toBe(1);
    const rec = s.variations['pirc/klassisch'];
    expect(rec.weak[5]).toEqual({ n: 1, last: day(0) });
    expect(rec.due).toBe(day(0));
    expect(dueVariations(s, NOW)).toEqual(['pirc/klassisch']);
  });

  it('bucht nichts doppelt', () => {
    const s = defaultStore();
    const g = [game('a'), game('b')];
    expect(bookPartienWeak(s, g, known, NOW)).toBe(2);
    expect(bookPartienWeak(s, g, known, NOW)).toBe(0);
    expect(s.variations['pirc/klassisch'].weak[5].n).toBe(2);
    expect(bookedCount(s, g, NOW)).toBe(2);
  });

  it('beachtet die 30-Tage-Grenze', () => {
    const s = defaultStore();
    expect(bookPartienWeak(s, [game('alt', { date: day(31) }), game('grenze', { date: day(30) })], known, NOW)).toBe(1);
    expect(s.bookedGames).toEqual(['grenze']);
  });

  it('nur eigene Abweichungen mit bekannter Variation', () => {
    const s = defaultStore();
    const gs = [
      game('g', {}, { by: 'opponent' }),
      game('h', {}, { variation: undefined }),
      game('i', {}, { variation: 'weg' }),
      game('j', {}, null),
      game('k', { opening: { name: 'x', in_repertoire: false } }),
    ];
    expect(bookPartienWeak(s, gs, known, NOW)).toBe(0);
    expect(s.variations).toEqual({});
    expect(s.bookedGames).toEqual([]);
  });

  it('setzt eine spätere Fälligkeit auf heute vor, lässt frühere stehen', () => {
    const s = defaultStore();
    s.variations['pirc/klassisch'] = { stars: 3, plays: 2, step: 3, due: day(-10), weak: {} };
    bookPartienWeak(s, [game('a')], known, NOW);
    expect(s.variations['pirc/klassisch'].due).toBe(day(0));
    s.variations['pirc/klassisch'].due = day(5);
    bookPartienWeak(s, [game('b')], known, NOW);
    expect(s.variations['pirc/klassisch'].due).toBe(day(5));
  });

  it('merkt höchstens MAX_BOOKED IDs; normalize füllt alte Stände auf', () => {
    const s = defaultStore();
    s.bookedGames = Array.from({ length: MAX_BOOKED }, (_, i) => `x${i}`);
    bookPartienWeak(s, [game('neu')], known, NOW);
    expect(s.bookedGames).toHaveLength(MAX_BOOKED);
    expect(s.bookedGames.at(-1)).toBe('neu');
    const old = normalize({ v: 2, variations: {}, settings: {} });
    expect(old.bookedGames).toEqual([]);
    expect(old.settings.partienWeak).toBe(true);
  });
});

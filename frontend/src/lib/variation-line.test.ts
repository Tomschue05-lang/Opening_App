import { describe, expect, it } from 'vitest';
import { nextMoves, ownPly, sharedPly, startsWith } from './variation-line';

const v = (id: string, ...ucis: string[]) => ({ id, moves: ucis.map((uci) => ({ uci })) as never });
const all = [v('a', 'e2e4', 'd7d6', 'd2d4'), v('b', 'e2e4', 'd7d6', 'b1c3'), v('c', 'e2e4', 'c7c5')];

describe('Variationen eingrenzen', () => {
  it('startsWith vergleicht vom ersten Zug an', () => {
    expect(startsWith(all[0], [])).toBe(true);
    expect(startsWith(all[0], ['e2e4', 'd7d6'])).toBe(true);
    expect(startsWith(all[2], ['e2e4', 'd7d6'])).toBe(false);
    expect(startsWith(all[2], ['e2e4', 'c7c5', 'g1f3'])).toBe(false); // länger als die Linie
  });
  it('nextMoves nennt jeden nächsten Zug einmal', () => {
    expect(nextMoves(all, ['e2e4'])).toEqual(['d7d6', 'c7c5']);
    expect(nextMoves(all, ['e2e4', 'c7c5'])).toEqual([]); // Linie zu Ende
    expect(nextMoves(all, ['d2d4'])).toEqual([]);
  });
});

describe('sharedPly', () => {
  it('zählt die gemeinsamen Halbzüge', () => {
    expect(sharedPly(all)).toBe(1);
    expect(sharedPly(all.slice(0, 2))).toBe(2);
    expect(sharedPly([all[0]])).toBe(3);
    expect(sharedPly([])).toBe(0);
  });
});

describe('ownPly', () => {
  it('zählt bis zum ersten eigenen Zug', () => {
    expect(ownPly(all[0], all)).toBe(3);
    expect(ownPly(all[2], all)).toBe(2);
  });
  it('bleibt in der Linie, auch wenn eine andere sie ganz enthält', () => {
    const two = [v('a', 'e2e4', 'd7d6'), v('b', 'e2e4', 'd7d6', 'd2d4')];
    expect(ownPly(two[0], two)).toBe(2);
    expect(ownPly(v('x', 'e2e4', 'e7e5'), [])).toBe(2);
  });
});

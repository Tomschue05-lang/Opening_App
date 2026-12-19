import { describe, expect, it } from 'vitest';
import { advance, buildQueue, current, finished, shuffle } from './review-core';

describe('review-core', () => {
  it('fragt jede Linie genau einmal ab', () => {
    const q = buildQueue(['a/x', 'a/y', 'b/z', 'b/w']);
    const seen: string[] = [];
    for (let it = current(q); it; it = advance(q)) seen.push(`${it.opening}/${it.variation}`);
    expect(seen.sort()).toEqual(['a/x', 'a/y', 'b/w', 'b/z']);
    expect(finished(q)).toBe(true);
    expect(advance(q)).toBeNull();
  });
  it('filtert unbekannte Linien und mischt deterministisch mit Zufallsquelle', () => {
    const q = buildQueue(['a/x', 'a/y'], (_o, v) => v !== 'y');
    expect(q.items).toEqual([{ opening: 'a', variation: 'x' }]);
    expect(shuffle([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
  });
  it('leere Liste ist sofort fertig', () => {
    expect(finished(buildQueue([]))).toBe(true);
  });
});

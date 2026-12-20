import { describe, expect, it } from 'vitest';
import { branchShares, pickBranch } from './branch-pick';

const opts = (...w: (number | undefined)[]) => w.map((weight, i) => ({ id: i, weight }));

describe('branchShares', () => {
  it('gleich verteilt ohne Gewichte', () => {
    expect(branchShares(opts(undefined, undefined, undefined))).toEqual([1 / 3, 1 / 3, 1 / 3]);
  });
  it('gleich verteilt, wenn ein Gewicht fehlt', () => {
    expect(branchShares(opts(0.9, undefined))).toEqual([0.5, 0.5]);
  });
  it('übernimmt Gewichte oberhalb der Untergrenze', () => {
    const s = branchShares(opts(0.7, 0.3));
    expect(s[0]).toBeCloseTo(0.7);
    expect(s[1]).toBeCloseTo(0.3);
  });
  it('hebt seltene Zweige auf 10 Prozent, Summe bleibt 1', () => {
    const s = branchShares(opts(0.98, 0.01, 0.01));
    expect(s[1]).toBeCloseTo(0.1);
    expect(s[2]).toBeCloseTo(0.1);
    expect(s[0]).toBeCloseTo(0.8);
    expect(s.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
});

describe('pickBranch', () => {
  it('wählt mit festem Zufall nach Verteilung', () => {
    const o = opts(0.7, 0.3);
    expect(pickBranch(o, () => 0).id).toBe(0);
    expect(pickBranch(o, () => 0.69).id).toBe(0);
    expect(pickBranch(o, () => 0.71).id).toBe(1);
    expect(pickBranch(o, () => 0.999).id).toBe(1);
  });
  it('seltener Zweig bleibt erreichbar (mind. 10 Prozent)', () => {
    const o = opts(0.999, 0.001);
    expect(pickBranch(o, () => 0.95).id).toBe(1);
    expect(pickBranch(o, () => 0.89).id).toBe(0);
  });
  it('Verteilung über viele Züge entspricht den Anteilen', () => {
    const o = opts(0.8, 0.2);
    let n = 0;
    const N = 1000;
    for (let i = 0; i < N; i++) if (pickBranch(o, () => (i + 0.5) / N).id === 1) n++;
    expect(n).toBe(200);
  });
});

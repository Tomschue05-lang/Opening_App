import { describe, expect, it } from 'vitest';
import { cpFromScore, gameAccuracy, moveAccuracy, openingAccuracy, openingPlies, winPercent } from './accuracy';

describe('accuracy', () => {
  it('winPercent', () => {
    expect(winPercent(0)).toBeCloseTo(50);
    expect(winPercent(100)).toBeCloseTo(59.1, 0);
    expect(winPercent(-300)).toBeCloseTo(100 - winPercent(300));
    expect(winPercent(10000)).toBeGreaterThan(99.99);
  });
  it('cpFromScore', () => {
    expect(cpFromScore({ cp: 35 })).toBe(35);
    expect(cpFromScore({ mate: 3 })).toBe(10000);
    expect(cpFromScore({ mate: -2 })).toBe(-10000);
    expect(cpFromScore({ cp: 50000 })).toBe(10000);
  });
  it('moveAccuracy', () => {
    expect(moveAccuracy(50, 50)).toBe(100);
    expect(moveAccuracy(50, 60)).toBe(100); // Verbesserung zählt nicht negativ
    expect(moveAccuracy(50, 40)).toBeGreaterThan(55);
    expect(moveAccuracy(50, 40)).toBeLessThan(70);
    expect(moveAccuracy(90, 10)).toBeLessThan(10);
    expect(moveAccuracy(100, 0)).toBeGreaterThanOrEqual(0);
  });
  it('gameAccuracy / openingAccuracy', () => {
    expect(gameAccuracy([])).toBe(0);
    expect(gameAccuracy([100, 100])).toBe(100);
    expect(gameAccuracy([100, 20])).toBeLessThan(60);
    expect(openingAccuracy([80, 100])).toBe(90);
    expect(openingAccuracy([])).toBe(0);
  });
  it('openingPlies', () => {
    const m = Array.from({ length: 60 }, () => 'x');
    expect(openingPlies(m, 'w', 10)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(openingPlies(m, 'b', 10)).toEqual([1, 3, 5, 7, 9, 11]);
    expect(openingPlies(m, 'w', null)).toHaveLength(15);
    expect(openingPlies(m.slice(0, 5), 'b', 40)).toEqual([1, 3]);
    expect(openingPlies(m, 'w', 0)).toEqual([0]);
  });
});

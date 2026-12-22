import { describe, expect, it } from 'vitest';
import { defaultStore, newRecord } from './progress-core';
import { recentOpenings, tileStatus } from './home-core';

const rec = (o: object) => ({ ...newRecord(), ...o });

describe('tileStatus', () => {
  it('nie geübt: Noch nicht begonnen, kein Balken', () => {
    const t = tileStatus(defaultStore(), 'pirc', 11);
    expect(t).toMatchObject({ kind: 'new', pct: 0 });
  });
  it('gemeistert zählt je Variation, sonst gelöst', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 3, plays: 2, perfect: '2026-12-16', lastPlayed: '2026-12-16T09:00:00Z' });
    s.variations['pirc/b'] = rec({ stars: 1, plays: 1, lastPlayed: '2026-12-01T09:00:00Z' });
    s.variations['pircx/z'] = rec({ stars: 3, plays: 1 });
    const t = tileStatus(s, 'pirc', 4);
    expect(t).toMatchObject({ kind: 'started', solved: 2, mastered: 1, gold: false, pct: 50 });
    s.variations['pirc/a'].perfect = undefined;
    expect(tileStatus(s, 'pirc', 4).mastered).toBe(0);
  });
  it('alle Variationen perfekt gespielt: gold', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 3, plays: 1, perfect: '2026-12-16' });
    s.variations['pirc/b'] = rec({ stars: 1, plays: 1, perfect: '2026-12-17' });
    expect(tileStatus(s, 'pirc', 2)).toMatchObject({ mastered: 2, gold: true });
    expect(tileStatus(s, 'pirc', 3)).toMatchObject({ mastered: 2, gold: false });
  });
  it('Eintrag mit fremdem Präfix zählt nicht', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 3, plays: 1, perfect: '2026-12-16' });
    s.variations['pircx/z'] = rec({ stars: 3, plays: 1, perfect: '2026-12-16' });
    expect(tileStatus(s, 'pirc', 2)).toMatchObject({ mastered: 1, gold: false });
  });
  it('aus v1 übernommene Sterne ohne Datum gelten als begonnen', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 2 });
    expect(tileStatus(s, 'pirc', 5)).toMatchObject({ kind: 'started', solved: 1 });
  });
});

describe('recentOpenings', () => {
  it('ordnet nach der jüngsten Übung, ohne nie geübte', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ lastPlayed: '2026-12-16T09:00:00Z' });
    s.variations['pirc/b'] = rec({ lastPlayed: '2026-12-01T09:00:00Z' });
    s.variations['caro/a'] = rec({ lastPlayed: '2026-12-18T09:00:00Z' });
    s.variations['ruy/a'] = rec({ stars: 3 });
    expect(recentOpenings(s)).toEqual(['caro', 'pirc']);
  });
});

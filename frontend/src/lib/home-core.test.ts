import { describe, expect, it } from 'vitest';
import { defaultStore, newRecord } from './progress-core';
import { tileStatus } from './home-core';

const NOW = new Date(2026, 11, 19, 12);
const rec = (o: object) => ({ ...newRecord(), ...o });

describe('tileStatus', () => {
  it('nie geübt: Noch nicht begonnen, kein Balken', () => {
    const t = tileStatus(defaultStore(), 'pirc', 11, NOW);
    expect(t).toMatchObject({ kind: 'new', pct: 0 });
  });
  it('perfekt hat Vorrang, sonst gelöst; „zuletzt“ und auffrischen', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 3, plays: 2, perfect: '2026-12-16', lastPlayed: '2026-12-16T09:00:00Z' });
    s.variations['pirc/b'] = rec({ stars: 1, plays: 1, lastPlayed: '2026-12-01T09:00:00Z' });
    s.variations['pircx/z'] = rec({ stars: 3, plays: 1 });
    const t = tileStatus(s, 'pirc', 4, NOW);
    expect(t).toMatchObject({ kind: 'started', solved: 2, perfect: 1, pct: 50 });
    s.variations['pirc/a'].perfect = undefined;
    expect(tileStatus(s, 'pirc', 4, NOW).perfect).toBe(0);
    s.variations['pirc/a'].lastPlayed = '2026-10-01T00:00:00Z';
    s.variations['pirc/b'].lastPlayed = '2026-10-02T00:00:00Z';
    expect(tileStatus(s, 'pirc', 4, NOW)).toMatchObject({ stale: true });
  });
  it('aus v1 übernommene Sterne ohne Datum gelten als begonnen', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 2 });
    expect(tileStatus(s, 'pirc', 5, NOW)).toMatchObject({ kind: 'started', solved: 1 });
  });
});

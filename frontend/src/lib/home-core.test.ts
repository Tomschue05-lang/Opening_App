import { describe, expect, it } from 'vitest';
import { defaultStore, newRecord } from './progress-core';
import { fenPieces, lastPlayedVariation, pieceSpot, tileStatus, todaySummary } from './home-core';

const NOW = new Date(2026, 11, 19, 12);
const rec = (o: object) => ({ ...newRecord(), ...o });

describe('todaySummary', () => {
  it('leerer Store: nichts zu zeigen', () => {
    const t = todaySummary(defaultStore(), NOW);
    expect(t).toMatchObject({ due: 0, dueOpenings: 0, empty: true });
    expect(t.resume).toBeUndefined();
    expect(t.elo).toBeUndefined();
  });
  it('zählt fällige Linien und Openings, findet die zuletzt gespielte', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 1, plays: 1, due: '2026-12-18', lastPlayed: '2026-12-10T10:00:00Z' });
    s.variations['pirc/b'] = rec({ stars: 1, plays: 1, due: '2026-12-19', lastPlayed: '2026-12-12T10:00:00Z' });
    s.variations['danish/c'] = rec({ stars: 2, plays: 3, due: '2026-12-01', lastPlayed: '2026-12-17T10:00:00Z' });
    s.variations['x/y'] = rec({ stars: 1, plays: 1, due: '2027-01-01' });
    const t = todaySummary(s, NOW);
    expect(t).toMatchObject({ due: 3, dueOpenings: 2, empty: false });
    expect(t.resume).toMatchObject({ opening: 'danish', variation: 'c' });
  });
  it('Elo nur mit gewerteten Partien, Trend gegenüber Start', () => {
    const s = defaultStore();
    s.rating.overall = { rating: 1230, games: 2, history: [{ date: '2026-12-18', rating: 1215 }, { date: '2026-12-19', rating: 1230 }] };
    expect(todaySummary(s, NOW).elo).toEqual({ rating: 1230, trend: 30, games: 2 });
  });
});

describe('lastPlayedVariation', () => {
  it('Variations-ID darf Schrägstriche enthalten, ohne lastPlayed kein Treffer', () => {
    const s = defaultStore();
    s.variations['a/b'] = rec({ stars: 1 });
    expect(lastPlayedVariation(s)).toBeUndefined();
    s.variations['a/b/c'] = rec({ lastPlayed: '2026-12-01T00:00:00Z' });
    expect(lastPlayedVariation(s)).toMatchObject({ opening: 'a', variation: 'b/c' });
  });
});

describe('tileStatus', () => {
  it('nie geübt: Noch nicht begonnen, kein Balken', () => {
    const t = tileStatus(defaultStore(), 'pirc', 11, NOW);
    expect(t).toMatchObject({ kind: 'new', label: 'Noch nicht begonnen', pct: 0, seen: '' });
  });
  it('perfekt hat Vorrang, sonst gelöst; „zuletzt“ und auffrischen', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 3, plays: 2, perfect: '2026-12-16', lastPlayed: '2026-12-16T09:00:00Z' });
    s.variations['pirc/b'] = rec({ stars: 1, plays: 1, lastPlayed: '2026-12-01T09:00:00Z' });
    s.variations['pircx/z'] = rec({ stars: 3, plays: 1 });
    const t = tileStatus(s, 'pirc', 4, NOW);
    expect(t).toMatchObject({ kind: 'started', solved: 2, perfect: 1, label: '1 / 4 perfekt', seen: 'zuletzt vor 3 Tagen', pct: 50 });
    s.variations['pirc/a'].perfect = undefined;
    expect(tileStatus(s, 'pirc', 4, NOW).label).toBe('2 / 4 gelöst');
    s.variations['pirc/a'].lastPlayed = '2026-10-01T00:00:00Z';
    s.variations['pirc/b'].lastPlayed = '2026-10-02T00:00:00Z';
    expect(tileStatus(s, 'pirc', 4, NOW)).toMatchObject({ stale: true, seen: 'auffrischen' });
  });
  it('aus v1 übernommene Sterne ohne Datum gelten als begonnen', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 2 });
    expect(tileStatus(s, 'pirc', 5, NOW)).toMatchObject({ kind: 'started', label: '1 / 5 gelöst', seen: '' });
  });
});

describe('fenPieces / pieceSpot', () => {
  it('liest die Grundstellung', () => {
    const p = fenPieces('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(p).toHaveLength(32);
    expect(p.find((x) => x.role === 'king' && x.color === 'white')).toMatchObject({ file: 4, row: 7 });
  });
  it('ungültige FEN ergibt nichts', () => {
    expect(fenPieces('')).toEqual([]);
    expect(fenPieces(undefined)).toEqual([]);
    expect(fenPieces('x/y')).toEqual([]);
  });
  it('dreht das Brett für Schwarz', () => {
    expect(pieceSpot({ file: 0, row: 0 }, false)).toEqual({ left: 0, top: 0 });
    expect(pieceSpot({ file: 0, row: 0 }, true)).toEqual({ left: 87.5, top: 87.5 });
  });
});

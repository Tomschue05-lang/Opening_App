import { describe, expect, it } from 'vitest';
import type { OpeningOverview, Side } from './api';
import { defaultStore, newRecord } from './progress-core';
import { searchOpenings, tileStatus } from './home-core';

const rec = (o: object) => ({ ...newRecord(), ...o });

describe('tileStatus', () => {
  it('nie gelernt: 0 Kapitel, kein Balken', () => {
    const t = tileStatus(defaultStore(), 'pirc', 11);
    expect(t).toEqual({ chapters: 0, mastered: 0, gold: false, pct: 0 });
  });
  it('2 Kapitel füllen den Balken halb', () => {
    const s = defaultStore();
    s.lessons.pirc = { parts: [0, 2], lines: [] };
    expect(tileStatus(s, 'pirc', 11)).toMatchObject({ chapters: 2, pct: 50 });
  });
  it('Partie und Vertiefen zählen nicht', () => {
    const s = defaultStore();
    s.lessons.pirc = { parts: [1, 4, 5], lines: [] };
    expect(tileStatus(s, 'pirc', 11)).toMatchObject({ chapters: 1, pct: 25 });
  });
  it('gemeistert zählt je Variation', () => {
    const s = defaultStore();
    s.variations['pirc/a'] = rec({ stars: 3, plays: 2, perfect: '2026-12-16', lastPlayed: '2026-12-16T09:00:00Z' });
    s.variations['pirc/b'] = rec({ stars: 1, plays: 1, lastPlayed: '2026-12-01T09:00:00Z' });
    expect(tileStatus(s, 'pirc', 4)).toMatchObject({ mastered: 1, gold: false });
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
});

describe('searchOpenings', () => {
  const opening = (id: string, name: string, side: Side, titles: OpeningOverview['titles'] = []) =>
    ({ id, name, side, description: '', parent_name: '', groups: [], titles }) as unknown as OpeningOverview;
  const openings = [
    opening('pirc', 'Pirc Defense', 'b', [
      { id: 'a', title: 'Österreichischer Angriff' },
      { id: 'b', title: '5.exd6 cxd6', book_name: 'Alekhine Defense: Exchange Variation, Voronezh Variation' },
    ]),
    opening('austrian', 'Österreich Gambit', 'w'),
  ];
  const found = (query: string) => searchOpenings(openings, query).map((r) => [r.opening.id, r.hit]);

  it('ohne Suche alles in ursprünglicher Reihenfolge, ohne Treffer-Namen', () => {
    expect(found('  ')).toEqual([
      ['pirc', undefined],
      ['austrian', undefined],
    ]);
  });
  it('Openings, die selbst passen, stehen vor denen mit passender Variation', () => {
    expect(found('österreich')).toEqual([
      ['austrian', undefined],
      ['pirc', 'Österreichischer Angriff'],
    ]);
  });
  it('findet Buchname und Seite, Opening-Name zählt bei Variationen mit', () => {
    expect(found('voronezh')).toEqual([['pirc', 'Voronezh Variation']]);
    expect(found('pirc voronezh')).toEqual([['pirc', 'Voronezh Variation']]);
    expect(found('schwarz')).toEqual([['pirc', undefined]]);
    expect(found('gibt es nicht')).toEqual([]);
  });
});

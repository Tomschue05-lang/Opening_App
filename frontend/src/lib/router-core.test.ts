import { describe, expect, it } from 'vitest';
import { legacyHash, parse, viewAfter } from './router-core';

describe('router parse', () => {
  it('kennt normale Routen', () => {
    expect(parse('#/o/pirc')).toEqual({ page: 'opening', opening: 'pirc' });
    expect(parse('#/review')).toEqual({ page: 'perfect', openings: [] });
  });
  it('dekodiert Prozent-Zeichen', () => {
    expect(parse('#/o/a%20b')).toEqual({ page: 'opening', opening: 'a b' });
  });
  it('kaputte Kodierung fällt auf die Startseite', () => {
    expect(parse('#/o/%E0%A4%A')).toEqual({ page: 'home' });
    expect(parse('#/%')).toEqual({ page: 'home' });
  });
});

describe('router Repertoire-Baum', () => {
  it('kennt Stellungen im Baum und die Liste', () => {
    expect(parse('#/')).toEqual({ page: 'home' });
    expect(parse('#/z/e4,e5,Nf3')).toEqual({ page: 'home', moves: ['e4', 'e5', 'Nf3'] });
    expect(parse('#/z/e4,Qxf7%2B')).toEqual({ page: 'home', moves: ['e4', 'Qxf7+'] });
    expect(parse('#/z')).toEqual({ page: 'home' });
    expect(parse('#/liste')).toEqual({ page: 'list' });
    expect(parse('#/liste/caro-kann')).toEqual({ page: 'list-opening', opening: 'caro-kann' });
  });
});

describe('router Lizenzen', () => {
  it('kennt #/lizenzen', () => {
    expect(parse('#/lizenzen')).toEqual({ page: 'licenses' });
  });
});

describe('router Puzzles', () => {
  it('kennt Auswahl, Vorgabe und Start', () => {
    expect(parse('#/puzzles')).toEqual({ page: 'puzzles' });
    expect(parse('#/puzzles/s/pirc')).toEqual({ page: 'puzzles', ids: ['pirc'] });
    expect(parse('#/puzzles/go/pirc,caro-kann')).toEqual({ page: 'puzzles', ids: ['pirc', 'caro-kann'], go: true });
  });
});

describe('router Meine Partien (abgeschafft)', () => {
  it('führt zu Insights', () => {
    expect(parse('#/partien')).toEqual({ page: 'insights', query: '' });
    expect(legacyHash('#/partien')).toBe('#/insights');
  });
  it('lässt andere Adressen in Ruhe', () => {
    expect(legacyHash('#/insights')).toBeNull();
    expect(legacyHash('#/login/%2Fpartien')).toBeNull();
  });
  it('alte Login-Adressen führen zur Startseite (Login gestrichen)', () => {
    expect(parse('#/login/%2Fpartien')).toEqual({ page: 'home' });
  });
});

describe('Baum oder Liste', () => {
  it('jede Ansicht setzt sich selbst, alle anderen Seiten behalten die letzte', () => {
    expect(viewAfter(parse('#/liste'), 'tree')).toBe('list');
    expect(viewAfter(parse('#/liste/pirc'), 'tree')).toBe('list');
    expect(viewAfter(parse('#/o/pirc'), 'list')).toBe('tree');
    expect(viewAfter(parse('#/'), 'list')).toBe('tree');
    expect(viewAfter(parse('#/o/pirc/v/g1'), 'list')).toBe('list');
    expect(viewAfter(parse('#/insights'), 'tree')).toBe('tree');
  });
});

describe('router Analyse', () => {
  it('kennt #/analyse mit und ohne Partie-Kennung', () => {
    expect(parse('#/analyse')).toEqual({ page: 'analyse' });
    expect(parse('#/analyse/chesscom%3Ag1')).toEqual({ page: 'analyse', key: 'chesscom:g1' });
    expect(parse('#/analyse/https%3A%2F%2Fx.test%2Fgame%2F1')).toEqual({ page: 'analyse', key: 'https://x.test/game/1' });
  });
});

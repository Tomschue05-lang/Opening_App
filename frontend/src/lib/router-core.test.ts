import { describe, expect, it } from 'vitest';
import { legacyHash, parse } from './router-core';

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

describe('router Liste (Startseite)', () => {
  it('zeigt die Liste unter #/', () => {
    expect(parse('#/')).toEqual({ page: 'home' });
    expect(legacyHash('#/')).toBeNull();
  });
  it.each(['#/z', '#/z/e4', '#/z/e4,e5,Nf3', '#/z/e4,Qxf7%2B', '#/liste', '#/liste/x'])('alte Adresse %s führt zur Liste', (hash) => {
    expect(parse(hash)).toEqual({ page: 'home' });
    expect(legacyHash(hash)).toBe('#/');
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

describe('router Analyse', () => {
  it('kennt #/analyse mit und ohne Partie-Kennung', () => {
    expect(parse('#/analyse')).toEqual({ page: 'analyse' });
    expect(parse('#/analyse/chesscom%3Ag1')).toEqual({ page: 'analyse', key: 'chesscom:g1' });
    expect(parse('#/analyse/https%3A%2F%2Fx.test%2Fgame%2F1')).toEqual({ page: 'analyse', key: 'https://x.test/game/1' });
  });
});

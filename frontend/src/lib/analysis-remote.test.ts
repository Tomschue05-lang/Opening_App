import { describe, expect, it } from 'vitest';
import { tacticText, toAnalysisGame, type GameDetail } from './analysis-remote';

const d: GameDetail = {
  game_key: 'chesscom:g1',
  date: '2020-03-01',
  color: 'b',
  result: 'loss',
  my_rating: 1500,
  opp_rating: 1400,
  time_class: 'blitz',
  opening: 'Pirc Defense',
  book_exit_move: 5,
  url: null,
  platform: 'chesscom',
  moves: [
    { ply: 0, color: 'w', by_me: false, san: 'e4', uci: 'e2e4' },
    { ply: 1, color: 'b', by_me: true, san: 'd6', uci: 'd7d6' },
  ],
};

describe('toAnalysisGame', () => {
  it('übernimmt Züge, Seite, Kennung und Titel', () => {
    const g = toAnalysisGame(d);
    expect(g).toMatchObject({ moves: ['e2e4', 'd7d6'], side: 'b', key: 'chesscom:g1', title: 'Pirc Defense · Niederlage · 01.03.2020' });
    expect(g.notes).toBeUndefined();
  });
  it('legt Klassen und Motive je Zug ab', () => {
    const g = toAnalysisGame(d, {
      moves: [
        { ply: 0, class: 'book', best_move: null },
        { ply: 1, class: 'blunder', best_move: 'g8f6', tactics: [{ motif: 'fork', kind: 'missed' }] },
      ],
    });
    expect(g.notes?.[1]).toEqual({ cls: 'blunder', best: 'g8f6', tactic: 'Verpasst: Gabel' });
    expect(g.notes?.[0]?.cls).toBe('book');
  });
});

describe('tacticText', () => {
  it('knapp und je Richtung', () => {
    expect(tacticText(undefined)).toBe('');
    expect(
      tacticText([
        { motif: 'pin', kind: 'allowed' },
        { motif: 'fork', kind: 'missed' },
      ]),
    ).toBe('Zugelassen: Fesselung · Verpasst: Gabel');
    expect(tacticText([{ motif: 'zzz', kind: 'missed' }])).toBe('Verpasst: zzz');
  });
});

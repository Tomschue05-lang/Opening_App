import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import type { TreeNode } from './api';
import { nameOf, countOwn, deviatedBy, endReason, markOf, repertoireReplies, treeDepth } from './play-core';

const node = (san: string | undefined, uci: string | undefined, ...children: TreeNode[]): TreeNode => ({ san, uci, children, ends: [] });
const tree = node(undefined, undefined, node('e4', 'e2e4', node('e5', 'e7e5', node('Nf3', 'g1f3')), node('c5', 'c7c5')));

describe('Repertoire-Baum', () => {
  it('liefert die Antworten nach dem Weg', () => {
    expect(
      repertoireReplies([tree], ['e4'])
        .map((r) => r.san)
        .sort(),
    ).toEqual(['c5', 'e5']);
    expect(repertoireReplies([tree], ['e4', 'e5']).map((r) => r.san)).toEqual(['Nf3']);
    expect(repertoireReplies([tree], ['d4'])).toEqual([]);
  });
  it('zählt eigene Züge im Baum', () => {
    expect(treeDepth(tree, ['e4', 'e5', 'Nf3', 'Nc6'], (i) => i % 2 === 0)).toBe(2);
  });
});

describe('Buch', () => {
  const line = {
    plies: [
      { in_book: true, in_repertoire: true, name: 'A' },
      { in_book: true, in_repertoire: false, name: 'A' },
      { in_book: true, in_repertoire: false, name: 'A' },
      { in_book: false, in_repertoire: false, name: '' },
      { in_book: false, in_repertoire: false, name: '' },
    ],
    theory_end: 3,
  };
  it('Marken', () => {
    expect([0, 1, 3].map((i) => markOf(line, i))).toEqual(['rep', 'book', null]);
  });
  it('zählt eigene Züge bis zum Theorie-Ende', () => {
    // Weiß: Halbzüge 0 und 2 (beide Buch, einer Repertoire); Halbzug 4 liegt hinter dem Ende
    expect(countOwn(line, ['e4', 'e5', 'Nf3', 'a6', 'h4'], 'w')).toEqual({
      ownMovesUntilTheoryEnd: 2,
      ownBookMoves: 2,
      ownRepertoireMoves: 1,
    });
    // Schwarz: Halbzug 1 (Buch) und 3 (abweichend, kein Buch)
    expect(countOwn(line, ['e4', 'e5', 'Nf3', 'a6', 'h4'], 'b')).toEqual({
      ownMovesUntilTheoryEnd: 2,
      ownBookMoves: 1,
      ownRepertoireMoves: 0,
    });
  });
  it('letzter bekannter Name', () => {
    expect(nameOf(line)).toBe('A');
    expect(nameOf(null)).toBe('');
  });
  it('wer abweicht', () => {
    expect(deviatedBy(3, 'w')).toBe('opponent');
    expect(deviatedBy(3, 'b')).toBe('me');
    expect(deviatedBy(null, 'b')).toBeNull();
  });
});

describe('Ende', () => {
  it('nach extraPlies hinter dem Theorie-Ende', () => {
    const g = new Chess();
    expect(endReason(g, 8, 5, 3)).toBeNull();
    expect(endReason(g, 9, 5, 3)).toBe('theory');
    expect(endReason(g, 6, 5, 0)).toBe('theory');
    expect(endReason(g, 60, null, 3)).toBe('limit');
  });
  it('Matt und Remis', () => {
    const g = new Chess();
    for (const m of ['f3', 'e5', 'g4', 'Qh4#']) g.move(m);
    expect(endReason(g, 4, null, 3)).toBe('mate');
    expect(endReason(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), 1, null, 3)).toBe('draw');
  });
});

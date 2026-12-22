import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { pieceAt, playUci, START, turnOf, type Position } from './position';

/** Figurenfeld der FEN aus der eigenen Stellung, zum Vergleich mit chess.js */
function board(pos: Position): string {
  const rows: string[] = [];
  for (let r = 8; r >= 1; r--) {
    let row = '';
    let empty = 0;
    for (const f of 'abcdefgh') {
      const p = pieceAt(pos, f + r);
      if (!p) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += p.side === 'w' ? p.role.toUpperCase() : p.role;
    }
    rows.push(row + (empty || ''));
  }
  return rows.join('/');
}

const games = {
  'Rochade auf beiden Seiten': 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1 d7d6 d2d3 c8g4 b1c3 d8d7 c1e3 e8c8',
  'en passant': 'e2e4 g8f6 e4e5 d7d5 e5d6 c7d6',
  'Umwandlung mit Schlag': 'a2a4 b7b5 a4b5 a7a6 b5a6 c8b7 a6b7 h7h6 b7a8q',
};

describe('playUci', () => {
  for (const [name, line] of Object.entries(games))
    it(`stimmt mit chess.js überein: ${name}`, () => {
      const chess = new Chess();
      let pos = START;
      for (const uci of line.split(' ')) {
        chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
        pos = playUci(pos, uci);
        expect(board(pos)).toBe(chess.fen().split(' ')[0]);
        expect(turnOf(pos)).toBe(chess.turn());
      }
    });

  it('behält die Kennung der Figuren und merkt sich den letzten Zug', () => {
    const pos = playUci(playUci(START, 'e2e4'), 'd7d5');
    const next = playUci(pos, 'e4d5');
    expect(pieceAt(next, 'd5')?.id).toBe('e2');
    expect(next.pieces.find((p) => p.id === 'd7')?.gone).toBe(true);
    expect(next.pieces).toHaveLength(32);
    expect(next.last).toEqual(['e4', 'd5']);
  });

  it('lässt die Stellung stehen, wenn auf dem Feld nichts steht', () => {
    expect(playUci(START, 'e4e5')).toBe(START);
  });
});

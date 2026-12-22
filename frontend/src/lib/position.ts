// Stellung als Liste von Figuren mit fester Kennung: So gleitet jede Figur auf dem Baum-Brett von Feld zu Feld,
// statt neu gezeichnet zu werden. Gespielt wird aus geprüften Zügen (UCI) des Repertoires, ohne Regelprüfung.
import type { Side } from './api';

type Role = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

interface Piece {
  /** Startfeld, bleibt über die ganze Partie gleich */
  id: string;
  square: string;
  side: Side;
  role: Role;
  /** geschlagen: bleibt in der Liste, damit das Element erhalten bleibt */
  gone: boolean;
}

export interface Position {
  pieces: Piece[];
  /** letzter Zug: von, nach */
  last: [string, string] | null;
  ply: number;
}

const FILES = 'abcdefgh';
const BACK = [...'rnbqkbnr'] as Role[];

const rank = (side: Side, r: number, roles: Role[]): Piece[] =>
  roles.map((role, i) => ({ id: FILES[i] + r, square: FILES[i] + r, side, role, gone: false }));

export const START: Position = {
  pieces: [
    ...rank('w', 1, BACK),
    ...rank('w', 2, Array<Role>(8).fill('p')),
    ...rank('b', 7, Array<Role>(8).fill('p')),
    ...rank('b', 8, BACK),
  ],
  last: null,
  ply: 0,
};

export const pieceAt = (pos: Position, square: string) => pos.pieces.find((p) => !p.gone && p.square === square);

export const turnOf = (pos: Position): Side => (pos.ply % 2 ? 'b' : 'w');

/** Turmzug zur Rochade (von, nach), sonst null. */
function castling(king: Piece, from: string, to: string): [string, string] | null {
  if (king.role !== 'k' || Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) !== 2) return null;
  return to[0] === 'g' ? ['h' + from[1], 'f' + from[1]] : ['a' + from[1], 'd' + from[1]];
}

/** Zug ausführen (UCI, z. B. „e2e4“, „e7e8q“); en passant und Rochade inbegriffen. */
export function playUci(pos: Position, uci: string): Position {
  const [from, to] = [uci.slice(0, 2), uci.slice(2, 4)];
  const mover = pieceAt(pos, from);
  if (!mover) return pos;
  const enPassant = mover.role === 'p' && from[0] !== to[0] && !pieceAt(pos, to);
  const hit = enPassant ? to[0] + from[1] : to;
  const rook = castling(mover, from, to);
  const pieces = pos.pieces.map((p) => {
    if (p.gone) return p;
    if (p === mover) return { ...p, square: to, role: (uci[4] as Role | undefined) ?? p.role };
    if (p.square === hit) return { ...p, gone: true };
    return rook && p.square === rook[0] ? { ...p, square: rook[1] } : p;
  });
  return { pieces, last: [from, to], ply: pos.ply + 1 };
}

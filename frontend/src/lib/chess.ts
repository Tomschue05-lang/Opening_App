import { Chess, type Move, type Square } from 'chess.js';
import type { Key } from '@lichess-org/chessground/types';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Legale Zielfelder für chessground. */
export function dests(game: Chess): Map<Key, Key[]> {
  const d = new Map<Key, Key[]>();
  for (const m of game.moves({ verbose: true })) {
    const list = d.get(m.from as Key) ?? [];
    list.push(m.to as Key);
    d.set(m.from as Key, list);
  }
  return d;
}

export const color = (game: Chess) => (game.turn() === 'w' ? 'white' : 'black');

/** Zug ausführen, ohne dass chess.js bei illegalen Zügen eine Exception wirft. */
export function tryMove(game: Chess, mv: string | { from: string; to: string; promotion?: string }): Move | null {
  try {
    return game.move(mv);
  } catch {
    return null;
  }
}

export function uciMove(game: Chess, uci: string): Move | null {
  return tryMove(game, { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
}

export const toUci = (m: Move) => m.from + m.to + (m.promotion ?? '');

/** Bauernumwandlung: bis es eine Auswahl gibt, immer Dame. */
export function promotionFor(game: Chess, from: string, to: string): string | undefined {
  const p = game.get(from as Square);
  return p?.type === 'p' && (to[1] === '8' || to[1] === '1') ? 'q' : undefined;
}

/** Deutsche Figurenkürzel: N→S, B→L, R→T, Q→D, K bleibt. */
export function de(san: string): string {
  return san
    .replace(/O-O-O/g, '0-0-0')
    .replace(/O-O/g, '0-0')
    .replace(/[NBRQ]/g, (c) => ({ N: 'S', B: 'L', R: 'T', Q: 'D' })[c]!);
}

export const strip = (san: string) => san.replace(/[+#!?]/g, '');

/** Hauptvariante (UCI) als SAN-Züge ab einer Stellung. */
export function pvToSan(fen: string, pv: string[], max = 8): Move[] {
  const g = new Chess(fen);
  const out: Move[] = [];
  for (const u of pv.slice(0, max)) {
    const m = uciMove(g, u);
    if (!m) break;
    out.push(m);
  }
  return out;
}

/** "12.Sf3 Lg7 13.0-0" ab einer Stellung. */
export function lineText(fen: string, moves: Move[]): string {
  const parts = fen.split(' ');
  let n = +parts[5];
  let white = parts[1] === 'w';
  return moves
    .map((m, i) => {
      const s = white ? `${n}.${de(m.san)}` : (i === 0 ? `${n}...` : '') + de(m.san);
      if (!white) n++;
      white = !white;
      return s;
    })
    .join(' ');
}

/** Zugnummer-Präfix für einen Halbzug (0-basiert ab Grundstellung). */
export const moveNo = (ply: number) => (ply % 2 === 0 ? `${ply / 2 + 1}.` : `${(ply - 1) / 2 + 1}...`);

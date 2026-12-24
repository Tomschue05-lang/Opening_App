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

/** Gegenstück zu `de`: deutsche Züge aus den Texten als SAN (Sf3 → Nf3, 0-0 → O-O, =D → =Q). */
const fromDe = (zug: string): string => zug.replace(/0/g, 'O').replace(/[SLTD]/g, (c) => ({ S: 'N', L: 'B', T: 'R', D: 'Q' })[c]!);

/** „8...Lg4 9.Sb5“ auf `g` ausführen; null (und `g` halb gezogen), wenn Nummer, Seite oder Zug nicht passen. */
export function playDe(g: Chess, text: string): Move[] | null {
  const out: Move[] = [];
  for (const token of text.trim().split(/\s+/)) {
    const m = token.match(/^(?:(\d+)(\.{3}|\.))?(\S+)$/);
    if (!m || (m[1] && (Number(m[1]) !== g.moveNumber() || (m[2] === '...') !== (g.turn() === 'b')))) return null;
    const mv = tryMove(g, strip(fromDe(m[3])));
    if (!mv) return null;
    out.push(mv);
  }
  return out;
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

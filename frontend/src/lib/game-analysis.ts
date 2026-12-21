// Partie durchgehen (Task I9): Zugliste ↔ Stellungen, Fehlerklassen nach Win%-Verlust wie bei Lichess.
// Reine Funktionen, ohne Svelte.

import { Chess } from 'chess.js';
import { cpFromScore, gameAccuracy, moveAccuracy, winPercent } from './accuracy';
import { START_FEN, tryMove } from './chess';

export type MoveKind = 'best' | 'good' | 'inacc' | 'mistake' | 'blunder';

export const KIND_LABEL: Record<MoveKind, string> = {
  best: 'Bester Zug',
  good: 'Guter Zug',
  inacc: 'Ungenauigkeit',
  mistake: 'Fehler',
  blunder: 'Patzer',
};

export interface GamePositions {
  /** fens[i] = Stellung nach i Halbzügen (fens[0] = Grundstellung); Länge = Züge + 1 */
  fens: string[];
  /** Züge als SAN (aus UCI umgerechnet, falls nötig) */
  sans: string[];
  /** Züge als UCI */
  ucis: string[];
}

/** Zugliste (SAN oder UCI gemischt erlaubt) in Stellungen verwandeln; bei einem unlegalen Zug endet die Partie dort. */
export function positionsOf(moves: string[], startFen = START_FEN): GamePositions {
  const g = new Chess(startFen);
  const fens = [g.fen()];
  const sans: string[] = [];
  const ucis: string[] = [];
  for (const mv of moves) {
    let m = tryMove(g, mv);
    if (!m && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(mv)) m = tryMove(g, { from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] });
    if (!m) break;
    sans.push(m.san);
    ucis.push(m.from + m.to + (m.promotion ?? ''));
    fens.push(g.fen());
  }
  return { fens, sans, ucis };
}

/** Gewinnchance für Weiß (0..100) aus der Bewertung (aus Sicht von Weiß). Ohne Bewertung entscheidet das Ende der Partie. */
export function whiteWin(fen: string, score?: { cp: number } | { mate: number }): number | undefined {
  const g = new Chess(fen);
  if (g.isCheckmate()) return g.turn() === 'w' ? 0 : 100;
  if (g.isStalemate() || g.isDraw()) return 50;
  return score ? winPercent(cpFromScore(score)) : undefined;
}

/** Klasse eines Zugs nach dem Verlust an Gewinnchance (Prozentpunkte) wie bei chess.com: ab 5 Ungenauigkeit, 10 Fehler, 20 Patzer.
 *  Gleiche Schwellen wie warehouse/classify.py (L5b). */
export function kindFromLoss(loss: number, isBest: boolean): MoveKind {
  if (loss >= 20) return 'blunder';
  if (loss >= 10) return 'mistake';
  if (loss >= 5) return 'inacc';
  return isBest || loss < 2 ? 'best' : 'good';
}

export interface MoveReview {
  /** Verlust an Gewinnchance in Prozentpunkten (aus Sicht des Ziehenden) */
  loss: number;
  kind: MoveKind;
  accuracy: number;
  /** bester Zug der Stellung davor (UCI), falls bekannt und nicht gespielt */
  better?: string;
}

/**
 * Bewertung aller Züge. wins[i] = Gewinnchance Weiß in fens[i] (undefined = noch nicht berechnet),
 * best[i] = bester Zug (UCI) in fens[i]. Ergebnis[i] gehört zum Zug i (von fens[i] nach fens[i+1]).
 */
export function reviewMoves(ucis: string[], wins: (number | undefined)[], best: (string | undefined)[]): (MoveReview | undefined)[] {
  return ucis.map((uci, i) => {
    const a = wins[i];
    const b = wins[i + 1];
    if (a === undefined || b === undefined) return undefined;
    const white = i % 2 === 0;
    const before = white ? a : 100 - a;
    const after = white ? b : 100 - b;
    const loss = Math.max(0, before - after);
    const isBest = best[i] === uci;
    return {
      loss,
      kind: kindFromLoss(loss, isBest),
      accuracy: moveAccuracy(before, after),
      better: isBest ? undefined : best[i],
    };
  });
}

export interface GameSummary {
  w: { accuracy: number; inacc: number; mistake: number; blunder: number; moves: number };
  b: { accuracy: number; inacc: number; mistake: number; blunder: number; moves: number };
}

/** Genauigkeit und Zahl der Fehler je Seite (nur bewertete Züge). */
export function summarize(reviews: (MoveReview | undefined)[]): GameSummary {
  const out: GameSummary = {
    w: { accuracy: 0, inacc: 0, mistake: 0, blunder: 0, moves: 0 },
    b: { accuracy: 0, inacc: 0, mistake: 0, blunder: 0, moves: 0 },
  };
  const accs = { w: [] as number[], b: [] as number[] };
  reviews.forEach((r, i) => {
    if (!r) return;
    const s = i % 2 === 0 ? 'w' : 'b';
    out[s].moves++;
    accs[s].push(r.accuracy);
    if (r.kind === 'inacc') out[s].inacc++;
    else if (r.kind === 'mistake') out[s].mistake++;
    else if (r.kind === 'blunder') out[s].blunder++;
  });
  out.w.accuracy = gameAccuracy(accs.w);
  out.b.accuracy = gameAccuracy(accs.b);
  return out;
}

/** Halbzug-Index, zu dem „zum Theorie-Ende“ springt (Stellung nach dem letzten Theoriezug), oder null. */
export function theoryJumpPly(theoryEnd: number | null | undefined, plies: number): number | null {
  if (theoryEnd == null || theoryEnd < 0) return null;
  return Math.min(theoryEnd, plies);
}

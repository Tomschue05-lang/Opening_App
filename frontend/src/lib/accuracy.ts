// Genauigkeit eines Zugs nach der Lichess-Formel. Reine Funktionen, ohne Svelte.

/** Gewinnchance in Prozent (0..100) aus Centipawns, aus Sicht der Seite, deren Wert gegeben ist. */
export function winPercent(cp: number): number {
  const c = Math.max(-10000, Math.min(10000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1);
}

/** Bewertung (cp oder Matt in n Zügen) als Centipawn-Zahl; Matt zählt wie ±10000 cp (also fast 100 % bzw. 0 %). */
export function cpFromScore(s: { cp?: number; mate?: number }): number {
  if (s.mate !== undefined) return s.mate > 0 ? 10000 : s.mate < 0 ? -10000 : 0;
  return Math.max(-10000, Math.min(10000, s.cp ?? 0));
}

/** Genauigkeit eines Zugs (0..100). Beide Werte aus Sicht des Ziehenden, in Prozent. */
export function moveAccuracy(winBefore: number, winAfter: number): number {
  const loss = Math.max(0, winBefore - winAfter);
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669 + 1; // +1 wie Lichess (Unsicherheitsbonus)
  return Math.max(0, Math.min(100, acc));
}

/** Genauigkeit einer Partie: Mittel aus arithmetischem und harmonischem Mittel der Zugwerte. */
export function gameAccuracy(moveAccs: number[]): number {
  if (!moveAccs.length) return 0;
  const n = moveAccs.length;
  const arith = moveAccs.reduce((a, b) => a + b, 0) / n;
  const harm = n / moveAccs.reduce((a, b) => a + 1 / Math.max(b, 1), 0);
  return (arith + harm) / 2;
}

/** Genauigkeit eines Openings: Mittel der Partie-Genauigkeiten. */
export function openingAccuracy(gameAccs: number[]): number {
  if (!gameAccs.length) return 0;
  return gameAccs.reduce((a, b) => a + b, 0) / gameAccs.length;
}

export const MAX_OPENING_MOVES = 15;

/**
 * Halbzug-Indizes (0 = erster Weißzug) der eigenen Züge, die zählen:
 * bis 2 Halbzüge nach dem Theorie-Ende (theoryEnd = Anzahl Halbzüge in der Theorie, null = unbekannt),
 * höchstens 15 eigene Züge.
 */
export function openingPlies(moves: string[], side: 'w' | 'b', theoryEnd: number | null): number[] {
  const limit = theoryEnd === null ? moves.length : Math.min(moves.length, theoryEnd + 2);
  const out: number[] = [];
  for (let i = side === 'w' ? 0 : 1; i < limit && out.length < MAX_OPENING_MOVES; i += 2) out.push(i);
  return out;
}

/**
 * Version der gespeicherten Ergebnisse: Tiefe und Formel. Ändert sich eins davon, wird die Version erhöht,
 * dann gelten alte Ergebnisse nicht mehr und werden neu gerechnet. Muss zu ACCURACY_VERSION in
 * backend/opening_trainer/accuracy.py passen (geprüft über accuracy-vectors.json).
 */
export const ACCURACY_VERSION = 'sf19lite-d12-f2';

export interface MoveAcc {
  ply: number;
  san: string;
  acc: number;
}

/** Halbzug-Indizes der Stellungen, die Stockfish bewerten muss (vor und nach jedem zählenden Zug), aufsteigend. */
export function neededPlies(plies: number[]): number[] {
  const s = new Set<number>();
  for (const p of plies) {
    s.add(p);
    s.add(p + 1);
  }
  return [...s].sort((a, b) => a - b);
}

/**
 * Genauigkeit einer Partie aus den Bewertungen. cp[i] = Bewertung (Centipawns aus Sicht von Weiß) der Stellung
 * nach i Halbzügen; nötig für alle Indizes aus neededPlies.
 */
export function accuracyFromEvals(
  moves: string[],
  side: 'w' | 'b',
  plies: number[],
  cp: (i: number) => number,
): { accuracy: number; perMove: MoveAcc[] } {
  const sign = side === 'w' ? 1 : -1;
  const perMove = plies.map((p) => ({
    ply: p,
    san: moves[p],
    acc: moveAccuracy(winPercent(sign * cp(p)), winPercent(sign * cp(p + 1))),
  }));
  return { accuracy: gameAccuracy(perMove.map((m) => m.acc)), perMove };
}

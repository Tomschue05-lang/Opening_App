// Zugfolgen der Variationen vergleichen: Welche passen zu den gespielten Zügen, wie geht es weiter, ab wo ist eine eigen?
import type { Variation } from './api';

type Line = Pick<Variation, 'id' | 'moves'>;

/** Beginnt die Variation mit diesen Zügen (UCI)? */
export const startsWith = (v: Line, line: string[]) => line.every((uci, i) => v.moves[i]?.uci === uci);

/** Nächste Züge (UCI) der Variationen nach `line`: jeder einmal, in der Reihenfolge der Variationen. */
export function nextMoves(variations: Line[], line: string[]): string[] {
  const next = variations.filter((v) => startsWith(v, line)).flatMap((v) => v.moves[line.length]?.uci ?? []);
  return [...new Set(next)];
}

/** Halbzüge, die alle Variationen gemeinsam haben. */
export function sharedPly(variations: Line[]): number {
  const [first, ...rest] = variations;
  let ply = 0;
  while (first?.moves[ply] && rest.every((v) => v.moves[ply]?.uci === first.moves[ply].uci)) ply++;
  return ply;
}

/** Halbzüge, nach denen eine Variation eindeutig ist: Bis dahin spielt sie das Baum-Brett beim Überfahren vor. */
export function ownPly(v: Line, all: Line[]): number {
  const shared = all.filter((other) => other.id !== v.id).map((other) => sharedPly([v, other]));
  return shared.length ? Math.min(Math.max(...shared) + 1, v.moves.length) : v.moves.length;
}

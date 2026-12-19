// Reine Logik für „Gegen Maia“ (ohne Svelte, getestet in play-core.test.ts)
import { Chess } from 'chess.js';
import type { Side, TreeNode } from './api';
import { strip } from './chess';
import { MAX_PLIES, type BookLine, type FinishedGame } from './play-types';

/** Antworten des Repertoires nach den bisherigen Zügen: aus allen Bäumen, in denen der Weg noch passt. */
export function repertoireReplies(trees: TreeNode[], sans: string[]): { san: string; uci: string }[] {
  const out = new Map<string, string>();
  for (const t of trees) {
    let n: TreeNode | undefined = t;
    for (const s of sans) {
      n = n.children.find((c) => c.san && strip(c.san) === strip(s));
      if (!n) break;
    }
    if (!n) continue;
    for (const c of n.children) if (c.san && c.uci) out.set(c.uci, c.san);
  }
  return [...out].map(([uci, san]) => ({ uci, san }));
}

/** Wie viele der eigenen Züge (Index mit `mine`) folgen dem Baum, bis der Weg ihn verlässt? */
export function treeDepth(tree: TreeNode, sans: string[], mine: (ply: number) => boolean): number {
  let n: TreeNode | undefined = tree;
  let own = 0;
  for (let i = 0; i < sans.length; i++) {
    n = n.children.find((c) => c.san && strip(c.san) === strip(sans[i]));
    if (!n) break;
    if (mine(i)) own++;
  }
  return own;
}

export interface MoveMark {
  /** Repertoire-Zug, anderer Buchzug oder keins von beiden */
  kind: 'rep' | 'book' | null;
}

/** Marke für den Halbzug i aus der Buch-Antwort. */
export function markOf(line: BookLine | null, i: number): MoveMark['kind'] {
  const p = line?.plies[i];
  return !p || !p.in_book ? null : p.in_repertoire ? 'rep' : 'book';
}

/** Name der Eröffnung nach dem letzten Halbzug (leer, wenn keiner bekannt). */
export function nameOf(line: BookLine | null): string {
  // Nach dem Theorie-Ende bleibt der zuletzt bekannte Name stehen
  for (let i = (line?.plies.length ?? 0) - 1; i >= 0; i--) if (line!.plies[i].name) return line!.plies[i].name;
  return '';
}

export type EndReason = FinishedGame['reason'];

/** Ist die Partie zu Ende? Nach `extraPlies` Halbzügen hinter dem Theorie-Ende, bei Matt/Remis, spätestens nach 60 Halbzügen. */
export function endReason(game: Chess, plies: number, theoryEnd: number | null, extraPlies: number): EndReason | null {
  if (game.isCheckmate()) return 'mate';
  if (game.isGameOver()) return 'draw';
  if (theoryEnd !== null && plies - (theoryEnd + 1) >= extraPlies) return 'theory';
  if (plies >= MAX_PLIES) return 'limit';
  return null;
}

/** Zählt die eigenen Züge bis zum Theorie-Ende (einschließlich des abweichenden Zugs). */
export function countOwn(line: BookLine, sans: string[], mySide: Side) {
  const last = line.theory_end ?? sans.length - 1;
  let until = 0;
  let book = 0;
  let rep = 0;
  for (let i = 0; i <= last && i < sans.length; i++) {
    if ((i % 2 === 0) !== (mySide === 'w')) continue;
    until++;
    const p = line.plies[i];
    if (p?.in_book) book++;
    if (p?.in_book && p.in_repertoire) rep++;
  }
  return { ownMovesUntilTheoryEnd: until, ownBookMoves: book, ownRepertoireMoves: rep };
}

export const deviatedBy = (theoryEnd: number | null, mySide: Side): 'me' | 'opponent' | null =>
  theoryEnd === null ? null : (theoryEnd % 2 === 0) === (mySide === 'w') ? 'me' : 'opponent';

/** Bewertung in Centipawns (Weiß) -> aus Sicht des Lernenden. */
export const cpForMe = (cpWhite: number, mySide: Side) => (mySide === 'w' ? cpWhite : -cpWhite);

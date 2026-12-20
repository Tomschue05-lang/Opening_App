// Falsche Züge im Training mit Stockfish erklären (I4).
// Reine Logik (Satzvorlagen aus Bewertungs- und Materialdifferenz) hier, die Engine-Anfrage am Ende.

import { Chess, type PieceSymbol } from 'chess.js';
import { de } from './chess';
import { engine, scoreNum, type Line, type Score } from './engine';

export interface WrongMoveResult {
  /** 'ok' = fast gleich gut wie der Linienzug, 'bad' = Fehler mit Widerlegung */
  kind: 'ok' | 'bad';
  /** Ein Satz für die Sprechblase. Verrät den richtigen Zug nicht. */
  text: string;
  /** Beste Antwort des Gegners (roter Pfeil); nur bei 'bad'. */
  arrow?: { from: string; to: string };
}

/** Bis zu diesem Abstand zum Linienzug (Centipawns) gilt ein Zug als auch spielbar. */
export const OK_LOSS = 30;

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const LOST: Record<PieceSymbol, string> = {
  p: 'einen Bauern',
  n: 'den Springer',
  b: 'den Läufer',
  r: 'den Turm',
  q: 'die Dame',
  k: 'den König',
};
const SIDE = { w: 'Weiß', b: 'Schwarz' } as const;

/** Bewertung in Bauern, eine Nachkommastelle, deutsches Komma: „+1,8“, „−0,4“, „M3“. */
export function fmtPawns(s: Score): string {
  if ('mate' in s) return (s.mate > 0 ? '+' : '−') + 'M' + Math.abs(s.mate);
  const v = Math.round(s.cp / 10) / 10;
  return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',');
}

/** Stellung nach einem UCI-Zug oder null, wenn er illegal ist. */
export function fenAfter(fen: string, uci: string): string | null {
  try {
    const g = new Chess(fen);
    g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return g.fen();
  } catch {
    return null;
  }
}

/**
 * Satz und Pfeil zum falschen Zug.
 * @param fen Stellung vor dem falschen Zug (der Lernende am Zug)
 * @param uci der falsche Zug
 * @param after beste Linie der Stellung nach dem falschen Zug (Gegner am Zug)
 * @param ref Bewertung nach dem Repertoire-Zug (oder vor dem Zug), aus Sicht von Weiß
 * @returns null, wenn sich nichts Sinnvolles sagen lässt (dann bleibt das bisherige Feedback)
 */
export function describeWrongMove(fen: string, uci: string, after: Line | undefined, ref: Score | undefined): WrongMoveResult | null {
  const fa = fenAfter(fen, uci);
  if (!fa || !after || !ref) return null;
  const g = new Chess(fa);
  const opp = g.turn();
  const mover = opp === 'w' ? 'b' : 'w';
  const sign = mover === 'w' ? 1 : -1;
  const loss = (scoreNum(ref) - scoreNum(after.score)) * sign;
  if (loss <= OK_LOSS) return { kind: 'ok', text: 'Auch spielbar, aber hier lernst du einen anderen Zug.' };

  const first = after.pv[0];
  let m;
  try {
    m = first ? g.move({ from: first.slice(0, 2), to: first.slice(2, 4), promotion: first[4] }) : null;
  } catch {
    m = null;
  }
  if (!m) return null;
  const arrow = { from: m.from, to: m.to };
  const san = (m.color === 'b' ? '…' : '') + de(m.san);

  // Matt für den Gegner
  const s = after.score;
  if ('mate' in s && s.mate !== 0 && (s.mate > 0) === (opp === 'w')) {
    const n = Math.abs(s.mate);
    return { kind: 'bad', text: n === 1 ? `Erlaubt Matt: ${san}` : `Erlaubt Matt in ${n}`, arrow };
  }

  // Material: die ersten Züge der Widerlegung (mit Rückschlag) nachspielen
  const lost = materialLoss(fa, after.pv.slice(0, 4), mover);
  if (lost.net >= 1) {
    const top = lost.top;
    const what = top && VALUE[top] === lost.net ? LOST[top] : lost.net === 1 ? 'einen Bauern' : 'Material';
    return { kind: 'bad', text: `Verliert ${what}: ${san}`, arrow };
  }

  // Sonst die Bewertung danach
  const adv = scoreNum(s) * (opp === 'w' ? 1 : -1); // Vorteil des Gegners
  const val = fmtPawns(s);
  if (adv >= 150) return { kind: 'bad', text: `Nach ${san} steht ${SIDE[opp]} deutlich besser (${val})`, arrow };
  if (adv >= 50) return { kind: 'bad', text: `Nach ${san} steht ${SIDE[opp]} besser (${val})`, arrow };
  return { kind: 'bad', text: `Schwächer als der Zug der Linie: ${san} (${val})`, arrow };
}

/**
 * Materialverlust des Ziehenden über die Züge `pv` (Bauerneinheiten, Rückschläge abgezogen),
 * dazu seine wertvollste geschlagene Figur. Mit 4 Halbzügen endet die Folge nach seinem Zug.
 */
export function materialLoss(fen: string, pv: string[], mover: 'w' | 'b'): { net: number; top: PieceSymbol | null } {
  const g = new Chess(fen);
  let net = 0;
  let top: PieceSymbol | null = null;
  for (const u of pv) {
    let m;
    try {
      m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    } catch {
      break;
    }
    if (m.captured) {
      const v = VALUE[m.captured];
      if (m.color === mover) net -= v;
      else {
        net += v;
        if (!top || v > VALUE[top]) top = m.captured;
      }
    }
    if (m.promotion) net += (m.color === mover ? -1 : 1) * (VALUE[m.promotion] - 1);
  }
  return { net, top };
}

/** Eine kurze Suche; liefert die beste Linie oder undefined (Engine fehlt, Zeit abgelaufen). */
function search(fen: string, ms: number): Promise<Line | undefined> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(undefined), ms + 1500);
    engine.analyse(fen, { multipv: 1, depth: 14, movetime: ms }, (a) => {
      if (!a.done) return;
      clearTimeout(timer);
      resolve(a.lines[0]);
    });
  });
}

/**
 * Engine fragen: Stellung nach dem falschen Zug und nach dem Repertoire-Zug, je höchstens `ms` Millisekunden.
 * Liefert null, wenn die Engine nicht verfügbar oder zu langsam ist.
 */
export async function requestWrongMove(fen: string, uci: string, refUci: string | undefined, ms = 350): Promise<WrongMoveResult | null> {
  if (engine.failed) return null;
  const fa = fenAfter(fen, uci);
  if (!fa) return null;
  const after = await search(fa, ms);
  if (!after || engine.failed) return null;
  const fr = refUci ? fenAfter(fen, refUci) : null;
  const ref = fr ? (await search(fr, ms))?.score : engine.cached(fen)?.lines[0]?.score;
  return describeWrongMove(fen, uci, after, ref ?? engine.cached(fen)?.lines[0]?.score);
}

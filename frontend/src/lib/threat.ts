// „Was droht?“: Stellung mit vertauschtem Zugrecht (Nullzug) von Stockfish rechnen lassen.
// Reine Logik (Null-FEN, Satzvorlagen) hier, die Engine-Anfrage am Ende.

import { Chess, type PieceSymbol } from 'chess.js';
import { de } from './chess';
import { engine, scoreNum, type Line, type Score } from './engine';

export interface ThreatResult {
  /** Kurzer Satz, z. B. „Droht Sxe5 und gewinnt einen Bauern“. */
  text: string;
  /** Pfeil für den Zug des Gegners; fehlt bei „Keine direkte Drohung“. */
  arrow?: { from: string; to: string };
  /** Echte Drohung (Materialgewinn, Matt) oder nicht. */
  real: boolean;
}

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const ACC: Record<PieceSymbol, string> = {
  p: 'einen Bauern',
  n: 'einen Springer',
  b: 'einen Läufer',
  r: 'einen Turm',
  q: 'die Dame',
  k: 'den König',
};

/** Mindestgewinn (Centipawns), ab dem eine Drohung als echt gilt. */
const REAL_GAIN = 80;

/**
 * FEN mit der anderen Seite am Zug und ohne En-passant-Feld.
 * `null`, wenn die Seite am Zug im Schach steht oder die Stellung dann illegal wäre.
 */
export function nullFen(fen: string): string | null {
  try {
    if (new Chess(fen).inCheck()) return null;
    const p = fen.split(' ');
    p[1] = p[1] === 'w' ? 'b' : 'w';
    p[3] = '-';
    const f = p.join(' ');
    const g = new Chess(f);
    return g.moves().length ? f : null;
  } catch {
    return null;
  }
}

/** Wertvollste gegnerische Figur, die `sq` nach dem Zug angreift (ohne Bauern). */
function attackTarget(fenAfter: string, sq: string): string | null {
  try {
    const p = fenAfter.split(' ');
    p[3] = '-';
    // Nach dem Zug ist der Gegner am Zug; Zugrecht zurück auf den Ziehenden.
    p[1] = p[1] === 'w' ? 'b' : 'w';
    const h = new Chess(p.join(' '));
    let best: { to: string; v: number } | null = null;
    for (const m of h.moves({ square: sq as never, verbose: true })) {
      if (!m.captured || m.captured === 'p' || m.captured === 'k') continue;
      const v = VALUE[m.captured];
      if (!best || v > best.v) best = { to: m.to, v };
    }
    return best?.to ?? null;
  } catch {
    return null;
  }
}

/**
 * Satz und Pfeil aus dem Engine-Ergebnis der Nullzug-Stellung.
 * @param fen Echte Stellung (Seite X am Zug)
 * @param line Beste Linie der Null-Stellung (Gegner am Zug)
 * @param base Bewertung der echten Stellung (aus Sicht Weiß), falls bekannt
 */
// eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
export function describeThreat(fen: string, line: Line | undefined, base?: Score): ThreatResult {
  const none: ThreatResult = { text: 'Keine direkte Drohung', real: false };
  const nf = nullFen(fen);
  if (!nf || !line?.pv[0]) return none;
  const g = new Chess(nf);
  const uci = line.pv[0];
  let m;
  try {
    m = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  } catch {
    return none;
  }
  const arrow = { from: m.from, to: m.to };
  const san = de(m.san);
  if (
    g.isCheckmate() ||
    ('mate' in line.score && line.score.mate !== 0 && line.score.mate * (m.color === 'w' ? 1 : -1) > 0 && Math.abs(line.score.mate) <= 3)
  ) {
    return { text: g.isCheckmate() ? `Droht ${san}: Matt` : 'Droht Matt', arrow, real: true };
  }
  // Gewinn aus Sicht des Gegners (Zugrecht im Nullzug), gegenüber der echten Stellung
  const sign = m.color === 'w' ? 1 : -1;
  const gain = base ? (scoreNum(line.score) - scoreNum(base)) * sign : scoreNum(line.score) * sign;
  if (gain < REAL_GAIN) return none;
  if (m.captured) return { text: `Droht ${san} und gewinnt ${ACC[m.captured]}`, arrow, real: true };
  if (m.promotion) return { text: `Droht ${san} mit Umwandlung`, arrow, real: true };
  const target = attackTarget(g.fen(), m.to);
  if (g.inCheck()) {
    const extra = target ? ` und Angriff auf ${target}` : '';
    return { text: `Droht ${san} mit Schach${extra}`, arrow, real: true };
  }
  if (target) return { text: `Droht ${san} mit Angriff auf ${target}`, arrow, real: true };
  return { text: `Droht ${san}`, arrow, real: true };
}

/** Engine fragen; liefert `null`, wenn nicht verfügbar. Nur aufrufen, wenn keine andere Suche läuft. */
export function requestThreat(fen: string, base?: Score): Promise<ThreatResult | null> {
  const nf = nullFen(fen);
  if (!nf || engine.failed) return Promise.resolve(null);
  return new Promise((resolve) => {
    let last: ThreatResult | null = null;
    const timer = setTimeout(() => resolve(last), 6000);
    engine.analyse(nf, { multipv: 1, depth: 14, movetime: 1500 }, (a) => {
      if (!a.lines[0]) {
        if (a.done) {
          clearTimeout(timer);
          resolve(describeThreat(fen, undefined, base));
        }
        return;
      }
      last = describeThreat(fen, a.lines[0], base);
      if (a.done) {
        clearTimeout(timer);
        resolve(last);
      }
    });
  });
}

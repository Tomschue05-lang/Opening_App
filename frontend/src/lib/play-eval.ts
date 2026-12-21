// Bewertung der Endstellung und Hilfen für „Gegen Maia“ (O1). Reine Funktionen, die Engine wird hineingereicht.
import type { Analysis, Line, Score } from './engine';

/** Ersatzwert in cpEnd bei Matt (die Anzeige nutzt dann `mate`). */
const MATE_CP_END = 10000;

/** Das, was die Seite von der Engine braucht (entspricht `Engine` aus engine.ts). */
export interface EngineLike {
  failed: boolean;
  analyse(fen: string, opts: { depth?: number; movetime?: number }, onUpdate: (a: Analysis) => void): void;
  stop(): void;
  onStatus(f: () => void): () => unknown;
}

/**
 * Bewertet eine Stellung. Liefert die beste Linie oder `null`, wenn die Engine fehlt, ausfällt
 * oder nicht innerhalb von `timeoutMs` fertig wird (dann gilt die Stellung als nicht bewertet).
 */
export function evaluate(
  engine: EngineLike,
  fen: string,
  opts: { depth?: number; movetime?: number },
  timeoutMs = 20000,
): Promise<Line | null> {
  if (engine.failed) return Promise.resolve(null);
  return new Promise((resolve) => {
    let settled = false;
    // let mit Absicht: settle() liest off und timer, bevor sie unten gesetzt sind (const wäre dort noch nicht initialisiert)
    /* eslint-disable prefer-const */
    let off: (() => unknown) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    /* eslint-enable prefer-const */
    const settle = (v: Line | null, abort = false) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      off?.();
      if (abort) engine.stop();
      resolve(v);
    };
    off = engine.onStatus(() => {
      if (engine.failed) settle(null);
    });
    timer = setTimeout(() => settle(null, true), timeoutMs);
    engine.analyse(fen, opts, (a) => {
      if (a.done) settle(a.lines[0] ?? null);
    });
    if (engine.failed) settle(null);
  });
}

export interface EndScore {
  cpEnd: number; // aus Sicht des Lernenden
  mate?: number; // +1 ich setze matt, −1 ich werde matt gesetzt
}

/** Stockfish-Wert (Weiß) -> Wertung aus Sicht des Lernenden; Matt bleibt Matt. */
export function endScore(score: Score, mySide: 'w' | 'b'): EndScore {
  const k = mySide === 'w' ? 1 : -1;
  if ('mate' in score) {
    if (score.mate === 0) return { cpEnd: 0 };
    const m = Math.sign(score.mate) * k;
    return { cpEnd: m * MATE_CP_END, mate: m };
  }
  return { cpEnd: score.cp * k };
}

/** Endstellung ist Matt: der Spieler am Zug (`turn`) ist matt. */
export function checkmateScore(turn: 'w' | 'b', mySide: 'w' | 'b'): EndScore {
  const m = turn === mySide ? -1 : 1;
  return { cpEnd: m * MATE_CP_END, mate: m };
}

/** Bester Zug (UCI) der Engine oder `null`, wenn sie nicht antwortet. */
export async function engineMove(engine: EngineLike, fen: string): Promise<string | null> {
  const l = await evaluate(engine, fen, { depth: 10, movetime: 700 }, 20000);
  return l?.pv[0] ?? null;
}

/** Wie `items.map(fn)`, aber mit höchstens `limit` gleichzeitigen Aufrufen (schont das Backend). */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

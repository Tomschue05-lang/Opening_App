// Analysemodus: freie Züge für beide Seiten, Navigation, Stockfish mit den 4 besten Zügen.

import { Chess } from 'chess.js';
import type { Key } from '@lichess-org/chessground/types';
import type { Shape } from './shapes';
import { engine, scoreNum, type Analysis as EngineResult } from './engine';
import { requestThreat, nullFen, type ThreatResult } from './threat';
import type { PromotionPiece } from './promotion';
import { promotionFor, START_FEN, strip, toUci, tryMove, uciMove } from './chess';

export interface Classification {
  label: string;
  kind: 'best' | 'ok' | 'inacc' | 'bad';
  san: string;
  best: string;
  loss: number; // Centipawns
}

export class AnalysisBoard {
  readonly baseFen: string;
  /** Die gelernte Zugfolge: Abweichungen davon werden in der Zugliste markiert. */
  readonly reference: string[];

  hist = $state<string[]>([]);
  cur = $state(0);
  fen = $state(START_FEN);
  lastMove = $state<[Key, Key] | undefined>();
  result = $state<EngineResult | null>(null);
  classification = $state<Classification | null>(null);
  threat = $state<ThreatResult | null>(null);
  threatBusy = $state(false);

  constructor(hist: string[], baseFen = START_FEN) {
    this.baseFen = baseFen;
    this.reference = hist.slice();
    this.hist = hist.slice();
    this.goto(hist.length);
  }

  private gameAt(k: number) {
    const g = new Chess(this.baseFen);
    let last = null;
    for (let i = 0; i < k; i++) last = tryMove(g, this.hist[i]);
    return { g, last };
  }

  get game(): Chess {
    return new Chess(this.fen);
  }

  goto(k: number) {
    this.cur = Math.max(0, Math.min(this.hist.length, k));
    const { g, last } = this.gameAt(this.cur);
    this.fen = g.fen();
    this.lastMove = last ? [last.from as Key, last.to as Key] : undefined;
    this.classification = null;
    this.result = null;
    this.threat = null;
    this.threatBusy = false;
    this.run();
  }

  move(from: string, to: string, promotion?: PromotionPiece) {
    const g = new Chess(this.fen);
    const m = tryMove(g, { from, to, promotion: promotion ?? promotionFor(g, from, to) });
    if (!m) {
      this.goto(this.cur);
      return;
    }
    this.playSan(m.san);
  }

  playUci(uci: string) {
    const m = uciMove(new Chess(this.fen), uci);
    if (m) this.playSan(m.san);
  }

  private playSan(san: string) {
    if (this.hist[this.cur] !== san) this.hist = [...this.hist.slice(0, this.cur), san];
    this.goto(this.cur + 1);
  }

  isOffLine(i: number) {
    for (let j = 0; j <= i; j++) if (strip(this.hist[j]) !== strip(this.reference[j] ?? '')) return true;
    return false;
  }

  private run() {
    const fen = this.fen;
    engine.analyse(fen, { multipv: 4, depth: 22, movetime: 4500 }, (r) => {
      if (this.fen !== fen) return;
      this.result = r;
      this.classify();
    });
  }

  /** Bewertet den zuletzt gespielten Zug anhand der Analyse der Stellung davor. */
  private classify() {
    if (this.cur === 0 || !this.result?.lines[0] || this.result.depth < 10) return;
    const { g: before } = this.gameAt(this.cur - 1);
    const prev = engine.cached(before.fen(), 4) ?? engine.cached(before.fen(), 1);
    if (!prev?.lines[0] || prev.depth < 10) return;
    const m = tryMove(new Chess(before.fen()), this.hist[this.cur - 1]);
    if (!m) return;
    const sign = m.color === 'w' ? 1 : -1;
    const best = prev.lines[0];
    const loss = Math.max(0, (scoreNum(best.score) - scoreNum(this.result.lines[0].score)) * sign);
    const same = toUci(m) === best.pv[0];
    let kind: Classification['kind'];
    let label: string;
    if (same || loss <= 15) [kind, label] = ['best', 'Bester Zug'];
    else if (loss <= 40) [kind, label] = ['ok', 'Guter Zug'];
    else if (loss <= 90) [kind, label] = ['inacc', 'Ungenau'];
    else if (loss <= 200) [kind, label] = ['bad', 'Fehler'];
    else [kind, label] = ['bad', 'Grober Fehler'];
    const bm = uciMove(new Chess(before.fen()), best.pv[0]);
    this.classification = { kind, label, san: m.san, best: same ? '' : (bm?.san ?? ''), loss };
  }

  /** „Was droht?“ ist möglich, wenn die Hauptanalyse fertig ist und die Seite am Zug nicht im Schach steht. */
  get canThreat() {
    return !!this.result?.done && !!this.result.lines[0] && nullFen(this.fen) !== null;
  }

  async showThreat() {
    if (!this.canThreat || this.threatBusy) return;
    const fen = this.fen;
    this.threatBusy = true;
    const r = await requestThreat(fen, this.result?.lines[0]?.score);
    if (this.fen !== fen) return;
    this.threatBusy = false;
    this.threat = r;
  }

  /** Roter Pfeil der Drohung; für das Brett, auch ohne Top-4-Anzeige. */
  threatShapes(): Shape[] {
    const a = this.threat?.arrow;
    return a ? [{ orig: a.from, dest: a.to, color: 'red' as const }] : [];
  }

  engineShapes(): Shape[] {
    const eng = (this.result?.lines ?? []).slice(0, 4).map((l, i) => ({
      orig: l.pv[0].slice(0, 2),
      dest: l.pv[0].slice(2, 4),
      color: 'blue' as const,
      faint: i > 0,
    }));
    return [...this.threatShapes(), ...eng];
  }
}

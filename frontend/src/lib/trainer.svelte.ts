// Trainingslogik: läuft über einen Repertoire-Baum. Variation = Baum mit einem Pfad, gemischt = alle Linien.

import { pickBranch } from './branch-pick';
import { Chess } from 'chess.js';
import type { Key } from '@lichess-org/chessground/types';
import type { Side, TreeNode } from './api';
import { de, moveNo, promotionFor, START_FEN, tryMove } from './chess';
import { KIND_COLOR, type Badge, type Shape } from './shapes';

const PIECE: Record<string, string> = {
  p: 'einem Bauern',
  n: 'einem Springer',
  b: 'einem Läufer',
  r: 'einem Turm',
  q: 'der Dame',
  k: 'dem König',
};

export interface Feedback {
  kind: 'good' | 'bad' | 'info';
  title?: string;
  text?: string;
}

/** Falscher Zug ohne gepflegte Alternative, den die Engine erklären darf (I4). */
export interface WrongMove {
  id: number;
  fen: string;
  uci: string;
  san: string;
  /** Repertoire-Zug an dieser Stelle (UCI), zum Vergleich */
  ref?: string;
}

/** Erklärung zum falschen Zug, z. B. aus `lib/wrong-move.ts`. */
export interface WrongExplanation {
  kind: 'ok' | 'bad';
  text: string;
  arrow?: { from: string; to: string };
}

export interface PlayedMove {
  san: string;
  color: Side;
  pre: boolean; // vorgespielt
}

export interface TrainerOptions {
  side: Side;
  mixed: boolean;
  start?: number; // vorgespielte Halbzüge
  bothSides?: () => boolean;
  opponentDelay?: number;
  /** false = ohne Hilfen (Perfektionieren): kein Tipp, kein „Zug zeigen“, keine Kommentare und Pfeile. */
  assist?: boolean;
  /** true = der erste falsche Zug beendet den Versuch (phase 'failed', expectedMove zeigt den richtigen Zug). */
  strict?: boolean;
}

/** Der Zug, den die Linie erwartet hätte (nach dem Scheitern im strengen Modus). */
export interface ExpectedMove {
  san: string;
  from: string;
  to: string;
  ply: number;
  comment: string;
}

export class Trainer {
  private game = new Chess();
  private node: TreeNode;
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly side: Side;
  readonly mixed: boolean;
  readonly assist: boolean;
  readonly strict: boolean;
  private bothSides: () => boolean;
  private delay: number;

  fen = $state(START_FEN);
  /** Zählt hoch, wenn das Brett zwingend neu gesetzt werden muss (z. B. nach abgelehntem Zug). */
  version = $state(0);
  played = $state<PlayedMove[]>([]);
  sanHistory: string[] = [];
  phase = $state<'play' | 'done' | 'failed'>('play');
  /** Nach dem ersten Fehler im strengen Modus: der richtige Zug. */
  expectedMove = $state<ExpectedMove | null>(null);
  feedback = $state<Feedback | null>(null);
  shapes = $state<Shape[]>([]);
  /** Symbol auf dem Zielfeld: ✓ richtig, ✗ falsch. */
  badge = $state<Badge | undefined>();
  lastMove = $state<[Key, Key] | undefined>();
  errors = $state(0);
  hints = $state(0);
  wrongPlies: number[] = []; // Halbzüge (0 = erster Zug der Partie), bei denen ein falscher Zug versucht wurde
  rightPlies: number[] = []; // Halbzüge, die ohne Tipp richtig gespielt wurden
  private showing = false;
  hintLevel = $state(0);
  ends = $state<TreeNode['ends']>([]);
  stars = $state(0);
  opponentThinking = $state(false);
  /** Letzter falscher Zug ohne gepflegte Alternative; null, sobald etwas anderes passiert. */
  wrong = $state<WrongMove | null>(null);
  private wrongId = 0;

  constructor(root: TreeNode, opts: TrainerOptions) {
    this.node = root;
    this.side = opts.side;
    this.mixed = opts.mixed;
    this.bothSides = opts.bothSides ?? (() => false);
    this.delay = opts.opponentDelay ?? 550;
    this.assist = opts.assist ?? true;
    this.strict = opts.strict ?? false;

    for (let i = 0; i < (opts.start ?? 0) && this.node.children.length; i++) {
      this.advance(this.node.children[0], true);
    }
    if (opts.start) {
      const c = this.node.comment;
      this.feedback = { kind: 'info', title: 'Die Partie ist bis hier vorgespielt. Du bist am Zug.', text: this.assist ? c : undefined };
    }
    this.continue();
  }

  get turn(): Side {
    return this.game.turn();
  }

  get userTurn(): boolean {
    // über this.fen (reaktiv), damit Buttons und Anzeige sich nach jedem Zug aktualisieren
    return this.phase === 'play' && (this.bothSides() || this.fen.split(' ')[1] === this.side);
  }

  get inCheck() {
    return this.game.isCheck();
  }

  /** Die Züge, die das Repertoire an dieser Stelle erwartet. */
  private get expected(): TreeNode[] {
    return this.node.children;
  }

  get myMovesTotal(): number {
    let n = 0;
    let node = this.node;
    const done = this.played.filter((p) => !p.pre && p.color === this.side).length;
    while (node.children.length) {
      node = node.children[0];
      if (node.color === this.side) n++;
    }
    return done + n;
  }

  get myMovesDone(): number {
    return this.played.filter((p) => !p.pre && p.color === this.side).length;
  }

  destroy() {
    clearTimeout(this.timer);
  }

  /** Umwandlungsfigur: die aus dem Repertoire (z. B. 7...fxg1=S+), sonst die Dame. */
  private promotion(from: string, to: string): string | undefined {
    if (!promotionFor(this.game, from, to)) return undefined;
    const rep = this.expected.find((c) => c.uci?.length === 5 && c.uci.startsWith(from + to))?.uci;
    return rep ? rep[4] : 'q';
  }

  /** Zug des Lernenden. Gibt true zurück, wenn er angenommen wurde. */
  userMove(from: string, to: string): boolean {
    this.wrong = null;
    if (!this.userTurn) {
      this.version++;
      return false;
    }
    const m = tryMove(this.game, { from, to, promotion: this.promotion(from, to) });
    if (!m) {
      this.version++;
      return false;
    }
    const uci = m.from + m.to + (m.promotion ?? '');
    const match = this.expected.find((c) => c.uci === uci);
    if (match) {
      this.game.undo();
      if (this.hintLevel === 0 && !this.showing) this.rightPlies.push(this.game.history().length);
      this.hintLevel = 0;
      this.advance(match, false);
      this.feedback = { kind: 'good', title: de(m.san), text: this.assist ? match.comment : undefined };
      this.badge = { square: m.to, kind: 'good' };
      this.continue();
      return true;
    }

    this.game.undo();
    this.errors++;
    this.wrongPlies.push(this.game.history().length);
    const alt = this.expected.flatMap((c) => c.alternatives ?? []).find((a) => a.uci === uci);
    if (this.strict) {
      this.fail(from, to, alt?.verdict === 'ok');
      return false;
    }
    let text: string;
    if (alt?.comment) text = alt.comment;
    else if (alt?.verdict === 'ok')
      text = `${de(m.san)} ist auch spielbar, aber in dieser Linie lernst du einen anderen Zug. Versuch es noch einmal.`;
    else text = 'Denk an den Plan dieses Systems und versuch es noch einmal. Mit „Tipp“ bekommst du Hilfe.';
    this.feedback = { kind: 'bad', title: `${de(m.san)} ist nicht der Zug dieser Linie.`, text };
    this.shapes = [
      { orig: from, color: KIND_COLOR.wrong },
      { orig: to, color: KIND_COLOR.wrong },
    ];
    this.badge = { square: to, kind: alt?.verdict === 'ok' ? 'alt' : 'bad' };
    if (!alt && this.assist) this.wrong = { id: ++this.wrongId, fen: this.fen, uci, san: m.san, ref: this.expected[0]?.uci };
    this.version++;
    return false;
  }

  /** Erklärung der Engine zum falschen Zug nachreichen; verfällt, wenn inzwischen etwas anderes passiert ist. */
  explainWrong(id: number, r: WrongExplanation) {
    const w = this.wrong;
    if (!w || w.id !== id || this.phase !== 'play' || this.fen !== w.fen) return;
    const marks: Shape[] = this.shapes.filter((s) => !s.dest);
    if (r.kind === 'ok') {
      this.feedback = { kind: 'info', title: `${de(w.san)} ist nicht der Zug dieser Linie.`, text: r.text };
      this.shapes = [];
      this.badge = { square: w.uci.slice(2, 4), kind: 'alt' };
    } else {
      this.feedback = { kind: 'bad', title: `${de(w.san)} ist nicht der Zug dieser Linie.`, text: r.text };
      if (r.arrow) this.shapes = [...marks, { orig: r.arrow.from, dest: r.arrow.to, color: KIND_COLOR.wrong }];
    }
  }

  /** Strenger Modus: Versuch beendet, der richtige Zug als Pfeil, seine Erklärung in der Sprechblase. */
  private fail(from: string, to: string, playable: boolean) {
    clearTimeout(this.timer);
    this.opponentThinking = false;
    this.phase = 'failed';
    const target = this.expected[0];
    const e = target && tryMove(new Chess(this.fen), target.san!);
    const ply = this.sanHistory.length;
    this.expectedMove = e ? { san: e.san, from: e.from, to: e.to, ply, comment: target.comment ?? '' } : null;
    const label = e ? `${moveNo(ply)}${de(e.san)}` : '';
    this.feedback = {
      kind: 'bad',
      title: e ? (playable ? `Auch spielbar, aber hier kommt ${label}.` : `Richtig war ${label}.`) : 'Das war nicht der Zug dieser Linie.',
      text: target?.comment || 'Der Pfeil zeigt den richtigen Zug.',
    };
    this.shapes = [
      { orig: from, color: KIND_COLOR.wrong },
      { orig: to, color: KIND_COLOR.wrong },
      ...(e ? [{ orig: e.from, dest: e.to, color: KIND_COLOR.plan }] : []),
    ];
    this.badge = { square: to, kind: playable ? 'alt' : 'bad' };
    this.version++;
  }

  private advance(child: TreeNode, pre: boolean) {
    const m = tryMove(this.game, child.san!);
    if (!m) throw new Error(`Repertoire-Zug ${child.san} ist hier illegal`);
    this.node = child;
    this.sanHistory.push(m.san);
    this.played = [...this.played, { san: m.san, color: m.color, pre }];
    this.lastMove = [m.from as Key, m.to as Key];
    this.fen = this.game.fen();
    // Hat ein Gegnerzug keinen eigenen Kommentar, bleiben Erklärung und Pfeile zum eigenen Zug stehen.
    const shapes = this.assist ? this.noteShapes(child) : [];
    if (pre || shapes.length || child.comment || child.color === this.side) this.shapes = shapes;
    this.badge = undefined;
  }

  private noteShapes(n: TreeNode): Shape[] {
    return [
      ...(n.marks ?? []).map((s) => ({ orig: s, color: KIND_COLOR.mark })),
      ...(n.arrows ?? []).map(([a, b, k]) => ({ orig: a, dest: b, color: KIND_COLOR[k] })),
    ];
  }

  /** Nach jedem Zug: fertig? Sonst ggf. den Gegner ziehen lassen. */
  private continue() {
    const children = this.expected;
    const canStop = this.node.ends.length > 0;
    if (!children.length || (this.mixed && canStop && Math.random() < 1 / (children.length + 1))) {
      this.finish();
      return;
    }
    if (!this.userTurn) {
      this.opponentThinking = true;
      this.timer = setTimeout(() => this.opponentMove(), this.delay);
    }
  }

  private opponentMove() {
    this.opponentThinking = false;
    this.wrong = null;
    if (this.phase !== 'play') return;
    const options = this.expected;
    // Gemischt: unter den Repertoire-Antworten des Gegners nach realer Häufigkeit gewichtet (Untergrenze je Zweig)
    const child = this.mixed ? pickBranch(options) : options[0];
    this.advance(child, false);
    if (child.comment && this.assist) this.feedback = { kind: 'info', title: de(child.san!), text: child.comment };
    this.continue();
  }

  hint() {
    if (!this.assist || !this.userTurn) return;
    this.wrong = null;
    const target = this.expected[0];
    const g = new Chess(this.fen);
    const m = tryMove(g, target.san!);
    if (!m) return;
    this.hints++;
    this.hintLevel = Math.min(this.hintLevel + 1, 3);
    const custom = target.hint;
    if (this.hintLevel === 1) {
      this.feedback = { kind: 'info', title: 'Tipp', text: custom || `Ziehe mit ${PIECE[m.piece]}.` };
    } else if (this.hintLevel === 2) {
      this.feedback = { kind: 'info', title: 'Tipp 2', text: `Die markierte Figur auf ${m.from} zieht.${custom ? ' ' + custom : ''}` };
      this.shapes = [{ orig: m.from, color: KIND_COLOR.hint }];
    } else {
      this.feedback = { kind: 'info', title: 'Tipp 3', text: 'Der Pfeil zeigt den Zug. Spiel ihn jetzt selbst.' };
      this.shapes = [{ orig: m.from, dest: m.to, color: KIND_COLOR.hint }];
    }
  }

  showMove() {
    if (!this.assist || !this.userTurn) return;
    const target = this.expected[0];
    const g = new Chess(this.fen);
    const m = tryMove(g, target.san!);
    if (!m) return;
    this.hints += 2;
    this.showing = true;
    this.userMove(m.from, m.to);
    this.showing = false;
  }

  /** Nach Änderung von „beide Seiten selbst ziehen“. */
  resume() {
    if (this.phase === 'play' && !this.userTurn && !this.opponentThinking) this.continue();
  }

  private finish() {
    this.phase = 'done';
    this.opponentThinking = false;
    this.ends = this.node.ends;
    this.stars = this.errors === 0 && this.hints === 0 ? 3 : this.errors + this.hints <= 2 ? 2 : 1;
  }
}

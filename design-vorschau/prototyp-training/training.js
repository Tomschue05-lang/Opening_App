// Ablauf einer Linie. Nichts hier sperrt die Eingabe: Wer das Brett anfasst, beendet alles, was noch läuft.
import { Chess } from './chess.js';
import { Board } from './brett.js';
import { LINIE as MARSHALL } from './linie.js';

// Die geladene Linie. setze() tauscht alles auf einmal, wer importiert, sieht immer den aktuellen Stand.
export let LINIE = MARSHALL, N = LINIE.length, OWN = Math.ceil(N / 2);
/** Ab diesem Halbzug wird geübt. Davor liegen Züge, die eine frühere Variation schon gezeigt hat. */
export let AB = 0;
/** 0 = du spielst Weiß, 1 = Schwarz. */
export let ICH = 0;
export const meins = (i) => i % 2 === ICH;
export const de = (san) => san.replaceAll('O', '0').replace(/[KQRBN]/g, (c) => ({ K: 'K', Q: 'D', R: 'T', B: 'L', N: 'S' })[c]);
export const nr = (i) => `${(i >> 1) + 1}${i % 2 ? '…' : '.'}`;
export let TITLE = 'Marshall-Angriff';
/** So geht es weiter: die nächsten Züge der Theorie, mit Stockfish geprüft. f = Felder, um die es geht, a = Pfeile. */
export let FOLGE = [
  { san: 'Rae8', text: 'Der Turm nimmt e3 ins Visier.', f: ['e3'], a: ['e8e3'] },
  { san: 'Nd2', text: 'Dein Springer deckt f1 und f3.', f: ['f1', 'f3'], a: ['d2f1', 'd2f3'] },
  { san: 'Re6', text: 'Der Turm will über h6 gegen h2.', f: ['h6', 'h2'], a: ['e6h6'] },
  { san: 'Qf1', text: 'Deine Dame vertreibt die Dame auf h3.', f: ['h3'], a: ['f1h3'] },
];
export let M = N + FOLGE.length;
/** Endstellung: die Pläne beider Seiten, einer nach dem anderen. Markiert wird nur, was der Satz nennt. */
export let PLAN = { text: 'Deck f1 und f3, achte auf e3 und h2.', ideen: [
  { ich: true, text: 'Dein Springer deckt f1 und f3.', a: ['b1d2'], f: ['f1', 'f3'] },
  { ich: true, text: 'Deine Dame vertreibt die Dame auf h3.', a: ['d3f1'], f: ['h3'] },
  { ich: false, text: 'Der Turm nimmt e3 ins Visier.', a: ['a8e8'], f: ['e3'] },
] };
let steps = [];
function bau() {
  steps = [];
  const c = new Chess();
  steps.push({ chess: new Chess() });
  for (const p of [...LINIE, ...FOLGE]) { const m = c.move(p.san); steps.push({ m, chess: new Chess(c.fen()) }); }
}
bau();
export function setze(x) {
  ({ linie: LINIE, titel: TITLE, folge: FOLGE, plan: PLAN, ich: ICH, ab: AB = 0 } = x);
  N = LINIE.length;
  M = N + FOLGE.length;
  OWN = LINIE.filter((_, k) => k >= AB && meins(k)).length;
  bau();
}
export const at = (i) => steps[i].chess;
export const mv = (i) => steps[i + 1].m;

const files = { move: 'move-self', opp: 'move-opponent', capture: 'capture', castle: 'castle', wrong: 'illegal', done: 'game-end' };
export const opts = { sound: true, both: false, ev: false };
function sound(k) {
  if (!opts.sound) return;
  const a = new Audio(`/sounds/${files[k]}.mp3`);
  a.play().catch(() => {}); // ohne Datei oder Freigabe bleibt es still
}
const kind = (m, base) => (/[kq]/.test(m.flags) ? 'castle' : m.captured ? 'capture' : base);

export class Training {
  constructor(boardEl, ply = 0, watch = false) {
    this.watch = watch; // Ansehen: blättern statt ziehen
    this.ply = ply;
    this.errors = this.helps = 0;
    this.view = null;
    this.note = null; // Meldung statt des Zugkommentars: Fehler, Tipp
    this.timer = 0;
    this.board = new Board(boardEl, {
      grab: () => this.settle(),
      tryMove: (a, b) => this.tryMove(a, b),
    });
    this.board.flip = ICH === 1;
    this.board.drawCoords();
    this.board.legal = (sq) => (this.myTurn ? at(this.ply).moves({ square: sq, verbose: true }).map((m) => m.to) : []);
  }
  start(ui) {
    this.ui = ui;
    this.show();
    if (AB && this.cur === AB) { this.board.set(at(0)); this.board.wandle(at(AB)); this.paint(); } // die übersprungenen Züge gleiten zusammen in die Stellung
    if (!this.done && !meins(this.ply)) this.reply(2200);
  }
  get done() { return this.ply >= N; }
  get myTurn() { return !this.watch && !this.done && this.view === null && (opts.both || meins(this.ply)); }
  get cur() { return this.view ?? this.ply; }
  get stars() { const s = this.errors + this.helps; return s === 0 ? 3 : s <= 2 ? 2 : 1; }
  /** Laufendes sofort abschließen: wartender Gegnerzug, Schluss-Animation, Rückblick. */
  settle() {
    if (this.timer) { clearTimeout(this.timer); this.timer = 0; if (this.done) return void this.ui.finish(true); this.opponent(0); }
    this.ui.stop?.();
    if (this.view !== null) this.go(this.ply);
  }
  /** Stellung ohne Animation zeigen (Sprung, Neustart). */
  show() { this.board.deselect(); this.board.set(at(this.cur)); this.paint(); this.ui.jump?.(); }
  paint() {
    const i = this.cur - 1, b = this.board;
    b.mark('last', i >= 0 ? [mv(i).from, mv(i).to] : []);
    this.ui.render(this);
  }
  go(n) {
    if (this.timer) this.settle();
    this.ui.stop?.();
    const from = this.cur;
    n = Math.max(0, Math.min(this.watch || this.done ? M : this.ply, n));
    if (n === from) return;
    if (this.watch) this.ply = n;
    this.view = n === this.ply ? null : n;
    this.note = null;
    // Ein Schritt gleitet, ein Sprung steht sofort. Gedrückt gehaltene Taste: jeder Schritt übernimmt den laufenden.
    if (Math.abs(n - from) > 1) return this.show();
    this.board.deselect();
    if (n > from) { this.board.move(mv(from), at(n), 140); sound(kind(mv(from), meins(from) ? 'move' : 'opp')); }
    else this.board.back(mv(n), at(n), 140);
    this.paint();
  }
  tryMove(from, to) {
    const m = at(this.ply).moves({ square: from, verbose: true }).find((x) => x.to === to);
    const el = this.board.at.get(from), i = this.ply;
    if (!m) return this.board.home(el, from);
    if (m.san !== LINIE[i].san) {
      this.errors++;
      this.note = { bad: true, head: `${de(m.san)} passt hier nicht`, text: LINIE[i].hint };
      this.paint();
      this.board.mark('bad', [to]);
      this.ui.wrong(m, el);
      return sound('wrong');
    }
    this.advance(m, 140);
    this.ui.right(m, this.board.at.get(to));
    sound(kind(m, 'move'));
    this.next();
  }
  advance(m, dur) {
    this.note = null;
    this.ply++;
    this.board.mark('bad', []);
    this.board.move(m, at(this.ply), dur);
    this.paint();
  }
  next() {
    if (this.done) this.timer = setTimeout(() => { this.timer = 0; sound('done'); this.ui.finish(); this.tour(); }, 260);
    else this.reply();
  }
  reply(wait = 320) { if (!opts.both && !this.watch) this.timer = setTimeout(() => { this.timer = 0; this.opponent(180); }, wait); }
  opponent(dur) {
    const m = mv(this.ply);
    this.advance(m, dur);
    this.ui.opp?.(m);
    sound(kind(m, 'opp'));
    if (this.done) this.next(); // Linie endet mit einem Gegnerzug
  }
  hint() {
    this.settle();
    if (!this.myTurn) return;
    this.helps++;
    this.note = { head: 'Tipp', text: LINIE[this.ply].hint || 'Denk an das Zentrum.' };
    this.paint();
  }
  reveal() {
    this.settle();
    if (!this.myTurn) return;
    this.helps++;
    const m = mv(this.ply);
    this.note = { head: de(m.san), text: LINIE[this.ply].hint };
    this.paint();
    this.board.arrows([['Y', m.from, m.to]]);
  }
  restart(ply = AB) {
    clearTimeout(this.timer);
    this.timer = 0;
    this.ui.stop?.();
    this.ply = ply;
    this.view = this.note = null;
    this.errors = this.helps = 0;
    this.board.mark('bad', []);
    this.show();
    if (!this.watch && !this.done && !meins(ply)) this.reply(2200);
  }
  destroy() { clearTimeout(this.timer); this.ui.stop?.(); }
}

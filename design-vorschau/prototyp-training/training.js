// Ablauf einer Linie. Nichts hier sperrt die Eingabe: Wer das Brett anfasst, beendet alles, was noch läuft.
import { Chess } from './chess.js';
import { Board } from './brett.js';
import { LINIE } from './linie.js';

export const N = LINIE.length;
export const OWN = Math.ceil(N / 2);
export const de = (san) => san.replaceAll('O', '0').replace(/[KQRBN]/g, (c) => ({ K: 'K', Q: 'D', R: 'T', B: 'L', N: 'S' })[c]);
export const nr = (i) => `${(i >> 1) + 1}${i % 2 ? '…' : '.'}`;
export const TITLE = 'Marshall-Angriff';
export const PLANS = [
  { text: 'Sd2 deckt f3 und f1', a: ['G', 'b1', 'd2'] },
  { text: 'Lb3 drückt auf d5', a: ['G', 'b3', 'd5'] },
  { text: 'Schwarz: Tae8 gegen Te1', a: ['R', 'a8', 'e8'] },
  { text: 'Schwarz: Sf4 greift g2 an', a: ['R', 'd5', 'f4'] },
];
const steps = [];
{
  const c = new Chess();
  steps.push({ chess: new Chess() });
  for (const p of LINIE) { const m = c.move(p.san); steps.push({ m, chess: new Chess(c.fen()) }); }
}
export const why = (i) => LINIE[i].arrows.filter(([, a, b]) => a !== steps[i + 1].m.from || b !== steps[i + 1].m.to);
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
    this.board.legal = (sq) => (this.myTurn ? at(this.ply).moves({ square: sq, verbose: true }).map((m) => m.to) : []);
  }
  start(ui) { this.ui = ui; this.show(); if (this.ply % 2) this.reply(); }
  get done() { return this.ply >= N; }
  get myTurn() { return !this.watch && !this.done && this.view === null && (opts.both || this.ply % 2 === 0); }
  get cur() { return this.view ?? this.ply; }
  get stars() { const s = this.errors + this.helps; return s === 0 ? 3 : s <= 2 ? 2 : 1; }
  /** Laufendes sofort abschließen: wartender Gegnerzug, Schluss-Animation, Rückblick. */
  settle() {
    if (this.timer) { clearTimeout(this.timer); this.timer = 0; if (this.done) return void this.ui.finish?.(true); this.opponent(0); }
    this.ui.stop?.();
    if (this.view !== null) this.go(this.ply);
  }
  /** Stellung ohne Animation zeigen (Sprung, Neustart). */
  show() { this.board.deselect(); this.board.set(at(this.cur)); this.paint(); this.ui.jump?.(); }
  paint() {
    const i = this.cur - 1, b = this.board;
    b.mark('last', i >= 0 ? [mv(i).from, mv(i).to] : []);
    // Den gespielten Zug zeigt schon das gelbe Feld, ein Pfeil darauf wäre doppelt.
    b.arrows(i >= 0 && !this.note ? why(i) : []);
    this.ui.render(this);
  }
  go(n) {
    if (this.timer) this.settle();
    this.ui.stop?.();
    const from = this.cur;
    n = Math.max(0, Math.min(this.watch ? N : this.ply, n));
    if (n === from) return;
    if (this.watch) this.ply = n;
    this.view = n === this.ply ? null : n;
    this.note = null;
    // Ein Schritt gleitet, ein Sprung steht sofort. Gedrückt gehaltene Taste: jeder Schritt übernimmt den laufenden.
    if (Math.abs(n - from) > 1) return this.show();
    this.board.deselect();
    if (n > from) { this.board.move(mv(from), at(n), 140); sound(kind(mv(from), from % 2 ? 'opp' : 'move')); }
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
    if (this.done) this.timer = setTimeout(() => { this.timer = 0; sound('done'); this.ui.finish(); }, 260);
    else this.reply();
  }
  reply(wait = 320) { if (!opts.both && !this.watch) this.timer = setTimeout(() => { this.timer = 0; this.opponent(180); }, wait); }
  opponent(dur) {
    const m = mv(this.ply);
    this.advance(m, dur);
    this.ui.opp?.(m);
    sound(kind(m, 'opp'));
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
  restart(ply = 0) {
    clearTimeout(this.timer);
    this.timer = 0;
    this.ui.stop?.();
    this.ply = ply;
    this.view = this.note = null;
    this.errors = this.helps = 0;
    this.board.mark('bad', []);
    this.show();
  }
  /** Was gerade zu sagen ist: höchstens eine kurze Zeile und ein Satz. */
  get say() {
    if (this.note) return this.note;
    const i = this.cur - 1;
    // Beim Ansehen sagt jeder eigene Zug etwas: notfalls den Merksatz aus dem Tipp.
    if (this.watch && i >= 0) return { head: de(LINIE[i].san), text: LINIE[i].text || (i % 2 ? '' : LINIE[i].hint), ply: i };
    if (this.view !== null) return { head: `Rückblick ${i < 0 ? 'Start' : nr(i) + ' ' + de(LINIE[i].san)}`, text: i < 0 ? '' : LINIE[i].text, ply: i };
    if (this.done) return { head: 'Linie geschafft', text: 'Du bist einen Bauern vorn und musst den Angriff abwehren.', ply: i };
    if (i < 0) return { head: TITLE, text: 'Schwarz opfert einen Bauern für Angriff, du hältst ihn aus.', ply: i };
    const k = LINIE[i].text ? i : i > 0 && LINIE[i - 1].text ? i - 1 : i;
    return { head: de(LINIE[k].san), text: LINIE[k].text, ply: k };
  }
  destroy() { clearTimeout(this.timer); this.ui.stop?.(); }
}
export { LINIE };

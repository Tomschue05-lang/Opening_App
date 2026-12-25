// Lernablauf: vor dem Zug das Ziel, nach dem Zug das Warum, an Schlüsselstellen eine Frage am Brett.
import { AB, FOLGE, LINIE, N, PLAN, TITLE, Training, at, de, meins, mv, nr } from './training.js';
import { reduced } from './brett.js';

/** Je Halbzug. Eigene Züge: z = Ziel, w = Warum, k = Feld, um das es geht (nie das Zielfeld verraten), n = Feld nach dem Zug. Gegner: t = was er will. a = Pfeile dazu. */
export let IDEE = [
  { z: 'Nimm dir Raum im Zentrum.', w: 'Der Bauer nimmt Raum und öffnet Läufer und Dame.', k: 'd5', a: [] },
  { t: 'Schwarz nimmt sich genauso viel Raum.', a: [] },
  { z: 'Entwickle eine Figur und greif dabei e5 an.', w: 'Der Springer greift e5 an.', k: 'e5', a: ['f3e5'] },
  { t: 'Der Springer deckt e5.', a: ['c6e5'] },
  { z: 'Setz den Verteidiger von e5 unter Druck.', w: 'Der Läufer drückt auf den Springer, der e5 deckt.', k: 'c6', a: ['b5c6', 'c6e5'] },
  { t: 'Der Bauer greift deinen Läufer an.', a: ['a6b5'] },
  { z: 'Rette den Läufer und halte den Druck auf c6.', w: 'Der Läufer zielt weiter auf c6.', k: 'c6', a: ['a4c6'] },
  { t: 'Der Springer greift e4 an.', a: ['f6e4'] },
  { z: 'Bring den König in Sicherheit, e4 bekommst du zurück.', w: 'Der König ist sicher, und der Turm kommt ins Spiel.', k: 'e1', n: 'g1', a: [] },
  { t: 'Jetzt droht Schwarz wirklich, e4 zu nehmen.', a: ['f6e4'] },
  { z: 'Deck e4 mit einer Figur.', w: 'Der Turm deckt e4 und steht auf der e-Linie.', k: 'e4', a: ['e1e4'] },
  { t: 'Der Bauer greift deinen Läufer an.', a: ['b5a4'] },
  { z: 'Rette den Läufer und ziel auf f7.', w: 'Von b3 zielt der Läufer auf f7.', k: 'f7', a: ['b3f7'] },
  { t: 'Schwarz bereitet d5 vor.', a: ['d7d5'] },
  { z: 'Bereite d4 vor und mach dem Läufer c2 frei.', w: 'Der Bauer stützt d4, und der Läufer hat c2.', k: 'd4', a: ['c3d4', 'b3c2'] },
  { t: 'Das Marshall-Gambit: Schwarz greift e4 an und gibt dafür e5 her.', a: ['d5e4'] },
  { z: 'Öffne die e-Linie für deinen Turm.', w: 'Dein Turm schaut jetzt bis nach e5.', k: 'e5', a: ['e1e5'] },
  { t: 'Schwarz nimmt zurück. Nur ein Springer deckt noch e5.', a: ['c6e5'] },
  { z: 'Zwei Angreifer gegen einen Verteidiger: Hol dir e5.', w: 'Der Turm steht hinter dem Springer.', k: 'e5', a: ['e1e5'] },
  { t: 'Schwarz tauscht die Springer.', a: [] },
  { z: 'Nimm den Springer zurück.', w: 'Du hast einen Bauern mehr, Schwarz bekommt Angriff.', k: 'e5', a: [] },
  { t: 'Der Bauer deckt den Springer d5.', a: ['c6d5'] },
  { z: 'Nimm dir das Zentrum und öffne den Läufer c1.', w: 'Der Bauer gibt dir Raum, der Läufer c1 ist frei.', k: 'c1', n: 'd4', a: ['c1f4'] },
  { t: 'Der Läufer greift deinen Turm an.', a: ['d6e5'] },
  { z: 'Rette den Turm, aber bleib auf der e-Linie.', w: 'Der Turm hält die e-Linie und deckt die Grundreihe.', k: 'e5', n: 'e1', a: ['e1e8'] },
  { t: 'Dame und Läufer zielen auf h2.', a: ['h4h2', 'd6h2'] },
  { z: 'Schütze h2 und greif dabei die Dame an.', w: 'Der Bauer sperrt den Läufer aus und greift die Dame an.', k: 'h2', a: ['g3h4'] },
  { t: 'Die Dame setzt sich fest, Lg4 soll folgen.', a: ['c8g4'] },
  { z: 'Entwickle den Läufer und deck f2.', w: 'Der Läufer ist entwickelt und deckt f2.', k: 'f2', a: ['e3f2'] },
  { t: 'Der Läufer greift deine Dame an.', a: ['g4d1'] },
  { z: 'Rette die Dame und halte ihr den Weg nach f1 offen.', w: 'Von f1 aus kann die Dame die schwarze Dame vertreiben.', k: 'f1', a: ['d3f1'] },
];
/** Fragen vor dem eigenen Zug, Antwort ist ein Klick auf ein Feld. s = Felder, nach denen gefragt wird. */
export let FRAGEN = {
  4: { q: 'Welche schwarze Figur deckt e5?', s: ['e5'], ok: 'c6', tip: 'Such die Figur, die auf e5 zurückschlagen kann.' },
  24: { q: 'Was greift der Läufer auf d6 an?', s: ['d6'], ok: 'e5', tip: 'Folge seiner Diagonale.' },
  26: { q: 'Welchen Bauern greifen Dame und Läufer an?', s: ['h4', 'd6'], ok: 'h2', tip: 'Verlängere die Diagonale des Läufers.' },
};
/** Was über der ersten Stellung steht und wann ein anderer Zug auch gut ist: je Halbzug { san: Text }. */
let EINLEITUNG = { an: 'Schwarz opfert einen Bauern für Angriff, du hältst ihn aus.', vor: 'Schwarz opfert später einen Bauern für Angriff. ' }, AUCH = {};
export function setzeIdee(x) { ({ idee: IDEE, fragen: FRAGEN, einleitung: EINLEITUNG, auch: AUCH } = x); }
const FIGUR = { p: 'dem Bauern', n: 'dem Springer', b: 'dem Läufer', r: 'dem Turm', q: 'der Dame', k: 'dem König' };
const er = (i) => (i % 2 ? 'Weiß' : 'Schwarz'); // der Gegner, wenn du am Halbzug i bist

export class Lernen extends Training {
  get q() { const f = FRAGEN[this.ply]; return f && !this.watch && this.view === null && !this.note?.bad && !(this.weg ??= new Set()).has(this.ply) ? f : null; }
  /** Das Feld, auf das man jetzt schauen soll. */
  get key() {
    const i = this.cur - 1;
    if (this.q || this.cur >= N || (this.anfang && !meins(AB))) return null;
    if (!this.watch && this.view === null && meins(this.ply)) return IDEE[this.ply].k;
    if (i < 0) return null;
    return IDEE[i].n ?? IDEE[i].k ?? IDEE[i].a[0]?.slice(2) ?? mv(i).to;
  }
  /** Wer um das Feld kämpft. Den eigenen König deckt man nicht, bei ihm zählen nur Angreifer. */
  get kampf() {
    const c = this.board.chess, k = this.key, p = c.get(k), t = (s) => (p?.type === 'k' && p.color === s ? [] : c.attackers(k, s));
    return { w: t('w'), s: t('b') };
  }
  /** Hier beginnt das Üben: Der Text stellt die Variation vor, also zeigen Pfeile noch nichts. */
  get anfang() { return this.cur === AB; }
  /** Der Plan, der in der Endstellung gerade gezeigt wird. */
  get plan() { return this.cur === N ? PLAN.ideen[this.planNr ?? 0] : null; }
  /** Pfeile zum letzten Zug. */
  get idee() { return this.cur > 0 && !this.anfang && this.cur <= N ? IDEE[this.cur - 1].a : []; }
  /** Nach der Linie: der gezeigte Zug der Fortsetzung, sonst null. */
  get folge() { return this.cur > N ? FOLGE[this.cur - N - 1] : null; }
  /** Drohung des Gegners in dieser Stellung, falls er wirklich schlagen kann. */
  threat(chess = null, i = this.ply - 1) {
    const x = IDEE[i]?.t && IDEE[i].a[0];
    if (!x) return null;
    const c = chess ?? this.board.chess, p = c.get(x.slice(2)), from = x.slice(0, 2);
    const er = c.get(from)?.color;
    return p && er && p.color !== er && c.attackers(x.slice(2), er).includes(from) ? { from, to: x.slice(2) } : null;
  }
  paint() {
    super.paint();
    const i = this.cur - 1, b = this.board, f = this.folge, end = this.cur >= N && !this.quiet, c = b.chess;
    const farbe = (sq) => (c.get(sq)?.color === 'b' ? 'R' : 'G');
    b.aim(null);
    b.mark('tip', this.note?.from ? [this.note.from] : []);
    b.mark('asked', this.q ? this.q.s : []);
    const zeig = !end ? null : f ? { ...f, ich: meins(i) } : this.plan;
    b.mark('p-green', zeig?.ich ? zeig.f : []);
    b.mark('p-red', zeig && !zeig.ich ? zeig.f : []);
    if (end && !f) b.mark('last', []); // sonst stünden neben dem Plan Felder, von denen niemand spricht
    b.el.classList.toggle('asking', !!this.q);
    if (this.q || this.note?.bad || this.quiet) return b.arrows([]);
    if (end) return b.arrows((zeig?.a ?? []).map((x) => [farbe(x.slice(0, 2)), x.slice(0, 2), x.slice(2)]));
    // Kräftig, was der letzte Zug will. Blass, wer sonst noch um das Feld kämpft.
    const main = this.idee, k = this.key;
    const rest = k ? Object.values(this.kampf).flat().map((s) => s + k).filter((x) => !main.includes(x)) : [];
    b.arrows([...rest.map((x) => [farbe(x.slice(0, 2)), x.slice(0, 2), k, true]), ...main.map((x) => [farbe(x.slice(0, 2)), x.slice(0, 2), x.slice(2)])]);
  }
  show() {
    this.weg = new Set([...(this.weg ?? [])].filter((p) => p < this.ply));
    this.board.ask = (sq) => this.answer(sq);
    this.board.pause = () => this.pause();
    super.show();
  }
  /** Die Fortsetzung läuft einmal von selbst ab und kehrt zur Übersicht zurück. Jede Eingabe hält sie an. */
  tour() {
    if (reduced()) return;
    const step = () => {
      if (this.cur === N && (this.planNr ?? 0) < PLAN.ideen.length - 1) { this.planNr = (this.planNr ?? 0) + 1; this.paint(); this.lauf = setTimeout(step, 2600); }
      else if (this.cur < N + FOLGE.length) { super.go(this.cur + 1); this.lauf = setTimeout(step, 2600); }
      else { this.quiet = true; home(); }
    };
    const home = () => {
      if (this.cur === N + 1) { this.quiet = false; this.planNr = 0; }
      super.go(this.cur - 1);
      this.lauf = this.quiet ? setTimeout(home, 150) : 0;
    };
    this.lauf = setTimeout(step, 2600);
  }
  pause() { clearTimeout(this.lauf); this.lauf = 0; if (this.quiet) { this.quiet = false; this.paint(); } }
  go(n) { this.pause(); if (this.cur !== N) this.planNr = 0; super.go(n); }
  zeigPlan(k) { this.pause(); if (this.cur !== N) super.go(N); this.planNr = k; this.paint(); }
  settle() { this.pause(); super.settle(); }
  restart(ply) { this.pause(); this.planNr = 0; super.restart(ply); }
  destroy() { clearTimeout(this.lauf); super.destroy(); }
  answer(sq) {
    const f = this.q;
    if (!f) return false;
    if (sq !== null) this.pick(sq, f);
    return true;
  }
  pick(sq, f) {
    if (sq !== f.ok) { this.miss = f.tip; this.paint(); this.board.mark('bad', [sq]); return; }
    this.solve({ head: 'Richtig', text: IDEE[this.ply].z });
    this.board.mark('ok', [sq]);
  }
  solve(note = null) { this.weg.add(this.ply); this.miss = null; this.note = note; this.board.mark('bad', []); this.paint(); }
  skip() { if (this.q) this.solve(); }
  tryMove(from, to) {
    const i = this.ply, before = this.errors;
    this.weg?.add(i);
    const gut = at(i).moves({ square: from, verbose: true }).find((x) => x.to === to);
    if (gut && AUCH[i]?.[gut.san]) {
      this.board.home(this.board.at.get(from), from);
      this.note = { head: `${de(gut.san)} geht auch`, text: `${AUCH[i][gut.san]} Hier üben wir einen anderen Zug.` };
      return this.paint();
    }
    super.tryMove(from, to);
    if (this.errors === before) return;
    this.board.mark('ok', []);
    // Was der Fehler kostet: Schlägt die Drohung des Gegners nach diesem Zug noch zu?
    const after = at(i).moves({ square: from, verbose: true }).find((x) => x.to === to);
    const c = new (at(i).constructor)(at(i).fen());
    c.move(after.san);
    const t = this.threat(c, i - 1);
    this.note.text = (t && c.moves({ verbose: true }).some((x) => x.from === t.from && x.to === t.to) ? `${er(i)} kann auf ${t.to} schlagen. ` : '') + IDEE[i].z;
    this.ui.render(this);
  }
  advance(m, dur) { this.miss = null; this.board.mark('ok', []); this.board.mark('tip', []); super.advance(m, dur); }
  // Länger als sonst, damit das Warum lesbar ist. Wer früher zieht, wartet trotzdem nie.
  reply(wait = 1100) { if (!this.watch) super.reply(wait); }
  hint() {
    this.settle();
    if (!this.myTurn) return;
    if (this.q) { this.miss = this.q.tip; return this.paint(); }
    this.helps++;
    const m = mv(this.ply);
    this.note = { head: 'Tipp', text: `Zieh mit ${FIGUR[m.piece]} auf ${m.from}.`, from: m.from };
    this.paint();
  }
  reveal() {
    this.settle();
    if (!this.myTurn) return;
    this.weg.add(this.ply);
    super.reveal();
    this.note.text = IDEE[this.ply].z;
    this.ui.render(this);
  }
  get say() {
    if (this.note) return this.note;
    const i = this.cur - 1;
    if (this.cur >= N) return { head: this.watch ? 'So geht es weiter' : 'Linie geschafft', text: (this.watch ? '' : `${this.errors} Fehler, ${this.helps} Tipps. `) + PLAN.text };
    const vorn = i < 0 || this.anfang, head = vorn ? TITLE : `${nr(i)} ${de(LINIE[i].san)}`;
    if (this.q) return { head: this.q.q, text: this.miss ?? 'Klick die Antwort auf dem Brett an.', ask: `Frage ${Object.keys(FRAGEN).indexOf(String(this.ply)) + 1} von ${Object.keys(FRAGEN).length}` };
    if (this.watch || this.view !== null) return { head, text: vorn ? EINLEITUNG.an : (IDEE[i].t ?? IDEE[i].w) };
    return { head, text: !meins(this.ply) ? (vorn ? EINLEITUNG.an : IDEE[i].w) : (vorn ? EINLEITUNG.vor : '') + IDEE[this.ply].z };
  }
}

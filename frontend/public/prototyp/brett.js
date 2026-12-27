// Brett: Figuren mit Identität, damit sie gleiten. Jede Bewegung startet am sichtbaren Ort und ist abbrechbar.
import { arrowPoints } from './shapes.js';
export const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const INOUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Laufende Animationen ersetzen, nie stapeln. */
export function play(el, frames, opts) {
  el.getAnimations().forEach((a) => a.cancel());
  return reduced() ? null : el.animate(frames, opts);
}
const NS = 'http://www.w3.org/2000/svg';
const FARBE = { G: 'green', R: 'red', Y: 'orange', B: 'blue' };
const zeichenfarbe = (e) => (e.altKey ? 'blue' : e.ctrlKey || e.metaKey ? 'red' : e.shiftKey ? 'green' : 'orange'); // Tasten wie in Board.svelte

/** Wohin eine Figur vorausziehen darf: alles, was ihre Gangart hergibt, denn der Gegner zieht ja noch. Auch auf eigene Figuren, zum Zurückschlagen. */
export function vorausZiele(chess, sq) {
  const p = chess.get(sq);
  if (!p) return [];
  const vor = p.color === 'w' ? 1 : -1, start = p.color === 'w' ? '2' : '7', rechte = chess.getCastlingRights(p.color);
  return [...'abcdefgh'].flatMap((l) => [...'12345678'].map((r) => l + r)).filter((z) => {
    const x = z.charCodeAt(0) - sq.charCodeAt(0), y = z[1] - sq[1], ax = Math.abs(x), ay = Math.abs(y), gerade = !x || !y, schraeg = ax === ay;
    if (z === sq) return false;
    if (p.type === 'p') return (y === vor && ax < 2) || (!x && y === 2 * vor && sq[1] === start);
    if (p.type === 'n') return ax * ay === 2;
    if (p.type === 'k') return (ax < 2 && ay < 2) || (!y && ((x === 2 && rechte.k) || (x === -2 && rechte.q)));
    return (p.type !== 'b' && gerade) || (p.type !== 'r' && schraeg);
  });
}

export class Board {
  constructor(el, { grab, tryMove }) {
    this.el = el;
    this.tryMove = tryMove;
    this.flip = false;
    this.at = new Map();
    this.legal = () => [];
    this.voraus = () => []; // Ziele für einen Vorauszug, solange der Gegner dran ist
    this.list = [];
    this.drawn = []; // selbst gezeichnet mit der rechten Maustaste, wie in Board.svelte
    el.className = 'board';
    el.innerHTML =
      '<div class="marks"></div><div class="coords" aria-hidden="true"></div><div class="pcs"></div><svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg>';
    [this.marks, this.coords, this.pcs, this.svg] = el.children;
    this.drawCoords();
    let sel = null, drag = null;
    const sqAt = (e) => {
      const r = el.getBoundingClientRect();
      const c = Math.floor(((e.clientX - r.left) / r.width) * 8), w = Math.floor(((e.clientY - r.top) / r.height) * 8);
      return c < 0 || c > 7 || w < 0 || w > 7 ? null : this.name(c, w);
    };
    this.feld = sqAt;
    const ziele = (sq) => { const l = this.legal(sq); return l.length ? l : this.voraus(sq); };
    const select = (sq) => {
      sel = sq;
      this.mark('sel', sq ? [sq] : []);
      this.mark('dot', sq ? ziele(sq) : []);
    };
    /** Der Gegner hat gezogen: Was gewählt ist, zeigt jetzt die echten Züge. */
    this.auffrischen = () => { if (sel) select(this.at.has(sel) && this.legal(sel).length ? sel : null); };
    this.deselect = () => { select(null); if (drag?.el) this.home(drag.el, drag.sq); drag = null; };
    let draw = null;
    el.addEventListener('mousedown', (e) => { if (this.wahl) e.preventDefault(); }); // sonst nimmt der Klick, der die Auswahl öffnet, ihr gleich den Fokus
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      const sq = sqAt(e);
      if (e.button === 2 && sq) {
        this.pause?.();
        el.setPointerCapture(e.pointerId);
        draw = { orig: sq, dest: sq, color: zeichenfarbe(e) };
      }
      this.vergiss(); // jeder Klick verwirft den Vorauszug, wie bei chess.com
      if (e.button) return;
      if (this.drawn.length) { this.drawn = []; this.redraw(); }
      // Frage offen: Antippen antwortet, Ziehen zieht. Wer schon beim Ziehen war, als sie kam, zieht weiter.
      const asks = !sel && !!this.ask?.(null);
      grab();
      if (!sq) return;
      if (asks && !this.legal(sq).length) return void this.ask(sq);
      if (ziele(sq).length) {
        el.setPointerCapture(e.pointerId);
        drag = { asks, sq, el: this.at.get(sq), x: e.clientX, y: e.clientY, moved: false, was: sel === sq };
        if (sel !== sq && !asks) select(sq);
      } else if (sel) {
        const from = sel;
        select(null);
        if (sq !== from) this.versuche(from, sq);
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (draw) { const to = sqAt(e); if (to && to !== draw.dest) { draw.dest = to; this.redraw(draw); } return; }
      if (!drag) return this.aim(this.ask?.(null) ? sqAt(e) : null);
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
      if (!drag.moved) { drag.moved = true; drag.el.getAnimations().forEach((a) => a.cancel()); drag.el.classList.add('held'); }
      const r = el.getBoundingClientRect(), s = r.width / 8;
      drag.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
    });
    el.addEventListener('pointerleave', () => this.aim(null));
    const up = (e) => {
      if (draw) {
        const { orig, color } = draw, dest = draw.dest === orig ? undefined : draw.dest;
        draw = null;
        const old = this.drawn.find((s) => s.orig === orig && s.dest === dest);
        this.drawn = this.drawn.filter((s) => s !== old);
        if (e.type === 'pointerup' && old?.color !== color) this.drawn.push({ orig, dest, color });
        return this.redraw();
      }
      if (!drag) return;
      const d = drag;
      drag = null;
      d.el.classList.remove('held');
      const to = e.type === 'pointerup' ? sqAt(e) : null;
      if (!d.moved) { if (d.asks && this.ask?.(null)) this.ask(d.sq); else if (d.was) select(null); return; }
      select(null);
      if (this.at.get(d.sq) !== d.el) return; // inzwischen geschlagen
      if (to && to !== d.sq) this.versuche(d.sq, to);
      else this.home(d.el, d.sq);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  /** Bin ich dran, zählt der Zug sofort, sonst wartet er als Vorauszug. */
  versuche(von, nach) {
    if (!this.at.has(von)) return;
    const z = this.legal(von).length ? [] : this.voraus(von);
    if (!z.length) return this.zieh(von, nach);
    this.home(this.at.get(von), von);
    if (z.includes(nach)) { this.vorzug = [von, nach]; this.mark('vor', this.vorzug); }
  }
  vergiss() { this.vorzug = null; this.mark('vor', []); }
  /** Du bist dran: Ein wartender Vorauszug wird gespielt, wenn er noch geht. */
  loese() {
    const v = this.vorzug;
    this.vergiss();
    this.auffrischen();
    if (v && this.legal(v[0]).includes(v[1])) this.zieh(...v);
  }
  /** Zug von Hand. Erreicht ein Bauer die letzte Reihe, wählt man erst die Figur, wie bei chess.com. */
  zieh(von, nach) {
    const el = this.at.get(von), farbe = el.dataset.p[0];
    if (el.dataset.p[1] !== 'p' || !/[18]/.test(nach[1]) || !this.legal(von).includes(nach)) return this.tryMove(von, nach);
    this.slide(el, [this.tf(nach)], { duration: 140, easing: OUT });
    const w = document.createElement('div'), [c, r] = this.xy(nach);
    w.className = 'umwandeln' + (r ? ' unten' : '');
    w.innerHTML = `<div role="group" aria-label="Figur wählen" style="left:${c * 12.5}%">${[['q', 'Dame'], ['n', 'Springer'], ['r', 'Turm'], ['b', 'Läufer']].map(([t, n]) => `<button data-t="${t}" aria-label="${n}"><img alt="" draggable="false" src="pieces/${farbe}${t.toUpperCase()}.svg"></button>`).join('')}</div>`;
    const zu = (t) => { if (this.wahl !== zu) return; this.wahl = null; w.remove(); if (t) this.tryMove(von, nach, t); else if (this.at.get(von) === el) this.home(el, von); };
    let gedrueckt = false; // der Klick, der die Auswahl öffnet, darf nicht schon wählen
    this.wahl?.();
    this.wahl = zu;
    for (const e of ['pointerdown', 'pointerup', 'pointermove']) w.addEventListener(e, (x) => { x.stopPropagation(); if (e === 'pointerdown') { gedrueckt = true; x.preventDefault(); } }); // der Fokus bleibt in der Auswahl
    w.onclick = (e) => (gedrueckt || !e.detail) && zu(e.target.closest('button')?.dataset.t);
    w.onkeydown = (e) => {
      const i = [...w.firstChild.children].indexOf(document.activeElement), n = { ArrowDown: r ? -1 : 1, ArrowUp: r ? 1 : -1 }[e.key];
      if (e.key !== 'Tab') e.stopPropagation();
      if (n) { e.preventDefault(); w.firstChild.children[(i + n + 4) % 4].focus(); }
      if (e.key === 'Escape') zu();
    };
    w.addEventListener('focusout', (e) => { if (!w.contains(e.relatedTarget) && document.hasFocus()) zu(); });
    this.el.append(w);
    w.querySelector('button').focus({ preventScroll: true });
  }
  /** Figur wechseln, etwa Bauer zu Dame. */
  werde(el, p) { el.dataset.p = p; el.firstChild.src = `pieces/${p[0]}${p[1].toUpperCase()}.svg`; }
  name(c, w) { return this.flip ? 'hgfedcba'[c] + (w + 1) : 'abcdefgh'[c] + (8 - w); }
  xy(sq) {
    const c = sq.charCodeAt(0) - 97, w = 8 - sq[1];
    return this.flip ? [7 - c, 7 - w] : [c, w];
  }
  /** Gleitet in eine beliebige Stellung: Gleiche Figuren wandern, der Rest erscheint oder verschwindet. */
  wandle(chess, dur = 260) {
    if (chess === this.chess) return;
    this.now(chess);
    const soll = new Map(chess.board().flat().filter(Boolean).map((p) => [p.square, p.color + p.type])), frei = [];
    for (const [sq, el] of [...this.at]) if (soll.get(sq) === el.dataset.p) soll.delete(sq); else { this.at.delete(sq); frei.push([sq, el]); }
    const weit = (a, b) => Math.hypot(a.charCodeAt(0) - b.charCodeAt(0), a[1] - b[1]);
    for (const [sq, p] of soll) {
      const da = frei.filter(([, el]) => el.dataset.p === p).sort((a, b) => weit(a[0], sq) - weit(b[0], sq))[0];
      if (da) { frei.splice(frei.indexOf(da), 1); this.at.set(sq, da[1]); this.slide(da[1], [this.tf(sq)], { duration: dur, easing: OUT }); }
      else { this.add(sq, p[0], p[1]); play(this.at.get(sq), [{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: OUT }); }
    }
    frei.forEach(([, el]) => el.remove());
  }
  tf(sq) { const [c, w] = this.xy(sq); return `translate(${c * 100}%, ${w * 100}%)`; }
  drawCoords() {
    this.coords.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7]
      .map((i) => `<i class="${i % 2 ? 'b' : 'a'}" style="left:${i * 12.5 + 10.4}%;top:96.8%">${this.name(i, 7)[0]}</i><i class="${i % 2 ? 'b' : 'a'}" style="left:.7%;top:${i * 12.5 + 0.5}%">${this.name(0, i)[1]}</i>`)
      .join('');
  }
  turn() { this.flip = !this.flip; this.drawCoords(); this.set(this.chess); }
  /** Neue Stellung: Selbstgezeichnetes verschwindet, wie in der App. */
  now(chess) { if (chess !== this.chess) { this.drawn = []; this.wahl?.(); } this.chess = chess; }
  set(chess) {
    this.now(chess);
    this.pcs.replaceChildren();
    this.at.clear();
    for (const row of chess.board()) for (const p of row) if (p) this.add(p.square, p.color, p.type);
  }
  add(sq, color, type) {
    const d = document.createElement('div');
    d.className = 'pc';
    d.dataset.p = color + type;
    d.innerHTML = `<img alt="" draggable="false" src="pieces/${color}${type.toUpperCase()}.svg">`;
    d.style.transform = this.tf(sq);
    this.pcs.append(d);
    this.at.set(sq, d);
  }
  /** Nimmt den Zug m zurück; chess ist die Stellung davor. */
  back(m, chess, dur) {
    this.now(chess);
    const el = this.at.get(m.to);
    this.at.delete(m.to);
    this.at.set(m.from, el);
    if (m.promotion) this.werde(el, m.color + 'p');
    if (m.captured) this.add(m.flags.includes('e') ? m.to[0] + m.from[1] : m.to, m.color === 'w' ? 'b' : 'w', m.captured);
    this.slide(el, [this.tf(m.from)], { duration: dur, easing: OUT });
    if (/[kq]/.test(m.flags)) {
      const r = m.from[1], k = m.flags.includes('k'), to = (k ? 'h' : 'a') + r, rook = this.at.get((k ? 'f' : 'd') + r);
      this.at.delete((k ? 'f' : 'd') + r);
      this.at.set(to, rook);
      this.slide(rook, [this.tf(to)], { duration: dur, easing: OUT });
    }
  }
  slide(el, frames, opts) {
    const from = getComputedStyle(el).transform;
    const end = frames.at(-1);
    el.style.transform = end.transform ?? end;
    this.pcs.append(el); // zuoberst
    return play(el, [from, ...frames].map((f) => (typeof f === 'string' ? { transform: f } : f)), opts);
  }
  home(el, sq) { this.slide(el, [this.tf(sq)], { duration: 140, easing: OUT }); }
  /** Führt einen Zug aus; chess ist die Stellung danach. */
  move(m, chess, dur = 180) {
    this.now(chess);
    const el = this.at.get(m.from);
    const cap = m.captured ? (m.flags.includes('e') ? m.to[0] + m.from[1] : m.to) : null;
    if (cap) { this.at.get(cap)?.remove(); this.at.delete(cap); }
    this.at.delete(m.from);
    this.at.set(m.to, el);
    if (m.promotion) this.werde(el, m.color + m.promotion);
    this.slide(el, [this.tf(m.to)], { duration: dur, easing: OUT });
    if (/[kq]/.test(m.flags)) {
      const r = m.from[1], k = m.flags.includes('k');
      const rook = this.at.get((k ? 'h' : 'a') + r), to = (k ? 'f' : 'd') + r;
      this.at.delete((k ? 'h' : 'a') + r);
      this.at.set(to, rook);
      this.slide(rook, [this.tf(to)], { duration: dur, easing: OUT });
    }
    return el;
  }
  mark(cls, sqs) {
    this.marks.querySelectorAll('.' + cls).forEach((e) => e.remove());
    for (const sq of sqs) {
      const [c, w] = this.xy(sq), d = document.createElement('div');
      d.className = cls + (cls === 'dot' && this.at.has(sq) ? ' cap' : '');
      d.style.left = c * 12.5 + '%';
      d.style.top = w * 12.5 + '%';
      this.marks.append(d);
    }
  }
  /** Feld unter der Maus, solange eine Frage offen ist. */
  aim(sq) { if (sq !== (this.aimed ?? null)) this.mark('aim', (this.aimed = sq) ? [sq] : []); }
  /** list: [Farbe, von, nach, blass]; G = Weiß, R = Schwarz, Y = der Zug, der jetzt kommt. */
  arrows(list) { this.list = list; this.redraw(); }
  /** Form und Farben der Pfeile kommen aus der App (shapes.js). */
  redraw(draw = null) {
    const all = [...this.list.map(([k, orig, dest, faint]) => ({ k, orig, dest, faint, color: FARBE[k] })), ...this.drawn, ...(draw ? [draw] : [])];
    this.svg.replaceChildren(...all.filter((s) => s.dest && s.dest !== s.orig).map((s) => {
      if (this.pfeil) return this.pfeil(s, this);
      const p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', arrowPoints(s.orig, s.dest, this.flip ? 'black' : 'white'));
      p.setAttribute('class', `ar ${s.k ?? 'own'} ${s.color}${s.faint ? ' faint' : ''}`);
      return p;
    }));
    for (const c of Object.values(FARBE)) this.mark('d-' + c, this.drawn.filter((s) => !s.dest && s.color === c).map((s) => s.orig));
  }
}

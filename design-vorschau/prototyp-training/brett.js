// Brett: Figuren mit Identität, damit sie gleiten. Jede Bewegung startet am sichtbaren Ort und ist abbrechbar.
export const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const INOUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Laufende Animationen ersetzen, nie stapeln. */
export function play(el, frames, opts) {
  el.getAnimations().forEach((a) => a.cancel());
  return reduced() ? null : el.animate(frames, opts);
}
const NS = 'http://www.w3.org/2000/svg';

export class Board {
  constructor(el, { grab, tryMove }) {
    this.el = el;
    this.flip = false;
    this.at = new Map();
    this.legal = () => [];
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
    const select = (sq) => {
      sel = sq;
      this.mark('sel', sq ? [sq] : []);
      this.mark('dot', sq ? this.legal(sq) : []);
    };
    this.deselect = () => { select(null); if (drag?.el) this.home(drag.el, drag.sq); drag = null; };
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      grab();
      const sq = sqAt(e);
      if (!sq) return;
      const asks = this.ask && this.ask(null); // Frage offen: Antippen antwortet, Ziehen zieht
      if (asks && !this.legal(sq).length) return void this.ask(sq);
      if (this.legal(sq).length) {
        el.setPointerCapture(e.pointerId);
        drag = { sq, el: this.at.get(sq), x: e.clientX, y: e.clientY, moved: false, was: sel === sq };
        if (sel !== sq && !asks) select(sq);
      } else if (sel) {
        const from = sel;
        select(null);
        if (sq !== from) tryMove(from, sq);
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
      if (!drag.moved) { drag.moved = true; drag.el.getAnimations().forEach((a) => a.cancel()); drag.el.classList.add('held'); }
      const r = el.getBoundingClientRect(), s = r.width / 8;
      drag.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
    });
    const up = (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      d.el.classList.remove('held');
      const to = e.type === 'pointerup' ? sqAt(e) : null;
      if (!d.moved) { if (this.ask?.(null)) this.ask(d.sq); else if (d.was) select(null); return; }
      select(null);
      if (to && to !== d.sq) tryMove(d.sq, to);
      else this.home(d.el, d.sq);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  name(c, w) { return this.flip ? 'hgfedcba'[c] + (w + 1) : 'abcdefgh'[c] + (8 - w); }
  xy(sq) {
    const c = sq.charCodeAt(0) - 97, w = 8 - sq[1];
    return this.flip ? [7 - c, 7 - w] : [c, w];
  }
  tf(sq) { const [c, w] = this.xy(sq); return `translate(${c * 100}%, ${w * 100}%)`; }
  drawCoords() {
    this.coords.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7]
      .map((i) => `<i class="${i % 2 ? 'b' : 'a'}" style="left:${i * 12.5 + 10.4}%;top:96.8%">${this.name(i, 7)[0]}</i><i class="${i % 2 ? 'b' : 'a'}" style="left:.7%;top:${i * 12.5 + 0.5}%">${this.name(0, i)[1]}</i>`)
      .join('');
  }
  turn() { this.flip = !this.flip; this.drawCoords(); this.set(this.chess); }
  set(chess) {
    this.chess = chess;
    this.pcs.replaceChildren();
    this.at.clear();
    for (const row of chess.board()) for (const p of row) if (p) this.add(p.square, p.color, p.type);
  }
  add(sq, color, type) {
    const d = document.createElement('div');
    d.className = 'pc';
    d.innerHTML = `<img alt="" draggable="false" src="pieces/${color}${type.toUpperCase()}.svg">`;
    d.style.transform = this.tf(sq);
    this.pcs.append(d);
    this.at.set(sq, d);
  }
  /** Nimmt den Zug m zurück; chess ist die Stellung davor. shortcut: keine Umwandlung, die Linie hat keine. */
  back(m, chess, dur) {
    this.chess = chess;
    const el = this.at.get(m.to);
    this.at.delete(m.to);
    this.at.set(m.from, el);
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
    this.chess = chess;
    const el = this.at.get(m.from);
    const cap = m.captured ? (m.flags.includes('e') ? m.to[0] + m.from[1] : m.to) : null;
    if (cap) { this.at.get(cap)?.remove(); this.at.delete(cap); }
    this.at.delete(m.from);
    this.at.set(m.to, el);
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
  /** list: [Farbe, von, nach]; G = eigene Idee, R = Idee des Gegners, Y = der Zug, der jetzt kommt. */
  arrows(list) {
    this.svg.replaceChildren(
      ...list.map(([k, a, b]) => {
        const [x0, y0] = this.xy(a), [x1, y1] = this.xy(b);
        const len = Math.hypot(x1 - x0, y1 - y0), p = document.createElementNS(NS, 'path'), wrap = document.createElementNS(NS, 'g');
        const L = len - 0.12, s = 0.3, w = 0.075, h = 0.2, n = 0.36;
        p.setAttribute('d', `M${s} ${-w}H${L - n}V${-h}L${L} 0L${L - n} ${h}V${w}H${s}Z`);
        wrap.setAttribute('transform', `translate(${x0 + 0.5} ${y0 + 0.5}) rotate(${(Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI})`);
        p.setAttribute('class', 'ar ' + k);
        wrap.append(p);
        return wrap;
      }),
    );
  }
}

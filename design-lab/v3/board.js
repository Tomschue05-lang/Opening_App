/* Brett: jede Figur behält ihre Kennung und gleitet an ihr Ziel. playTo() spielt eine Zugfolge nacheinander.
   Dasselbe Element ist mal kleine Karte, mal großes Brett; skaliert wird außen (app.js). Figuren: staunty (wie in der App).
   const b = new Board(host, {flip, onTry(from,to,san)}); b.setMoves(["e4","e5"]); b.setArrows([{from,to,color}]); b.mark(["e2"], "bad") */
import { Chess } from "./lib/chess.js";
const START = new Chess().board().flat().filter(Boolean);
const FILES = "abcdefgh";
/** Zugfolge abspielen, Figuren behalten ihre Kennung (= Startfeld) */
function track(moves) {
  const ch = new Chess(), at = new Map(START.map((p) => [p.square, p.square])), type = {};
  let last = null;
  for (const san of moves) {
    const m = ch.move(san), id = at.get(m.from);
    if (m.captured) at.delete(m.flags.includes("e") ? m.to[0] + m.from[1] : m.to);
    at.delete(m.from); at.set(m.to, id); if (m.promotion) type[id] = m.promotion;
    if (/[kq]/.test(m.flags)) { const r = m.to[1], [a, b] = m.flags.includes("k") ? ["h", "f"] : ["a", "d"]; at.set(b + r, at.get(a + r)); at.delete(a + r); }
    last = [m.from, m.to];
  }
  return { ch, at, type, last };
}
export class Board {
  constructor(host, { flip = false, onTry = null } = {}) {
    this.token = 0; this.locked = true;
    this.host = host; this.flip = flip; this.onTry = onTry; this.moves = []; this.sel = null;
    host.classList.add("bd");
    host.innerHTML = `<svg class="bd-sq" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="bd-hl"></div><div class="bd-p"></div><svg class="bd-ar" viewBox="0 0 8 8" aria-hidden="true"></svg>`;
    host.setAttribute("role", "img");
    [this.sqs, this.hl, this.pl, this.ar] = host.children;
    this.pc = new Map(START.map((p) => { const e = document.createElement("i"); e.dataset.p = p.color + p.type; this.pl.append(e); return [p.square, e]; }));
    this.setFlip(flip, true);
    if (onTry) this.input();
  }
  setFlip(flip, force, animate = false) {
    if (!force && flip === this.flip) return; this.flip = flip;
    let s = "";
    for (let i = 0; i < 8; i++) { const n = flip ? i + 1 : 8 - i, c = FILES[flip ? 7 - i : i]; s += `<text x=".05" y="${i + .22}" fill="var(--sq-${i % 2 ? "l" : "d"})">${n}</text><text x="${i + .95}" y="7.94" text-anchor="end" fill="var(--sq-${i % 2 ? "d" : "l"})">${c}</text>`; }
    this.sqs.innerHTML = s; this.setMoves(this.moves, { animate });
  }
  xy(sq) { const f = FILES.indexOf(sq[0]), r = 8 - sq[1]; return this.flip ? [7 - f, 7 - r] : [f, r]; }
  setMoves(moves, { animate = true } = {}) {
    this.moves = [...moves]; const t = track(moves); this.t = t; this.pick(null);
    this.pl.classList.toggle("still", !animate);
    const seen = new Map([...t.at].map(([sq, id]) => [id, sq]));
    for (const [id, e] of this.pc) { const sq = seen.get(id); e.classList.toggle("out", !sq); if (!sq) continue; const [x, y] = this.xy(sq); e.style.transform = `translate(${x * 100}%,${y * 100}%)`; if (t.type[id]) e.dataset.p = e.dataset.p[0] + t.type[id]; else e.dataset.p = e.dataset.p[0] + START.find((p) => p.square === id).type; }
    if (!animate) { void this.pl.offsetWidth; requestAnimationFrame(() => this.pl.classList.remove("still")); }
    this.marks = []; this.paint(); this.host.setAttribute("aria-label", "Stellung nach " + (moves.length ? moves.length + " Halbzügen" : "Grundstellung"));
  }
  /** Züge einzeln nachspielen; ein neuer Aufruf bricht den alten ab. */
  async playTo(moves, gap = 210) {
    const tok = ++this.token; let k = 0; while (k < this.moves.length && this.moves[k] === moves[k]) k++;
    if (k < this.moves.length) return this.setMoves(moves);
    for (; k < moves.length; k++) { this.setMoves(moves.slice(0, k + 1)); if (k < moves.length - 1) { await new Promise((r) => setTimeout(r, gap)); if (tok !== this.token) return; } }
  }
  mark(sqs, kind) { this.marks = sqs.map((s) => [s, kind]); this.paint(); }
  paint() {
    const cell = (sq, c) => { const [x, y] = this.xy(sq); return `<b class="${c}" style="left:${x * 12.5}%;top:${y * 12.5}%"></b>`; };
    let h = (this.t.last || []).map((s) => cell(s, "last")).join("") + (this.marks || []).map(([s, k]) => cell(s, k)).join("");
    if (this.sel) h += cell(this.sel, "last") + this.t.ch.moves({ square: this.sel, verbose: true }).map((m) => cell(m.to, m.captured ? "cap" : "dot")).join("");
    this.hl.innerHTML = h;
  }
  pick(sq) { this.sel = sq; if (this.t) this.paint(); }
  /* Pfeile: ein geschlossenes Polygon je Pfeil, Springer als L (Maße wie frontend/src/lib/shapes.ts) */
  setArrows(list = []) {
    this.ar.innerHTML = list.map(({ from, to, color = "var(--ar-key)", o = .9 }) => {
      const c = (s) => this.xy(s).map((v) => v + .5), a = c(from), t = c(to), dx = Math.abs(a[0] - t[0]), dy = Math.abs(a[1] - t[1]);
      const way = dx * dy === 2 ? [a, dx > dy ? [t[0], a[1]] : [a[0], t[1]], t] : [a, t];
      const dir = way.slice(1).map((q, i) => { const p = way[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
      const at = (p, d, along, side) => [p[0] + d[0] * along - d[1] * side, p[1] + d[1] * along + d[0] * side], e = dir.at(-1), L = [], R = [];
      L.push(at(a, dir[0], .35, .1)); R.push(at(a, dir[0], .35, -.1));
      if (dir[1]) { const [p, q] = dir; for (const [arr, s] of [[L, .1], [R, -.1]]) arr.push([way[1][0] + (-p[1] - q[1]) * s, way[1][1] + (p[0] + q[0]) * s]); }
      L.push(at(t, e, -.4, .1), at(t, e, -.4, .23)); R.push(at(t, e, -.4, -.1), at(t, e, -.4, -.23));
      return `<polygon points="${[...L, t, ...R.reverse()].map((p) => p.map((v) => v.toFixed(3)).join()).join(" ")}" fill="${color}" opacity="${o}"/>`;
    }).join("");
  }
  /* Eingabe: Figur antippen und Zielfeld antippen, oder ziehen */
  input() {
    const h = this.host; h.classList.add("live");
    const at = (ev) => { const r = h.getBoundingClientRect(); let x = Math.floor((ev.clientX - r.left) / r.width * 8), y = Math.floor((ev.clientY - r.top) / r.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return null; if (this.flip) { x = 7 - x; y = 7 - y; } return FILES[x] + (8 - y); };
    const own = (sq) => sq && this.t.ch.get(sq)?.color === this.t.ch.turn();
    const attempt = (to) => { const from = this.sel; const m = this.t.ch.moves({ square: from, verbose: true }).find((x) => x.to === to && (!x.promotion || x.promotion === "q")); this.pick(null); if (m) this.onTry(from, to, m.san); return !!m; };
    let drag = null;
    h.addEventListener("pointerdown", (ev) => {
      if (this.locked || ev.button) return; ev.preventDefault(); const sq = at(ev);
      if (this.sel && sq !== this.sel && !own(sq)) { attempt(sq); return; }
      if (!own(sq)) return this.pick(null);
      drag = { sq, was: this.sel === sq, e: this.pc.get(this.t.at.get(sq)), x: ev.clientX, y: ev.clientY }; this.pick(sq); h.setPointerCapture(ev.pointerId);
    });
    h.addEventListener("pointermove", (ev) => { if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) < 5) return; drag.on = true; const s = h.clientWidth / 8, [x, y] = this.xy(drag.sq); drag.e.classList.add("drag"); drag.e.style.transform = `translate(${x * s + dx}px,${y * s + dy}px)`; });
    const end = (ev) => {
      if (!drag) return; const d = drag; drag = null; if (!d.on) { if (d.was) this.pick(null); return; }
      const [x, y] = this.xy(d.sq), to = at(ev), ok = to && to !== d.sq && attempt(to); d.e.classList.remove("drag");
      if (!ok) { d.e.style.transform = `translate(${x * 100}%,${y * 100}%)`; this.pick(null); }
    };
    h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
  }
}
const P = ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp"];
const base = new URL("./pieces/", import.meta.url).href;
const css = document.createElement("style");
css.textContent = `.bd{position:relative;aspect-ratio:1;overflow:hidden;user-select:none;background:repeating-conic-gradient(var(--sq-d) 0 25%,var(--sq-l) 0 50%) 0 0/25% 25%}
.bd>*{position:absolute;inset:0;width:100%;height:100%}.bd.live{touch-action:none;cursor:pointer}
.bd-sq text{font:600 .17px var(--font)}.bd-ar,.bd-hl,.bd-p{pointer-events:none}
.bd-hl b{position:absolute;width:12.5%;height:12.5%}.bd-hl .last{background:var(--hl)}.bd-hl .bad{background:var(--sq-bad)}.bd-hl .hint{box-shadow:inset 0 0 0 3px var(--ar-key)}
.bd-hl .dot{background:radial-gradient(circle,var(--dot) 28%,transparent 30%)}.bd-hl .cap{background:radial-gradient(circle,transparent 58%,var(--dot) 60%)}
.bd-p i{position:absolute;left:0;top:0;width:12.5%;height:12.5%;background:center/94% no-repeat;transition:transform var(--m-piece) var(--ease)}
.bd-p.still i{transition:none}.bd-p i.out{visibility:hidden}.bd-p i.drag{transition:none;z-index:2}
${["", "neon/"].map((d) => P.map((p) => `${d ? '[data-theme="neon"] ' : ""}.bd-p [data-p="${p}"]{background-image:url("${base}${d}${p[0]}${p[1].toUpperCase()}.svg")}`).join("")).join("")}`;
document.head.append(css);

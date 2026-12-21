/* Animiertes Brett: Figuren gleiten mit Federung von Zug zu Zug.
   const b = new Board(hostEl); b.setMoves(["e4","e5","Nf3"]); b.setArrows([{from,to,color,w}]); b.setLast(["e2","e4"]);
   Erweitert sich die Zugfolge, laufen nur die neuen Züge; sonst Zeitraffer von der Grundstellung. */
import { Chess } from "../lib/chess.js";
import { arrowsSVG } from "./data.js";
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
export class Board {
  constructor(host, { flip = false, coords = true, step = 170 } = {}) {
    this.host = host; this.flip = flip; this.step = step; this.moves = []; this.token = 0; this.onmove = null;
    host.classList.add("abd");
    host.innerHTML = `<svg class="abd-bg" viewBox="0 0 800 800" preserveAspectRatio="none"></svg><div class="abd-hl"></div><div class="abd-p"></div><svg class="abd-ar" viewBox="0 0 800 800"></svg>`;
    this.bg = host.querySelector(".abd-bg"); this.hl = host.querySelector(".abd-hl"); this.pl = host.querySelector(".abd-p"); this.ar = host.querySelector(".abd-ar");
    let s = "";
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) s += `<rect x="${f * 100}" y="${r * 100}" width="100" height="100" fill="var(${(f + r) % 2 ? "--sq-d" : "--sq-l"})"/>`;
    if (coords) for (let i = 0; i < 8; i++) { const a = flip ? 7 - i : i; s += `<text x="${i * 100 + 6}" y="794" font-size="20" fill="var(--dim)" font-family="var(--font)" opacity=".7">${"abcdefgh"[a]}</text><text x="788" y="${i * 100 + 24}" font-size="20" text-anchor="end" fill="var(--dim)" font-family="var(--font)" opacity=".7">${flip ? i + 1 : 8 - i}</text>`; }
    this.bg.innerHTML = s;
    if (!document.getElementById("abd-css")) { const st = document.createElement("style"); st.id = "abd-css"; st.textContent = CSS; document.head.appendChild(st); }
    this.reset();
  }
  xy(sq) { let f = sq.charCodeAt(0) - 97, r = 8 - +sq[1]; if (this.flip) { f = 7 - f; r = 7 - r; } return [f, r]; }
  place(el, sq) { const [f, r] = this.xy(sq); el.style.transform = `translate(${f * 100}%,${r * 100}%)`; el.dataset.sq = sq; }
  mkPiece(p, sq, grow) {
    const el = document.createElement("span"); el.className = "abd-pc " + (p.color === "w" ? "w" : "b"); el.textContent = GLYPH[p.type] + "\uFE0E"; el.dataset.t = p.type;
    el.style.transition = "none"; this.place(el, sq); if (grow) { el.style.opacity = 0; } this.pl.appendChild(el);
    requestAnimationFrame(() => { el.style.transition = ""; if (grow) el.style.opacity = ""; }); return el;
  }
  reset() {
    this.chess = new Chess(); this.pl.innerHTML = ""; this.map = new Map(); this.moves = [];
    for (const row of this.chess.board()) for (const p of row) if (p) this.map.set(p.square, this.mkPiece(p, p.square));
    this.setLast(null);
  }
  play(san) {
    const m = this.chess.move(san); if (!m) return null;
    const cap = m.flags.includes("e") ? m.to[0] + m.from[1] : m.to;
    if (m.captured) { const c = this.map.get(cap); if (c) { c.classList.add("dead"); c.style.transform += " scale(.2)"; setTimeout(() => c.remove(), 350); } this.map.delete(cap); }
    const el = this.map.get(m.from); this.map.delete(m.from);
    if (el) { this.place(el, m.to); this.map.set(m.to, el); el.classList.add("lift"); setTimeout(() => el.classList.remove("lift"), 420); if (m.promotion) el.textContent = GLYPH[m.promotion] + "\uFE0E"; }
    if (m.flags.includes("k") || m.flags.includes("q")) { const r = m.color === "w" ? "1" : "8", [rf, rt] = m.flags.includes("k") ? ["h", "f"] : ["a", "d"]; const re = this.map.get(rf + r); if (re) { this.map.delete(rf + r); this.place(re, rt + r); this.map.set(rt + r, re); } }
    this.moves.push(san); this.setLast([m.from, m.to]); if (this.onmove) this.onmove(m); return m;
  }
  async setMoves(target, { animate = true } = {}) {
    const tok = ++this.token; let k = 0;
    while (k < this.moves.length && k < target.length && this.moves[k] === target[k]) k++;
    let fast = false;
    if (k < this.moves.length) { this.reset(); k = 0; fast = true; }
    for (; k < target.length; k++) {
      if (tok !== this.token) return;
      this.play(target[k]);
      if (animate && k < target.length - 1) await new Promise((r) => setTimeout(r, fast ? this.step * 0.55 : this.step));
    }
  }
  setLast(sq) { this.hl.innerHTML = sq ? sq.map((q) => { const [f, r] = this.xy(q); return `<i style="left:${f * 12.5}%;top:${r * 12.5}%"></i>`; }).join("") : ""; }
  setArrows(a) { this.ar.innerHTML = arrowsSVG(a, this.flip); }
}
const CSS = `
.abd { position: relative; aspect-ratio: 1; container-type: size; overflow: hidden; }
.abd > svg, .abd-hl, .abd-p { position: absolute; inset: 0; width: 100%; height: 100%; }
.abd-ar { pointer-events: none; } .abd-bg { display: block; }
.abd-hl i { position: absolute; width: 12.5%; height: 12.5%; background: var(--a3); opacity: .28; }
.abd-pc { position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%; display: grid; place-items: center; font-size: 10.4cqw; line-height: 1; font-family: 'DejaVu Sans','Noto Sans Symbols2','Segoe UI Symbol',sans-serif;
  transition: transform .55s cubic-bezier(.3,1.35,.45,1), opacity .3s; will-change: transform; user-select: none; pointer-events: none; }
.abd-pc.w { color: var(--piece-w); -webkit-text-stroke: .25cqw #000; paint-order: stroke fill; filter: drop-shadow(0 0 calc(7px * var(--glow)) var(--piece-w)); }
.abd-pc.b { color: var(--piece-b); -webkit-text-stroke: .25cqw var(--bg); paint-order: stroke fill; filter: drop-shadow(0 0 calc(7px * var(--glow)) var(--piece-b)); }
.abd-pc.lift { z-index: 3; } .abd-pc.dead { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .abd-pc { transition-duration: .01ms; } }`;

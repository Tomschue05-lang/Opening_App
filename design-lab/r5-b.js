/* R5-B Tresor-Trommeln: Kombinationsschloss. Trommeln = Optionen der Stellung, jede Trommel ein 3D-Zylinder (CSS rotateX/translateZ).
   Physik: Detent-Kraft (Rastung), Reibung, Federrückschlag. Slot-Anlauf mit Verwischung, gestaffelt von links nach rechts. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s, r = document) => r.querySelector(s);
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TH = 32;                    // Grad pro Zylinderfläche
const TH_R = (TH * Math.PI) / 180;
const POOL = 9;                   // gleichzeitig gerenderte Flächen je Trommel
const V_SPIN = -26;               // Flächen pro Sekunde im Anlauf (negativ = Fläche fällt nach unten wie beim Spielautomaten)
const TREE = D.buildTree();

const ST = { filter: "all", wheel: "freq", path: [], cur: 0, off: 0, N: 6, focus: -1, sound: localStorage.getItem("tresor-sound") !== "0", gap: 12, dw: 150 };

/* ---------- Filter ---------- */
const FILTERS = {
  all: ["Alle", () => true, () => true],
  white: ["Weiß", (n) => n.all.some((o) => o.side === "white"), (o) => o.side === "white"],
  black: ["Schwarz", (n) => n.all.some((o) => o.side === "black"), (o) => o.side === "black"],
  due: ["Fällig", (n) => n.due > 0, (o) => o.due > 0],
  new: ["Neu", (n) => n.all.some((o) => o.mastery === 0), (o) => o.mastery === 0],
};
const kidsOf = (n) => n.kids.filter(FILTERS[ST.filter][1]);
const nodeAt = (p) => { let n = TREE; for (const s of p) { n = n.kids.find((c) => c.san === s); if (!n) return null; } return n; };
function principal(n) { const out = []; for (;;) { const k = kidsOf(n); if (!k.length) break; n = k[0]; out.push(n.san); } return out; }
function normalize(path) {
  let n = TREE; const out = [];
  for (const s of path) { const k = kidsOf(n).find((c) => c.san === s); if (!k) break; out.push(s); n = k; }
  const valid = out.length;
  return { path: out.concat(principal(n)), valid };
}

/* ---------- Ton (nur nach Nutzeraktion, leise) ---------- */
let ac = null, noiseBuf = null, lastT = 0;
function wake() {
  if (ac) { if (ac.state === "suspended") ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; return; }
  const len = Math.floor(ac.sampleRate * 0.014); noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
}
addEventListener("pointerdown", wake, true); addEventListener("keydown", wake, true);
function tick(v = 1) {
  if (!ST.sound || !ac || ac.state !== "running") return;
  const t = ac.currentTime; if (t - lastT < 0.026) return; lastT = t;
  const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2300 + Math.random() * 900; f.Q.value = 1.3;
  const g = ac.createGain(); g.gain.value = 0.045 * v; s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
function clack() {
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(5); } catch {}
  if (!ST.sound || !ac || ac.state !== "running") return;
  tick(2.4);
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.07);
  g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.1);
}

/* ---------- Split-Flap ---------- */
const CH = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜÉ0123456789.:-'/%›…";
class Flap {
  constructor(host, n, dim = false) {
    this.n = n; this.cells = []; this.txt = " ".repeat(n);
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span"); el.className = "fc" + (dim ? " dm" : "");
      el.innerHTML = `<i class="t"><b> </b></i><i class="bt"><b> </b></i><i class="ft"><b> </b></i><i class="fb"><b> </b></i>`;
      host.appendChild(el);
      this.cells.push({ el, ch: " ", tok: 0, i, t: el.querySelector(".t b"), bt: el.querySelector(".bt b"), ft: el.querySelector(".ft"), fb: el.querySelector(".fb"), ftb: el.querySelector(".ft b"), fbb: el.querySelector(".fb b") });
    }
  }
  set(text, right = false, delay = 0, instant = false) {
    text = String(text); if (text.length > this.n) text = text.slice(0, this.n - 1) + "…";
    text = right ? text.padStart(this.n) : text.padEnd(this.n);
    this.cells.forEach((c, i) => { if (text[i] !== c.ch || c.target !== text[i]) this.flip(c, text[i], delay + i * 17, instant); });
  }
  static stat(c, ch) { c.t.textContent = c.bt.textContent = c.ftb.textContent = c.fbb.textContent = ch; c.ch = ch; }
  async flip(c, to, delay, instant) {
    const tok = ++c.tok; c.target = to;
    if (reduce || instant) { Flap.stat(c, to); return; }
    if (delay) await wait(delay);
    const m = c.ch === to ? 0 : 1 + (c.i % 3) + Math.floor(Math.random() * 3);
    const seq = []; for (let k = 0; k < m; k++) seq.push(CH[1 + Math.floor(Math.random() * (CH.length - 1))]); seq.push(to);
    for (const s of seq) {
      if (tok !== c.tok) return;
      c.t.textContent = s; c.bt.textContent = c.ch; c.ftb.textContent = c.ch; c.fbb.textContent = s;
      await c.ft.animate([{ visibility: "visible", transform: "rotateX(0)" }, { visibility: "visible", transform: "rotateX(-90deg)" }], { duration: 52, easing: "ease-in" }).finished.catch(() => {});
      await c.fb.animate([{ visibility: "visible", transform: "rotateX(90deg)" }, { visibility: "visible", transform: "rotateX(0)" }], { duration: 62, easing: "cubic-bezier(.3,1.6,.5,1)" }).finished.catch(() => {});
      c.bt.textContent = s; c.ch = s;
    }
    if (tok === c.tok) Flap.stat(c, to);
  }
}

/* ---------- Gesichter der Trommel ---------- */
const RING = 2 * Math.PI * 8;
function faceHTML(nd, maxG) {
  const m = nd.mastery, share = Math.max(0.04, nd.games / maxG);
  const cap = nd.here.length ? `<span class="cp nm">${nd.here[0].name}</span>` : `<span class="cp">${nd.all.length} ${nd.all.length === 1 ? "Opening" : "Openings"}</span>`;
  return `<div class="in"><svg class="rg" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8" class="rt"/><circle cx="11" cy="11" r="8" class="rv" stroke-dasharray="${(m * RING).toFixed(1)} 60" transform="rotate(-90 11 11)"/></svg>` +
    (nd.due ? `<i class="du" title="${nd.due} fällig"></i>` : "") + `<span class="mv">${nd.san}</span>` +
    `<span class="sub"><span class="l1"><span class="gb"><i style="width:${(share * 100).toFixed(0)}%"></i></span><span>${D.fmt(nd.games)}</span></span>${cap}</span></div>`;
}

let FH = 100, VPH = 420;   // Flächenhöhe, Trommelhöhe (px), von layout() gesetzt
const defs = $("#defs defs");

/* ---------- Trommel ---------- */
class Drum {
  constructor(i) {
    this.i = i; this.opts = []; this.n = 0; this.F = 8; this.pos = 0; this.vel = 0; this.mode = "idle"; this.wrap = false; this.sel = -1; this.tgt = 0; this.rev = 0;
    this.active = false; this.job = null; this.tk = 0; this.pawl = 0; this.faces = []; this.R = 150; this.vis = true; this.dirty = true; this.maxG = 1; this.near = -1; this.wasSpin = false; this.wheelAcc = 0; this.wheelT = 0; this.blurOn = false;
    const white = i % 2 === 0;
    const el = (this.el = document.createElement("div")); el.className = "dr blind " + (white ? "w" : "b"); el.dataset.st = "idle";
    el.innerHTML = `<div class="dh"><span class="led"></span><span class="dn"><b>${Math.floor(i / 2) + 1}${white ? "." : "…"}</b> ${white ? "Weiß" : "Schwarz"}</span></div>
      <div class="vp" tabindex="-1" role="slider" aria-orientation="vertical" aria-label="Trommel Zug ${i + 1}"><div class="reel"></div><div class="sight"></div><div class="plate"><i></i></div><span class="pawl"></span></div>
      <div class="df"><span class="ct"></span><span class="pips"></span></div>`;
    this.vp = $(".vp", el); this.reel = $(".reel", el); this.pawlEl = $(".pawl", el); this.ct = $(".ct", el); this.pips = $(".pips", el); this.sightEl = $(".sight", el);
    for (let k = 0; k < POOL; k++) { const f = document.createElement("div"); f.className = "face"; this.reel.appendChild(f); this.faces.push({ el: f, key: null }); }
    const flt = document.createElementNS("http://www.w3.org/2000/svg", "filter"); flt.id = "mb" + i; flt.setAttribute("x", "0"); flt.setAttribute("y", "-6%"); flt.setAttribute("width", "100%"); flt.setAttribute("height", "112%");
    this.blurEl = document.createElementNS("http://www.w3.org/2000/svg", "feGaussianBlur"); this.blurEl.setAttribute("stdDeviation", "0 0"); flt.appendChild(this.blurEl); defs.appendChild(flt);
    this.bind();
  }
  bind() {
    const vp = this.vp, i = this.i;
    vp.addEventListener("focus", () => { ST.focus = i; this.el.classList.add("foc"); refreshBoard(); });
    vp.addEventListener("blur", () => { this.el.classList.remove("foc"); if (ST.focus === i) { ST.focus = -1; refreshBoard(); } });
    vp.addEventListener("keydown", (e) => {
      if (!this.active || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowUp") { e.preventDefault(); this.go(this.tgtIdx() - 1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); this.go(this.tgtIdx() + 1); }
      else if (e.key === "PageUp" || e.key === "Home") { e.preventDefault(); this.go(0); }
      else if (e.key === "PageDown" || e.key === "End") { e.preventDefault(); this.go(this.n - 1); }
      else if (e.key === "Enter") { e.preventDefault(); lever.auto(); }
    });
    vp.addEventListener("pointerdown", (e) => {
      if (!this.active || this.mode === "spin" || e.button > 0) return;
      vp.setPointerCapture(e.pointerId); vp.focus({ preventScroll: true });
      this.drag = { y: e.clientY, p0: this.pos, t0: performance.now(), moved: false, s: [[performance.now(), this.pos]] };
      this.mode = "drag"; this.vel = 0; this.wrap = false;
    });
    vp.addEventListener("pointermove", (e) => {
      const g = this.drag; if (!g) return;
      const dy = e.clientY - g.y; if (Math.abs(dy) > 4) g.moved = true;
      const raw = g.p0 - dy / (this.R * TH_R), hi = this.n - 1;
      this.pos = raw < 0 ? raw * 0.35 : raw > hi ? hi + (raw - hi) * 0.35 : raw;
      const now = performance.now(); g.s.push([now, this.pos]); while (g.s.length > 2 && now - g.s[0][0] > 90) g.s.shift();
      this.dirty = true;
    });
    const up = (e) => {
      const g = this.drag; if (!g) return; this.drag = null;
      try { vp.releasePointerCapture(e.pointerId); } catch {}
      if (!g.moved && performance.now() - g.t0 < 380) {                      // Tippen: Fläche unter dem Finger einrasten
        const r = vp.getBoundingClientRect(), yc = e.clientY - (r.top + r.height / 2);
        const idx = Math.round(this.pos + Math.asin(clamp(yc / this.R, -1, 1)) / TH_R);
        this.mode = "goto"; this.tgt = clamp(idx, 0, this.n - 1); return;
      }
      const a = g.s[0], b = g.s[g.s.length - 1], dt = (b[0] - a[0]) / 1000;
      this.vel = dt > 0.012 ? clamp((b[1] - a[1]) / dt, -24, 24) : 0; this.mode = "free";
    };
    vp.addEventListener("pointerup", up); vp.addEventListener("pointercancel", up);
    vp.addEventListener("wheel", (e) => {
      if (!this.active || this.mode === "spin") return; e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY; this.wheelAcc += dy;
      const now = performance.now();
      if (Math.abs(this.wheelAcc) >= 48 && now - this.wheelT > 80) { this.go(this.tgtIdx() + Math.sign(this.wheelAcc)); this.wheelAcc = 0; this.wheelT = now; }
      clearTimeout(this.wheelTO); this.wheelTO = setTimeout(() => (this.wheelAcc = 0), 220);
      if (!this.hasFocus()) vp.focus({ preventScroll: true });
    }, { passive: false });
    this.pips.addEventListener("pointerdown", (e) => { const k = e.target.dataset?.k; if (k !== undefined) { e.stopPropagation(); this.go(+k); } });
  }
  hasFocus() { return document.activeElement === this.vp; }
  tgtIdx() { return this.mode === "goto" ? this.tgt : clamp(Math.round(this.pos), 0, this.n - 1); }
  go(idx) { if (!this.active || this.mode === "spin" || !this.n) return; this.wrap = false; this.tgt = clamp(idx, 0, this.n - 1); this.mode = "goto"; }
  same(opts, sel) { return this.mode === "idle" && this.sel === sel && this.opts.length === opts.length && this.opts.every((o, k) => o.id === opts[k].id); }
  setOpts(opts) { this.opts = opts; this.n = opts.length; this.F = Math.max(8, this.n + 4); this.maxG = Math.max(1, ...opts.map((o) => o.games)); this.rev++; this.pipsBuild(); }
  setNow(opts, sel) {
    this.setOpts(opts); this.sel = sel; this.pos = sel < 0 ? 0 : sel; this.tgt = this.pos; this.vel = 0; this.mode = "idle"; this.wrap = false; this.job = null; this.near = sel; this.tk = sel;
    this.setSt("idle"); this.meta(); this.dirty = true;
  }
  spinTo(opts, sel, delay, dur) {
    this.job = { phase: "wait", t: -delay / 1000, dur: dur / 1000, opts, sel, swapped: false };
    this.mode = "spin"; this.vel = 0; this.setSt("spin");
  }
  setSt(s) { this.el.dataset.st = s; }
  pipsBuild() {
    this.pips.innerHTML = this.n > 1 && this.n <= 14 ? this.opts.map((_, k) => `<i data-k="${k}"></i>`).join("") : "";
  }
  meta() {
    const idx = this.mode === "idle" || this.mode === "spin" ? this.sel : this.near;
    this.ct.textContent = this.n ? `${Math.max(0, idx) + 1}/${this.n}` : "";
    [...this.pips.children].forEach((p, k) => p.classList.toggle("on", k === idx));
    this.vp.setAttribute("aria-valuenow", idx + 1); this.vp.setAttribute("aria-valuemin", 1); this.vp.setAttribute("aria-valuemax", this.n);
    this.vp.setAttribute("aria-valuetext", this.opts[idx] ? this.opts[idx].san : "leer");
  }
  resize() { this.vp.style.setProperty("--fh", FH + "px"); this.R = FH / (2 * Math.tan(TH_R / 2)); this.rev++; this.dirty = true; }
  onTick() { this.pawl = 1; tick(this.mode === "spin" ? 0.5 : 0.9 + Math.min(0.5, Math.abs(this.vel) * 0.02)); }
  /* ----- Physik ----- */
  update(dt) {
    if (this.mode === "idle" || this.mode === "drag") { if (this.mode === "drag") this.trackTick(); return; }
    if (this.mode === "spin") this.spinStep(dt); else this.physics(dt);
    this.trackTick(); this.dirty = true;
  }
  trackTick() {
    const k = Math.floor(this.pos + 0.5); if (k !== this.tk) { this.tk = k; this.onTick(); }
    const near = this.wrap ? -1 : clamp(Math.round(this.pos), 0, this.n - 1);
    if (near !== this.near && !this.wrap) { this.near = near; this.meta(); if (ST.focus === this.i) refreshArrows(); }
  }
  swap() { const j = this.job; this.setOpts(j.opts); this.wrap = true; j.swapped = true; }
  spinStep(dt) {
    const j = this.job; j.t += dt;
    if (j.phase === "wait") { if (j.t < 0) return; j.phase = "run"; j.t = 0; }
    if (j.phase === "run") {
      this.vel += (V_SPIN - this.vel) * Math.min(1, dt * 9);
      if (!j.swapped && this.vel < -9) this.swap();
      this.pos += this.vel * dt;
      if (j.t >= j.dur) {
        if (!j.swapped) this.swap();
        const d = -(5 + mod(this.pos - 5 - j.sel, this.F)), ov = 0.15;
        j.p0 = this.pos; j.d = d - ov; j.T = Math.max(0.5, (3 * Math.abs(j.d)) / Math.max(Math.abs(this.vel), 8)); j.bt = 0; j.phase = "brake";
      }
    } else if (j.phase === "brake") {
      j.bt += dt; const u = Math.min(1, j.bt / j.T), e = 1 - Math.pow(1 - u, 3);
      const np = j.p0 + j.d * e; this.vel = (np - this.pos) / Math.max(dt, 1e-4); this.pos = np;
      if (u >= 1) { this.wasSpin = true; this.sel = j.sel; this.job = null; this.mode = "free"; this.vel = 0; }
    }
    this.setBlur();
  }
  setBlur() {
    const b = this.mode === "spin" ? Math.min(7, Math.abs(this.vel) * 0.3) : 0;
    if (b > 0.45) { this.blurEl.setAttribute("stdDeviation", "0 " + b.toFixed(2)); if (!this.blurOn) { this.reel.style.filter = `url(#mb${this.i})`; this.blurOn = true; } }
    else if (this.blurOn) { this.reel.style.filter = ""; this.blurOn = false; }
  }
  physics(dt) {
    const steps = Math.max(1, Math.ceil(dt / 0.0042)), h = dt / steps;
    for (let s = 0; s < steps; s++) {
      let a, c;
      if (this.mode === "goto") { a = 380 * (this.tgt - this.pos); c = 19; }
      else {
        a = -62 * Math.sin(2 * Math.PI * this.pos); c = 2.2 + 13 * Math.max(0, 1 - Math.abs(this.vel) / 3.5);
        if (!this.wrap) { const hi = this.n - 1; if (this.pos < 0) { a += -150 * this.pos; c += 8; } else if (this.pos > hi) { a += -150 * (this.pos - hi); c += 8; } }
      }
      this.vel += (a - c * this.vel) * h; this.pos += this.vel * h;
    }
    if (!this.wrap) this.pos = clamp(this.pos, -1.4, this.n - 1 + 1.4);
    if (this.mode === "goto" ? Math.abs(this.pos - this.tgt) < 0.004 && Math.abs(this.vel) < 0.06 : Math.abs(this.vel) < 0.05 && Math.abs(this.pos - Math.round(this.pos)) < 0.004) this.finish();
    this.setBlur();
  }
  finish() {
    const k = Math.round(this.pos); const idx = this.wrap ? mod(k, this.F) : clamp(k, 0, this.n - 1);
    const changed = idx !== this.sel || this.mode === "goto" || this.mode === "free";
    const wasSpin = this.wasSpin; this.wasSpin = false;
    const prev = this.sel;
    this.pos = idx; this.vel = 0; this.wrap = false; this.mode = "idle"; this.sel = idx; this.tgt = idx; this.tk = idx; this.near = idx; this.rev++;
    this.setSt(this.i < ST.cur ? "lock" : "idle"); this.meta(); this.dirty = true; this.setBlur();
    clack(); flash(this);
    if (!wasSpin) onManualSettle(this, idx !== prev || this.i >= ST.cur);
  }
  /* ----- Rendern ----- */
  render() {
    const base = Math.round(this.pos), R = this.R;
    for (let j = -4; j <= 4; j++) {
      const k = base + j, f = this.faces[mod(k, POOL)], d = k - this.pos, a = d * TH, st = f.el.style;
      if (Math.abs(a) > 84) { st.visibility = "hidden"; f.key = null; continue; }
      const idx = this.wrap ? mod(k, this.F) : k, nd = idx >= 0 && idx < this.n ? this.opts[idx] : null;
      const key = this.rev + "|" + (nd ? nd.id : "_");
      if (f.key !== key) { f.key = key; f.el.className = "face" + (nd ? "" : " blank"); f.el.innerHTML = nd ? faceHTML(nd, this.maxG) : ""; }
      const lit = Math.cos((a * Math.PI) / 180);
      st.visibility = "visible";
      st.transform = `translateZ(${-R}px) rotateX(${-a}deg) translateZ(${R}px) scaleX(${(1 - 0.045 * Math.abs(d)).toFixed(3)})`;
      st.opacity = ((0.08 + 0.92 * lit * lit) * (nd ? 1 : 0.85)).toFixed(3);
      st.setProperty("--hot", Math.max(0, 1 - Math.abs(d) * 1.7).toFixed(3));
    }
    if (this.pawl > 0.01) { this.pawl *= 0.78; this.pawlEl.style.setProperty("--pw", (-this.pawl * 34).toFixed(1) + "deg"); }
  }
}

function flash(d) {
  if (reduce) return;
  d.sightEl.animate([{ background: "color-mix(in srgb, var(--ac) 38%, transparent)" }, { background: "color-mix(in srgb, var(--ac) 7%, transparent)" }], { duration: 340, easing: "ease-out" });
  d.vp.animate([{ transform: "translateY(2px)" }, { transform: "translateY(0)" }], { duration: 160, easing: "cubic-bezier(.3,1.8,.5,1)" });
}

/* ---------- Schloss: Trommeln, Fenster, Verschiebung ---------- */
const drums = [];
const win = $("#win"), track = $("#track");
const flapRows = { r1: $("#fr1"), r2: $("#fr2") };
function ensureDrums(n) {
  while (drums.length < n) { const d = new Drum(drums.length); drums.push(d); track.appendChild(d.el); d.el.style.setProperty("--fh", FH + "px"); d.resize(); }
}
let shift = { x: 0, v: 0, tx: 0 };
const dq = () => ST.dw + ST.gap;
function setOff(o, instant) {
  const max = Math.max(0, ST.path.length - ST.N);
  ST.off = clamp(o, 0, max); shift.tx = -ST.off * dq(); if (instant) { shift.x = shift.tx; shift.v = 0; track.style.transform = `translateX(${shift.x}px)`; }
  $("#shl").disabled = ST.off <= 0; $("#shr").disabled = ST.off >= max;
  const L = Math.max(ST.path.length, 1);
  $("#range").textContent = `Zug ${ST.off + 1}–${Math.min(L, ST.off + ST.N)} von ${L}`;
  drums.forEach((d) => { const v = d.i >= ST.off - 1 && d.i <= ST.off + ST.N; d.vis = v; d.dirty = d.dirty || v; const ok = d.i >= ST.off && d.i < ST.off + ST.N && d.active; d.vp.tabIndex = ok ? 0 : -1; d.el.setAttribute("aria-hidden", d.i >= ST.off && d.i < ST.off + ST.N ? "false" : "true"); });
}
function layout() {
  const W = win.clientWidth, H = win.clientHeight; if (W < 50) return;
  const small = innerWidth <= 820;
  ST.N = clamp(Math.floor((W + ST.gap) / (small ? 92 + ST.gap : 124 + ST.gap)), 3, 6);
  ST.dw = (W - ST.gap * (ST.N - 1)) / ST.N + ST.gap * 0; ST.dw = Math.floor(ST.dw);
  FH = Math.max(54, Math.min(ST.dw * 0.88, (H - 58) / 4.1)); VPH = Math.round(FH * 4.1);
  win.style.setProperty("--dw", ST.dw + "px"); win.style.setProperty("--vph", VPH + "px"); win.style.setProperty("--fh", FH + "px");
  ensureDrums(Math.max(ST.path.length, ST.off + ST.N));
  drums.forEach((d) => d.resize());
  setOff(ST.off, true);
  fitFlap();
}

/* ---------- Pfad anwenden (mit Anlauf der geänderten Trommeln) ---------- */
let tickRoll = 0;
function applyPath(np, nc, { roll = false, baseDelay = 0, slide = true } = {}) {
  ST.path = np; ST.cur = nc;
  ensureDrums(Math.max(np.length, ST.off + ST.N));
  if (roll) setOff(0); else setOff(ST.off);
  let r = 0, last = 0;
  drums.forEach((d, i) => {
    if (i >= np.length) { if (d.active) d.setNow([], -1); d.active = false; return; }
    const opts = kidsOf(nodeAt(np.slice(0, i))), sel = opts.findIndex((o) => o.san === np[i]);
    const wasActive = d.active; d.active = true;
    if (d.same(opts, sel)) return;
    if (d.i >= ST.off && d.i < ST.off + ST.N && !reduce && opts.length) {
      const delay = baseDelay + (wasActive ? 0 : 60) + r * 140, dur = 520 + r * 85; d.spinTo(opts, sel, delay, dur); last = Math.max(last, delay + dur + 1100); r++;
    } else d.setNow(opts, sel);
  });
  styleDrums();
  const total = reduce ? 0 : last;
  if (roll && slide && np.length > ST.N) setTimeout(() => setOff(offFor(np.length, nc)), total + 250);
  refreshAll(roll ? Math.max(0, total - 700) : 0);
  return total;
}
function offFor(len, cur) { return clamp(cur - ST.N + 3, 0, Math.max(0, len - ST.N)); }
function styleDrums() {
  drums.forEach((d) => {
    d.el.classList.toggle("blind", !d.active); d.el.classList.toggle("ghost", d.active && d.i >= ST.cur);
    if (d.mode === "idle") d.setSt(d.active && d.i < ST.cur ? "lock" : "idle");
    d.rev++; d.dirty = true; d.vp.tabIndex = d.active && d.i >= ST.off && d.i < ST.off + ST.N ? 0 : -1;
  });
}
function onManualSettle(d, changed) {
  if (!changed) return;
  const i = d.i, opt = d.opts[d.sel]; if (!opt) return;
  const head = ST.path.slice(0, i).concat(opt.san);
  const np = head.concat(principal(nodeAt(head)));
  // Fenster so verschieben, dass die gerade gewählte Trommel nicht ganz rechts sitzt: dann rasten neue Trommeln links ein
  let off = ST.off; if (i < off) off = i; else if (i > off + ST.N - 3) off = i - (ST.N - 3);
  ST.path = np; setOff(off);                                       // path vorläufig setzen, damit setOff die Grenzen kennt
  applyPath(np, i + 1, { baseDelay: 90 });
}

/* ---------- Anzeige ---------- */
let fr1, fr2, F = {};
function buildFlap() {
  const grp = (label, n, key) => { const g = document.createElement("div"); g.className = "fl-grp"; g.innerHTML = `<small>${label}</small><div class="fl-cells"></div>`; flapRows.r1.appendChild(g); F[key] = new Flap($(".fl-cells", g), n); g.dataset.k = key; };
  grp("Opening", 24, "name"); grp("ECO", 3, "eco"); grp("Lernstand", 4, "stand"); grp("Partien", 5, "games"); grp("Fällig", 2, "due");
  const g2 = document.createElement("div"); g2.className = "fl-grp"; g2.innerHTML = `<small>Zugfolge</small><div class="fl-cells"></div>`; flapRows.r2.appendChild(g2); F.pgn = new Flap($(".fl-cells", g2), 38, true);
}
function fitFlap() {
  const el = $("#flap"), W = el.clientWidth - 28, wide = innerWidth > 900;
  const cells = wide ? 38 + 4 * 0.55 + 0.6 : 24; const cw = clamp(Math.floor((W - (wide ? 38 : 24) * 2) / cells), 8, 46);
  el.style.setProperty("--cw", cw + "px");
  flapRows.r2.style.display = wide ? "" : "none";
  flapRows.r1.style.flexWrap = wide ? "nowrap" : "wrap";
  if (!wide) { flapRows.r1.style.rowGap = "6px"; }
}
function openingFor(path, cur) {
  const pre = path.slice(0, cur); let best = null;
  for (const o of D.OPENINGS) if (o.moves.length <= cur && o.moves.every((m, i) => m === pre[i]) && (!best || o.moves.length > best.moves.length)) best = o;
  return best;
}
function updateDisplay(delay = 0, instant = false) {
  const pre = ST.path.slice(0, ST.cur), nd = nodeAt(pre) || TREE, op = openingFor(ST.path, ST.cur);
  let name;
  if (ST.cur === 0) name = "ZUG WÄHLEN";
  else if (op) name = op.name.toUpperCase();
  else { const top = [...nd.all].sort((a, b) => b.games - a.games)[0]; name = top ? "› " + top.name.toUpperCase() : "—"; }
  F.name.set(name, false, delay, instant);
  F.eco.set(op ? op.eco : ST.cur ? "---" : "", false, delay + 120, instant);
  F.stand.set(Math.round(nd.mastery * 100) + "%", true, delay + 200, instant);
  F.games.set(D.fmt(nd.games), true, delay + 260, instant);
  F.due.set(String(Math.min(99, nd.due)), true, delay + 320, instant);
  let pg = pre.length ? D.pgn(pre) : "STARTSTELLUNG"; if (pg.length > 38) pg = "…" + pg.slice(pg.length - 37);
  F.pgn.set(pg, false, delay + 60, instant);
  // Seitenleiste
  const t = nd.pct, w = $("#wins");
  w.children[0].style.flexBasis = t.w + "%"; w.children[1].style.flexBasis = t.d + "%"; w.children[2].style.flexBasis = t.b + "%";
  $("#wlab").innerHTML = `<span>Weiß ${t.w}%</span><span>Remis ${t.d}%</span><span>Schwarz ${t.b}%</span>`;
  const db = $("#dueb"); db.textContent = nd.due ? nd.due : "";
  document.title = "R5-B · " + (op ? op.name : "Tresor-Trommeln");
}

/* ---------- Brett ---------- */
const board = new Board($("#board"), { step: 150 });
let lastBoard = [];
function boardTarget() {
  const L = ST.path.length;
  const f = ST.focus >= 0 && drums[ST.focus] && drums[ST.focus].active ? ST.focus : ST.cur < L ? ST.cur : -1;
  return { f, moves: f >= 0 ? ST.path.slice(0, f) : ST.path };
}
function refreshBoard() {
  const { f, moves } = boardTarget();
  const ext = lastBoard.length <= moves.length && lastBoard.every((m, i) => m === moves[i]);
  board.setMoves(moves, { animate: ext }); lastBoard = moves;
  $("#bcap").textContent = f >= 0 ? `Vor Zug ${f + 1} · Optionen der Trommel` : "Endstellung der Linie";
  $("#bend").disabled = ST.focus < 0;
  refreshArrows();
}
function refreshArrows() {
  const { f } = boardTarget(); if (f < 0) { board.setArrows([]); return; }
  const d = drums[f], idx = d.mode === "idle" || d.mode === "spin" ? d.sel : clamp(Math.round(d.pos), 0, d.n - 1);
  const col = f % 2 === 0 ? "var(--a1)" : "var(--a2)";
  const arr = d.opts.map((o, k) => ({ from: o.from, to: o.to, color: k === idx ? col : "var(--a6)", w: k === idx ? 24 : 9 + 13 * (o.games / d.maxG), o: k === idx ? 0.95 : 0.5 }));
  arr.sort((a, b) => (a.o > b.o) - (a.o < b.o));
  board.setArrows(arr);
  const o = d.opts[idx]; if (o && ST.focus >= 0) $("#bcap").textContent = `Vor Zug ${f + 1} · ${D.moveLabel(o)} von ${d.n}`;
}
function refreshAll(delay) { updateDisplay(delay); refreshBoard(); }
$("#bend").addEventListener("click", () => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); ST.focus = -1; refreshBoard(); });

/* ---------- Filter-Chips ---------- */
function buildChips() {
  const host = $("#chips");
  host.innerHTML = Object.entries(FILTERS).map(([k, [lab, , op]]) => `<button class="chip${k === ST.filter ? " on" : ""}" data-f="${k}" aria-pressed="${k === ST.filter}">${lab}<sup>${D.OPENINGS.filter(op).length}</sup></button>`).join("");
  host.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) setFilter(b.dataset.f); });
}
function setFilter(f) {
  ST.filter = f;
  $("#chips").querySelectorAll(".chip").forEach((c) => { const on = c.dataset.f === f; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
  const { path, valid } = normalize(ST.path);
  applyPath(path, Math.min(ST.cur, valid), { roll: true, slide: false });
  setOff(Math.min(ST.off, Math.max(0, path.length - ST.N)));
  toast(`Filter ${FILTERS[f][0]}: ${D.OPENINGS.filter(FILTERS[f][2]).length} Openings`);
}

/* ---------- Roll zu einem Opening / Zufall ---------- */
function rollToOpening(o, label) {
  if (!FILTERS[ST.filter][2](o)) { ST.filter = "all"; $("#chips").querySelectorAll(".chip").forEach((c) => { const on = c.dataset.f === "all"; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); }); }
  const nd = nodeAt(o.moves), np = o.moves.concat(principal(nd));
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  applyPath(np, o.moves.length, { roll: true });
  if (label) toast(label + o.name);
}
function randomOpening() {
  let pool = D.OPENINGS.filter(FILTERS[ST.filter][2]), w = (o) => o.games;
  if (ST.wheel === "due") { const p = pool.filter((o) => o.due > 0); if (p.length) { pool = p; w = (o) => o.due * 1000 + 1; } else toast("Nichts fällig, Zufall nach Häufigkeit"); }
  else if (ST.wheel === "new") { const p = pool.filter((o) => o.mastery === 0); if (p.length) { pool = p; w = (o) => Math.sqrt(o.games); } else toast("Alles angefangen, Zufall nach Häufigkeit"); }
  if (!pool.length) pool = D.OPENINGS;
  const tot = pool.reduce((s, o) => s + w(o), 0); let r = Math.random() * tot;
  for (const o of pool) { r -= w(o); if (r <= 0) return o; }
  return pool[0];
}

/* ---------- Hebel ---------- */
const lever = (() => {
  const slot = $("#lvslot"), knob = $("#lvknob"), rod = $("#lvrod");
  const S = { y: 0, v: 0, drag: false, auto: null, travel: 100, fired: false, ticked: 0 };
  const measure = () => { S.travel = Math.max(40, slot.clientHeight - 54); };
  const fire = () => { if (S.fired) return; S.fired = true; clack(); const o = randomOpening(); rollToOpening(o, "Zufall: "); setTimeout(() => (S.fired = false), 700); };
  let sy = 0, y0 = 0;
  knob.addEventListener("pointerdown", (e) => { measure(); S.drag = true; S.auto = null; sy = e.clientY; y0 = S.y; knob.setPointerCapture(e.pointerId); e.preventDefault(); });
  knob.addEventListener("pointermove", (e) => {
    if (!S.drag) return; S.y = clamp(y0 + e.clientY - sy, 0, S.travel); S.v = 0;
    const k = Math.floor((S.y / S.travel) * 8); if (k !== S.ticked) { S.ticked = k; tick(1.2); }
  });
  const rel = () => { if (!S.drag) return; S.drag = false; if (S.y > S.travel * 0.62) fire(); };
  knob.addEventListener("pointerup", rel); knob.addEventListener("pointercancel", rel);
  knob.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); auto(); } });
  function auto() { measure(); S.auto = { t: 0 }; S.drag = false; }
  function update(dt) {
    if (S.auto) { S.auto.t += dt; const u = Math.min(1, S.auto.t / 0.26); S.y = S.travel * (1 - Math.pow(1 - u, 2)); S.v = 0; if (u >= 1) { S.auto = null; fire(); } }
    else if (!S.drag && (Math.abs(S.y) > 0.05 || Math.abs(S.v) > 0.05)) {
      const steps = Math.ceil(dt / 0.004), h = dt / steps;
      for (let i = 0; i < steps; i++) { S.v += (-260 * S.y - 9 * S.v) * h; S.y += S.v * h; }
      if (S.y < 0) { S.y = 0; S.v = Math.abs(S.v) * 0.3; }
    } else return false;
    knob.style.transform = `translateY(${S.y.toFixed(1)}px)`; rod.style.height = (S.y + 24).toFixed(1) + "px"; return true;
  }
  return { update, auto };
})();

/* ---------- Suche ---------- */
const srch = $("#srch"), sin = $("#sin"), sres = $("#sres");
let sHits = [], sSel = 0;
function renderSearch() {
  const q = sin.value; sHits = (q.trim() ? D.search(q) : [...D.OPENINGS].sort((a, b) => b.games - a.games)).slice(0, 9); sSel = 0;
  sres.innerHTML = sHits.map((o, i) => `<li data-i="${i}" class="${i === 0 ? "on" : ""}"><span class="eco">${o.eco}</span><span>${o.name}</span><small>${o.side === "white" ? "Weiß" : "Schwarz"}</small><span class="mv dim">${D.pgn(o.moves)}</span></li>`).join("") || `<li class="dim">Nichts gefunden</li>`;
}
function openSearch() { srch.hidden = false; sin.value = ""; renderSearch(); sin.focus(); }
function closeSearch() { srch.hidden = true; }
function pick(i) { const o = sHits[i]; if (!o) return; closeSearch(); rollToOpening(o, "Gesucht: "); }
sin.addEventListener("input", renderSearch);
sin.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.preventDefault(); closeSearch(); return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sSel = clamp(sSel + (e.key === "ArrowDown" ? 1 : -1), 0, sHits.length - 1); [...sres.children].forEach((l, i) => l.classList.toggle("on", i === sSel)); sres.children[sSel]?.scrollIntoView({ block: "nearest" }); }
  else if (e.key === "Enter") { e.preventDefault(); pick(sSel); }
});
sres.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) pick(+li.dataset.i); });
srch.addEventListener("pointerdown", (e) => { if (e.target === srch) closeSearch(); });
$("#srchbtn").addEventListener("click", openSearch);
addEventListener("keydown", (e) => {
  const tg = e.target && e.target.tagName;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
  else if (e.key === "/" && tg !== "INPUT" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSearch(); }
});

/* ---------- Kleinkram ---------- */
let toastTO;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastTO); toastTO = setTimeout(() => el.classList.remove("on"), 2200); }
$("#wheelsw").addEventListener("click", (e) => {
  const b = e.target.closest("[data-w]"); if (!b) return; ST.wheel = b.dataset.w;
  $("#wheelsw").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  $("#lvsub").textContent = { freq: "Häufig", due: "Fällig", new: "Neu" }[ST.wheel];
});
$("#snd").addEventListener("click", () => { ST.sound = !ST.sound; localStorage.setItem("tresor-sound", ST.sound ? "1" : "0"); $("#snd").textContent = ST.sound ? "Ton an" : "Ton aus"; $("#snd").setAttribute("aria-pressed", ST.sound); if (ST.sound) { wake(); setTimeout(() => clack(), 30); } });
$("#snd").textContent = ST.sound ? "Ton an" : "Ton aus"; $("#snd").setAttribute("aria-pressed", ST.sound);
$("#shl").addEventListener("click", () => setOff(ST.off - 2)); $("#shr").addEventListener("click", () => setOff(ST.off + 2));
document.querySelectorAll(".key").forEach((k) => k.addEventListener("click", () => { const op = openingFor(ST.path, ST.cur); toast(`${k.dataset.a}: ${op ? op.name : "Linie " + D.pgn(ST.path.slice(0, ST.cur))} (nur Prototyp)`); }));
win.addEventListener("wheel", (e) => { if (e.shiftKey && Math.abs(e.deltaX || e.deltaY) > 0) { e.preventDefault(); setOff(ST.off + Math.sign(e.deltaX || e.deltaY)); } }, { passive: false });
addEventListener("keydown", (e) => {   // Enter außerhalb von Trommeln/Buttons zieht den Hebel
  if (e.key !== "Enter" || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
  const tg = document.activeElement; if (!tg || tg === document.body) { e.preventDefault(); lever.auto(); }
});

/* ---------- Hauptschleife ---------- */
let tPrev = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
  for (const d of drums) { d.update(dt); if ((d.dirty || d.pawl > 0.01) && d.vis && d.active) { d.render(); d.dirty = d.mode !== "idle"; } }
  lever.update(dt);
  // Schloss-Verschiebung (Feder)
  if (Math.abs(shift.tx - shift.x) > 0.05 || Math.abs(shift.v) > 0.05) {
    const steps = Math.ceil(dt / 0.004), h = dt / steps;
    for (let i = 0; i < steps; i++) { shift.v += (240 * (shift.tx - shift.x) - 20 * shift.v) * h; shift.x += shift.v * h; }
    track.style.transform = `translateX(${shift.x.toFixed(2)}px)`;
  }
  requestAnimationFrame(frame);
}

/* ---------- Start ---------- */
buildFlap(); buildChips();
new ResizeObserver(() => layout()).observe(win);
addEventListener("resize", () => layout());
{
  const np = principal(TREE);
  ST.path = np; ST.cur = Math.min(2, np.length);
  layout();
  ensureDrums(Math.max(np.length, ST.N));
  setOff(0, true);
  np.forEach((_, i) => { const opts = kidsOf(nodeAt(np.slice(0, i))); const d = drums[i]; d.active = true; d.setNow(opts, opts.findIndex((o) => o.san === np[i])); });
  styleDrums(); layout();
  updateDisplay(0, true); refreshBoard();
  requestAnimationFrame(frame);
  // Eröffnungs-Auftritt: das Schloss rollt auf eine häufige Linie
  setTimeout(() => { const o = D.OPENINGS.find((x) => x.name === "Sicilian: Najdorf") || D.OPENINGS[0]; rollToOpening(o); }, 500);
}
addEventListener("labtheme", () => drums.forEach((d) => (d.dirty = true)));

/* R3-B Strömung: Sankey-Zeitstrahl. Zeit läuft von links nach rechts (Halbzug), Breite = Partien (komprimiert),
   Farbe = Gewinnquote / Lernstand / Fälligkeit. Canvas 2D, Kamera mit Federn, Partikel in Fließrichtung. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const PW = 140, GAP = 8, HH = 30, CAPN = 8, OFF = 0.45;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ow = (o) => Math.pow(o.games, 0.42);
const TOTAL = D.OPENINGS.reduce((s, o) => s + ow(o), 0);
const Y = 560 / TOTAL;
const S = (u) => u * u * (3 - 2 * u);

/* ---------- Theme ---------- */
let T = null, hatch = null;
const parse = (s) => {
  s = s.trim();
  if (s[0] === "#") { if (s.length === 4) s = "#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]; return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; }
  const m = s.match(/[\d.]+/g) || [128, 128, 128]; return m.slice(0, 3).map(Number);
};
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function readTheme() {
  const g = (v) => parse(D.css(v));
  T = { a1: g("--a1"), a2: g("--a2"), a3: g("--a3"), a4: g("--a4"), a5: g("--a5"), a6: g("--a6"), bg: g("--bg"), panel: g("--panel"), text: g("--text"), dim: g("--dim"), faint: g("--faint"), line: g("--line2"),
    glow: parseFloat(D.css("--glow")) || 0, font: D.css("--font"), fontD: D.css("--font-display"), dw: D.css("--display-weight") || "800" };
  T.print = T.glow === 0; hatch = null;
}
readTheme();

/* ---------- Knoten ---------- */
const tree = D.buildTree();
const nodes = [], byId = new Map();
function blank(t, parent, isRest) {
  return { t, id: t.id, san: t.san, ply: t.ply, parent, isRest, kids: [], rest: null, lk: [], members: [], live: false, wasLive: false,
    fw: 0, hereW: 0, hereOps: [], ops: [], H: 0, span: 0, f: 1,
    x0: t.ply === 0 ? -0.65 * PW : (t.ply - 1) * PW, x1: t.ply * PW,
    cur: null, tgt: { y: 0, h: 0, yin: 0, hin: 0 }, col: [120, 120, 160], al: 1, t0: 0, pu: null, pv: null, ps: null, pc: 0, best: undefined };
}
function mk(t, parent) {
  const n = blank(t, parent, false); byId.set(n.id, n); nodes.push(n);
  n.kids = t.kids.map((k) => mk(k, n));
  if (t.kids.length > 3) {
    const rt = { id: t.id + "#rest", ply: t.ply + 1, san: null, path: t.path, all: [], here: [], kids: [], games: 0, pct: { w: 34, d: 32, b: 34 }, mastery: 0, due: 0 };
    n.rest = blank(rt, n, true); nodes.push(n.rest);
  }
  return n;
}
const root = mk(tree, null);
const drawList = nodes.slice().sort((a, b) => a.ply - b.ply);
const MAXPLY = Math.max(...D.OPENINGS.map((o) => o.ply));

let filter = "all", mode = "win", sel = null, hover = null, flash = null;
const expanded = new Set();
const passes = (o) => filter === "all" || (filter === "white" ? o.side === "white" : filter === "black" ? o.side === "black" : filter === "due" ? o.due > 0 : o.mastery < 0.02);

/* ---------- Layout (Sankey auf Baum) ---------- */
let P = new Set();
function measure(n, f) {
  n.live = true; n.f = f;
  if (n.isRest) { n.lk = []; n.H = n.fw * Y * f; n.span = n.H; return; }
  const ks = n.kids.filter((k) => k.fw > 0);
  let vis = ks, rest = [];
  if (!expanded.has(n.id) && ks.length > 3) {
    vis = []; ks.forEach((k, i) => { if (i < CAPN && (i < 3 || k.fw >= 0.05 * n.fw)) vis.push(k); else rest.push(k); });
    if (rest.length === 1) vis.push(rest.pop());
  }
  n.lk = vis.slice(); n.members = rest;
  if (rest.length) {
    const r = n.rest; r.fw = rest.reduce((s, k) => s + k.fw, 0);
    r.t.games = rest.reduce((s, k) => s + k.t.games, 0); r.t.all = rest.flatMap((k) => k.t.all); r.ops = r.t.all.filter(passes);
    r.t.mastery = rest.reduce((s, k) => s + k.t.mastery, 0) / rest.length; r.t.due = rest.reduce((s, k) => s + k.t.due, 0);
    n.lk.push(r);
  }
  let H = n.hereW * f, sum = 0, cnt = 0;
  for (const k of n.lk) {
    measure(k, f * (P.has(n) && n !== sel && !P.has(k) ? OFF : 1));
    H += k.H; sum += k.span; cnt++;
  }
  n.H = H; n.span = Math.max(H, n.hereW * f + sum + GAP * Math.max(0, cnt - 1));
}
function assign(n, top) {
  n.tgt.y = top; n.tgt.h = n.H;
  let slice = top + n.hereW * n.f, cursor = slice;
  for (const k of n.lk) { k.tgt.yin = slice; k.tgt.hin = k.H; slice += k.H; assign(k, cursor); cursor += k.span + GAP; }
}
function layout() {
  const now = performance.now();
  for (const n of nodes) { n.fw = 0; n.live = false; }
  for (const n of nodes) if (!n.isRest) {
    n.ops = n.t.all.filter(passes); n.fw = n.ops.reduce((s, o) => s + ow(o), 0);
    n.hereOps = n.t.here.filter(passes); n.hereW = n.hereOps.reduce((s, o) => s + ow(o), 0) * Y;
  }
  P = new Set(); for (let x = sel; x; x = x.parent) P.add(x);
  measure(root, 1); root.tgt.yin = 0; root.tgt.hin = root.H; assign(root, 0);
  const fresh = [];
  for (const n of nodes) {
    if (n.live && (!n.cur || (!n.wasLive && n.cur.h < 0.5))) {
      n.cur = { y: n.tgt.yin, h: 0, yin: n.tgt.yin, hin: 0 }; fresh.push(n);
    }
    n.wasLive = n.live;
  }
  if (fresh.length) { const base = Math.min(...fresh.map((n) => n.ply)); for (const n of fresh) n.t0 = now + (RM ? 0 : (n.ply - base) * 85 + 40); }
}
const subMaxPly = (n) => (n.lk.length ? Math.max(...n.lk.map(subMaxPly)) : n.ply);
function liveMaxPly() { let m = 1; for (const n of nodes) if (n.live && n.ply > m) m = n.ply; return m; }

/* ---------- Farben ---------- */
function targetColor(n) {
  if (n.isRest) return mix(T.dim, T.faint, 0.35);
  if (mode === "win") { const t = clamp((n.t.pct.w - n.t.pct.b) / 3.2, -1, 1); return t >= 0 ? mix(T.a6, T.a1, t) : mix(T.a6, T.a2, -t); }
  if (mode === "learn") { const m = n.t.mastery; if (m < 0.02) return T.a5; const u = clamp((m - 0.1) / 0.42, 0, 1); return u < 0.5 ? mix(T.a5, T.a3, u * 2) : mix(T.a3, T.a4, (u - 0.5) * 2); }
  const d = n.t.due; return d > 0 ? mix(mix(T.faint, T.dim, 0.5), T.a3, clamp(0.4 + d / 10, 0, 1)) : mix(T.faint, T.dim, 0.35);
}
const masteryCol = (m) => (m < 0.02 ? T.a5 : m < 0.5 ? T.a3 : T.a4);

/* ---------- Kamera ---------- */
const cam = { x: 0, y: 0, z: 0.5, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 0.5, k: 95 };
let VW = 800, VH = 600, dpr = 1;
const vcy = () => HH + (VH - HH) / 2;
function stepCam(dt) {
  if (RM) { cam.x = cam.tx; cam.y = cam.ty; cam.z = cam.tz; return; }
  const k = cam.k, c = 2 * Math.sqrt(k) * 0.88, sub = Math.max(1, Math.ceil(dt / 0.008)), h = dt / sub;
  for (let i = 0; i < sub; i++) {
    cam.vx += ((cam.tx - cam.x) * k - cam.vx * c) * h; cam.x += cam.vx * h;
    cam.vy += ((cam.ty - cam.y) * k - cam.vy * c) * h; cam.y += cam.vy * h;
    const lz = Math.log(cam.z); cam.vz += ((Math.log(cam.tz) - lz) * k - cam.vz * c) * h; cam.z = Math.exp(lz + cam.vz * h);
  }
}
function subBox(n, maxP, acc = { y0: Infinity, y1: -Infinity, p: n.ply }) {
  acc.y0 = Math.min(acc.y0, n.tgt.y); acc.y1 = Math.max(acc.y1, n.tgt.y + n.H); acc.p = Math.max(acc.p, n.ply);
  if (n.ply < maxP) for (const k of n.lk) subBox(k, maxP, acc);
  return acc;
}
function fitBox(x0, y0, x1, y1) {
  const z = clamp(Math.min((VW - 60) / (x1 - x0), (VH - HH - 56) / (y1 - y0)), 0.16, 2.1);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z };
}
function focusCam(fly) {
  let b;
  if (!sel || sel === root) b = fitBox(-0.65 * PW - 10, -6, liveMaxPly() * PW + 250, root.span + 6);
  else {
    const bx = subBox(sel, sel.ply + 5), back = clamp(6 - (bx.p - sel.ply), 1, 6);
    let x0 = Math.max(-0.65 * PW, sel.x0 - back * PW), y0 = bx.y0 - 10, y1 = bx.y1 + 10;
    for (let a = sel.parent; a && a.ply > 0 && a.x1 > x0; a = a.parent) { y0 = Math.min(y0, a.tgt.y - 10); y1 = Math.max(y1, a.tgt.y + a.H + 10); }
    b = fitBox(x0, y0, bx.p * PW + 250, y1);
  }
  const far = Math.hypot(b.x - cam.x, 0) * cam.z > VW * 1.1;
  cam.k = fly ? 55 : 95;
  if (fly && far) {
    const z0 = fitBox(-0.65 * PW - 10, -6, liveMaxPly() * PW + 250, root.span + 6).z * 1.25;
    cam.tz = Math.min(cam.tz, z0); cam.tx = (cam.x + b.x) / 2; cam.ty = b.y;
    setTimeout(() => { cam.tx = b.x; cam.ty = b.y; cam.tz = b.z; }, 430);
  } else { cam.tx = b.x; cam.ty = b.y; cam.tz = b.z; }
}

/* ---------- Beziehungen, Namen ---------- */
function rel(n, x) {
  for (let a = x; a; a = a.parent) if (a === n) return true;
  for (let a = n; a; a = a.parent) if (a === x) return true;
  return false;
}
function nameOf(n) {
  if (n.isRest) n = n.parent;
  if (n.best !== undefined) return n.best;
  const p = n.t.path; let b = null;
  for (const o of D.OPENINGS) if (o.moves.length <= p.length && o.moves.every((m, i) => m === p[i]) && (!b || o.moves.length > b.moves.length)) b = o;
  return (n.best = b);
}
const pathNodes = (n) => { const a = []; for (let x = n; x && x.ply > 0; x = x.parent) a.unshift(x); return a; };

/* ---------- Zeichnen ---------- */
const cv = $("#cv"), c = cv.getContext("2d"), gl = $("#gl"), g2 = gl.getContext("2d"), mini = $("#mini"), mc = mini.getContext("2d"), river = $("#river");
let now = 0, last = 0, mapInfo = null;
function resize() {
  const r = river.getBoundingClientRect(); VW = Math.max(300, r.width); VH = Math.max(240, r.height); dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); gl.width = Math.round(VW / 4); gl.height = Math.round(VH / 4);
  const m = mini.getBoundingClientRect(); mini.width = Math.round(m.width * dpr); mini.height = Math.round(m.height * dpr);
}
new ResizeObserver(() => { resize(); }).observe(river);
new ResizeObserver(() => { resize(); }).observe($("#mapw"));

function hatchPat(z) {
  if (!hatch) {
    const k = document.createElement("canvas"); k.width = k.height = 6; const x = k.getContext("2d");
    x.strokeStyle = rgba(T.print ? T.text : T.dim, T.print ? 0.5 : 0.7); x.lineWidth = 1; x.beginPath();
    x.moveTo(-1, 7); x.lineTo(7, -1); x.moveTo(-1, 1); x.lineTo(1, -1); x.moveTo(5, 7); x.lineTo(7, 5); x.stroke();
    hatch = c.createPattern(k, "repeat");
  }
  hatch.setTransform(new DOMMatrix().scale(1 / z)); return hatch;
}
function geom(n) {
  const { y: b, h: bh, yin: a, hin: ah } = n.cur, x0 = n.x0, x1 = n.x1, d = (x1 - x0) / 3;
  const top = new Path2D(), bot = new Path2D(), fill = new Path2D();
  top.moveTo(x0, a); top.bezierCurveTo(x0 + d, a, x1 - d, b, x1, b);
  bot.moveTo(x0, a + ah); bot.bezierCurveTo(x0 + d, a + ah, x1 - d, b + bh, x1, b + bh);
  fill.moveTo(x0 - 0.4, a); fill.bezierCurveTo(x0 + d, a, x1 - d, b, x1 + 0.4, b); fill.lineTo(x1 + 0.4, b + bh); fill.bezierCurveTo(x1 - d, b + bh, x0 + d, a + ah, x0 - 0.4, a + ah); fill.closePath();
  return { top, bot, fill };
}
function ensureParticles(n) {
  const len = n.x1 - n.x0, th = (n.cur.h + n.cur.hin) / 2;
  const want = clamp(Math.round(th * len / 380), 0, 36);
  if (Math.abs(want - n.pc) > 1 || (want && !n.pu)) {
    const u = new Float32Array(want), v = new Float32Array(want), s = new Float32Array(want);
    for (let i = 0; i < want; i++) { u[i] = i < n.pc ? n.pu[i] : Math.random(); v[i] = i < n.pc ? n.pv[i] : Math.random(); s[i] = i < n.pc ? n.ps[i] : 42 + Math.random() * 34; }
    n.pu = u; n.pv = v; n.ps = s; n.pc = want;
  }
}
const sxf = (x) => (x - cam.x) * cam.z + VW / 2, syf = (y) => (y - cam.y) * cam.z + vcy();

function drawMain(dt) {
  const z = cam.z;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const mp = liveMaxPly();
  /* Spalten-Raster */
  c.lineWidth = 1; c.strokeStyle = rgba(T.print ? T.text : T.line, T.print ? 0.22 : 0.3); c.setLineDash([2, 6]); c.beginPath();
  for (let p = 0; p <= mp + 1; p++) { const x = Math.round(sxf(p * PW)) + 0.5; if (x < -2 || x > VW + 2) continue; c.moveTo(x, HH); c.lineTo(x, VH); }
  c.stroke(); c.setLineDash([]);
  if (sel && sel.ply > 0) { const x0 = sxf(sel.x0), x1 = sxf(sel.x1); c.fillStyle = rgba(T.a3, T.print ? 0.16 : 0.035); c.fillRect(x0, HH, x1 - x0, VH - HH); }

  /* Welt */
  c.setTransform(dpr * z, 0, 0, dpr * z, dpr * (VW / 2 - cam.x * z), dpr * (vcy() - cam.y * z));
  const vx0 = cam.x - VW / 2 / z - 24, vx1 = cam.x + VW / 2 / z + 24, vy0 = cam.y - (vcy()) / z - 24, vy1 = cam.y + (VH - vcy()) / z + 24;
  const pat = hatchPat(z), lw = 1 / z;
  const vis = [];
  for (const n of drawList) {
    const cu = n.cur; if (!cu || n.al < 0.02 || (cu.h < 0.15 && cu.hin < 0.15)) continue;
    if (n.x1 < vx0 || n.x0 > vx1) continue;
    const ymin = Math.min(cu.y, cu.yin), ymax = Math.max(cu.y + cu.h, cu.yin + cu.hin); if (ymax < vy0 || ymin > vy1) continue;
    n._gm = geom(n); vis.push(n);
  }
  /* Glut: Ströme klein vorrendern, hochskaliert unter die Bänder legen (kein CSS-Filter, läuft auch ohne GPU flüssig) */
  if (T.glow > 0.05) {
    const sc = gl.width / VW;
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, gl.width, gl.height);
    g2.setTransform(z * sc, 0, 0, z * sc, (VW / 2 - cam.x * z) * sc, (vcy() - cam.y * z) * sc); g2.lineWidth = 7 / z;
    for (const n of vis) { const col = rgba(n.col, 0.85 * n.al); g2.fillStyle = col; g2.strokeStyle = rgba(n.col, 0.5 * n.al); g2.fill(n._gm.fill); g2.stroke(n._gm.top); g2.stroke(n._gm.bot); }
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "lighter"; c.globalAlpha = Math.min(1, T.glow * 0.5); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.drawImage(gl, 0, 0, VW, VH); c.restore();
  }
  for (const n of vis) {
    const cu = n.cur, al = n.al, par = n.parent || n, gm = n._gm;
    if (T.print) c.fillStyle = rgba(n.col, 0.5 * al);
    else { const g = c.createLinearGradient(n.x0, 0, n.x1, 0); g.addColorStop(0, rgba(par.col, 0.42 * al)); g.addColorStop(1, rgba(n.col, 0.5 * al)); c.fillStyle = g; }
    c.fill(gm.fill);
    if (T.print || n.isRest) { c.globalAlpha = al * (T.print ? 0.9 : 0.5); c.fillStyle = pat; c.fill(gm.fill); c.globalAlpha = 1; }
    c.lineWidth = (T.print ? 1.8 : 1.15) * lw; c.strokeStyle = T.print ? rgba(T.text, 0.92 * al) : rgba(mix(n.col, [255, 255, 255], 0.28), 0.95 * al);
    c.stroke(gm.top); c.stroke(gm.bot);
    if (n === sel || n === hover) { c.lineWidth = (n === hover ? 2.6 : 2.2) * lw; c.strokeStyle = rgba(n === hover ? T.text : T.a3, 1); c.stroke(gm.top); c.stroke(gm.bot); }
  }
  /* Strang-Blitz nach Suche */
  if (flash) {
    const age = (now - flash.t0) / 2200;
    if (age >= 1) flash = null; else {
      c.lineWidth = 3 * lw; c.strokeStyle = rgba(T.a3, (1 - age) * (0.6 + 0.4 * Math.sin(age * 22)));
      for (const n of flash.set) if (n._gm && n.al > 0.1) { c.stroke(n._gm.top); c.stroke(n._gm.bot); }
    }
  }
  /* Partikel */
  for (const n of vis) {
    const cu = n.cur; if (cu.h * z < 2.5 && cu.hin * z < 2.5) continue;
    ensureParticles(n); if (!n.pc) continue;
    const len = n.x1 - n.x0, sz = (T.print ? 2.1 : 1.7) / z;
    c.fillStyle = T.print ? rgba(T.text, 0.55 * n.al) : rgba(mix(n.col, [255, 255, 255], 0.55), 0.8 * n.al);
    for (let i = 0; i < n.pc; i++) {
      if (!RM) { n.pu[i] += dt * n.ps[i] / len; if (n.pu[i] > 1) { n.pu[i] -= 1; n.pv[i] = Math.random(); } }
      const u = n.pu[i], s = S(u), th = cu.hin + (cu.h - cu.hin) * s;
      c.fillRect(n.x0 + len * u, cu.yin + (cu.y - cu.yin) * s + n.pv[i] * th, sz, sz);
    }
  }

  /* Beschriftung (Bildschirm) */
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const occ = [], free = (x, y, w, h) => !occ.some((r) => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1]), take = (x, y, w, h) => occ.push([x, y, w, h]);
  c.textBaseline = "middle";
  for (const n of vis) {
    const cu = n.cur, th = (cu.h + cu.hin) / 2 * z, wS = PW * z;
    if (n.isRest) {
      if (th >= 10 && wS > 50) {
        const x = sxf((n.x0 + n.x1) / 2), y = syf((cu.y + cu.h / 2 + cu.yin + cu.hin / 2) / 2), txt = `+${n.parent.members.length}`;
        c.font = `700 11px ${T.font}`; c.fillStyle = rgba(T.text, n.al); c.textAlign = "center"; c.fillText(txt, x, y); take(x - 14, y - 7, 28, 14);
      }
      continue;
    }
    if (n.ply === 0) {
      if (th > 20) { c.save(); c.translate(sxf(n.x0 + 16), syf(cu.y + cu.h / 2)); c.rotate(-Math.PI / 2); c.font = `700 11px ${T.font}`; c.fillStyle = rgba(T.text, 0.8); c.textAlign = "center"; c.fillText("START", 0, 0); c.restore(); }
      continue;
    }
    if (th < 12 && wS >= 44 && z >= 0.7 && n.ply > 1) {
      const xc = sxf((n.x0 + n.x1) / 2), yc = syf(((cu.y + cu.h / 2) + (cu.yin + cu.hin / 2)) / 2) - th / 2 - 7, txt = D.moveLabel(n);
      c.font = `500 10px ${T.font}`; const w = c.measureText(txt).width;
      if (free(xc - w / 2, yc - 6, w, 12)) { c.globalAlpha = Math.min(1, n.al * 1.2); c.fillStyle = rgba(T.dim, 1); c.textAlign = "center"; c.fillText(txt, xc, yc); take(xc - w / 2, yc - 6, w, 12); c.globalAlpha = 1; }
      continue;
    }
    if (th < 12 || wS < 36) continue;
    const xc = sxf((n.x0 + n.x1) / 2), yc = syf(((cu.y + cu.h / 2) + (cu.yin + cu.hin / 2)) / 2), txt = D.moveLabel(n);
    c.globalAlpha = Math.min(1, n.al * 1.2);
    if (n.ply === 1) {
      const fs = clamp(th * 0.42, 14, 46); c.font = `${T.dw} ${fs}px ${T.fontD}`; c.fillStyle = rgba(T.text, 1); c.textAlign = "left";
      const tx = sxf(n.x0) + 12, w = c.measureText(txt).width; c.fillText(txt, tx, yc); take(tx - 2, yc - fs / 2, w + 4, fs);
    } else {
      const fs = clamp(th * 0.5, 10, 17); c.font = `600 ${fs}px ${T.font}`; c.fillStyle = rgba(T.text, 1); c.textAlign = "center";
      const w = c.measureText(txt).width; if (w < wS - 8) { c.fillText(txt, xc, yc); take(xc - w / 2, yc - fs / 2, w, fs); }
    }
    c.globalAlpha = 1;
  }
  /* Enden: Perle am Strangende, Name wenn Platz ist */
  const ends = vis.filter((n) => !n.isRest && n.hereW > 0).sort((a, b) => (b === hover) - (a === hover) || b.hereW * b.f - a.hereW * a.f);
  c.textAlign = "left";
  for (const n of ends) {
    const cu = n.cur, ratio = n.H ? cu.h / n.H : 0, capH = n.hereW * n.f * ratio, yy = syf(cu.y + capH / 2), xx = sxf(n.x1);
    if (xx < -20 || xx > VW + 200 || yy < HH - 4 || yy > VH + 4) continue;
    const m = n.hereOps.reduce((s, o) => s + o.mastery, 0) / n.hereOps.length, due = n.hereOps.reduce((s, o) => s + o.due, 0), col = masteryCol(m);
    c.globalAlpha = Math.min(1, n.al * 1.3);
    c.fillStyle = rgba(col, 1); c.strokeStyle = rgba(T.print ? T.text : T.bg, 1); c.lineWidth = T.print ? 1.6 : 1.4;
    c.beginPath(); c.arc(xx, yy, 3.6, 0, 6.2832); c.fill(); c.stroke();
    if (due) { c.strokeStyle = rgba(T.a3, 1); c.lineWidth = 1.6; c.beginPath(); c.arc(xx, yy, 6.6, 0, 6.2832); c.stroke(); }
    const nm = n.hereOps.map((o) => o.name).slice(0, 2).join(" / "), fs = 11;
    c.font = `${n === hover || n.ply < 4 ? 700 : 500} ${fs}px ${T.font}`;
    const eco = z > 0.9 ? "  " + n.hereOps[0].eco : "", w = c.measureText(nm + eco).width, bx = xx + 10;
    if (free(bx - 2, yy - 8, w + 6, 16) || n === hover) {
      c.fillStyle = rgba(T.bg, T.print ? 0.78 : 0.55); c.fillRect(bx - 3, yy - 8, w + 6, 16);
      c.fillStyle = rgba(T.text, 1); c.fillText(nm, bx, yy + 0.5);
      if (eco) { const w1 = c.measureText(nm).width; c.fillStyle = rgba(T.dim, 1); c.fillText(eco, bx + w1, yy + 0.5); }
      take(bx - 3, yy - 8, w + 6, 16);
    }
    c.globalAlpha = 1;
  }
  /* Zeitstrahl-Skala */
  c.fillStyle = rgba(T.panel, 0.94); c.fillRect(0, 0, VW, HH);
  c.fillStyle = rgba(T.print ? T.text : T.line, 1); c.fillRect(0, HH - (T.print ? 2 : 1), VW, T.print ? 2 : 1);
  c.font = `600 10.5px ${T.font}`; c.textAlign = "center";
  for (let p = 1; p <= mp; p++) {
    const x0 = sxf((p - 1) * PW), x1 = sxf(p * PW); if (x1 < 0 || x0 > VW) continue;
    const on = sel && sel.ply === p, xc = (x0 + x1) / 2;
    if (on) { c.fillStyle = rgba(T.a3, T.print ? 0.5 : 0.16); c.fillRect(x0, 0, x1 - x0, HH - 1); }
    c.fillStyle = rgba(on ? T.a3 : T.dim, 1); c.fillText(String(p), xc + (x1 - x0 > 52 ? -8 : 0), 13);
    if (x1 - x0 > 52) { c.strokeStyle = rgba(T.text, 0.85); c.fillStyle = p % 2 ? rgba(T.text, 0.9) : "transparent"; c.lineWidth = 1; c.beginPath(); c.rect(xc + 6, 9, 7, 7); c.fill(); c.stroke(); }
    c.fillStyle = rgba(T.line, 1); c.fillRect(Math.round(x1), 18, 1, 12);
    if (x1 - x0 > 70 && p % 2) { c.fillStyle = rgba(T.faint, 1); c.font = `500 9px ${T.font}`; c.fillText(`Zug ${(p + 1) / 2}`, xc, 24); c.font = `600 10.5px ${T.font}`; }
  }
  c.textAlign = "left"; c.fillStyle = rgba(T.panel, 0.96); c.fillRect(0, 0, 74, HH - 1); c.fillStyle = rgba(T.a1, 1); c.font = `700 10px ${T.font}`; c.fillText("HALBZUG →", 8, 15);
  c.globalAlpha = 1;
}

function drawMini() {
  const w = mini.width / dpr, h = mini.height / dpr; if (w < 10) return;
  mc.setTransform(dpr, 0, 0, dpr, 0, 0); mc.clearRect(0, 0, w, h);
  let wy = 10, wx1 = 0; for (const n of nodes) if (n.cur && n.cur.h > 0.2) { wy = Math.max(wy, n.cur.y + n.cur.h, n.cur.yin + n.cur.hin); wx1 = Math.max(wx1, n.x1); }
  const wx0 = -0.65 * PW, sx = (w - 12) / (wx1 + 40 - wx0), sy = (h - 10) / wy;
  mapInfo = { wx0, sx, sy, w, h };
  mc.lineCap = "butt";
  for (const n of drawList) {
    const cu = n.cur; if (!cu || cu.h < 0.15) continue;
    const X0 = 6 + (n.x0 - wx0) * sx, X1 = 6 + (n.x1 - wx0) * sx, y0 = 5 + (cu.yin + cu.hin / 2) * sy, y1 = 5 + (cu.y + cu.h / 2) * sy, dx = (X1 - X0) / 3;
    mc.lineWidth = Math.max(1.1, (cu.h + cu.hin) / 2 * sy); mc.strokeStyle = rgba(n.col, (T.print ? 0.75 : 0.9) * Math.max(0.2, n.al));
    mc.beginPath(); mc.moveTo(X0, y0); mc.bezierCurveTo(X0 + dx, y0, X1 - dx, y1, X1 + 0.5, y1); mc.stroke();
  }
  const rx0 = 6 + (cam.x - VW / 2 / cam.z - wx0) * sx, rx1 = 6 + (cam.x + VW / 2 / cam.z - wx0) * sx, ry0 = 5 + (cam.y - (vcy() - HH) / cam.z - 0) * sy, ry1 = 5 + (cam.y + (VH - vcy()) / cam.z) * sy;
  const X = clamp(rx0, 1, w - 3), X2 = clamp(rx1, X + 6, w - 1), Y0 = clamp(ry0, 1, h - 3), Y1 = clamp(ry1, Y0 + 6, h - 1);
  mc.fillStyle = rgba(T.a3, 0.1); mc.fillRect(X, Y0, X2 - X, Y1 - Y0);
  mc.lineWidth = T.print ? 2 : 1.4; mc.strokeStyle = rgba(T.a3, 1); mc.strokeRect(X, Y0, X2 - X, Y1 - Y0);
}

/* ---------- Update ---------- */
function update(dt) {
  const k = RM ? 1 : 1 - Math.exp(-dt * 7.5), kc = RM ? 1 : 1 - Math.exp(-dt * 6), fx = hover || sel;
  for (const n of nodes) {
    const cu = n.cur; if (!cu) continue;
    const tc = targetColor(n); n.col[0] += (tc[0] - n.col[0]) * kc; n.col[1] += (tc[1] - n.col[1]) * kc; n.col[2] += (tc[2] - n.col[2]) * kc;
    if (now < n.t0) continue;
    if (n.live) { cu.y += (n.tgt.y - cu.y) * k; cu.h += (n.tgt.h - cu.h) * k; cu.yin += (n.tgt.yin - cu.yin) * k; cu.hin += (n.tgt.hin - cu.hin) * k; }
    else { cu.h += -cu.h * k; cu.hin += -cu.hin * k; }
    const ta = !n.live ? 0 : !fx ? 1 : rel(n, fx) ? 1 : hover ? 0.13 : 0.5;
    n.al += (ta - n.al) * k;
  }
}

function frame(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - last) / 1000)); last = ts; now = ts;
  stepCam(dt); update(dt); if (mouse && !drag && !mdrag) setHover(hitTest(mouse.x, mouse.y)); drawMain(dt); drawMini();
  requestAnimationFrame(frame);
}

/* ---------- Treffer, Tooltip ---------- */
function hitTest(mx, my) {
  if (my < HH) return null;
  const z = cam.z, wx = cam.x + (mx - VW / 2) / z, wy = cam.y + (my - vcy()) / z; let best = null, bd = 9;
  for (const n of drawList) {
    const cu = n.cur; if (!cu || n.al < 0.05 || cu.h < 0.15 || wx < n.x0 || wx > n.x1) continue;
    const s = S((wx - n.x0) / (n.x1 - n.x0)), top = cu.yin + (cu.y - cu.yin) * s, th = cu.hin + (cu.h - cu.hin) * s, mh = Math.max(th, 9 / z);
    const cy = top + th / 2, d = Math.abs(wy - cy) / (mh / 2); if (d <= 1 && d < bd) { bd = d; best = n; }
  }
  return best;
}
const tip = $("#tip");
function showTip(n, mx, my) {
  if (!n) { tip.hidden = true; return; }
  const t = n.t, bo = nameOf(n), p = D.pgn(t.path.length ? t.path : []);
  let h = "";
  if (n.isRest) {
    h = `<div class="pg">${n.parent.members.length} weitere Ströme</div><div class="nm">Rest-Band</div>` +
      `<div class="row"><span>Partien</span><b>${D.fmt(t.games)}</b></div>` +
      `<div class="row"><span>Openings</span><b>${n.ops.length}</b></div>` +
      `<div class="row"><span>Zum Beispiel</span><b>${esc(n.parent.members.slice(0, 3).map((k) => D.moveLabel(k)).join(", "))}</b></div><div class="hint">Klick: aufklappen</div>`;
  } else {
    const nm = bo ? esc(bo.name) + `<small>${bo.eco}</small>` : (n.ops.length ? `${n.ops.length} Openings voraus` : "–");
    const nn = n.ops.length;
    h = `<div class="pg">${esc(p)}</div><div class="nm">${nm}</div>` +
      `<div class="row"><span>Partien</span><b>${D.fmt(t.games)}</b></div>` +
      `<div class="bar"><i style="width:${t.pct.w}%"></i><i style="width:${t.pct.d}%"></i><i style="width:${t.pct.b}%"></i></div>` +
      `<div class="row"><span>Weiß ${t.pct.w}%</span><span>Remis ${t.pct.d}%</span><span>Schwarz ${t.pct.b}%</span></div>` +
      `<div class="row" style="margin-top:4px"><span>Lernstand</span><b>${Math.round(t.mastery * 100)}%${t.due ? ` · ${t.due} fällig` : ""}</b></div>` +
      (nn > 1 ? `<div class="row"><span>Darunter</span><b>${nn} Openings</b></div>` : "");
  }
  tip.innerHTML = h; tip.hidden = false;
  const r = river.getBoundingClientRect(), w = 262, th = tip.offsetHeight;
  tip.style.left = clamp(mx + 18, 8, r.width - w - 8) + "px"; tip.style.top = clamp(my + 16, HH + 6, r.height - th - 8) + "px";
}

/* ---------- Brett & Panel ---------- */
const board = new Board($("#bd"), { step: 150 });
let bt = 0, ba = 0;
function showBoard(n, isHover) {
  clearTimeout(bt); clearTimeout(ba);
  bt = setTimeout(() => {
    const m = n.isRest ? n.parent : n;
    board.setArrows([]); board.setMoves(m.t.path);
    ba = setTimeout(() => {
      if (isHover) { if (m.t.from) board.setArrows([{ from: m.t.from, to: m.t.to, color: "var(--a3)", w: 18 }]); }
      else board.setArrows(m.lk.filter((k) => !k.isRest).slice(0, 3).map((k, i) => ({ from: k.t.from, to: k.t.to, color: ["var(--a1)", "var(--a6)", "var(--a2)"][i], w: [20, 15, 11][i], o: 0.92 })));
    }, isHover ? 380 : 520);
  }, isHover ? 110 : 0);
  $("#prev").hidden = !isHover || (n === (sel || root));
}
let toastT = 0;
function toast(s) { const e = $("#toast"); e.textContent = s; clearTimeout(toastT); toastT = setTimeout(() => (e.textContent = ""), 2600); }

function renderPanel() {
  const n = sel || root, bo = nameOf(n);
  $("#eco").textContent = bo ? bo.eco : "—"; $("#eco").style.visibility = bo ? "visible" : "hidden";
  $("#pname").textContent = n === root ? "Startstellung" : (bo ? bo.name : n.ops.length ? `${D.pgn(n.t.path)}` : "Noch ohne Namen");
  $("#side").textContent = bo ? (bo.side === "white" ? "aus Weiß gelernt" : "aus Schwarz gelernt") : n === root ? `${D.OPENINGS.length} Openings · ${root.kids.length} Eröffnungszüge` : `${n.ops.length} Openings voraus`;
  const pn = pathNodes(n);
  $("#chips").innerHTML = pn.length ? pn.map((x) => `<button data-id="${esc(x.id)}" class="${x === n ? "cur" : ""}">${D.moveLabel(x)}</button>`).join("") : '<span class="end">Klicke einen Strom, um hineinzuzoomen.</span>';
  const t = n.t;
  $("#s-games").textContent = D.fmt(t.games); $("#s-mast").textContent = Math.round(t.mastery * 100) + "%"; $("#s-due").textContent = t.due || "0";
  $("#wdb").innerHTML = `<i style="width:${t.pct.w}%" title="Weiß ${t.pct.w}%"></i><i style="width:${t.pct.d}%" title="Remis ${t.pct.d}%"></i><i style="width:${t.pct.b}%" title="Schwarz ${t.pct.b}%"></i>`;
  const db = $("#dueb"); db.hidden = !t.due; db.textContent = t.due;
  const ks = n.lk, tot = ks.reduce((s, k) => s + k.fw, 0) || 1;
  let h = n.hereOps.length ? `<li><p class="end">Endet hier: <b>${esc(n.hereOps.map((o) => o.name).join(", "))}</b></p></li>` : "";
  for (const k of ks) {
    const share = Math.round((k.fw / tot) * 100), col = k.isRest ? "var(--dim)" : `rgb(${k.col.map((v) => v | 0)})`;
    h += `<li><button data-id="${esc(k.id)}" style="--sh:${share}%;--c:${col}"><b>${k.isRest ? "+" + n.members.length : D.moveLabel(k)}</b><span>${k.isRest ? "weitere Ströme" : esc((nameOf(k) || { name: k.ops.length + " Openings" }).name)}</span><em>${D.fmt(k.t.games)}</em></button></li>`;
  }
  $("#conts").innerHTML = h || '<li><p class="end">Ende des Stroms.</p></li>';
}

/* ---------- Auswahl & Filter ---------- */
const byKey = new Map(); for (const n of nodes) byKey.set(n.id, n);
function select(n, { fly = false, flashIt = false } = {}) {
  if (n && n.isRest) { expanded.add(n.parent.id); n = n.parent; }
  sel = n === root ? null : n; layout();
  if (flashIt && sel) flash = { set: pathNodes(sel), t0: now };
  focusCam(fly); renderPanel(); showBoard(sel || root, false);
}
function setFilter(f) {
  filter = f; document.querySelectorAll("#filters button").forEach((b) => b.classList.toggle("on", b.dataset.f === f));
  layout(); while (sel && !sel.live) sel = sel.parent; layout(); focusCam(false); renderPanel();
}
function setMode(m) {
  mode = m; document.querySelectorAll("#modes button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  const L = { win: ["Schwarz vorn", "ausgeglichen", "Weiß vorn", "linear-gradient(90deg,var(--a2),var(--a6),var(--a1))"],
    learn: ["neu", "im Lernen", "gelernt", "linear-gradient(90deg,var(--a5),var(--a3),var(--a4))"],
    due: ["nichts fällig", "", "viel fällig", "linear-gradient(90deg,var(--faint),var(--a3))"] }[m];
  $("#legend").innerHTML = `<span>${L[0]}</span><i class="gr" style="background:${L[3]}"></i><span>${L[2]}</span><span style="color:var(--faint)">· Breite ≈ Partien</span>`;
  renderPanel();
}
function ensureVisible(n) {
  for (let i = 0; i < 24; i++) {
    layout(); if (n.live) return;
    const pn = pathNodes(n); const c0 = pn.find((x) => !x.live); if (!c0) return;
    expanded.add(c0.parent.id);
  }
}
function goTo(o) {
  if (!passes(o)) setFilter("all");
  const n = byId.get(o.moves.map((m) => "/" + m).join("")); if (!n) return;
  ensureVisible(n); select(n, { fly: true, flashIt: true });
}

/* ---------- Eingabe ---------- */
let drag = null, mouse = null, tipFor = null;
function setHover(h) {
  if (h !== hover) { hover = h; cv.classList.toggle("hit", !!h); if (h) showBoard(h, true); else showBoard(sel || root, false); }
  if (mouse) { if (h !== tipFor) { tipFor = h; showTip(h, mouse.x, mouse.y); } else if (h) { const r = river.getBoundingClientRect(); tip.style.left = clamp(mouse.x + 18, 8, r.width - 270) + "px"; tip.style.top = clamp(mouse.y + 16, HH + 6, r.height - tip.offsetHeight - 8) + "px"; } }
}
const rectOf = () => river.getBoundingClientRect();
cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, cx: cam.tx, cy: cam.ty, moved: false }; });
cv.addEventListener("pointermove", (e) => {
  const r = rectOf(), mx = e.clientX - r.left, my = e.clientY - r.top;
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; cv.classList.add("drag"); tip.hidden = true; }
    if (drag.moved) { cam.tx = drag.cx - dx / cam.z; cam.ty = drag.cy - dy / cam.z; cam.x = cam.tx; cam.y = cam.ty; cam.vx = cam.vy = 0; return; }
  }
  mouse = { x: mx, y: my }; setHover(hitTest(mx, my));
});
cv.addEventListener("pointerup", (e) => {
  cv.classList.remove("drag");
  if (drag && !drag.moved) { const r = rectOf(), h = hitTest(e.clientX - r.left, e.clientY - r.top); if (h) select(h); }
  drag = null;
});
cv.addEventListener("pointerleave", () => { if (drag) return; mouse = null; tipFor = null; hover = null; tip.hidden = true; cv.classList.remove("hit"); showBoard(sel || root, false); });
cv.addEventListener("dblclick", (e) => { const r = rectOf(); if (!hitTest(e.clientX - r.left, e.clientY - r.top)) select(null); });
cv.addEventListener("wheel", (e) => {
  e.preventDefault(); const r = rectOf(), mx = e.clientX - r.left, my = e.clientY - r.top;
  if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { cam.tx += (e.deltaX || e.deltaY) / cam.z; cam.k = 95; return; }
  const wx = cam.tx + (mx - VW / 2) / cam.tz, wy = cam.ty + (my - vcy()) / cam.tz;
  cam.tz = clamp(cam.tz * Math.exp(-e.deltaY * 0.0016), 0.14, 3); cam.k = 140;
  cam.tx = wx - (mx - VW / 2) / cam.tz; cam.ty = wy - (my - vcy()) / cam.tz;
}, { passive: false });

/* Minimap */
let mdrag = false;
function mapMove(e) {
  if (!mapInfo) return; const r = mini.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  cam.tx = (mx - 6) / mapInfo.sx + mapInfo.wx0; cam.ty = (my - 5) / mapInfo.sy; cam.k = 150;
}
mini.addEventListener("pointerdown", (e) => { mini.setPointerCapture(e.pointerId); mdrag = true; mapMove(e); });
mini.addEventListener("pointermove", (e) => { if (mdrag) mapMove(e); });
mini.addEventListener("pointerup", () => { mdrag = false; });

/* Panel */
$("#filters").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setFilter(b.dataset.f); });
$("#modes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setMode(b.dataset.m); });
$("#chips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) select(byId.get(b.dataset.id)); });
$("#conts").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) select(byKey.get(b.dataset.id)); });
$("#conts").addEventListener("pointerover", (e) => { const b = e.target.closest("button"); if (b) { const n = byKey.get(b.dataset.id); if (n && !n.isRest) { hover = n; showBoard(n, true); } } });
$("#conts").addEventListener("pointerleave", () => { hover = null; showBoard(sel || root, false); });
document.querySelectorAll(".act").forEach((b) => b.addEventListener("click", () => { const n = sel || root, bo = nameOf(n); toast(`${b.dataset.a}: ${bo ? bo.name : n === root ? "alle Openings" : D.pgn(n.t.path)} (nur Vorschau)`); }));
$("#home").addEventListener("click", () => select(null));
$("#sbtn").addEventListener("click", () => openSearch());

/* Suche */
const srch = $("#srch"), qi = $("#q"), res = $("#res"); let hits = [], hi = 0;
function openSearch() { srch.hidden = false; qi.value = ""; renderRes(); qi.focus(); }
function closeSearch() { srch.hidden = true; cv.focus({ preventScroll: true }); }
function renderRes() {
  hits = qi.value.trim() ? D.search(qi.value).slice(0, 8) : D.OPENINGS.slice().sort((a, b) => b.games - a.games).slice(0, 6); hi = 0;
  res.innerHTML = hits.map((o, i) => `<li data-i="${i}" class="${i === 0 ? "on" : ""}"><b>${esc(o.name)}</b><em>${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"}</em><span>${esc(D.pgn(o.moves))}</span><span style="text-align:right">${D.fmt(o.games)} Partien</span></li>`).join("") || '<li><span>Kein Treffer</span></li>';
}
qi.addEventListener("input", renderRes);
qi.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); hi = (hi + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length); res.querySelectorAll("li").forEach((l, i) => l.classList.toggle("on", i === hi)); }
  else if (e.key === "Enter" && hits[hi]) { const o = hits[hi]; closeSearch(); goTo(o); }
  else if (e.key === "Escape") closeSearch();
});
res.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) { const o = hits[+li.dataset.i]; closeSearch(); goTo(o); } });
srch.addEventListener("pointerdown", (e) => { if (e.target === srch) closeSearch(); });

window.addEventListener("keydown", (e) => {
  const tg = e.target && e.target.tagName;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || tg === "INPUT" || tg === "TEXTAREA") return;
  if (e.key === "/") { e.preventDefault(); openSearch(); return; }
  if (e.key === "Escape" && !srch.hidden) { closeSearch(); return; }
  const n = sel;
  if (e.key === "Backspace") { e.preventDefault(); select(n && n.parent && n.parent !== root ? n.parent : null); }
  else if (e.key === "Enter") { const k = (n || root).lk.find((x) => !x.isRest); if (k) select(k); }
  else if (e.key === "0") select(null);
  else if ((e.key === "j" || e.key === "k") && n) { const sb = n.parent.lk.filter((x) => !x.isRest), i = sb.indexOf(n); if (i >= 0) select(sb[(i + (e.key === "j" ? 1 : -1) + sb.length) % sb.length]); }
});

window.addEventListener("labtheme", () => { readTheme(); });

/* ---------- Start ---------- */
$("#meta").textContent = `${D.OPENINGS.length} Openings · ${MAXPLY} Halbzüge · Breite ≈ Partien`;
const cnt = { all: D.OPENINGS.length, white: 0, black: 0, due: 0, new: 0 };
for (const o of D.OPENINGS) { cnt[o.side]++; if (o.due > 0) cnt.due++; if (o.mastery < 0.02) cnt.new++; }
document.querySelectorAll("#filters button").forEach((b) => { b.querySelector("i").textContent = cnt[b.dataset.f]; });
resize(); layout(); focusCam(false);
cam.x = cam.tx; cam.y = cam.ty; cam.z = cam.tz;
setMode("win"); renderPanel(); showBoard(root, false);
requestAnimationFrame((ts) => { last = ts; now = ts; frame(ts); });
window.__lab = { select, goTo, cam, nodes, byId, get sel() { return sel; }, setFilter, setMode };

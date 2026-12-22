/* R5-C · Eröffnungs-Gebirge
   Die Opening-Landschaft als Höhenkarte: Position = Familie, Höhe = Partien, Grüngrenze = Lernstand, roter Punkt = fällig.
   Eigene Perspektiv-Projektion in Canvas 2D (Painter-Algorithmus, Raster 90x60), keine Bibliothek.
   Kamera: Ziehen = schwenken, Rad = Höhe, W/S vor/zurück, A/D drehen, Q/E Höhe, Umschalt+Ziehen = verschieben. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TAU = Math.PI * 2;

/* ================= Welt ================= */
const NX = 90, NZ = 60, CELL = 1.5, WX = NX * CELL, WZ = NZ * CELL, VX = NX + 1, NV = VX * (NZ + 1), NQ = NX * NZ;
const START = [67.5, 5];
const SMIN = 0.14, CI = 2.4, NEAR = 0.6;
const ih = (a, b) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), w = zf * zf * (3 - 2 * zf); return lerp(lerp(ih(xi, zi), ih(xi + 1, zi), u), lerp(ih(xi, zi + 1), ih(xi + 1, zi + 1), u), w); };
const fbm = (x, z) => vnoise(x, z) * 0.55 + vnoise(x * 2.1 + 7, z * 2.1 + 3) * 0.3 + vnoise(x * 4.3 + 1, z * 4.3 + 9) * 0.15;

const FAMS = {
  OPEN: { c: [34, 62], name: "Offenes Spiel", mv: "1.e4 e5" },
  SIC: { c: [52, 26], name: "Sizilianisch", mv: "1.e4 c5" },
  FRE: { c: [24, 29], name: "Franzosen", mv: "1.e4 e6" },
  CAR: { c: [11, 50], name: "Caro-Kann", mv: "1.e4 c6" },
  SEMI: { c: [17, 76], name: "Halboffen", mv: "1.e4 …" },
  QG: { c: [98, 62], name: "Damengambit", mv: "1.d4 d5" },
  IND: { c: [114, 30], name: "Indische Systeme", mv: "1.d4 Nf6" },
  D4X: { c: [84, 79], name: "Weitere 1.d4", mv: "1.d4 …" },
  ENG: { c: [68, 72], name: "Englisch", mv: "1.c4" },
  RETI: { c: [83, 24], name: "Réti", mv: "1.Nf3" },
  FLK: { c: [65, 46], name: "Flügel-Inseln", mv: "1.f4 · b3 · g3 …" },
};
const LINKS = [["OPEN", "SIC"], ["OPEN", "CAR"], ["FRE", "SIC"], ["FRE", "CAR"], ["CAR", "SEMI"], ["OPEN", "SEMI"], ["QG", "IND"], ["QG", "D4X"], ["IND", "RETI"], ["OPEN", "FLK"], ["QG", "ENG"]];
function famOf(o) {
  const m = o.moves;
  if (m[0] === "e4") return m[1] === "e5" ? "OPEN" : m[1] === "c5" ? "SIC" : m[1] === "e6" ? "FRE" : m[1] === "c6" ? "CAR" : "SEMI";
  if (m[0] === "d4") return m[1] === "d5" ? "QG" : m[1] === "Nf6" ? "IND" : "D4X";
  return m[0] === "c4" ? "ENG" : m[0] === "Nf3" ? "RETI" : "FLK";
}

/* ---- Gipfel ---- */
const maxG = Math.max(...D.OPENINGS.map((o) => o.games));
const peaks = D.OPENINGS.map((o, i) => {
  const H = 5 + 21 * Math.pow(o.games / maxG, 0.42);
  return { o, i, fam: famOf(o), H, sig: 3 + 3.2 * H / 26, x: 0, z: 0, s: 1, tgt: 1, act: 1, la: 0, top: 0, sx: 0, sy: 0, sd: -1, sc: 1, r: 4, ty: 0, occ: false, M: o.mastery, route: null };
});
const byId = new Map(peaks.map((p) => [p.o.id, p]));
(function layout() {
  const groups = {};
  peaks.forEach((p) => (groups[p.fam] ||= []).push(p));
  for (const [fam, list] of Object.entries(groups)) {
    const c = FAMS[fam].c;
    const root = list.reduce((a, b) => (b.o.ply < a.o.ply || (b.o.ply === a.o.ply && b.o.games > a.o.games) ? b : a));
    const rest = list.filter((p) => p !== root).sort((a, b) => a.o.moves.join(" ").localeCompare(b.o.moves.join(" ")));
    root.x = c[0]; root.z = c[1]; root.fx = c[0]; root.fz = c[1];
    const rot = ih(fam.length, fam.charCodeAt(0)) * TAU;
    rest.forEach((p, k) => {
      const a = rot + (k / rest.length) * TAU, rad = 7.5 + 3.6 * (k % 2) + 0.9 * (p.o.ply - root.o.ply);
      p.x = c[0] + Math.cos(a) * rad; p.z = c[1] + Math.sin(a) * rad * 0.9; p.fx = p.x; p.fz = p.z;
    });
  }
  for (let it = 0; it < 220; it++) {
    for (let i = 0; i < peaks.length; i++) for (let j = i + 1; j < peaks.length; j++) {
      const a = peaks[i], b = peaks[j]; let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz) || 0.01;
      const minD = 8 + (a.H + b.H) * 0.06 + (a.fam === b.fam ? 0 : 2.5);
      if (d < minD) { const k = ((minD - d) / d) * 0.5 * 0.5; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
    }
    for (const p of peaks) { p.x += (p.fx - p.x) * 0.02; p.z += (p.fz - p.z) * 0.02; p.x = clamp(p.x, 10, WX - 10); p.z = clamp(p.z, 18, WZ - 9); }
  }
})();

/* ---- Höhenfeld ---- */
const base = new Float32Array(NV), h = new Float32Array(NV), lam = new Float32Array(NV);
const dom = new Int16Array(NV).fill(-1), shp = new Float32Array(NV);
(function buildBase() {
  const bumps = [];
  const cnt = {}; peaks.forEach((p) => (cnt[p.fam] = (cnt[p.fam] || 0) + 1));
  for (const [f, F] of Object.entries(FAMS)) bumps.push([F.c[0], F.c[1], 9 + 1.9 * Math.pow(cnt[f] || 1, 0.62), 2.1]);
  for (const [a, b] of LINKS) for (let t = 0.17; t < 0.9; t += 0.22) bumps.push([lerp(FAMS[a].c[0], FAMS[b].c[0], t), lerp(FAMS[a].c[1], FAMS[b].c[1], t), 8, 1.3]);
  bumps.push([START[0], START[1] + 1, 11, 2.1]);
  for (const p of peaks) bumps.push([p.x, p.z, 9.5, 1.5]);
  for (let iz = 0; iz <= NZ; iz++) for (let ix = 0; ix <= NX; ix++) {
    const x = ix * CELL, z = iz * CELL, v = iz * VX + ix; let m = 0;
    for (const b of bumps) { const dx = x - b[0], dz = z - b[1], d2 = (dx * dx + dz * dz) / (b[2] * b[2]); if (d2 < 9) m += b[3] * Math.exp(-d2); }
    const n = fbm(x * 0.09, z * 0.09) - 0.5;
    let land = Math.max(0, m + n * 1.5 - 1.5);
    const e = Math.min(x, WX - x, z, WZ - z); land *= sstep(0, 8, e);
    base[v] = land * (1 + 0.5 * fbm(x * 0.25 + 3, z * 0.25));
  }
  // Einflussbereiche der Gipfel (einmal berechnet, danach nur Summen)
  const best = new Float32Array(NV);
  for (const p of peaks) {
    const R = 2.8 * p.sig, idx = [], val = [];
    for (let iz = Math.max(0, Math.floor((p.z - R) / CELL)); iz <= Math.min(NZ, Math.ceil((p.z + R) / CELL)); iz++)
      for (let ix = Math.max(0, Math.floor((p.x - R) / CELL)); ix <= Math.min(NX, Math.ceil((p.x + R) / CELL)); ix++) {
        const dx = ix * CELL - p.x, dz = iz * CELL - p.z, d = Math.hypot(dx, dz); if (d > R) continue;
        const rug = 1 + 0.2 * (vnoise(ix * 0.55 + p.i * 7.3, iz * 0.55) - 0.5);
        const s = Math.exp(-Math.pow(d / p.sig, 1.55)) * rug, v = iz * VX + ix;
        idx.push(v); val.push(s);
        if (s * p.H > best[v]) { best[v] = s * p.H; dom[v] = p.i; shp[v] = s; }
      }
    p.idx = Int32Array.from(idx); p.val = Float32Array.from(val);
  }
})();
const heightAt = (x, z) => {
  const gx = clamp(x / CELL, 0, NX - 0.001), gz = clamp(z / CELL, 0, NZ - 0.001), ix = gx | 0, iz = gz | 0, fx = gx - ix, fz = gz - iz, a = iz * VX + ix;
  return (h[a] * (1 - fx) + h[a + 1] * fx) * (1 - fz) + (h[a + VX] * (1 - fx) + h[a + VX + 1] * fx) * fz;
};

/* Höhenlinien: Segmente je Zelle (zwei Dreiecke), Spitzen für die Kartenschraffur */
const SEGMAX = 40000;
const seg = new Float32Array(SEGMAX * 7), qStart = new Int32Array(NQ + 1);
let nSeg = 0;
function buildContours() {
  nSeg = 0;
  const tri = (x0, z0, h0, x1, z1, h1, x2, z2, h2, q) => {
    const mn = Math.min(h0, h1, h2), mx = Math.max(h0, h1, h2);
    let l0 = Math.ceil(mn / CI), l1 = Math.floor(mx / CI); if (l0 < 1) l0 = 1;
    if (l1 < l0) return;
    const e1x = x1 - x0, e1z = z1 - z0, e2x = x2 - x0, e2z = z2 - z0, det = e1x * e2z - e1z * e2x;
    let gx = 0, gz = 0; if (det) { gx = ((h1 - h0) * e2z - (h2 - h0) * e1z) / det; gz = (e1x * (h2 - h0) - e2x * (h1 - h0)) / det; }
    const gl = Math.hypot(gx, gz) || 1;
    for (let L = l0; L <= l1 && nSeg < SEGMAX; L++) {
      const lv = L * CI; let n = 0, ax = 0, az = 0, bx = 0, bz = 0;
      const ed = (xa, za, ha, xb, zb, hb) => { if ((ha - lv) * (hb - lv) < 0) { const t = (lv - ha) / (hb - ha), px = xa + (xb - xa) * t, pz = za + (zb - za) * t; if (n === 0) { ax = px; az = pz; } else { bx = px; bz = pz; } n++; } };
      ed(x0, z0, h0, x1, z1, h1); ed(x1, z1, h1, x2, z2, h2); ed(x2, z2, h2, x0, z0, h0);
      if (n !== 2) continue;
      const o = nSeg * 7; seg[o] = ax; seg[o + 1] = az; seg[o + 2] = bx; seg[o + 3] = bz; seg[o + 4] = L;
      if (L % 5 === 0 && (q + L) % 3 === 0) { seg[o + 5] = (ax + bx) / 2 - (gx / gl) * 0.7; seg[o + 6] = (az + bz) / 2 - (gz / gl) * 0.7; } else { seg[o + 5] = NaN; seg[o + 6] = 0; }
      nSeg++;
    }
  };
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
    const q = iz * NX + ix; qStart[q] = nSeg;
    const a = iz * VX + ix, b = a + 1, c = a + VX + 1, d = a + VX;
    const x0 = ix * CELL, x1 = x0 + CELL, z0 = iz * CELL, z1 = z0 + CELL;
    tri(x0, z0, h[a], x1, z0, h[b], x1, z1, h[c], q); tri(x0, z0, h[a], x1, z1, h[c], x0, z1, h[d], q);
  }
  qStart[NQ] = nSeg;
}
let hDirty = true;
function rebuildHeights() {
  h.set(base);
  for (const p of peaks) { const amp = p.H * p.s; if (p.s < 0.0005) continue; const I = p.idx, V = p.val; for (let j = 0; j < I.length; j++) h[I[j]] += amp * V[j]; }
  for (let iz = 0; iz <= NZ; iz++) for (let ix = 0; ix <= NX; ix++) {
    const v = iz * VX + ix, xa = Math.max(ix - 1, 0), xb = Math.min(ix + 1, NX), za = Math.max(iz - 1, 0), zb = Math.min(iz + 1, NZ);
    const gx = (h[iz * VX + xb] - h[iz * VX + xa]) / ((xb - xa) * CELL), gz = (h[zb * VX + ix] - h[za * VX + ix]) / ((zb - za) * CELL);
    const il = 1 / Math.hypot(gx, 1, gz); lam[v] = (-gx * -0.5 + 1 * 0.72 + -gz * 0.45) * il / 1.0;
  }
  buildContours();
  for (const p of peaks) { p.top = heightAt(p.x, p.z); p.act = clamp((p.s - SMIN) / (1 - SMIN), 0, 1); }
  hDirty = false;
}

/* ================= Farben / Themes ================= */
const parse = (s) => { s = s.trim(); if (s[0] === "#") { if (s.length === 4) s = "#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]; return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; } const m = s.match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const rgbs = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
const THM = {
  neon: { k: 1, grid: 0.9, fog: 1, stars: true, sun: true, clouds: true, motes: true },
  paper: { k: 2.7, grid: 0, fog: 0.55, stars: false, sun: false, clouds: false, motes: false },
  obsidian: { k: 1, grid: 0.55, fog: 1, stars: true, sun: false, clouds: true, motes: true },
};
let TH = "neon", T = THM.neon, C = {}, FONT = "", FONTD = "", GLOW = 1, GPX = 10;
let S = {};     // abgeleitete Farben
const qFill = new Array(NQ).fill("#000"), qLine = new Array(NQ).fill("#000");
const vr = new Float32Array(NV * 6);
function loadTheme() {
  TH = document.documentElement.dataset.theme || "neon"; T = THM[TH] || THM.neon;
  for (const k of ["bg", "panel", "panel2", "line", "line2", "text", "dim", "faint", "a1", "a2", "a3", "a4", "a5", "a6"]) C[k] = parse(D.css("--" + k));
  FONT = D.css("--font"); FONTD = D.css("--font-display"); GLOW = parseFloat(D.css("--glow")) || 0; GPX = parseFloat(D.css("--glow-px")) || 0;
  if (TH === "neon") S = {
    sky0: mixc(C.bg, C.a6, 0.16), sky1: mixc(C.bg, C.a6, 0.5), sky2: mixc(C.bg, C.a2, 0.5), fog: mixc(C.bg, C.a2, 0.62),
    sea: rgba(mixc(C.a6, C.a2, 0.4), 0.5), contN: rgba(C.a1, 0.2), contI: rgba(mixc(C.a1, C.text, 0.5), 0.6), orb: C.a1, sel: C.a3, route: C.a1, side: C.a2, ground: C.bg,
  };
  else if (TH === "paper") S = {
    sky0: C.bg, sky1: C.bg, sky2: C.bg, fog: C.bg, sea: rgba(mixc(C.bg, C.a1, 0.6), 0.38),
    contN: rgba(mixc(C.dim, C.a5, 0.28), 0.5), contI: rgba(mixc(C.dim, C.a5, 0.4), 0.95), orb: C.line, sel: C.a5, route: C.a5, side: C.a1, ground: C.bg,
  };
  else S = {
    sky0: C.bg, sky1: mixc(C.bg, C.a1, 0.07), sky2: mixc(C.bg, C.a1, 0.17), fog: mixc(C.bg, C.a1, 0.14),
    sea: rgba(mixc(C.a1, C.bg, 0.66), 0.45), contN: rgba(C.a1, 0.17), contI: rgba(C.a3, 0.5), orb: C.a1, sel: C.a3, route: C.a3, side: C.a2, ground: C.bg,
  };
  recolor(); terDirty = true;
}
function recolor() {
  const G = THM[TH];
  for (let v = 0; v < NV; v++) {
    const hh = h[v], di = dom[v], sp = shp[v], l = lam[v];
    let lc, fc;
    const P = di >= 0 ? peaks[di] : null, M = P ? P.M : 0, act = P ? P.act : 1, w = sstep(0, 0.09, sp);
    const g = P && M > 0.02 ? (1 - sstep(M * 0.9 - 0.12, M * 0.9 + 0.12, sp)) * w : 0;
    const nw = P ? (1 - clamp(M * 6, 0, 1)) * sstep(0.04, 0.5, sp) : 0;
    const tH = clamp(hh / 18, 0, 1);
    if (TH === "neon") {
      lc = mixc(mixc(C.a6, C.a2, sstep(0, 0.32, tH)), C.a1, sstep(0.3, 1, tH));
      lc = mixc(lc, C.a5, nw * 0.88); lc = mixc(lc, C.a4, g * 0.9); lc = mixc(lc, C.faint, (1 - act) * 0.8 * w);
      fc = mixc(C.bg, lc, 0.05 + 0.15 * clamp(l, 0, 1) + 0.04 * tH);
    } else if (TH === "paper") {
      lc = C.dim;
      let c = hh < 0.8 ? mixc(C.bg, C.a4, 0.1) : mixc(mixc(C.panel2, C.a3, 0.3), mixc(C.panel2, C.dim, 0.5), sstep(2, 20, hh));
      c = mixc(c, C.a5, nw * 0.16); c = mixc(c, C.a4, g * 0.42); c = mixc(c, C.bg, (1 - act) * 0.8 * w);
      const f = l - 0.55; c = f > 0 ? mixc(c, C.panel, f * 0.55) : mixc(c, C.dim, -f * 0.38);
      fc = c;
    } else {
      lc = mixc(mixc(C.a1, C.bg, 0.55), mixc(C.a3, C.a1, 0.3), sstep(0, 1, tH));
      lc = mixc(lc, C.a5, nw * 0.75); lc = mixc(lc, C.a4, g * 0.9); lc = mixc(lc, C.faint, (1 - act) * 0.8 * w);
      fc = mixc(C.bg, mixc(lc, C.panel2, 0.4), 0.1 + 0.2 * clamp(l, 0, 1));
    }
    const o = v * 6; vr[o] = lc[0]; vr[o + 1] = lc[1]; vr[o + 2] = lc[2]; vr[o + 3] = fc[0]; vr[o + 4] = fc[1]; vr[o + 5] = fc[2];
  }
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
    const q = iz * NX + ix, a = (iz * VX + ix) * 6, b = a + 6, c = a + VX * 6 + 6, d = a + VX * 6;
    const m = (k) => (vr[a + k] + vr[b + k] + vr[c + k] + vr[d + k]) / 4;
    qFill[q] = rgbs(m(3), m(4), m(5));
    qLine[q] = `rgba(${m(0) | 0},${m(1) | 0},${m(2) | 0},.9)`;
  }
}

/* ================= Canvas, Kamera ================= */
const skyC = $("#sky"), terC = $("#ter"), ovC = $("#ov"), miniC = $("#mini");
const sctx = skyC.getContext("2d"), tctx = terC.getContext("2d"), octx = ovC.getContext("2d"), mctx = miniC.getContext("2d");
let W = 1, Hh = 1, dpr = 1, tdpr = 1;
function resize() {
  W = innerWidth; Hh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); tdpr = Math.min(dpr, 1.5);
  for (const [c, r] of [[skyC, 1], [terC, tdpr], [ovC, dpr]]) { c.width = Math.round(W * r); c.height = Math.round(Hh * r); }
  const mw = miniC.clientWidth || 168, mh = miniC.clientHeight || 112; miniC.width = Math.round(mw * dpr); miniC.height = Math.round(mh * dpr);
  panelW = $("#panel").offsetWidth || 330; terDirty = true;
}
const cam = { tx: 67, tz: 40, ty: 0, dist: 190, yaw: 0.6, pitch: 1.05 };
const goal = { ...cam };
const state = { filter: "all", sel: null, hover: null, panel: true, topo: 0, ply: 0 };
let flight = null, terDirty = true, cxs = 0;
const B = { px: 0, py: 0, pz: 0, f0: 0, f1: 0, f2: 1, r0: 1, r2: 0, u0: 0, u1: 1, u2: 0, F: 800, cx: 0, cy: 0, hy: 0 };
let PX = 0, PY = 0;
const FOV = 0.98;
const ovPose = () => ({ tx: 67, tz: 42, dist: 122, yaw: 0, pitch: TH === "paper" ? 0.72 : 0.34 });
const pitchFloor = (d) => lerp(0, 1.38, sstep(100, 172, d));
function updateBasis() {
  const pe = Math.max(cam.pitch, pitchFloor(cam.dist)); const k = T.k, dist = cam.dist * k;
  const cp = Math.cos(pe), sp = Math.sin(pe);
  const px = cam.tx - Math.sin(cam.yaw) * cp * dist, pz = cam.tz - Math.cos(cam.yaw) * cp * dist;
  let py = cam.ty + sp * dist; const gy = heightAt(clamp(px, 0, WX), clamp(pz, 0, WZ)) + (k > 1 ? 0 : 4); if (py < gy) py = gy;
  let fx = cam.tx - px, fy = cam.ty - py, fz = cam.tz - pz; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
  let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
  B.px = px; B.py = py; B.pz = pz; B.f0 = fx; B.f1 = fy; B.f2 = fz; B.r0 = rx; B.r2 = rz;
  B.u0 = fy * rz; B.u1 = fz * rx - fx * rz; B.u2 = -fy * rx;
  B.F = (0.5 * Hh) / Math.tan(FOV / 2) * k; B.cx = W / 2 + cxs; B.cy = Hh / 2 + Hh * 0.02;
  const hl = Math.hypot(fx, fz); const cz = hl; // Horizont: horizontale Richtung (fx,0,fz)/hl
  if (hl < 0.03) B.hy = -1e5; else { const dx = fx / hl, dz = fz / hl; const dz_ = dx * fx + dz * fz, du = dx * B.u0 + dz * B.u2; B.hy = B.cy - (B.F * du) / dz_; }
  state.topo = sstep(0.95, 1.3, pe) * sstep(70, 120, cam.dist);
  return cz;
}
function pj(x, y, z) {
  const dx = x - B.px, dy = y - B.py, dz = z - B.pz, d = dx * B.f0 + dy * B.f1 + dz * B.f2;
  if (d < NEAR) return -1;
  const s = B.F / d; PX = B.cx + (dx * B.r0 + dz * B.r2) * s; PY = B.cy - (dx * B.u0 + dy * B.u1 + dz * B.u2) * s; return d;
}
function occluded(x, y, z) {
  for (let t = 0.07; t < 0.95; t += 0.07) { const px = B.px + (x - B.px) * t, py = B.py + (y - B.py) * t, pz = B.pz + (z - B.pz) * t; if (px < 0 || pz < 0 || px > WX || pz > WZ) continue; if (heightAt(px, pz) > py + 0.5) return true; }
  return false;
}

/* ---- Flug ---- */
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const angNear = (a, ref) => { while (a - ref > Math.PI) a -= TAU; while (a - ref < -Math.PI) a += TAU; return a; };
function flyTo(g, dur = 2.1, arc = 1) {
  const b = { tx: g.tx ?? cam.tx, tz: g.tz ?? cam.tz, dist: g.dist ?? cam.dist, yaw: angNear(g.yaw ?? cam.yaw, cam.yaw), pitch: g.pitch ?? cam.pitch, ty: g.ty };
  if (b.ty == null) b.ty = heightAt(b.tx, b.tz) * 0.8;
  const hd = Math.hypot(b.tx - cam.tx, b.tz - cam.tz);
  if (RM) { Object.assign(cam, b); Object.assign(goal, b); flight = null; terDirty = true; return; }
  flight = { t: 0, dur: dur * (0.75 + Math.min(0.5, hd / 160)), a: { ...cam }, b, lift: arc * Math.min(70, hd * 0.6 + Math.abs(b.dist - cam.dist) * 0.25) };
  Object.assign(goal, b);
}
function stepFlight(dt) {
  const f = flight; f.t += dt; const u = clamp(f.t / f.dur, 0, 1), e = ease(u);
  for (const k of ["tx", "tz", "ty", "yaw", "pitch"]) cam[k] = lerp(f.a[k], f.b[k], e);
  cam.dist = lerp(f.a.dist, f.b.dist, e) + f.lift * Math.sin(Math.PI * e);
  cam.pitch = lerp(f.a.pitch, f.b.pitch, e) + 0.18 * Math.sin(Math.PI * e);
  if (u >= 1) { flight = null; Object.assign(goal, f.b); }
}
function stopFlight() { if (flight) { flight = null; Object.assign(goal, cam); } }

/* ================= Aufstiegsrouten ================= */
const CEN = new Map();
for (const p of peaks) for (let k = 1; k <= p.o.ply; k++) { const key = p.o.moves.slice(0, k).join(" "), w = Math.sqrt(p.o.games); const c = CEN.get(key) || { x: 0, z: 0, w: 0, n: 0 }; c.x += p.x * w; c.z += p.z * w; c.w += w; c.n++; CEN.set(key, c); }
const crom = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function waypoints(p) {
  const n = p.o.ply, pts = [START.slice()], dx = p.x - START[0], dz = p.z - START[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
  const bend = (ih(p.i, 3) - 0.5) * 16;
  for (let k = 1; k <= n; k++) {
    if (k === n) { pts.push([p.x, p.z]); break; }
    const c = CEN.get(p.o.moves.slice(0, k).join(" ")), f = Math.pow(k / n, 0.9), sw = Math.sin(Math.PI * f) * bend;
    let bx = lerp(START[0], p.x, f) + nx * sw, bz = lerp(START[1], p.z, f) + nz * sw;
    const wgt = ((c.n - 1) / (c.n + 0.6)) * 0.92;
    pts.push([lerp(bx, c.x / c.w, wgt), lerp(bz, c.z / c.w, wgt)]);
  }
  return pts;
}
function sampleSpline(pts, perUnit = 1.1) {
  const xs = [], zs = [], cum = [], wp = []; let L = 0;
  const P = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), steps = clamp(Math.ceil(len * perUnit), 5, 40);
    for (let s = 0; s < steps; s++) {
      const t = s / steps, x = crom(P(i - 1)[0], P(i)[0], P(i + 1)[0], P(i + 2)[0], t), z = crom(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1], t);
      if (xs.length) L += Math.hypot(x - xs[xs.length - 1], z - zs[zs.length - 1]);
      if (s === 0) wp.push(L);
      xs.push(x); zs.push(z); cum.push(L);
    }
  }
  const lx = pts[pts.length - 1]; L += Math.hypot(lx[0] - xs[xs.length - 1], lx[1] - zs[zs.length - 1]); xs.push(lx[0]); zs.push(lx[1]); cum.push(L); wp.push(L);
  return { xs, zs, cum, L, wp };
}
function routeOf(p) { if (!p.route) { const pts = waypoints(p); p.route = { pts, ...sampleSpline(pts) }; } return p.route; }
function neighborsOf(p) {
  const lc = (a, b) => { let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++; return k; };
  return peaks.filter((q) => q !== p).map((q) => ({ q, L: lc(p.o.moves, q.o.moves), d: Math.hypot(q.x - p.x, q.z - p.z) })).filter((e) => e.L >= 1)
    .sort((a, b) => b.L - a.L || a.d - b.d).slice(0, 4);
}
function sideRoute(p, nb) {
  const r = routeOf(p), rn = routeOf(nb.q), pts = [r.pts[Math.min(nb.L, r.pts.length - 1)]];
  if (nb.q.o.ply <= nb.L) pts.push([nb.q.x, nb.q.z]); else for (let k = nb.L + 1; k < rn.pts.length; k++) pts.push(rn.pts[k]);
  if (pts.length < 2 || (pts.length === 2 && Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) < 0.5)) return null;
  return sampleSpline(pts, 0.9);
}

/* ================= Auswahl, Panel, Brett ================= */
const FILTERS = [["all", "Alle", () => true], ["white", "Weiß", (o) => o.side === "white"], ["black", "Schwarz", (o) => o.side === "black"], ["due", "Fällig", (o) => o.due > 0], ["new", "Neu", (o) => o.mastery < 0.02]];
const pass = (o) => FILTERS.find((f) => f[0] === state.filter)[2](o);
let board = null, sel = null, nbs = [], sides = [], clm = { s: 0, on: false, next: 1 }, sparks = [], toastT = 0;
const bcard = $("#bcard"), flagEl = $("#flag"), needleEl = $("#needle"); let panelW = 330;

function buildChips() {
  const box = $("#chips");
  box.innerHTML = FILTERS.map(([id, name, fn]) => `<button class="chip" data-f="${id}" aria-pressed="${id === state.filter}">${name} <i>${D.OPENINGS.filter((o) => fn(o)).length}</i></button>`).join("");
  box.onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) setFilter(b.dataset.f); };
  $("#count").textContent = D.OPENINGS.length + " Gipfel";
}
function setFilter(f) {
  state.filter = f; document.querySelectorAll("#chips .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === f));
  for (const p of peaks) p.tgt = pass(p.o) ? 1 : SMIN;
  if (sel && !pass(sel.o)) deselect(); else if (!sel) renderPanel();
  if (RM) for (const p of peaks) p.s = p.tgt;
  hDirty = true; recolorNeeded = true;
}
let recolorNeeded = false;

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200); }
const sideName = (o) => (o.side === "white" ? "Weiß" : "Schwarz");
const moveChips = (o) => o.moves.map((m, i) => `<button data-ply="${i + 1}" aria-label="Zug ${i + 1}">${i % 2 ? "" : Math.ceil((i + 1) / 2) + "."}${esc(m)}</button>`).join("");
function gaugeSVG(M) {
  const y = 48 - 44 * M;
  return `<svg viewBox="0 0 74 50" aria-hidden="true"><defs><clipPath id="lc"><rect x="0" y="${y.toFixed(1)}" width="74" height="50"/></clipPath></defs>
  <polygon points="2,48 26,8 38,28 50,15 72,48" fill="color-mix(in srgb, var(--faint) 40%, transparent)" stroke="var(--dim)" stroke-width="1.2" stroke-linejoin="round"/>
  <polygon points="2,48 26,8 38,28 50,15 72,48" fill="var(--a4)" clip-path="url(#lc)" opacity=".92"/>
  <line x1="0" x2="74" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--a4)" stroke-width="1" stroke-dasharray="3 3"/></svg>`;
}
function renderPanel() {
  const body = $("#p-body");
  if (!sel) {
    const due = [...peaks].filter((p) => p.o.due > 0).sort((a, b) => b.o.due - a.o.due).slice(0, 6), big = [...peaks].sort((a, b) => b.o.games - a.o.games).slice(0, 6);
    body.innerHTML = `<div class="eyebrow"><b>Karte</b> ${peaks.length} Gipfel · ${Object.keys(FAMS).length} Familien</div><h2 class="pt">Eröffnungs-Gebirge</h2>
    <ul class="lg"><li><svg viewBox="0 0 22 16"><polygon points="1,15 9,2 14,9 17,5 21,15" fill="none" stroke="var(--a1)" stroke-width="1.4"/></svg>Höhe = Partien (Beliebtheit)</li>
    <li><svg viewBox="0 0 22 16"><polygon points="1,15 9,2 14,9 17,5 21,15" fill="none" stroke="var(--dim)" stroke-width="1.2"/><polygon points="1,15 4,10 18,10 21,15" fill="var(--a4)"/></svg>Grüngrenze = Lernstand</li>
    <li><svg viewBox="0 0 22 16"><circle cx="11" cy="8" r="3.4" fill="var(--a5)"/></svg>roter Punkt = fällig</li>
    <li><svg viewBox="0 0 22 16"><circle cx="11" cy="8" r="3.6" fill="var(--a5)" opacity=".5"/></svg>rot und kahl = neu</li></ul>
    <div class="sec"><span>Heute fällig</span></div><div class="ls">${due.map((p) => `<button data-pk="${p.o.id}">${esc(p.o.name)}<span class="dd">${p.o.due}</span></button>`).join("")}</div>
    <div class="sec"><span>Höchste Gipfel</span></div><div class="ls">${big.map((p) => `<button data-pk="${p.o.id}">${esc(p.o.name)}<span>${D.fmt(p.o.games)}</span></button>`).join("")}</div>`;
    return;
  }
  const o = sel.o, tot = o.white + o.draw + o.black;
  body.innerHTML = `<div class="eyebrow"><span class="sd ${o.side}" title="${sideName(o)}"></span><b>${o.eco}</b> ${sideName(o)} · ${FAMS[sel.fam].name}</div>
  <h2 class="pt">${esc(o.name)}</h2>
  <div class="sec"><span>Aufstiegsroute</span><span>${o.ply} Halbzüge</span></div><div class="mv" id="mv">${moveChips(o)}</div>
  <div class="sec"><span>Lernstand</span></div>
  <div class="learn">${gaugeSVG(o.mastery)}<div><div class="big">${Math.round(o.mastery * 100)}<small>%</small></div><p>${o.due ? `<span class="due">${o.due} fällig</span> · ` : ""}${o.lines} Linien</p></div></div>
  <div class="sec"><span>Partien</span><span>${D.fmt(o.games)}</span></div>
  <div class="wdb" title="Weiß / Remis / Schwarz"><i class="w" style="width:${o.white / tot * 100}%"></i><i class="d" style="width:${o.draw / tot * 100}%"></i><i class="b" style="width:${o.black / tot * 100}%"></i></div>
  <div class="wdl"><span>W ${o.white}%</span><span>D ${o.draw}%</span><span>B ${o.black}%</span></div>
  <div class="btns"><button class="btn pri" data-act="train">Üben <span>→</span></button><button class="btn" data-act="review">Wiederholen ${o.due ? `<span class="n">${o.due}</span>` : "<span>→</span>"}</button><button class="btn" data-act="view">Ansehen <span>↻</span></button></div>
  ${nbs.length ? `<div class="sec"><span>Seitenpfade zu Nachbargipfeln</span></div><div class="nb">${nbs.map((n) => `<button data-pk="${n.q.o.id}">${esc(n.q.o.name)}<span>${n.q.o.ply === n.L ? "Ursprung" : n.q.o.ply > p_ply() ? "+" + (n.q.o.ply - p_ply()) : "ab Zug " + (n.L + 1)}</span></button>`).join("")}</div>` : ""}`;
  setActivePly(state.ply);
}
const p_ply = () => (sel ? sel.o.ply : 0);
function setActivePly(k) {
  state.ply = k;
  document.querySelectorAll("#mv button").forEach((b) => { const i = +b.dataset.ply; b.classList.toggle("on", i <= k); b.classList.toggle("cur", i === k); });
  if (sel) { const m = sel.o.moves.slice(0, k); $("#b-moves").innerHTML = m.length ? m.map((s, i) => (i % 2 ? "" : `<b>${i / 2 + 1}.</b>`) + s).join(" ") : "Grundstellung"; }
}
function showBoard(p) {
  bcard.hidden = false; $("#b-eco").textContent = p.o.eco + " · " + sideName(p.o); $("#b-name").textContent = p.o.name;
  if (!board) board = new Board($("#b-host"), { coords: false, step: 130, flip: false });
  board.flip = p.o.side === "black"; board.reset(); board.setArrows([]);
}
$("#p-body").addEventListener("click", (e) => {
  const pk = e.target.closest("[data-pk]"); if (pk) { select(byId.get(pk.dataset.pk)); return; }
  const ply = e.target.closest("[data-ply]"); if (ply && sel) { jumpPly(+ply.dataset.ply); return; }
  const act = e.target.closest("[data-act]"); if (!act || !sel) return;
  if (act.dataset.act === "view") startClimb(); else toast(act.dataset.act === "train" ? "Üben: " + sel.o.name + " (Prototyp)" : "Wiederholen: " + sel.o.due + " fällig (Prototyp)");
});
function jumpPly(k) {
  if (!sel) return; const r = routeOf(sel); clm.on = false; clm.s = r.wp[k]; clm.next = k + 1;
  board.setMoves(sel.o.moves.slice(0, k), { animate: false }); setActivePly(k); sparkBurst(clm.s, 8);
}
function startClimb() {
  const r = routeOf(sel); board.reset(); setActivePly(0); clm = { s: 0, on: true, next: 1, speed: r.L / (RM ? 0.01 : 2.7), t: -0.35 };
}
function select(p, opt = {}) {
  if (!p) return deselect();
  if (!pass(p.o)) setFilter("all");
  sel = p; state.hover = null; nbs = neighborsOf(p); sides = nbs.map((n) => ({ nb: n, r: sideRoute(p, n) }));
  showBoard(p); renderPanel(); if (!state.panel) setPanel(true);
  const r = routeOf(p), n = r.pts.length, a = r.pts[n - 2], yaw0 = Math.atan2(p.x - a[0], p.z - a[1]);
  const yaw = angNear(yaw0 * 0.6, cam.yaw);
  flyTo({ tx: p.x, tz: p.z, ty: (base[Math.round(p.z / CELL) * VX + Math.round(p.x / CELL)] + p.H) * 0.78, dist: 36 + p.H * 0.95, yaw, pitch: TH === "paper" ? 0.62 : 0.4 }, opt.dur || 2.2, opt.arc ?? 1);
  startClimb(); $("#hint").classList.add("off");
}
function deselect() {
  sel = null; nbs = []; sides = []; bcard.hidden = true; clm.on = false; sparks.length = 0; renderPanel();
  flyTo(ovPose(), 1.8, 0.6);
}
function setPanel(open) { state.panel = open; document.body.classList.toggle("pclosed", !open); $("#p-toggle").setAttribute("aria-expanded", open); }
$("#p-toggle").onclick = () => setPanel(!state.panel);
$("#btn-ov").onclick = () => { if (sel) deselect(); else flyTo(ovPose(), 1.8, 0.6); };
function sparkBurst(s, n) {
  const r = sel && routeOf(sel); if (!r) return; const [x, z] = atArc(r, s), y = heightAt(x, z) + 1;
  for (let i = 0; i < n; i++) sparks.push({ x, y, z, vx: (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.5) * 5, life: 0, max: 0.8 + Math.random() * 0.8 });
}
function atArc(r, s) {
  s = clamp(s, 0, r.L); let lo = 0, hi = r.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.cum[m] <= s) lo = m; else hi = m; }
  const t = (s - r.cum[lo]) / ((r.cum[hi] - r.cum[lo]) || 1); return [lerp(r.xs[lo], r.xs[hi], t), lerp(r.zs[lo], r.zs[hi], t)];
}

/* ================= Suche ================= */
const sBox = $("#search"), sIn = $("#q"), sRes = $("#sres"); let sList = [], sAct = 0;
function openSearch() { sBox.hidden = false; sIn.value = ""; drawResults(); sIn.focus(); }
function closeSearch() { sBox.hidden = true; ovC.focus({ preventScroll: true }); }
function drawResults() {
  const q = sIn.value; sList = q.trim() ? D.search(q).slice(0, 9) : [...D.OPENINGS].sort((a, b) => b.due - a.due || b.games - a.games).slice(0, 9);
  sAct = 0; sRes.innerHTML = sList.map((o, i) => `<li role="option" data-i="${i}" aria-selected="${i === 0}"><span>${esc(o.name)} ${o.due ? `<small class="dd">· ${o.due} fällig</small>` : ""}</span><small>${o.eco} · ${D.fmt(o.games)} Partien</small></li>`).join("") || `<li><span>Kein Gipfel gefunden</span></li>`;
}
sIn.addEventListener("input", drawResults);
sIn.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sAct = (sAct + (e.key === "ArrowDown" ? 1 : -1) + sList.length) % Math.max(1, sList.length); sRes.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", i === sAct)); sRes.children[sAct]?.scrollIntoView({ block: "nearest" }); }
  else if (e.key === "Enter") { e.preventDefault(); pickResult(sAct); }
  else if (e.key === "Escape") { closeSearch(); }
});
sRes.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) pickResult(+li.dataset.i); });
sBox.addEventListener("pointerdown", (e) => { if (e.target === sBox) closeSearch(); });
function pickResult(i) { const o = sList[i]; if (!o) return; closeSearch(); select(byId.get(o.id), { dur: 2.8, arc: 1.5 }); }
$("#btn-search").onclick = openSearch;

/* ================= Eingaben ================= */
const keys = new Set();
addEventListener("keydown", (e) => {
  if (e.target === sIn) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === "/") { e.preventDefault(); openSearch(); return; }
  if (k === "o" || k === "home") { if (sel) deselect(); else flyTo(ovPose(), 1.6, 0.6); return; }
  if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown"].includes(k)) { keys.add(k); stopFlight(); e.preventDefault(); }
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());
let drag = null;
ovC.addEventListener("pointerdown", (e) => { ovC.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, pan: e.shiftKey || e.button === 2 }; });
ovC.addEventListener("contextmenu", (e) => e.preventDefault());
ovC.addEventListener("pointermove", (e) => {
  const r = ovC.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  if (drag) {
    const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) { drag.moved = true; ovC.classList.add("drag"); stopFlight(); }
    if (drag.moved) {
      if (drag.pan) { const sc = goal.dist * 0.0022, fx = Math.sin(goal.yaw), fz = Math.cos(goal.yaw); goal.tx = clamp(goal.tx - (dx * fz * 1 + dy * fx) * sc, 0, WX); goal.tz = clamp(goal.tz + (dx * fx * 1 - dy * fz) * sc, 0, WZ); }
      else { goal.yaw -= dx * 0.0052; goal.pitch = clamp(goal.pitch + dy * 0.0042, 0.12, 1.5); }
    }
    return;
  }
  const p = pickAt(mx, my); state.hover = p; ovC.classList.toggle("hot", !!p);
});
ovC.addEventListener("pointerup", (e) => {
  const was = drag; drag = null; ovC.classList.remove("drag");
  if (was && !was.moved) { const r = ovC.getBoundingClientRect(), p = pickAt(e.clientX - r.left, e.clientY - r.top); if (p) select(p); }
});
ovC.addEventListener("pointerleave", () => { if (!drag) state.hover = null; });
ovC.addEventListener("wheel", (e) => { e.preventDefault(); stopFlight(); goal.dist = clamp(goal.dist * Math.exp(e.deltaY * 0.0011), 14, 190); }, { passive: false });
function pickAt(mx, my) {
  let best = null, bd = 1e9;
  for (const p of peaks) { if (p.sd < 0 || p.act < 0.5) continue; const rr = p.r + 9, dx = p.tipx - mx, dy = p.tipy - my; if (dx * dx + dy * dy < rr * rr && p.sd < bd) { bd = p.sd; best = p; } }
  return best;
}
miniC.addEventListener("click", (e) => { const r = miniC.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * WX, z = (1 - (e.clientY - r.top) / r.height) * WZ; stopFlight(); flyTo({ tx: x, tz: z, dist: Math.max(goal.dist * 0.9, 60) }, 1.5, 0.5); });

/* ================= Zeichnen: Himmel ================= */
const stars = Array.from({ length: 110 }, (_, i) => { const az = (ih(i, 1) - 0.5) * 5, el = 0.06 + ih(i, 2) * 1.1; return { d: [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)], r: 0.5 + ih(i, 3) * 1.1, ph: ih(i, 4) * 9 }; });
const clouds = Array.from({ length: 7 }, (_, i) => ({ az: (ih(i, 5) - 0.5) * 3.2, el: 0.1 + ih(i, 6) * 0.3, w: 140 + ih(i, 7) * 220, sp: 0.01 + ih(i, 8) * 0.02 }));
const SUN = [0.1, 0.05, 1];
function dirScreen(d) { // Richtung im Unendlichen -> Bildschirm
  const cz = d[0] * B.f0 + d[1] * B.f1 + d[2] * B.f2; if (cz < 0.05) return null;
  const s = B.F / cz; return [B.cx + (d[0] * B.r0 + d[2] * B.r2) * s, B.cy - (d[0] * B.u0 + d[1] * B.u1 + d[2] * B.u2) * s, s];
}
let skyFrame = 0;
function drawSky(time) {
  const c = sctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, skyC.width, skyC.height); c.setTransform(skyC.width / W, 0, 0, skyC.height / Hh, 0, 0);
  const hy = B.hy;
  c.fillStyle = rgba(C.bg); c.fillRect(0, 0, W, Hh);
  if (hy > 0) {
    const g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, rgba(S.sky0)); g.addColorStop(0.55, rgba(S.sky1)); g.addColorStop(1, rgba(S.sky2.length ? S.sky2 : C.bg));
    c.fillStyle = g; c.fillRect(0, 0, W, Math.min(hy, Hh));
  }
  if (hy > -3000 && hy < Hh) {
    const g2 = c.createLinearGradient(0, hy, 0, hy + Hh * 0.55); g2.addColorStop(0, rgba(S.fog)); g2.addColorStop(1, rgba(mixc(C.bg, S.fog, TH === "paper" ? 0.5 : 0)));
    c.fillStyle = g2; c.fillRect(0, Math.max(0, hy), W, Hh);
  }
  if (TH === "paper") { // feine Kartenhintergrund-Schraffur
    c.strokeStyle = rgba(C.line, 0.045); c.lineWidth = 1; c.beginPath(); for (let y = 0; y < Hh; y += 7) { c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); } c.stroke(); return;
  }
  c.save(); c.beginPath(); c.rect(0, 0, W, Math.max(0, Math.min(hy, Hh))); c.clip();
  if (T.stars) for (const s of stars) { const p = dirScreen(s.d); if (!p) continue; const tw = 0.5 + 0.5 * Math.sin(time * 1.3 + s.ph); c.fillStyle = rgba(TH === "neon" ? C.text : C.a3, (0.25 + 0.5 * tw) * (TH === "neon" ? 0.9 : 0.8)); c.fillRect(p[0], p[1], s.r, s.r); }
  const sp = dirScreen(SUN);
  if (TH === "neon" && sp) {
    const r = sp[2] * 0.085, [x, y] = sp;
    let g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 5); g.addColorStop(0, rgba(C.a2, 0.38)); g.addColorStop(1, rgba(C.a2, 0));
    c.fillStyle = g; c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, rgba(C.a3)); g.addColorStop(0.55, rgba(mixc(C.a3, C.a2, 0.55))); g.addColorStop(1, rgba(C.a2));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = rgba(mixc(C.bg, C.a2, 0.42)); for (let i = 0; i < 6; i++) { const yy = y + r * (0.05 + i * 0.17), hh = r * (0.02 + i * 0.026); c.fillRect(x - r, yy, r * 2, hh); }
  } else if (TH === "obsidian") {
    const mp = dirScreen([0.55, 0.62, 0.8]); if (mp) { const r = mp[2] * 0.032, [x, y] = mp; const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 7); g.addColorStop(0, rgba(C.a3, 0.3)); g.addColorStop(1, rgba(C.a3, 0)); c.fillStyle = g; c.fillRect(x - r * 7, y - r * 7, r * 14, r * 14); c.fillStyle = rgba(C.a3, 0.95); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = rgba(C.bg, 0.92); c.beginPath(); c.arc(x + r * 0.42, y - r * 0.12, r * 0.86, 0, TAU); c.fill(); }
  }
  if (T.clouds) for (const cl of clouds) {
    const az = cl.az + (RM ? 0 : time * cl.sp), p = dirScreen([Math.cos(cl.el) * Math.sin(az), Math.sin(cl.el), Math.cos(cl.el) * Math.cos(az)]); if (!p) continue;
    const w = cl.w * (p[2] / 780), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], w); g.addColorStop(0, rgba(TH === "neon" ? C.a2 : C.a1, TH === "neon" ? 0.12 : 0.06)); g.addColorStop(1, rgba(C.a2, 0));
    c.save(); c.translate(p[0], p[1]); c.scale(1, 0.14); c.translate(-p[0], -p[1]); c.fillStyle = g; c.fillRect(p[0] - w, p[1] - w, w * 2, w * 2); c.restore();
  }
  c.restore();
}

/* ================= Zeichnen: Gelände ================= */
const sx = new Float32Array(NV), sy = new Float32Array(NV), sd = new Float32Array(NV);
let rows = [], cols = [];
const sortFar = (n, c) => Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b + 0.5 - c) - Math.abs(a + 0.5 - c));
let camStamp = 0;
function drawTerrain() {
  camStamp++;
  const c = tctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, terC.width, terC.height); c.setTransform(terC.width / W, 0, 0, terC.height / Hh, 0, 0);
  const topo = state.topo, far = 520 * T.k;
  for (let iz = 0, v = 0; iz <= NZ; iz++) for (let ix = 0; ix <= NX; ix++, v++) {
    const d = pj(ix * CELL, h[v], iz * CELL); sd[v] = d; if (d > 0) { sx[v] = PX; sy[v] = PY; }
  }
  // Meer: gröberes Gitter bis zum Horizont
  c.strokeStyle = S.sea; c.lineWidth = 1; c.beginPath();
  const SEA = 7;
  for (let z = -70; z <= WZ + 170; z += SEA) { let pen = false; for (let x = -110; x <= WX + 110; x += SEA / 2) { const d = pj(x, 0, z); if (d < 0 || d > far) { pen = false; continue; } if (pen) c.lineTo(PX, PY); else c.moveTo(PX, PY); pen = true; } }
  for (let x = -110; x <= WX + 110; x += SEA) { let pen = false; for (let z = -70; z <= WZ + 170; z += SEA * 0.6) { const d = pj(x, 0, z); if (d < 0 || d > far) { pen = false; continue; } if (pen) c.lineTo(PX, PY); else c.moveTo(PX, PY); pen = true; } }
  c.stroke();
  rows = sortFar(NZ, clamp((B.pz) / CELL, 0, NZ)); cols = sortFar(NX, clamp(B.px / CELL, 0, NX));
  const gA = T.grid * (1 - 0.82 * topo), lwI = 1.1 + 0.9 * topo + (TH === "paper" ? 0.5 : 0), W2 = W + 30, H2 = Hh + 30;
  c.lineJoin = "round"; c.lineWidth = 1;
  for (const iz of rows) {
    const r0 = iz * VX, r1 = r0 + VX;
    for (const ix of cols) {
      const a = r0 + ix, b = a + 1, cc = r1 + ix + 1, d = r1 + ix;
      const da = sd[a], db = sd[b], dc = sd[cc], dd = sd[d];
      if (da < 0 || db < 0 || dc < 0 || dd < 0 || da > far) continue;
      if (h[a] < 0.05 && h[b] < 0.05 && h[cc] < 0.05 && h[d] < 0.05) continue;
      const xa = sx[a], xb = sx[b], xc = sx[cc], xd = sx[d], ya = sy[a], yb = sy[b], yc = sy[cc], yd = sy[d];
      if ((xa < -30 && xb < -30 && xc < -30 && xd < -30) || (xa > W2 && xb > W2 && xc > W2 && xd > W2) || (ya < -30 && yb < -30 && yc < -30 && yd < -30) || (ya > H2 && yb > H2 && yc > H2 && yd > H2)) continue;
      const q = iz * NX + ix;
      c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.lineTo(xc, yc); c.lineTo(xd, yd); c.closePath();
      c.fillStyle = qFill[q]; c.fill();
      if (gA > 0.02) { c.globalAlpha = gA; c.strokeStyle = qLine[q]; c.stroke(); c.globalAlpha = 1; } else { c.strokeStyle = qFill[q]; c.stroke(); }
      const s0 = qStart[q], s1 = qStart[q + 1];
      if (s1 > s0) {
        c.beginPath(); let any = false;
        for (let s = s0; s < s1; s++) { const o = s * 7; if (seg[o + 4] % 5 === 0) continue; const y = seg[o + 4] * CI; const d1 = pj(seg[o], y, seg[o + 1]); if (d1 < 0) continue; const x1 = PX, y1 = PY; if (pj(seg[o + 2], y, seg[o + 3]) < 0) continue; c.moveTo(x1, y1); c.lineTo(PX, PY); any = true; }
        if (any) { c.strokeStyle = S.contN; c.lineWidth = 1; c.stroke(); }
        c.beginPath(); any = false;
        for (let s = s0; s < s1; s++) {
          const o = s * 7; if (seg[o + 4] % 5 !== 0) continue; const y = seg[o + 4] * CI; const d1 = pj(seg[o], y, seg[o + 1]); if (d1 < 0) continue; const x1 = PX, y1 = PY; if (pj(seg[o + 2], y, seg[o + 3]) < 0) continue; c.moveTo(x1, y1); c.lineTo(PX, PY); any = true;
          if (TH === "paper" && seg[o + 5] === seg[o + 5]) { const mx = (x1 + PX) / 2, my = (y1 + PY) / 2; if (pj(seg[o + 5], y - 0.4, seg[o + 6]) > 0) { c.moveTo(mx, my); c.lineTo(PX, PY); } }
        }
        if (any) { c.strokeStyle = S.contI; c.lineWidth = lwI; c.stroke(); c.lineWidth = 1; }
      }
    }
  }
  // Dunst zum Horizont
  const fa = T.fog * (1 - state.topo * 0.5), span = Hh * 0.62, hy = B.hy;
  if (hy + span > 0 && fa > 0) {
    c.globalCompositeOperation = "source-atop";
    const g = c.createLinearGradient(0, hy, 0, hy + span); g.addColorStop(0, rgba(S.fog, fa)); g.addColorStop(0.28, rgba(S.fog, fa * 0.55)); g.addColorStop(1, rgba(S.fog, 0));
    c.fillStyle = g; c.fillRect(0, 0, W, Hh); c.globalCompositeOperation = "source-over";
  }
}

/* ================= Zeichnen: Overlay ================= */
const motes = Array.from({ length: 90 }, (_, i) => ({ x: ih(i, 11) * WX, y: ih(i, 12) * 40, z: ih(i, 13) * WZ, ph: ih(i, 14) * 9 }));
let last = performance.now(), time = 0;
const placed = [];
const hit = (r) => { for (const q of placed) if (r[0] < q[2] + 4 && r[2] > q[0] - 4 && r[1] < q[3] + 2 && r[3] > q[1] - 2) return true; return false; };
function glow(c, col, k = 1) { if (GLOW > 0) { c.shadowColor = rgba(col, 0.9); c.shadowBlur = GPX * GLOW * k; } }
function noGlow(c) { c.shadowBlur = 0; c.shadowColor = "transparent"; }
function routeRun(r, yoff) {
  const pts = [], arcs = []; const step = Math.max(1, Math.floor(r.xs.length / 220));
  const add = (x, z, a) => { const y = heightAt(x, z) + yoff; const d = pj(x, y, z); arcs.push(a); if (d < 0) { pts.push(null); return; } pts.push([PX, PY, !occluded(x, y, z)]); };
  for (let i = 0; i < r.xs.length; i += step) add(r.xs[i], r.zs[i], r.cum[i]);
  add(r.xs[r.xs.length - 1], r.zs[r.zs.length - 1], r.L);
  return { pts, arcs };
}
const rcache = { stamp: -1, sel: null, main: null, sides: [], way: [] };
function refreshRoutes() {
  if (rcache.stamp === camStamp && rcache.sel === sel) return;
  rcache.stamp = camStamp; rcache.sel = sel; const yo = 0.9, r = routeOf(sel);
  rcache.main = routeRun(r, yo); rcache.sides = sides.map((s_) => (s_.r ? routeRun(s_.r, yo) : null));
  rcache.way = [];
  for (let k = 1; k < r.pts.length; k++) { const [x, z] = atArc(r, r.wp[k]); const y = heightAt(x, z) + yo, d = pj(x, y, z); rcache.way.push(d < 0 ? null : [PX, PY, !occluded(x, y, z)]); }
}
function strokePts(c, pts, vis, col, wd, al) {
  c.strokeStyle = rgba(col, al); c.lineWidth = wd; c.beginPath(); let pen = false;
  for (const p of pts) { if (!p || p[2] !== vis) { pen = false; continue; } if (pen) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); pen = true; }
  c.stroke();
}
function drawOverlay(dt) {
  const c = octx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ovC.width, ovC.height); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const topo = state.topo, k = T.k;
  // Kartenrahmen mit Skala
  const fr = Math.max(topo, TH === "paper" ? 0.55 : 0);
  if (fr > 0.02) {
    const cs = [[0, 0], [WX, 0], [WX, WZ], [0, WZ]], P = cs.map(([x, z]) => (pj(x, 0, z) > 0 ? [PX, PY] : null));
    if (P.every(Boolean)) {
      c.strokeStyle = rgba(TH === "paper" ? C.line : C.a1, 0.75 * fr); c.lineWidth = TH === "paper" ? 2.5 : 1.2; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
      c.lineWidth = 1; c.beginPath();
      for (let x = 0; x <= WX; x += 15) { if (pj(x, 0, 0) > 0) { const a = [PX, PY]; if (pj(x, 0, -2.5) > 0) { c.moveTo(a[0], a[1]); c.lineTo(PX, PY); } } if (pj(x, 0, WZ) > 0) { const a = [PX, PY]; if (pj(x, 0, WZ + 2.5) > 0) { c.moveTo(a[0], a[1]); c.lineTo(PX, PY); } } }
      for (let z = 0; z <= WZ; z += 15) { if (pj(0, 0, z) > 0) { const a = [PX, PY]; if (pj(-2.5, 0, z) > 0) { c.moveTo(a[0], a[1]); c.lineTo(PX, PY); } } if (pj(WX, 0, z) > 0) { const a = [PX, PY]; if (pj(WX + 2.5, 0, z) > 0) { c.moveTo(a[0], a[1]); c.lineTo(PX, PY); } } }
      c.stroke();
    }
  }
  // Start
  if (pj(START[0], heightAt(START[0], START[1]) + 0.4, START[1]) > 0) {
    const x = PX, y = PY, s = B.F / (B.px ? Math.hypot(START[0] - B.px, START[1] - B.pz) + 1 : 100);
    c.strokeStyle = rgba(S.route, 0.85); c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, clamp(s * 3.2, 7, 26), clamp(s * 3.2, 7, 26) * 0.4, 0, 0, TAU); c.stroke();
    c.fillStyle = rgba(C.text, 0.8); c.font = `700 10px ${FONT}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("START · 1.", x, y + clamp(s * 3.2, 7, 26) * 0.4 + 14);
  }
  // Gipfel projizieren
  for (const p of peaks) {
    p.top = heightAt(p.x, p.z); const d = pj(p.x, p.top, p.z); p.sd = d;
    if (d < 0) continue;
    p.sx = PX; p.sy = PY; p.sc = B.F / d; if (p.os !== camStamp) { p.occ = occluded(p.x, p.top + 0.3, p.z); p.os = camStamp; }
    p.r = clamp(p.sc * 0.5 * (0.65 + p.H / 26), 2.6, 13);
    const tip = pj(p.x, p.top + 2.2 + p.H * 0.05, p.z); p.tipx = PX; p.tipy = PY;
  }
  // Routen
  if (sel) drawRoutes(c, dt);
  // Marker (fern -> nah)
  const order = peaks.filter((p) => p.sd > 0).sort((a, b) => b.sd - a.sd);
  const fogK = (p) => clamp(1 - (p.sd / k - 140) / 320, 0.3, 1);
  for (const p of order) {
    const o = p.o, isSel = p === sel, isH = p === state.hover, nb = nbs.some((n) => n.q === p);
    const al = (0.28 + 0.72 * p.act) * (p.occ && !isSel ? 0.35 : 1) * fogK(p) * (sel && !isSel && !nb ? 0.6 : 1), r = p.r * (isSel ? 1.35 : isH ? 1.2 : 1) * (0.85 + 0.15 * p.act);
    const col = isSel ? S.sel : isH ? C.text : nb ? S.side : S.orb;
    c.strokeStyle = rgba(col, al * 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(p.sx, p.sy); c.lineTo(p.tipx, p.tipy); c.stroke();
    if (isSel) { // Gipfelfahne und Lichtsäule
      const h2 = pj(p.x, p.top + 12, p.z); if (h2 > 0) {
        const bx = PX, by = PY; const g = c.createLinearGradient(0, p.tipy, 0, by - 70); g.addColorStop(0, rgba(S.sel, TH === "paper" ? 0 : 0.5)); g.addColorStop(1, rgba(S.sel, 0));
        c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.moveTo(p.tipx, p.tipy); c.lineTo(p.tipx, by - 70); c.stroke();
        c.strokeStyle = rgba(S.sel); c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.tipx, p.tipy); c.lineTo(bx, by); c.stroke();
        c.fillStyle = rgba(S.sel); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 18 * Math.min(1.2, p.sc / 5), by + 5); c.lineTo(bx, by + 10); c.closePath(); c.fill();
      }
    }
    c.lineWidth = 2; c.strokeStyle = rgba(C.faint, al * 0.8); c.beginPath(); c.arc(p.tipx, p.tipy, r + 3.4, 0, TAU); c.stroke();
    if (o.mastery > 0.02) { c.strokeStyle = rgba(C.a4, al); c.beginPath(); c.arc(p.tipx, p.tipy, r + 3.4, -Math.PI / 2, -Math.PI / 2 + TAU * o.mastery); c.stroke(); }
    if (isSel || isH || (o.due && GLOW > 0.5)) glow(c, isSel ? S.sel : isH ? C.text : C.a5, isSel ? 1.4 : 0.7);
    c.fillStyle = rgba(col, al); c.beginPath(); c.arc(p.tipx, p.tipy, r, 0, TAU); c.fill(); noGlow(c);
    if (TH === "paper") { c.strokeStyle = rgba(C.panel, al); c.lineWidth = 1.5; c.beginPath(); c.arc(p.tipx, p.tipy, r, 0, TAU); c.stroke(); }
    if (o.due && p.act > 0.5) {
      const pulse = RM ? 0 : 0.5 + 0.5 * Math.sin(time * 3.2 + p.i), dx = p.tipx + r * 1.15, dy = p.tipy - r * 1.15, rr = clamp(r * 0.55, 2.2, 4.4);
      c.fillStyle = rgba(C.a5, al); glow(c, C.a5, 0.8); c.beginPath(); c.arc(dx, dy, rr, 0, TAU); c.fill(); noGlow(c);
      c.strokeStyle = rgba(C.a5, al * (1 - pulse) * 0.8); c.lineWidth = 1.2; c.beginPath(); c.arc(dx, dy, rr + 2 + pulse * 6, 0, TAU); c.stroke();
    }
  }
  // Partikel
  drawParticles(c, dt);
  // Labels mit Kollisionsprüfung (große Gipfel zuerst)
  placed.length = 0;
  const cand = peaks.filter((p) => p.sd > 0 && p.act > 0.5).sort((a, b) => (b === sel) - (a === sel) || (b === state.hover) - (a === state.hover) || (nbs.some((n) => n.q === b) - nbs.some((n) => n.q === a)) || b.o.games - a.o.games);
  c.textAlign = "center"; c.textBaseline = "middle";
  const fontL = TH === "obsidian" ? FONTD : FONT, maxL = sel ? 7 : 12 + 38 * (1 - sstep(55, 150, cam.dist)) + 22 * topo;
  for (const p of cand) {
    const forced = p === sel || p === state.hover || nbs.some((n) => n.q === p);
    const scale = clamp(Math.pow(p.sc / 6, 0.45), 0.72, 1.3), fs = (9 + 4.2 * p.H / 26) * scale * (1 + 0.22 * topo);
    let want = forced || (p.sc > 1.6 && placed.length < maxL);
    let ok = false, rect = null, ox = 0, oy = 0;
    if (want) {
      c.font = `${TH === "obsidian" ? "italic 500" : "700"} ${fs}px ${fontL}`; const w = c.measureText(p.o.name).width + 6, hh = fs + 4;
      for (const [ax, ay] of [[0, -p.r - 9 - hh / 2], [0, -p.r - 9 - hh * 1.6], [p.r + 8 + w / 2, 0], [-p.r - 8 - w / 2, 0]]) {
        const r = [p.tipx + ax - w / 2, p.tipy + ay - hh / 2, p.tipx + ax + w / 2, p.tipy + ay + hh / 2];
        if (r[0] < 4 || r[2] > W - 4 || r[1] < 56 || r[3] > Hh - 6) continue;
        if (!hit(r) || (forced && p === sel)) { ok = true; rect = r; ox = ax; oy = ay; break; }
      }
      if (ok) placed.push(rect);
    }
    p.la += ((ok ? 1 : 0) - p.la) * Math.min(1, dt * 9);
    if (p.la < 0.03) continue;
    const al = p.la * (0.35 + 0.65 * p.act) * (p.occ && p !== sel ? 0.55 : 1) * fogK(p) * (sel && !forced ? 0.7 : 1);
    c.font = `${TH === "obsidian" ? "italic 500" : "700"} ${fs}px ${fontL}`;
    const tx = p.tipx + ox, ty = p.tipy + oy;
    c.lineJoin = "round"; c.lineWidth = 3.5; c.strokeStyle = rgba(TH === "paper" ? C.bg : C.bg, 0.85 * al); c.strokeText(p.o.name, tx, ty);
    c.fillStyle = rgba(p === sel ? S.sel : TH === "paper" ? C.line : C.text, al); if (p === sel) glow(c, S.sel, 0.6); c.fillText(p.o.name, tx, ty); noGlow(c);
    if (topo > 0.3 && p.H > 12) { c.font = `600 ${fs * 0.72}px ${FONT}`; c.fillStyle = rgba(C.dim, al * topo); c.fillText(p.o.eco, tx, ty + fs * 0.95); }
  }
  // Familien-Beschriftung wie Gebirgsnamen auf einer Karte
  const fam = sstep(38, 105, cam.dist) * (sel ? 0.45 : 1);
  if (fam > 0.02) {
    c.textAlign = "center"; c.textBaseline = "middle";
    for (const F of Object.values(FAMS)) {
      const gy = heightAt(F.c[0], F.c[1]), d = pj(F.c[0], gy + 1, F.c[1]); if (d < 0) continue;
      const fs = clamp((B.F / d) * 3.0, 10, 30) * (1 + topo * 0.2), x = PX, y = PY + fs * 1.5;
      c.font = `700 ${fs}px ${FONT}`; c.letterSpacing = fs * 0.32 + "px"; const fw = c.measureText(F.name.toUpperCase()).width, rect = [x - fw / 2, y - fs * 0.6, x + fw / 2, y + fs * 1.5];
      if (hit(rect) && !(topo > 0.5)) continue; placed.push(rect);
      c.font = `${TH === "obsidian" ? "italic 500" : "700"} ${fs}px ${TH === "obsidian" ? FONTD : FONT}`; c.letterSpacing = fs * 0.32 + "px";
      c.fillStyle = rgba(TH === "paper" ? mixc(C.dim, C.a5, 0.3) : TH === "neon" ? C.a1 : C.a3, (TH === "paper" ? 0.78 : 0.5) * fam * (0.55 + 0.45 * sstep(0.3, 1, 1 - topo * 0 )));
      c.fillText(F.name.toUpperCase(), x, y); c.font = `600 ${fs * 0.5}px ${FONT}`; c.letterSpacing = "1px"; c.fillText(F.mv, x, y + fs * 0.95);
    }
    c.letterSpacing = "0px";
  }
  // Hover-Fahne (DOM)
  const hv = state.hover, flag = flagEl;
  if (hv && hv.sd > 0 && !drag) {
    if (flag.dataset.id !== hv.o.id) { flag.dataset.id = hv.o.id; const o = hv.o; flag.innerHTML = `<b>${esc(o.name)}</b><div class="r"><span>${o.eco} · ${sideName(o)}</span><em>${D.fmt(o.games)} Partien</em></div><div class="r"><span>Lernstand</span><em>${Math.round(o.mastery * 100)}%</em></div>${o.due ? `<div class="r"><span class="dd">${o.due} fällig</span><em>${o.lines} Linien</em></div>` : ""}<div class="mb"><i style="width:${o.mastery * 100}%"></i></div>`; }
    flag.hidden = false; const fw = flag.offsetWidth, fh = flag.offsetHeight;
    flag.style.transform = `translate(${clamp(hv.tipx - fw / 2, 8, W - fw - 8)}px,${Math.max(58, hv.tipy - hv.r - fh - 16)}px)`;
  } else if (!flag.hidden) { flag.hidden = true; flag.dataset.id = ""; }
}
function drawRoutes(c, dt) {
  const r = routeOf(sel), yo = 0.9; c.lineCap = "round"; c.lineJoin = "round"; refreshRoutes();
  for (const sr of rcache.sides) { if (!sr) continue;
    c.setLineDash([5, 6]); c.lineDashOffset = -time * 14; strokePts(c, sr.pts, false, S.side, 1.2, 0.3); strokePts(c, sr.pts, true, S.side, 1.7, 0.75); c.setLineDash([]); }
  const lit = clm.s, allp = rcache.main.pts;
  c.setLineDash([2, 7]); strokePts(c, allp, true, S.route, 1.4, 0.35); strokePts(c, allp, false, S.route, 1, 0.14); c.setLineDash([]);
  if (lit > 0.1) {
    let n = 0; const ar = rcache.main.arcs; while (n < ar.length && ar[n] <= lit) n++;
    const pts = allp.slice(0, n);
    const [cx_, cz_] = atArc(r, lit), cy_ = heightAt(cx_, cz_) + yo; if (pj(cx_, cy_, cz_) > 0) pts.push([PX, PY, true]);
    strokePts(c, pts, false, S.route, 2, 0.3);
    if (TH !== "paper") { c.save(); glow(c, S.route, 1); strokePts(c, pts, true, S.route, 7, 0.16); c.restore(); noGlow(c); }
    strokePts(c, pts, true, S.route, TH === "paper" ? 3.2 : 2.2, 0.98);
    c.setLineDash([2, 26]); c.lineDashOffset = RM ? 0 : -time * 40; strokePts(c, pts, true, TH === "paper" ? C.panel : C.text, 1.4, 0.9); c.setLineDash([]); c.lineDashOffset = 0;
  }
  // Wegpunkte pro Halbzug
  let lastLab = [-999, -999]; c.textAlign = "center"; c.textBaseline = "alphabetic";
  for (let k = 1; k < r.pts.length; k++) {
    const wpk = rcache.way[k - 1]; if (!wpk) continue; const [wx, wy, wv] = wpk;
    const on = k <= state.ply, last = k === r.pts.length - 1; const rr = on ? 3.4 : 2.4;
    c.fillStyle = rgba(on ? S.route : C.faint, last ? 0 : on ? 1 : 0.8); c.beginPath(); c.arc(wx, wy, rr, 0, TAU); c.fill();
    if (!last && Math.hypot(wx - lastLab[0], wy - lastLab[1]) > 34 && wv) {
      const mv = sel.o.moves[k - 1], lab = (k % 2 ? Math.ceil(k / 2) + "." : "") + mv; c.font = `700 ${on ? 11 : 10}px ${FONT}`; c.lineWidth = 3; c.strokeStyle = rgba(C.bg, 0.85); c.strokeText(lab, wx, wy - 8); c.fillStyle = rgba(on ? C.text : C.dim, 0.95); c.fillText(lab, wx, wy - 8); lastLab = [wx, wy];
    }
  }
  // Kletterer
  if (clm.s > 0.1 || clm.on) {
    const [x, z] = atArc(r, clm.s), y = heightAt(x, z) + yo + 0.6; if (pj(x, y, z) > 0) {
      const rr = 5.5 + (RM ? 0 : Math.sin(time * 8) * 0.8); glow(c, S.route, 1.6); c.fillStyle = rgba(TH === "paper" ? S.route : C.text); c.beginPath(); c.arc(PX, PY, rr, 0, TAU); c.fill(); noGlow(c);
      c.strokeStyle = rgba(S.route, 0.9); c.lineWidth = 2; c.beginPath(); c.arc(PX, PY, rr + 4, 0, TAU); c.stroke();
    }
  }
}
function drawParticles(c, dt) {
  if (!RM && sel) {
    if (Math.random() < 0.5) { const pk = sel; sparks.push({ x: pk.x + (Math.random() - 0.5) * 2, y: pk.top + 1.5, z: pk.z + (Math.random() - 0.5) * 2, vx: (Math.random() - 0.5) * 1.2, vy: 3 + Math.random() * 3, vz: (Math.random() - 0.5) * 1.2, life: 0, max: 1.2 + Math.random() }); }
    if (clm.on) { const r = routeOf(sel), [x, z] = atArc(r, clm.s); for (let i = 0; i < 2; i++) sparks.push({ x, y: heightAt(x, z) + 1, z, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 3, vz: (Math.random() - 0.5) * 3, life: 0, max: 0.6 + Math.random() * 0.6 }); }
  }
  if (sparks.length > 320) sparks.splice(0, sparks.length - 320);
  const sc = TH === "paper" ? S.route : TH === "neon" ? C.a1 : C.a3;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life += dt; if (s.life > s.max) { sparks.splice(i, 1); continue; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vy -= 1.5 * dt;
    if (pj(s.x, s.y, s.z) > 0) { const f = 1 - s.life / s.max; c.fillStyle = rgba(sc, f * 0.9); c.fillRect(PX - 1, PY - 1, 2 + f, 2 + f); }
  }
  if (T.motes && !RM) {
    for (const m of motes) {
      m.y += dt * (0.8 + Math.sin(m.ph) * 0.3); m.x += Math.sin(time * 0.3 + m.ph) * dt * 0.8;
      if (m.y > 44 || Math.hypot(m.x - cam.tx, m.z - cam.tz) > 95) { m.y = Math.random() * 8; m.x = cam.tx + (Math.random() - 0.5) * 150; m.z = cam.tz + (Math.random() - 0.5) * 120; }
      const d = pj(m.x, m.y, m.z); if (d < 0) continue; const tw = 0.4 + 0.6 * Math.sin(time * 2 + m.ph * 3) ** 2;
      c.fillStyle = rgba(TH === "neon" ? C.a1 : C.a3, 0.4 * tw); const rr = clamp(B.F / d * 0.09, 0.6, 2.2); c.beginPath(); c.arc(PX, PY, rr, 0, TAU); c.fill();
    }
  }
}

/* ---- Minikarte ---- */
let miniT = 0;
function drawMini() {
  const c = mctx, w = miniC.width / dpr, hgt = miniC.height / dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = rgba(TH === "paper" ? C.panel : C.bg, 1); c.fillRect(0, 0, w, hgt);
  const px = (x) => (x / WX) * w, pz = (z) => (1 - z / WZ) * hgt;
  const st = 2; for (let iz = 0; iz < NZ; iz += st) for (let ix = 0; ix < NX; ix += st) { const v = iz * VX + ix, hh = h[v]; if (hh < 0.1) continue; const [r, g, b] = [vr[v * 6], vr[v * 6 + 1], vr[v * 6 + 2]]; c.fillStyle = TH === "paper" ? rgba(mixc(C.panel2, C.dim, clamp(hh / 20, 0, 1) * 0.6)) : rgba([r, g, b], 0.25 + clamp(hh / 20, 0, 0.6)); c.fillRect(px(ix * CELL), pz(iz * CELL + st * CELL) , (st * CELL / WX) * w + 0.6, (st * CELL / WZ) * hgt + 0.6); }
  for (const p of peaks) { c.fillStyle = rgba(p === sel ? S.sel : p.o.due ? C.a5 : TH === "paper" ? C.line : C.text, p.act * 0.8 + 0.1); c.beginPath(); c.arc(px(p.x), pz(p.z), p === sel ? 3.2 : 1 + p.H / 14, 0, TAU); c.fill(); }
  // Blickfeld
  const fx = B.f0, fz = B.f2, fl = Math.hypot(fx, fz) || 1, a = Math.atan2(fx / fl, fz / fl), cx = px(B.px), cz = pz(B.pz);
  c.fillStyle = rgba(S.route, 0.14); c.strokeStyle = rgba(S.route, 0.85); c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cz);
  for (const da of [-0.55, 0.55]) c.lineTo(cx + Math.sin(a + da) * 70 * (w / 168), cz - Math.cos(a + da) * 70 * (w / 168)); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = rgba(S.route); c.beginPath(); c.arc(px(cam.tx), pz(cam.tz), 2.4, 0, TAU); c.fill();
}

/* ================= Hauptschleife ================= */
let lastSig = [], frameN = 0, perf = { ms: 0, n: 0 };
function frame(now) {
  const t0 = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; frameN++;
  // Tastatur-Flug
  if (keys.size) {
    const sp = goal.dist * 0.5 * dt, fx = Math.sin(goal.yaw), fz = Math.cos(goal.yaw);
    if (keys.has("w") || keys.has("arrowup")) { goal.tx += fx * sp; goal.tz += fz * sp; }
    if (keys.has("s") || keys.has("arrowdown")) { goal.tx -= fx * sp; goal.tz -= fz * sp; }
    if (keys.has("a")) goal.yaw -= 1.4 * dt; if (keys.has("d")) goal.yaw += 1.4 * dt;
    if (keys.has("q")) goal.dist = Math.max(14, goal.dist * Math.exp(-1.2 * dt)); if (keys.has("e")) goal.dist = Math.min(190, goal.dist * Math.exp(1.2 * dt));
    goal.tx = clamp(goal.tx, 0, WX); goal.tz = clamp(goal.tz, 0, WZ);
  }
  // Gipfel-Filteranimation
  let anim = false;
  for (const p of peaks) { const dsc = p.tgt - p.s; if (Math.abs(dsc) > 0.0006) { p.s += dsc * (1 - Math.exp(-dt * 3.4)); anim = true; } else if (dsc) { p.s = p.tgt; anim = true; } }
  if (anim || hDirty) { rebuildHeights(); recolor(); terDirty = true; hDirty = false; recolorNeeded = false; }
  // Kamera
  if (flight) stepFlight(dt);
  else { goal.ty = heightAt(goal.tx, goal.tz) * 0.8; if (sel && !keys.size && !drag) { /* Gipfelhöhe halten */ } const a = 1 - Math.exp(-dt * 8); for (const k of ["tx", "tz", "ty", "dist", "pitch", "yaw"]) cam[k] += (goal[k] - cam[k]) * a; }
  const ct = state.panel && W > 820 ? -(panelW + 14) / 2 : 0; cxs += (ct - cxs) * (1 - Math.exp(-dt * 6));
  updateBasis();
  // Kletterer
  if (clm.on && sel) {
    const r = routeOf(sel); clm.t = (clm.t ?? 0) + dt; if (clm.t > 0) clm.s = Math.min(r.L, clm.s + clm.speed * dt);
    while (clm.next < r.pts.length && clm.s >= r.wp[clm.next] - 0.05) { board.play(sel.o.moves[clm.next - 1]); setActivePly(clm.next); sparkBurst(r.wp[clm.next], 4); clm.next++; }
    if (clm.s >= r.L - 0.01) { clm.on = false; sparkBurst(r.L, 36); }
  }
  // Terrain nur bei Änderung
  const sig = [B.px, B.py, B.pz, B.f0, B.f1, B.f2, B.cx, W, Hh];
  if (terDirty || sig.some((v, i) => Math.abs(v - (lastSig[i] ?? 1e9)) > 1e-4)) { drawTerrain(); lastSig = sig; terDirty = false; }
  if (frameN % 3 === 0 || flight || drag || keys.size || terDirty) drawSky(time);
  drawOverlay(dt);
  if (now - miniT > 90) { drawMini(); miniT = now; }
  needleEl.style.transform = `rotate(${-cam.yaw}rad)`;
  perf.ms += performance.now() - t0; perf.n++;
  requestAnimationFrame(frame);
}

/* ================= Start ================= */
buildChips(); renderPanel(); resize(); rebuildHeights(); loadTheme();
addEventListener("resize", resize);
addEventListener("labtheme", () => { loadTheme(); if (!sel && !flight) { const o = ovPose(); goal.pitch = o.pitch; } });
if (innerWidth <= 820) setPanel(false);
// Einflug
Object.assign(cam, { tx: 67, tz: 30, dist: 215, yaw: 0.9, pitch: 1.2 }); Object.assign(goal, cam);
flyTo(ovPose(), 3.4, 0.3);
requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
// Prüfhilfe für Tests
window.__gebirge = { peaks, select: (name) => select(peaks.find((p) => p.o.name === name)), screen: (name) => { const p = peaks.find((q) => q.o.name === name); return p ? [p.tipx, p.tipy] : null; }, perf, cam, state };

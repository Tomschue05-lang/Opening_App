/* Opening-Orbit: Sonnensystem der Eröffnungen (Wildcard, Runde 1, Version B).
   Metapher: Die gewählte Stellung ist die Sonne, ihre Folgezüge kreisen als Planeten. Klick = Kameraflug, der Planet wird zur neuen Sonne.
   Größe = Partien · Bahnradius = Rang · Farbe = Gewinnquote · Ring = Lernstand · roter Mond = fällig. Canvas 2D, Pseudo-3D (geneigte Ellipsen). */
import * as D from "./shared/data.js";

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const K = 0.4;          // Maßstab pro Ebene (Kind-System ist so viel kleiner)
const TILT = 0.58;      // Neigung der Bahnebene (Höhe/Breite der Ellipsen)
const SUN_R = 46;       // Sonnenradius (Systemeinheiten)
const MAX_PLANETS = 8;  // darüber: Rest als Asteroidengürtel
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeBack = (t) => { t = clamp(t, 0, 1); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pc = (v) => Math.round(v * 100) + "%";

/* ============ Farben (aus CSS-Variablen, bei Themewechsel neu) ============ */
let C = {};
const toRgb = (h) => {
  h = String(h).trim();
  if (h[0] === "#") { if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  const m = h.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [255, 255, 255];
};
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a, 0, 1)})`;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function readTheme() {
  const g = (v) => toRgb(D.css(v));
  C = { bg: g("--bg"), panel: g("--panel"), line: g("--line"), line2: g("--line2"), text: g("--text"), dim: g("--dim"), faint: g("--faint"),
    a1: g("--a1"), a2: g("--a2"), a3: g("--a3"), a4: g("--a4"), a5: g("--a5"), a6: g("--a6"),
    glow: parseFloat(D.css("--glow")) || 0, gpx: parseFloat(D.css("--glow-px")) || 0, bw: parseFloat(D.css("--bw")) || 1,
    font: D.css("--font"), fontD: D.css("--font-display"), dw: D.css("--display-weight") };
  C.paper = C.glow === 0; C.gl = C.gpx * C.glow;
  C.white = C.paper ? [255, 255, 255] : [255, 255, 255];
}
readTheme();
window.addEventListener("labtheme", () => { readTheme(); if (typeof renderPanel === "function") { renderPanel(); } });

/* Gewinnquote -> Farbe: Schwarz (a2) ... neutral (a6) ... Weiß (a1) */
function nodeColor(n) {
  if (!n.parent) return C.a3;
  const t = clamp(0.5 + (n.pct.w - n.pct.b) / 9, 0, 1);
  return t < 0.5 ? mix(C.a2, C.a6, t * 2) : mix(C.a6, C.a1, (t - 0.5) * 2);
}

/* ============ Daten & Systeme ============ */
const root = D.buildTree();
let now = performance.now() / 1000;

function makeSys(node, parent, cx, cy, fromPlanet) {
  const depth = parent ? parent.depth + 1 : 0;
  const s = { node, parent, depth, scale: Math.pow(K, depth), cx, cy, born: now, planets: [], belt: null, expanded: false, chosen: null, sunR0: fromPlanet ? fromPlanet.size / K : SUN_R * 0.3, ping: -9 };
  buildPlanets(s);
  return s;
}
function buildPlanets(s) {
  const kids = s.node.kids;
  let main, rest = [];
  if (s.node === root) {
    main = D.FIRST.map((f) => kids.find((k) => k.san === f.san)).filter(Boolean);
    rest = kids.filter((k) => !main.includes(k));
  } else if (kids.length > MAX_PLANETS) { main = kids.slice(0, MAX_PLANETS - 1); rest = kids.slice(MAX_PLANETS - 1); }
  else main = kids;
  if (s.expanded) { main = main.concat(rest); rest = []; }
  const old = new Map(s.planets.map((p) => [p.node, p]));
  const maxG = Math.max(1, ...kids.map((k) => k.games));
  const big = s.node === root;
  let ni = 0;
  s.planets = main.map((k, i) => {
    const share = Math.sqrt(k.games / maxG);
    const a = (big ? 170 : 150) + i * (big ? 58 : 52);
    const r = D.rnd("p" + k.id);
    const base = { node: k, rank: i, a, size: big ? 27 + 30 * share : 13 + 28 * share, w: 0.4 * Math.pow(150 / a, 1.15) * (0.9 + r() * 0.25), rot: (r() - 0.5) * 0.5 };
    const p = old.get(k);
    if (p) { Object.assign(p, base); return p; }
    return Object.assign(base, { ang: r() * TAU, h: 0, f: 0, sp: 0, sx: 0, sy: 0, sr: 0, born: now, delay: 0.1 + ni++ * 0.09 });
  });
  const last = s.planets.length ? s.planets[s.planets.length - 1].a : 110;
  if (rest.length) {
    const r = D.rnd("belt" + s.node.id), n = clamp(60 + rest.length * 24, 60, 220);
    s.belt = { nodes: rest, a: last + 82, rot: (r() - 0.5) * 0.3, h: 0, rocks: Array.from({ length: n }, () => ({ ang: r() * TAU, off: (r() - 0.5) * 2, sz: 0.7 + r() * 1.8 })) };
  } else s.belt = null;
  s.rmax = (s.belt ? s.belt.a + 14 : last + (s.planets.length ? 30 : 40)) + 36;
}

let stack = [makeSys(root, null, 0, 0, null)];
let cur = stack[0];
const cam = { x: 0, y: 0, z: -0.5, vx: 0, vy: 0, vz: 0 };
let W = 800, H = 600, DPR = 1, Z = 1, U = 1;
const cv = $("cv"), ctx = cv.getContext("2d");

function fitZoom(s) {
  const vr = Math.min(W * 0.46, (H * 0.43) / TILT);
  return Math.log(clamp(vr / s.rmax, 0.26, s.planets.length <= 2 ? 1.25 : 2.0) / s.scale);
}
cam.z = fitZoom(cur) - 1.1;

/* ============ Navigation ============ */
let token = 0;
function enter(node) {
  if (node.parent !== cur.node) return;
  let p = cur.planets.find((q) => q.node === node);
  if (!p) { cur.expanded = true; buildPlanets(cur); p = cur.planets.find((q) => q.node === node); }
  if (!p) return;
  const pos = planetPos(cur, p);
  cur.chosen = p;
  const s = makeSys(node, cur, pos.wx, pos.wy, p);
  stack.push(s); cur = s;
  onChange();
}
function goBack(sys) {
  if (!sys || sys === cur || !stack.includes(sys)) return;
  while (stack[stack.length - 1] !== sys) stack.pop();
  cur = sys; cur.chosen = null; onChange();
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function flyTo(node) {
  const my = ++token;
  const chain = []; for (let n = node; n; n = n.parent) chain.unshift(n);
  let c = 0; while (c < stack.length && c < chain.length && stack[c].node === chain[c]) c++;
  const hops = chain.slice(c);
  let waited = false;
  if (c < stack.length) { goBack(stack[c - 1]); waited = true; }
  const dt = clamp(2300 / Math.max(1, hops.length), 170, 420);
  if (waited && hops.length) await sleep(300);
  for (const n of hops) {
    if (my !== token) return;
    enter(n);
    await sleep(dt);
  }
  if (my === token) { cur.ping = now; }
}
function stepBack() { token++; if (stack.length > 1) goBack(stack[stack.length - 2]); }
function toggleBelt() {
  if (!cur.belt && !cur.expanded) return;
  cur.expanded = !cur.expanded; buildPlanets(cur); onChange();
}
function planetPos(sys, p) {
  const a = p.a * sys.scale * p.f, b = a * TILT;
  const c = Math.cos(p.ang), s = Math.sin(p.ang), cr = Math.cos(p.rot), sr = Math.sin(p.rot);
  const x = a * c, y = b * s;
  return { wx: sys.cx + x * cr - y * sr, wy: sys.cy + x * sr + y * cr, depth: s };
}

/* ============ Hintergrund: Parallax-Sterne ============ */
const stars = [];
function initStars() {
  stars.length = 0;
  const r = D.rnd("stars");
  [[130, 0.015, 0.8], [80, 0.04, 1.2], [46, 0.1, 1.9]].forEach(([n, par, sz]) => {
    for (let i = 0; i < n; i++) stars.push({ x: r() * W, y: r() * H, px: 0, py: 0, par, sz: sz * (0.7 + r() * 0.6), tw: r() * TAU, hue: r() < 0.16 ? (r() < 0.5 ? 1 : 2) : 0 });
  });
}
let prevSX = 0, prevSY = 0, prevZ = cam.z;
function updateStars() {
  const sx = cam.x * Z, sy = cam.y * Z, dz = cam.z - prevZ;
  const dx = sx - prevSX, dy = sy - prevSY;
  prevSX = sx; prevSY = sy; prevZ = cam.z;
  for (const s of stars) {
    s.px = s.x; s.py = s.y;
    s.x -= clamp(dx, -400, 400) * s.par; s.y -= clamp(dy, -400, 400) * s.par;
    s.x += (s.x - W / 2) * dz * s.par * 5; s.y += (s.y - H / 2) * dz * s.par * 5;
    if (s.x < 0 || s.x > W || s.y < 0 || s.y > H) { s.x = Math.random() * W; s.y = Math.random() * H; s.px = s.x; s.py = s.y; }
  }
}
function drawBackdrop() {
  ctx.fillStyle = rgba(C.bg); ctx.fillRect(0, 0, W, H);
  const ox = (cam.x * Z) * 0.01, oy = (cam.y * Z) * 0.01;
  if (!C.paper) {
    const blob = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    blob(W * 0.22 - ox, H * 0.78 - oy, Math.max(W, H) * 0.55, C.a6, 0.1 + 0.05 * C.glow);
    blob(W * 0.86 - ox, H * 0.2 - oy, Math.max(W, H) * 0.5, C.a2, 0.05 + 0.03 * C.glow);
    blob(W * 0.5, H * 0.5, Math.max(W, H) * 0.45, C.a1, 0.035);
  } else {
    ctx.strokeStyle = rgba(C.text, 0.07); ctx.lineWidth = 1; ctx.beginPath();
    const gs = 48, gx = (((-cam.x * Z * 0.02) % gs) + gs) % gs, gy = (((-cam.y * Z * 0.02) % gs) + gs) % gs;
    for (let x = gx; x < W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = gy; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  }
  for (const s of stars) {
    const tw = 0.6 + 0.4 * Math.sin(now * 1.3 + s.tw);
    const col = s.hue === 1 ? C.a1 : s.hue === 2 ? C.a2 : C.text;
    const a = (C.paper ? 0.38 : 0.35 + s.par * 4) * tw;
    const len = Math.hypot(s.x - s.px, s.y - s.py);
    if (C.paper) {
      ctx.strokeStyle = rgba(C.text, a); ctx.lineWidth = 1; ctx.beginPath();
      const k = s.sz * 2.2; ctx.moveTo(s.x - k, s.y); ctx.lineTo(s.x + k, s.y); ctx.moveTo(s.x, s.y - k); ctx.lineTo(s.x, s.y + k); ctx.stroke();
    } else if (len > 1.2 && len < W / 2) {
      ctx.strokeStyle = rgba(col, clamp(a + 0.2, 0, 1)); ctx.lineWidth = s.sz; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
    } else { ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.arc(s.x, s.y, s.sz * 0.75, 0, TAU); ctx.fill(); }
  }
}

/* ============ Zeichen-Helfer ============ */
function label(txt, x, y, o = {}) {
  const { color = C.text, weight = 600, align = "center", font = C.font, alpha = 1, base = "middle" } = o;
  const size = (o.size ?? 11) * U;
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, size * 0.32); ctx.strokeStyle = rgba(C.bg, 0.88 * alpha); ctx.strokeText(txt, x, y);
  ctx.fillStyle = rgba(color, alpha); ctx.fillText(txt, x, y);
}
const gold = () => (C.paper ? mix(C.a3, C.text, 0.72) : C.a3);
const onscreen = (x, y, r) => x > -r && x < W + r && y > -r && y < H + r;

function drawBody(x, y, r, node, o) {
  const { alpha = 1, h = 0, sun = false, lite = false, prog = 1, dep = 0, spin = 0 } = o;
  const col = nodeColor(node);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (sun && !lite) {                                          // Korona
    if (!C.paper) {
      const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 3.4);
      g.addColorStop(0, rgba(col, 0.32 * (0.4 + C.glow))); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(col, 0.2); ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 36; i++) { const a = i / 36 * TAU + spin, l = r * (1.45 + 0.35 * Math.sin(i * 2.7 + now * 1.4)); ctx.moveTo(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22 * 0.96); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
      ctx.stroke();
    } else {
      ctx.strokeStyle = rgba(C.text, 0.55); ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.arc(x, y, r * 1.55, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(x, y, r * 2.05, 0, TAU); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 72; i++) { const a = i / 72 * TAU + spin * 0.4, l = i % 6 === 0 ? 11 : 5; ctx.moveTo(x + Math.cos(a) * r * 2.05, y + Math.sin(a) * r * 2.05); ctx.lineTo(x + Math.cos(a) * (r * 2.05 + l), y + Math.sin(a) * (r * 2.05 + l)); }
      ctx.stroke();
    }
  }
  /* Körper */
  if (!C.paper) {
    ctx.shadowColor = rgba(col, 0.95); ctx.shadowBlur = lite ? 0 : C.gl * (0.7 + h * 1.0) * (sun ? 2.2 : 1);
    const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
    g.addColorStop(0, rgba(mix(col, C.white, 0.62))); g.addColorStop(0.42, rgba(col)); g.addColorStop(1, rgba(mix(col, C.bg, 0.78)));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(mix(col, C.white, 0.3), 0.5 + 0.4 * h); ctx.lineWidth = 1; ctx.stroke();
    if (dep !== 0 || true) {                                   // Schatten der Rückseite: dunkle Sichel unten rechts
      const sh = ctx.createRadialGradient(x - r * 0.5, y - r * 0.5, r * 0.4, x, y, r * 1.02);
      sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, rgba(C.bg, 0.45 - dep * 0.2));
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  } else {
    ctx.fillStyle = rgba(mix(col, C.panel, 0.55)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.strokeStyle = rgba(C.text, 0.5); ctx.lineWidth = 1; ctx.beginPath();
    for (let c = r * 0.3; c < r * 2.2; c += 3.4) { ctx.moveTo(x + c - 2 * r, y + 2 * r); ctx.lineTo(x + c + 2 * r, y - 2 * r); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = rgba(C.text); ctx.lineWidth = sun ? 3 : 2 + h; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }
  /* Lernstand-Ring */
  const rr = r + (sun ? 9 : 5.5), m = node.mastery;
  if (!lite) {
    ctx.lineCap = "round";
    ctx.strokeStyle = rgba(C.paper ? C.faint : C.line2, C.paper ? 1 : 0.9); ctx.lineWidth = sun ? 3 : 2;
    if (C.paper) ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    if (m > 0.005) {
      const gold = m >= 0.85, mc = gold ? C.a3 : C.a4;
      ctx.strokeStyle = rgba(mc); ctx.lineWidth = sun ? 4 : 3;
      if (!C.paper) { ctx.shadowColor = rgba(mc); ctx.shadowBlur = C.gl * (gold ? 1.4 : 0.8); }
      ctx.beginPath(); ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * m * prog); ctx.stroke(); ctx.shadowBlur = 0;
    }
    /* fälliger Mond */
    if (node.due > 0) {
      const ma = now * (2.2 + (D.hash(node.id) % 7) * 0.12) + D.hash(node.id), mr = clamp(r * 0.2, 3.4, 8), orb = rr + 11 + mr * 0.5;
      const mx = x + Math.cos(ma) * orb, my = y + Math.sin(ma) * orb * TILT * 1.25, pulse = 1 + 0.28 * Math.sin(now * 5.2 + ma);
      if (!C.paper) { const g = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 4 * pulse); g.addColorStop(0, rgba(C.a5, 0.6)); g.addColorStop(1, rgba(C.a5, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr * 4 * pulse, 0, TAU); ctx.fill(); }
      ctx.fillStyle = rgba(C.a5); ctx.beginPath(); ctx.arc(mx, my, mr * pulse, 0, TAU); ctx.fill();
      if (C.paper) { ctx.strokeStyle = rgba(C.text); ctx.lineWidth = 1.5; ctx.stroke(); }
    }
  }
  ctx.restore();
  return col;
}

/* ============ System zeichnen ============ */
const hits = [];
const LEVEL_A = [1, 0.2, 0.08];
let trailPts = [];

function ringStyle(a, hv, chosen) {
  if (C.paper) { ctx.strokeStyle = rgba(C.text, (chosen ? 0.9 : 0.4 + 0.5 * hv) * a); ctx.lineWidth = chosen ? 2 : 1; ctx.setLineDash(chosen ? [] : [7, 5]); }
  else { ctx.strokeStyle = rgba(chosen ? C.a1 : mix(C.line2, C.a1, 0.32 + 0.5 * hv), (chosen ? 0.7 : 0.2 + 0.55 * hv) * a); ctx.lineWidth = chosen ? 2 : 1 + hv; ctx.setLineDash([]); }
}

function drawSystem(sys, level) {
  const A = LEVEL_A[level], lite = level > 0;
  const cx = (sys.cx - cam.x) * Z + W / 2, cy = (sys.cy - cam.y) * Z + H / 2, sc = sys.scale * Z;
  const age = now - sys.born;
  /* Bahnen */
  ctx.save(); ctx.lineCap = "round";
  for (const p of sys.planets) {
    if (p.f < 0.02) continue;
    const a = p.a * sc * p.f; if (a > 7000) continue;
    ringStyle(A * clamp(p.sp * 1.5, 0, 1), p.h, sys.chosen === p);
    ctx.beginPath(); ctx.ellipse(cx, cy, a, a * TILT, p.rot, 0, TAU); ctx.stroke();
  }
  ctx.setLineDash([]);
  /* Asteroidengürtel */
  if (!lite && sys.belt) {
    const bl = sys.belt, a0 = bl.a * sc, b0 = a0 * TILT, bh = bl.h, e = easeOut(age / 1.1);
    ctx.strokeStyle = rgba(C.paper ? C.text : mix(C.line2, C.a3, 0.25), (0.1 + 0.4 * bh) * e); ctx.lineWidth = 1; ctx.setLineDash([2, 7]);
    ctx.beginPath(); ctx.ellipse(cx, cy, a0, b0, bl.rot, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    const cr = Math.cos(bl.rot), sr = Math.sin(bl.rot);
    ctx.fillStyle = rgba(C.paper ? C.text : mix(C.a3, C.dim, 0.35), (0.45 + 0.5 * bh) * e);
    for (const rk of bl.rocks) {
      const a = a0 + rk.off * 11 * sc * 1.6, ex = Math.cos(rk.ang) * a, ey = Math.sin(rk.ang) * a * TILT * (1 + rk.off * 0.04);
      const x = cx + ex * cr - ey * sr, y = cy + ex * sr + ey * cr, s = rk.sz * (0.8 + 0.3 * Math.sin(rk.ang)) * (0.7 + sc * 0.5) * (1 + bh * 0.5);
      if (C.paper) ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s); else { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
    }
    hits.push({ kind: "belt", cx, cy, a: a0, b: b0, rot: bl.rot, bl });
    const lx = cx + Math.cos(0.55) * a0, ly = cy + Math.sin(0.55) * b0;
    label("+" + bl.nodes.length + " Züge", lx, ly + 18, { size: 10.5, color: gold(), alpha: (0.55 + 0.45 * bh) * e });
  }
  ctx.restore();

  /* Körper sortiert nach Tiefe */
  const items = [];
  for (const p of sys.planets) {
    if (sys.chosen === p) continue;
    const a = p.a * sc * p.f, b = a * TILT, ca = Math.cos(p.ang), sa = Math.sin(p.ang), cr = Math.cos(p.rot), sr = Math.sin(p.rot);
    const ex = a * ca, ey = b * sa, x = cx + ex * cr - ey * sr, y = cy + ex * sr + ey * cr;
    const dep = sa, r = p.size * sc * p.f * (1 + 0.14 * dep) * (1 + 0.32 * p.h);
    items.push({ y, p, x, yy: y, r, dep });
  }
  items.push({ y: cy, sun: true });
  items.sort((u, v) => u.y - v.y);
  const boxes = [];
  for (const it of items) {
    if (it.sun) {
      const e = easeOut(age / 0.9), r = lerp(sys.sunR0, SUN_R, e) * sc * (1 + 0.04 * Math.sin(now * 1.7));
      if (!onscreen(cx, cy, r * 4)) continue;
      const hv = hov && hov.kind === "sun" && level === 0 ? 1 : 0;
      drawBody(cx, cy, r * (1 + 0.05 * hv), sys.node, { alpha: A, sun: true, lite, h: hv, prog: easeOut(age / 1.4), spin: now * 0.08 });
      if (!lite) {
        hits.push({ kind: "sun", x: cx, y: cy, r: r + 10 });
        sunText(sys, cx, cy, r, age);
      }
      continue;
    }
    const { p, x, y, r, dep } = it;
    p.sx = x; p.sy = y; p.sr = r;
    if (!onscreen(x, y, r + 30)) continue;
    const alpha = A * clamp(p.sp * 1.4, 0, 1) * (lite ? 0.8 : 0.72 + 0.28 * (dep + 1) / 2 + 0.0);
    const col = drawBody(x, y, r, p.node, { alpha, h: p.h, lite, prog: p.sp, dep });
    if (lite) continue;
    hits.push({ kind: "p", p, x, y, r: r + 9 });
    ctx.globalAlpha = 1;
    if (r >= 13) {
      const fs = clamp(Math.min(r * 0.78, (r * 2.6) / p.node.san.length), 9.5, 19);
      label(p.node.san, x, y + 0.5, { size: fs, weight: 800, color: C.paper ? C.text : C.white, alpha: clamp(p.sp * 1.4, 0, 1) });
    } else label(p.node.san, x, y + r + 20, { size: 10, color: C.dim, alpha: clamp(p.sp * 1.4, 0, 1) });
    if (p.node.here.length && (r >= 11 || p.h > 0.3) && p.sp > 0.7) {
      const o = p.node.here[0], txt = o.name + (p.node.here.length > 1 ? " +" + (p.node.here.length - 1) : ""), ly = y + r + (r >= 13 ? 25 : 34) * U;
      ctx.font = `600 ${10.5 * U}px ${C.font}`;
      const tw = ctx.measureText(txt).width, bx = { x0: x - tw / 2 - 3, x1: x + tw / 2 + 3, y0: ly - 8 * U, y1: ly + 8 * U };
      const free = p.h > 0.3 || (!boxes.some((q) => bx.x0 < q.x1 && bx.x1 > q.x0 && bx.y0 < q.y1 && bx.y1 > q.y0) &&
        !items.some((q) => q.p && q.p !== p && q.x + q.r > bx.x0 && q.x - q.r < bx.x1 && q.y + q.r > bx.y0 && q.y - q.r < bx.y1));
      if (free) { boxes.push(bx); label(txt, x, ly, { size: 10.5, weight: 600, color: gold(), alpha: 0.5 + 0.5 * p.h + 0.2 }); }
    }
  }
}
function sunText(sys, cx, cy, r, age) {
  const n = sys.node;
  const txt = n.san || "Start";
  label(txt, cx, cy + 1, { size: clamp(Math.min(r * (n.san ? 0.62 : 0.42), (r * 2.8) / txt.length), 10, 34), weight: 800, font: C.fontD, color: C.paper ? C.text : C.white, alpha: easeOut(age / 0.6) });
  const e = easeOut((age - 0.3) / 0.5);
  let cap = "", sub = "";
  if (n.here.length) { cap = n.here[0].name; sub = n.here[0].eco + " · " + D.pgn(n.path); }
  else if (!n.parent) { cap = "Wähle einen ersten Zug"; sub = D.OPENINGS.length + " Openings im System · Planet anklicken"; }
  else { cap = D.pgn(n.path); sub = n.kids.length ? "Zwischenstellung · " + n.kids.length + " Folgezüge" : ""; }
  const y = H - 124;
  label(cap, W / 2, y, { size: n.here.length || !n.parent ? 21 : 15, weight: C.dw, font: C.fontD, color: n.here.length ? C.a3 : C.text, alpha: e });
  if (sub) label(sub, W / 2, y + 24, { size: 11, color: C.dim, alpha: e });
  if (!n.kids.length) label("Ende der Linie · kein weiterer Zug im Repertoire", W / 2, y + 44, { size: 11, color: gold(), alpha: e });
  const pg = now - sys.ping;                                   // Ankunfts-Ping nach Suche
  if (pg >= 0 && pg < 1.6) {
    for (let k = 0; k < 2; k++) {
      const t = clamp((pg - k * 0.25) / 1.2, 0, 1); if (t <= 0 || t >= 1) continue;
      ctx.strokeStyle = rgba(C.a3, (1 - t) * 0.9); ctx.lineWidth = C.paper ? 3 : 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, r * (1.6 + t * 4), r * (1.6 + t * 4) * TILT, 0, 0, TAU); ctx.stroke();
    }
  }
}

/* Bahn (Brotkrumen-Spur) und Wegpunkte */
function drawTrail() {
  const n = stack.length; if (n < 2) return;
  const lo = Math.max(0, n - 4);
  trailPts = [];
  for (let i = lo; i < n - 1; i++) {
    const a = stack[i], b = stack[i + 1], lvl = n - 2 - i;
    const x0 = (a.cx - cam.x) * Z + W / 2, y0 = (a.cy - cam.y) * Z + H / 2, x1 = (b.cx - cam.x) * Z + W / 2, y1 = (b.cy - cam.y) * Z + H / 2;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, qx = (x0 + x1) / 2 - dy / L * L * 0.15, qy = (y0 + y1) / 2 + dx / L * L * 0.15;
    const al = [1, 0.6, 0.38][lvl] ?? 0.25;
    ctx.save(); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(qx, qy, x1, y1);
    if (C.paper) { ctx.strokeStyle = rgba(C.text, al); ctx.lineWidth = 2; ctx.setLineDash([9, 5]); ctx.lineDashOffset = -now * 18; ctx.stroke(); }
    else {
      ctx.strokeStyle = rgba(C.a1, 0.38 * al); ctx.lineWidth = 3 + C.glow * 3; ctx.stroke();
      ctx.shadowColor = rgba(C.a1); ctx.shadowBlur = C.gl; ctx.strokeStyle = rgba(C.a1, 0.9 * al); ctx.lineWidth = 1.6; ctx.stroke(); ctx.shadowBlur = 0;
      ctx.setLineDash([2, 14]); ctx.lineDashOffset = -now * 38; ctx.strokeStyle = rgba(C.white, 0.85 * al); ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
    for (let k = 0; k <= 14; k++) { const t = k / 14, u = 1 - t; trailPts.push({ x: u * u * x0 + 2 * u * t * qx + t * t * x1, y: u * u * y0 + 2 * u * t * qy + t * t * y1, sys: a }); }
  }
  /* Wegpunkte */
  const pad = 54;
  for (let i = lo; i < n - 1; i++) {
    const s = stack[i], x = (s.cx - cam.x) * Z + W / 2, y = (s.cy - cam.y) * Z + H / 2, txt = s.node.san ? D.moveLabel(s.node) : "Start";
    const inside = x > pad && x < W - pad && y > pad && y < H - pad;
    if (inside) {
      ctx.save(); ctx.fillStyle = rgba(C.bg); ctx.strokeStyle = rgba(C.a1); ctx.lineWidth = C.paper ? 2.5 : 1.8;
      if (!C.paper) { ctx.shadowColor = rgba(C.a1); ctx.shadowBlur = C.gl; }
      ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      label(txt, x, y - 18, { size: 11.5, weight: 800, color: C.paper ? C.text : C.a1 });
      hits.push({ kind: "way", x, y, r: 14, sys: s, txt });
    } else if (i === n - 2) {
      const cxs = W / 2, cys = H / 2, dx = x - cxs, dy = y - cys, t = Math.min((W / 2 - pad) / Math.abs(dx || 1e-6), (H / 2 - pad) / Math.abs(dy || 1e-6));
      const ex = cxs + dx * t, ey = cys + dy * t, ang = Math.atan2(dy, dx), pulse = 1 + 0.1 * Math.sin(now * 4);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
      ctx.fillStyle = rgba(C.a1); if (!C.paper) { ctx.shadowColor = rgba(C.a1); ctx.shadowBlur = C.gl; }
      ctx.beginPath(); ctx.moveTo(15 * pulse, 0); ctx.lineTo(-7, 10); ctx.lineTo(-3, 0); ctx.lineTo(-7, -10); ctx.closePath(); ctx.fill();
      if (C.paper) { ctx.strokeStyle = rgba(C.text); ctx.lineWidth = 2; ctx.stroke(); }
      ctx.restore();
      const lx = ex - Math.cos(ang) * 30, ly = ey - Math.sin(ang) * 30;
      label("zurück · " + txt, lx, ly, { size: 11, weight: 700, color: C.paper ? C.text : C.a1, align: Math.cos(ang) > 0.3 ? "right" : Math.cos(ang) < -0.3 ? "left" : "center" });
      hits.push({ kind: "edge", x: ex, y: ey, r: 22, sys: s, txt });
    }
  }
}

/* Papier: Kartenrahmen mit Koordinaten */
function drawPaperFrame() {
  const m = 10; ctx.save(); ctx.strokeStyle = rgba(C.text); ctx.fillStyle = rgba(C.text); ctx.lineWidth = 2;
  ctx.strokeRect(m, m, W - 2 * m, H - 2 * m); ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = m; x <= W - m; x += 24) { const l = ((x - m) / 24) % 5 === 0 ? 9 : 4; ctx.moveTo(x, m); ctx.lineTo(x, m + l); ctx.moveTo(x, H - m); ctx.lineTo(x, H - m - l); }
  for (let y = m; y <= H - m; y += 24) { const l = ((y - m) / 24) % 5 === 0 ? 9 : 4; ctx.moveTo(m, y); ctx.lineTo(m + l, y); ctx.moveTo(W - m, y); ctx.lineTo(W - m - l, y); }
  ctx.stroke();
  ctx.font = `700 9px ${C.font}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const cols = Math.floor(W / 120);
  for (let i = 0; i < cols; i++) { ctx.fillText("ABCDEFGHIJKLMNOP"[i % 16], 60 + i * 120, 24); }
  for (let j = 0; j < Math.floor(H / 120); j++) { ctx.fillText(String(j + 1), 24, 60 + j * 120); }
  ctx.restore();
}

/* ============ Hover, Tooltip ============ */
let mouse = { x: -1, y: -1, in: false };
let hov = null;            // {kind, ...}
let chipHov = null;        // Planet, von der Panel-Chipliste
function resolveHover() {
  if (!mouse.in) return null;
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (h.kind === "belt") {
      const dx = mouse.x - h.cx, dy = mouse.y - h.cy, c = Math.cos(-h.rot), s = Math.sin(-h.rot), u = dx * c - dy * s, v = dx * s + dy * c;
      const rho = Math.hypot(u / h.a, v / h.b);
      if (Math.abs(rho - 1) * h.a < 20) return h;
    } else if (Math.hypot(mouse.x - h.x, mouse.y - h.y) < h.r) return h;
  }
  let best = null, bd = 9;
  for (const q of trailPts) { const d = Math.hypot(mouse.x - q.x, mouse.y - q.y); if (d < bd) { bd = d; best = q; } }
  return best ? { kind: "trail", sys: best.sys } : null;
}
const tip = $("tip");
let tipKey = "";
function wdb(n) { return `<div class="row"><span>W / R / S</span><span>${n.pct.w} / ${n.pct.d} / ${n.pct.b}</span></div>`; }
function updateTip(stageRect) {
  const eff = hov && (hov.kind === "p" || hov.kind === "belt" || hov.kind === "sun" || hov.kind === "way" || hov.kind === "edge" || hov.kind === "trail") ? hov : (chipHov ? { kind: "p", p: chipHov, x: chipHov.sx, y: chipHov.sy, r: chipHov.sr } : null);
  if (!eff) { tip.classList.remove("on"); tipKey = ""; return; }
  let html = "", x = eff.x, y = eff.y, r = eff.r || 10;
  if (eff.kind === "p") {
    const n = eff.p.node; x = eff.p.sx; y = eff.p.sy; r = eff.p.sr + 8;
    html = `<b>${esc(D.moveLabel(n))}</b>${n.here.length ? `<span class="eco">${esc(n.here[0].eco)}</span>` : ""}`;
    if (n.here.length) html += `<div style="color:var(--a3);margin:1px 0 4px">${esc(n.here.map((o) => o.name).join(" · "))}</div>`;
    html += `<div class="row"><span>Partien</span><span>${D.fmt(n.games)}</span></div>` + wdb(n) +
      `<div class="row"><span>Lernstand</span><span>${pc(n.mastery)}</span></div>` +
      (n.due ? `<div class="row due"><span>Fällig</span><span>${n.due}</span></div>` : "") +
      `<div class="row"><span>Openings darunter</span><span>${n.all.length}</span></div><div class="hint">Klick: Kamera fliegt hin</div>`;
  } else if (eff.kind === "belt") {
    html = `<b>Asteroidengürtel</b><div class="row"><span>Seltene Züge</span><span>${eff.bl.nodes.length}</span></div><div style="color:var(--dim);margin-top:3px">${eff.bl.nodes.map((k) => esc(k.san)).join(" · ")}</div><div class="hint">Klick: auffächern</div>`;
    x = eff.cx + Math.cos(0.55) * eff.a; y = eff.cy + Math.sin(0.55) * eff.b;
  } else if (eff.kind === "sun") {
    html = stack.length > 1 ? `<b>Zurück</b><div class="hint">Klick: zu ${esc(stack[stack.length - 2].node.san ? D.moveLabel(stack[stack.length - 2].node) : "Start")}</div>` : `<b>Ur-Sonne</b><div style="color:var(--dim)">Ausgangsstellung. Wähle einen Planeten.</div>`;
  } else if (eff.kind === "way" || eff.kind === "edge") {
    html = `<b>${esc(eff.txt)}</b><div class="hint">Klick: zurück zu dieser Sonne</div>`;
  } else html = `<b>Spur</b><div class="hint">Klick: zurück entlang der Bahn</div>`;
  if (html !== tipKey) { tip.innerHTML = html; tipKey = html; }
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let tx = x + r + 14, ty = y - th / 2;
  if (tx + tw > W - 10) tx = x - r - 14 - tw;
  tx = clamp(tx, 8, W - tw - 8); ty = clamp(ty, 60, H - th - 8);
  tip.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)`;
  tip.classList.add("on");
}

/* ============ Update, Frame ============ */
function update(dt) {
  /* Kamera mit Feder */
  const tx = cur.cx, ty = cur.cy, tz = fitZoom(cur);
  const k = REDUCE ? 400 : 62, c = 2 * Math.sqrt(k) * (REDUCE ? 1 : 0.7);
  const n = Math.ceil(dt / 0.008);
  for (let i = 0; i < n; i++) {
    const h = dt / n;
    cam.vx += (k * (tx - cam.x) - c * cam.vx) * h; cam.x += cam.vx * h;
    cam.vy += (k * (ty - cam.y) - c * cam.vy) * h; cam.y += cam.vy * h;
    cam.vz += (k * (tz - cam.z) - c * cam.vz) * h; cam.z += cam.vz * h;
  }
  Z = Math.exp(cam.z);
  /* Planeten */
  const motion = REDUCE ? 0 : 1;
  for (const s of stack) {
    const age = now - s.born;
    for (const p of s.planets) {
      if (s.chosen === p) continue;
      p.sp = REDUCE ? 1 : clamp((now - p.born - p.delay) / 0.95, 0, 1);
      p.f = easeBack(p.sp);
      const tgt = (s === cur && ((hov && hov.kind === "p" && hov.p === p) || chipHov === p)) ? 1 : 0;
      p.h += (tgt - p.h) * Math.min(1, dt * 11);
      p.ang += p.w * dt * motion * (1 - 0.94 * p.h);
    }
    if (s.belt) {
      const bt = s.belt, tg = s === cur && hov && hov.kind === "belt" ? 1 : 0; bt.h += (tg - bt.h) * Math.min(1, dt * 9);
      for (const r of bt.rocks) r.ang += 0.05 * dt * motion * (1 + r.off * 0.2);
    }
  }
  updateStars();
}
let lastReadout = "", frameN = 0;
function frame(ts) {
  const t = ts / 1000, dt = Math.min(0.033, t - now); now = t;
  update(Math.max(0.001, dt));
  hits.length = 0;
  drawBackdrop();
  const n = stack.length;
  for (let lv = Math.min(2, n - 1); lv >= 1; lv--) drawSystem(stack[n - 1 - lv], lv);
  hits.length = 0;                                             // Treffer nur aus dem aktuellen System
  drawTrail();
  drawSystem(cur, 0);
  /* Wegpunkte/Kanten liegen zuletzt im hits-Array -> höhere Priorität: neu einsortieren */
  hits.sort((a, b) => (a.kind === "way" || a.kind === "edge" ? 1 : 0) - (b.kind === "way" || b.kind === "edge" ? 1 : 0));
  if (C.paper) drawPaperFrame();
  hov = resolveHover();
  cv.style.cursor = hov ? "pointer" : "default";
  const hp = hov && hov.kind === "p" ? hov.p : chipHov;
  if (hp !== lastHovP) { lastHovP = hp; updateBoardArrows(); }
  updateTip();
  if (++frameN % 6 === 0) {
    const r = `Tiefe ${cur.depth} · Maßstab 1:${Math.round(1 / cur.scale)} · ×${Z.toFixed(1)}`;
    if (r !== lastReadout) { $("readout").textContent = r; lastReadout = r; }
  }
  requestAnimationFrame(frame);
}

/* ============ Eingaben ============ */
function setMouse(e) { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.in = true; }
cv.addEventListener("pointermove", setMouse);
cv.addEventListener("pointerleave", () => { mouse.in = false; });
cv.addEventListener("pointerdown", (e) => { setMouse(e); hov = resolveHover(); });
cv.addEventListener("click", (e) => {
  setMouse(e); const h = resolveHover(); if (!h) return;
  token++;
  if (h.kind === "p") enter(h.p.node);
  else if (h.kind === "sun") stepBack();
  else if (h.kind === "belt") toggleBelt();
  else if (h.kind === "way" || h.kind === "edge" || h.kind === "trail") goBack(h.sys);
});
window.addEventListener("keydown", (e) => {
  if (!$("srch").hidden) return;
  const tg = e.target && e.target.tagName;
  if (tg === "INPUT" || tg === "TEXTAREA") return;
  if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); openSearch(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openSearch(); }
  else if (e.key === "Backspace") { e.preventDefault(); stepBack(); }
  else if (e.key === "g" || e.key === "G") toggleBelt();
  else if (/^[1-9]$/.test(e.key)) { const p = cur.planets[+e.key - 1]; if (p) { token++; enter(p.node); } }
});
$("searchBtn").addEventListener("click", openSearch);
function resize() {
  const st = $("stage"); W = st.clientWidth; H = st.clientHeight; DPR = Math.min(2.5, window.devicePixelRatio || 1);
  U = clamp(Math.min(W / 1100, H / 800), 1, 1.7);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  initStars();
}
new ResizeObserver(resize).observe($("stage"));
resize();
cam.z = fitZoom(cur) - 1.1; prevZ = cam.z;

/* ============ Panel (Brett, Chips, Zahlen, Liste) ============ */
let lastHovP = null;
function crumbsRender() {
  const box = $("crumbs"); box.innerHTML = "";
  const items = stack.map((s) => ({ s, t: s.node.san ? D.moveLabel(s.node) : "Start" }));
  const view = items.length > 7 ? [items[0], null, ...items.slice(-5)] : items;
  view.forEach((it, i) => {
    if (i) { const sp = document.createElement("span"); sp.className = "crumb-sep"; sp.textContent = "›"; box.appendChild(sp); }
    if (!it) { const sp = document.createElement("span"); sp.className = "crumb-sep"; sp.textContent = "…"; box.appendChild(sp); return; }
    const b = document.createElement("button"); b.type = "button"; b.className = "crumb" + (it.s === cur ? " on" : ""); b.textContent = it.t;
    b.addEventListener("click", () => { token++; goBack(it.s); });
    box.appendChild(b);
  });
}
function onChange() { crumbsRender(); renderPanel(true); }

function renderBoard(animate) {
  const n = cur.node;
  const arrows = [];
  if (lastHovP) arrows.push({ from: lastHovP.node.from, to: lastHovP.node.to, color: "var(--a3)", w: 15, o: 0.95 });
  else if (n.from) arrows.push({ from: n.from, to: n.to, color: "var(--a1)", w: 16 });
  const box = $("pBoard");
  box.innerHTML = D.boardSVG(n.fen, { arrows, last: n.from ? [n.from, n.to] : null });
  if (animate && !REDUCE && box.animate) box.animate([{ opacity: 0, transform: "perspective(700px) rotateX(18deg) rotateZ(-3deg) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 640, easing: "cubic-bezier(.2,1.35,.4,1)" });
  const cap = $("pCap");
  cap.innerHTML = lastHovP ? `Vorschau: <span class="pv">${esc(D.moveLabel(lastHovP.node))}</span>` : (n.parent ? `Letzter Zug: <b>${esc(D.moveLabel(n))}</b>` : "Ausgangsstellung");
}
function updateBoardArrows() {
  const n = cur.node, arrows = [];
  if (lastHovP) arrows.push({ from: lastHovP.node.from, to: lastHovP.node.to, color: "var(--a3)", w: 15, o: 0.95 });
  else if (n.from) arrows.push({ from: n.from, to: n.to, color: "var(--a1)", w: 16 });
  $("pBoard").innerHTML = D.boardSVG(n.fen, { arrows, last: n.from ? [n.from, n.to] : null });
  $("pCap").innerHTML = lastHovP ? `Vorschau: <span class="pv">${esc(D.moveLabel(lastHovP.node))}</span>` : (n.parent ? `Letzter Zug: <b>${esc(D.moveLabel(n))}</b>` : "Ausgangsstellung");
}
const rgbCss = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
function renderPanel(animate) {
  const n = cur.node, pct = n.pct;
  /* Kopf */
  const o = n.here[0];
  $("pHead").innerHTML = `<div class="p-eyebrow">${o ? `<span class="eco">${esc(o.eco)}</span>` : ""}<span>${n.parent ? "Sonne · Halbzug " + n.ply : "Ur-Sonne · Start"}</span></div>` +
    (o ? `<div class="p-title">${esc(o.name)}</div><div class="p-sub">${esc(D.pgn(n.path))}${n.here.length > 1 ? " · +" + (n.here.length - 1) + " weitere" : ""}</div>`
       : n.parent ? `<div class="p-title mono">${esc(D.pgn(n.path))}</div><div class="p-sub">Zwischenstellung, ${n.kids.length ? n.kids.length + " Folgezüge" : "Ende der Linie"}</div>`
       : `<div class="p-title">Alle Eröffnungen</div><div class="p-sub">${D.OPENINGS.length} Openings · wähle einen ersten Zug</div>`);
  renderBoard(animate);
  /* Chips */
  const chips = $("pChips"); chips.innerHTML = ""; chipHov = null;
  cur.planets.forEach((p, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip" + (p.node.due ? " due" : "");
    b.style.setProperty("--c", rgbCss(nodeColor(p.node)));
    b.innerHTML = `<i>${i < 9 ? i + 1 : ""}</i><b>${esc(p.node.san)}</b><span>${D.fmt(p.node.games)}</span>`;
    b.title = D.moveLabel(p.node) + (p.node.here.length ? " · " + p.node.here[0].name : "");
    b.addEventListener("click", () => { token++; chipHov = null; enter(p.node); });
    b.addEventListener("mouseenter", () => { chipHov = p; b.classList.add("hv"); });
    b.addEventListener("mouseleave", () => { if (chipHov === p) chipHov = null; b.classList.remove("hv"); });
    b.addEventListener("focus", () => { chipHov = p; });
    b.addEventListener("blur", () => { if (chipHov === p) chipHov = null; });
    chips.appendChild(b);
  });
  if (cur.belt || cur.expanded) {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip belt";
    b.innerHTML = cur.expanded ? `<b>Gürtel einklappen</b>` : `<b>+${cur.belt.nodes.length} im Gürtel</b>`;
    b.addEventListener("click", toggleBelt); chips.appendChild(b);
  }
  if (!cur.planets.length) chips.innerHTML = `<span style="color:var(--a3);font-size:12px">Ende der Linie. Hier wartet kein weiterer Zug.</span>`;
  /* Zahlen */
  const gold = n.mastery >= 0.85;
  $("pStats").innerHTML =
    `<div class="st"><div class="st-l"><span>Häufigkeit</span></div><div class="st-v">${D.fmt(n.games)}<small>Partien</small></div></div>` +
    `<div class="st"><div class="st-l"><span>Fällig</span></div><div class="st-v due-n ${n.due ? "" : "zero"}">${n.due ? '<span class="dot"></span>' : ""}${n.due}<small>${n.due ? "Wiederholungen" : "alles ruhig"}</small></div></div>` +
    `<div class="st wide"><div class="st-l"><span>Gewinnquote</span><span>Basis: ${D.fmt(n.games)} Partien</span></div>` +
    `<div class="wdb"><i class="w" style="width:${pct.w}%"></i><i class="d" style="width:${pct.d}%"></i><i class="b" style="width:${pct.b}%"></i></div>` +
    `<div class="wdb-l"><span class="w">Weiß ${pct.w}%</span><span>Remis ${pct.d}%</span><span class="b">Schwarz ${pct.b}%</span></div></div>` +
    `<div class="st wide"><div class="st-l"><span>Lernstand${n.all.length > 1 ? " (Ø von " + n.all.length + " Openings)" : ""}</span><span>${pc(n.mastery)}</span></div><div class="mbar ${gold ? "gold" : ""}"><i style="width:0"></i></div></div>`;
  requestAnimationFrame(() => { const m = document.querySelector("#pStats .mbar i"); if (m) m.style.width = pc(n.mastery); });
  $("actRepeat").innerHTML = `Wiederholen${n.due ? `<span class="n">${n.due}</span>` : ""}`;
  /* Liste: Openings in dieser Sonne */
  const list = n.all.slice().sort((a, b) => b.games - a.games);
  const L = $("pList");
  L.innerHTML = `<div class="pl-h"><span>${list.length} ${list.length === 1 ? "Opening" : "Openings"} in diesem Orbit</span><span>Lernstand</span></div>`;
  list.slice(0, 40).forEach((o2) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "row-o";
    b.innerHTML = `<span class="nm">${esc(o2.name)}<em>${esc(o2.eco)}</em></span><span class="ct">${D.fmt(o2.games)}</span><span class="mb ${o2.due ? "due" : ""}"><i style="width:${pc(o2.mastery)}"></i></span>`;
    b.addEventListener("click", () => { const t = D.nodeAt(root, o2.moves); if (t) flyTo(t); });
    L.appendChild(b);
  });
}
["actTrain", "actRepeat", "actView"].forEach((id) => $(id).addEventListener("click", (e) => { const b = e.currentTarget; b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); }));

/* ============ Suche (⌘K) mit Kameraflug ============ */
const srch = $("srch"), sIn = $("srchIn"), sRes = $("srchRes"), sHint = $("srchHint");
let sList = [], sSel = 0;
function openSearch() { srch.hidden = false; sIn.value = ""; renderSearch(); sIn.focus(); }
function closeSearch() { srch.hidden = true; sIn.blur(); }
function renderSearch() {
  const q = sIn.value.trim();
  sList = q ? D.search(q).slice(0, 9) : D.OPENINGS.slice().sort((a, b) => (b.due > 0) - (a.due > 0) || b.due - a.due || b.games - a.games).slice(0, 7);
  sHint.textContent = q ? sList.length + " Treffer · Enter fliegt hin" : "Fällige Openings zuerst · tippe für alle " + D.OPENINGS.length;
  sSel = clamp(sSel, 0, Math.max(0, sList.length - 1));
  sRes.innerHTML = sList.length ? "" : `<li class="none">Kein Planet mit diesem Namen.</li>`;
  sList.forEach((o, i) => {
    const li = document.createElement("li"); li.className = i === sSel ? "on" : ""; li.setAttribute("role", "option");
    li.innerHTML = `<span class="nm">${esc(o.name)}<em>${esc(o.eco)}</em></span><span class="mv">${esc(D.pgn(o.moves))}</span><span class="rt">${D.fmt(o.games)}<br>${o.due ? `<span class="du">${o.due} fällig</span>` : pc(o.mastery)}</span>`;
    li.addEventListener("mouseenter", () => { sSel = i; [...sRes.children].forEach((c, j) => c.classList.toggle("on", j === i)); });
    li.addEventListener("click", () => pick(o));
    sRes.appendChild(li);
  });
}
function pick(o) { closeSearch(); const t = D.nodeAt(root, o.moves); if (t) flyTo(t); }
sIn.addEventListener("input", () => { sSel = 0; renderSearch(); });
sIn.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sSel = Math.min(sList.length - 1, sSel + 1); renderSearch(); sRes.children[sSel]?.scrollIntoView({ block: "nearest" }); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sSel = Math.max(0, sSel - 1); renderSearch(); sRes.children[sSel]?.scrollIntoView({ block: "nearest" }); }
  else if (e.key === "Enter") { e.preventDefault(); if (sList[sSel]) pick(sList[sSel]); }
  else if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
});
srch.addEventListener("mousedown", (e) => { if (e.target === srch) closeSearch(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !srch.hidden) closeSearch(); });

/* ============ Start ============ */
(document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 12px "JetBrains Mono"'), document.fonts.load('800 12px "JetBrains Mono"')]) : Promise.resolve()).catch(() => {});
crumbsRender();
renderPanel(false);
requestAnimationFrame(frame);
window.__orbit = { flyTo, root, get cur() { return cur; } };   // für Tests

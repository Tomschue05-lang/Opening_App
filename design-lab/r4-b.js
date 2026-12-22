/* R4-B · Linienplan: das Opening-Universum als Liniennetz (Octilinear, Vignelli / Berliner S-Bahn).
   Layout: Halbzug = Spalte, jedes Blatt = Zeile, Abzweige als Ellbogen mit 45°-Fasen, Linienbündel mit parallelen Spuren. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const c01 = (v) => clamp(v, 0, 1);
const TAU = Math.PI * 2;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Konstanten des Layouts (Weltkoordinaten) ---------- */
const TW = 7, STUB = 8, CH = 13, ROW = 26, GAP = 2.2, COL = 92, X0 = 84, Y0 = 92, SMIN = 0.12, SMAX = 3.4;

/* ---------- Linien (Opening-Familien) ---------- */
const FAMS = [
  { name: "Offenes Spiel", short: "1.e4 e5" },
  { name: "Sizilianisch", short: "1.e4 c5" },
  { name: "Französisch", short: "1.e4 e6" },
  { name: "Caro-Kann", short: "1.e4 c6" },
  { name: "Skandinavisch", short: "1.e4 d5" },
  { name: "Moderne Verteidigung", short: "1.e4 d6 g6 Nf6" },
  { name: "Damengambit & Co.", short: "1.d4 d5" },
  { name: "Indische Systeme", short: "1.d4 Nf6" },
  { name: "Holländisch & Englund", short: "1.d4 f5 e5" },
  { name: "Englisch", short: "1.c4" },
  { name: "Réti & Flügel", short: "1.Nf3 g3 f4 b3 b4 g4" },
];
function famOf(o) {
  const [a, b] = o.moves;
  if (a === "e4") return { e5: 0, c5: 1, e6: 2, c6: 3, d5: 4 }[b] ?? 5;
  if (a === "d4") return b === "d5" ? 6 : b === "Nf6" ? 7 : 8;
  if (a === "c4") return 9;
  return 10;
}
/* Umsteigeverbindungen (kuratiert): zwei Stationen verschiedener Linien, die inhaltlich zusammenhängen */
const XFER = [
  ["Réti: Gambit", "Queen's Gambit", "Zugumstellung: 1.Nf3 d5 2.c4 … 3.d4"],
  ["Hungarian Opening", "King's Indian Attack", "Zugumstellung: g3 und Nf3 in anderer Reihenfolge"],
  ["French: Winawer", "Nimzo-Indian", "gleiche Fesselung Sc3 / Lb4"],
  ["French: Advance", "Caro-Kann: Advance", "gleicher Vorstoß e5"],
  ["Pirc Defense", "King's Indian Defense", "gleiche Bauernstruktur d6 / g6"],
  ["Catalan Opening", "Réti Opening", "Fianchetto g3 mit c4"],
  ["Slav Defense", "Caro-Kann Defense", "gleiche Bauernkette c6 / d5"],
  ["Bird's Opening", "Dutch Defense", "Bird ist Holländisch mit Farbtausch"],
  ["Budapest Gambit", "Englund Gambit", "e5-Gambit gegen 1.d4"],
  ["QG Declined", "French Defense", "gleiche Struktur d5 / e6"],
];

/* ---------- Modell ---------- */
const root = D.buildTree();
const nodes = [];
const byOp = new Map();
(function prep(n) {
  const set = new Set(); n.all.forEach((o) => set.add(famOf(o)));
  n.lines = [...set].sort((a, b) => a - b); n.fam = n.lines[0];
  n.fg = {}; n.lines.forEach((L) => { n.fg[L] = n.all.filter((o) => famOf(o) === L).reduce((s, o) => s + o.games, 0); });
  n.kids.forEach(prep);
  n.kids.sort((a, b) => a.fam - b.fam || b.games - a.games);
})(root);
(function idx(n) { n.i = nodes.length; nodes.push(n); n.here.forEach((o) => byOp.set(o.id, n)); n.kids.forEach(idx); })(root);

/* Zeilen: jedes Blatt eine Zeile, zwischen Linien eine Lücke. Knoten steht auf der Zeile seines ersten Kindes. */
{
  let r = 0, last = -1;
  (function assign(n) {
    if (!n.kids.length) { if (n.fam !== last) { if (last >= 0) r += GAP; last = n.fam; } n.row = r++; return; }
    n.kids.forEach(assign); n.row = n.kids[0].row;
  })(root);
}
/* Spalten: Halbzug -> x, Breite je Spalte nach Bündelbreite */
const xs = [X0];
{
  const need = [];
  nodes.forEach((n) => { need[n.ply] = Math.max(need[n.ply] || 0, STUB + 2 * CH + (n.lines.length - 1) * TW + 26); });
  for (let p = 1; p <= 17; p++) xs[p] = xs[p - 1] + Math.max(COL, need[p - 1] || COL);
}
nodes.forEach((n) => { n.x = xs[n.ply]; n.y = Y0 + n.row * ROW; });
const slotY = (n, L) => n.y + n.lines.indexOf(L) * TW;

/* Werte je Knoten */
const opOf = (n) => n.here[0] || null;
const OPS = D.OPENINGS;
const gLo = Math.log(Math.min(...OPS.map((o) => o.games))), gHi = Math.log(Math.max(...OPS.map((o) => o.games)));
const gnOp = (g) => c01((Math.log(g) - gLo) / (gHi - gLo));
let tLo = Infinity, tHi = 0;
nodes.forEach((n) => { if (n.parent) n.lines.forEach((L) => { tLo = Math.min(tLo, n.fg[L]); tHi = Math.max(tHi, n.fg[L]); }); });
const gnT = (g) => c01((Math.log(g) - Math.log(tLo)) / (Math.log(tHi) - Math.log(tLo)));
nodes.forEach((n) => {
  n.match = {
    all: true,
    white: n.all.some((o) => o.side === "white"), black: n.all.some((o) => o.side === "black"),
    due: n.all.some((o) => o.due > 0), new: n.all.some((o) => o.mastery < 0.02),
  };
});

/* Spuren (Linienstücke) */
function rounded(raw, r) {
  if (raw.length < 3) return raw.slice();
  const out = [raw[0]];
  for (let i = 1; i < raw.length - 1; i++) {
    const a = raw[i - 1], b = raw[i], c = raw[i + 1];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    if (rr < 0.6) { out.push(b); continue; }
    const p1 = [b[0] + (a[0] - b[0]) * rr / l1, b[1] + (a[1] - b[1]) * rr / l1];
    const p2 = [b[0] + (c[0] - b[0]) * rr / l2, b[1] + (c[1] - b[1]) * rr / l2];
    for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; out.push([u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1]]); }
  }
  out.push(raw[raw.length - 1]);
  return out;
}
const mkPath = (pts) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); return p; };
const cumOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
function elbow(sx, sy, ex, ey, xv, ch) {
  const dy = ey - sy;
  if (Math.abs(dy) < 0.5) return [[sx, sy], [ex, ey]];
  const c = Math.min(ch, Math.abs(dy) / 2), d = Math.sign(dy);
  return [[sx, sy], [xv - c, sy], [xv, sy + d * c], [xv, ey - d * c], [xv + c, ey], [ex, ey]];
}
const tracks = [];
nodes.forEach((c) => {
  if (!c.parent) return;
  const p = c.parent;
  c.tracks = c.lines.map((L) => {
    const s = p.lines.indexOf(L), S = p.lines.length;
    const xv = p.x + STUB + CH + (S - 1 - s) * TW;
    const pts = rounded(elbow(p.x, p.y + s * TW, c.x, slotY(c, L), xv, CH), 8);
    const tr = { p, c, L, pts, cum: cumOf(pts), w: 3.3 + 2.4 * gnT(c.fg[L]), path: mkPath(pts) };
    tracks.push(tr); return tr;
  });
});
/* Familienstart, Statistik */
const famStart = FAMS.map((_, f) => nodes.find((n) => n.lines.length === 1 && n.lines[0] === f));
const famStat = FAMS.map((_, f) => {
  const ops = OPS.filter((o) => famOf(o) === f);
  return { n: ops.length, mastery: ops.reduce((s, o) => s + o.mastery, 0) / ops.length, due: ops.reduce((s, o) => s + o.due, 0), games: ops.reduce((s, o) => s + o.games, 0) };
});
const leaves = nodes.filter((n) => !n.kids.length);
const BB = { x0: X0 - 50, y0: Y0 - 62, x1: Math.max(...leaves.map((n) => n.x + 22 + (opOf(n)?.name.length || 6) * 6.9)) + 12, y1: Y0 + Math.max(...leaves.map((n) => n.row)) * ROW + 44 };

/* Umsteigebahnhöfe */
const nameNode = (nm) => { const o = OPS.find((x) => x.name === nm); return o && byOp.get(o.id); };
const xfers = [];
XFER.forEach(([a, b, why]) => { const A = nameNode(a), B = nameNode(b); if (A && B) { const x = { A, B, why }; xfers.push(x); (A.xf ||= []).push({ to: B, why }); (B.xf ||= []).push({ to: A, why }); } });

/* ---------- Theme ---------- */
let pal = {}, famCol = [], famOn = [];
const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const toHex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
const mixc = (a, b, t = .5) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v * (1 - t) + y[i] * t)); };
const lum = (h) => { const [r, g, b] = hex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
function readTheme() {
  const g = D.css, th = document.documentElement.getAttribute("data-theme") || "neon";
  const a = [1, 2, 3, 4, 5, 6].map((i) => g("--a" + i));
  pal = { th, bg: g("--bg"), panel: g("--panel"), panel2: g("--panel2"), line: g("--line"), line2: g("--line2"), text: g("--text"), dim: g("--dim"), faint: g("--faint"), a,
    glow: parseFloat(g("--glow")) || 0, bw: parseFloat(g("--bw")) || 1, font: g("--font"), fontD: g("--font-display"), dw: g("--display-weight") || "800" };
  const [a1, a2, a3, a4, a5, a6] = a;
  famCol = th === "obsidian"
    ? [a1, a2, a5, a6, a3, mixc(a2, a6), mixc(a1, a5), mixc(a1, a2), mixc(a5, a6), mixc(a3, a2), pal.text]
    : [a1, a2, a3, a4, a5, a6, mixc(a1, a4), mixc(a5, a3), mixc(a1, a6), mixc(a4, a3), pal.text];
  famOn = famCol.map((c) => (lum(c) > 0.56 ? "#0a0a10" : "#ffffff"));
  pal.ring = th === "paper";
  famCol.forEach((c, i) => { document.documentElement.style.setProperty("--l" + i, c); document.documentElement.style.setProperty("--lo" + i, famOn[i]); });
}
readTheme();

/* ---------- Zustand ---------- */
const S = { sel: root, pos: root, trav: null, hover: null, mouse: [0, 0], iso: null, hoverLine: null, filter: "all", dim: 0, dimT: 0, routeSet: new Set(), routeNodes: [root], route: null, follow: true, t: 0 };
const cv = $("#cv"), ctx = cv.getContext("2d");
let W = 800, H = 600, dpr = 1;
const RULER = 22;
const cam = { cx: 0, cy: 0, ls: Math.log(.45) }, tgt = { ...cam }, vel = { cx: 0, cy: 0, ls: 0 };
const sc = () => Math.exp(cam.ls);
const cy0 = () => RULER + (H - RULER) / 2;
const X = (wx) => (wx - cam.cx) * sc() + W / 2;
const Y = (wy) => (wy - cam.cy) * sc() + cy0();

function fitTarget(box = BB, pad = 28) {
  const s = clamp(Math.min((W - pad * 2) / (box.x1 - box.x0), (H - RULER - pad * 2) / (box.y1 - box.y0)), SMIN, SMAX);
  tgt.ls = Math.log(s); tgt.cx = (box.x0 + box.x1) / 2; tgt.cy = (box.y0 + box.y1) / 2;
  if (reduce) snap();
}
function snap() { cam.cx = tgt.cx; cam.cy = tgt.cy; cam.ls = tgt.ls; vel.cx = vel.cy = vel.ls = 0; }
function clampTgt() { tgt.cx = clamp(tgt.cx, BB.x0, BB.x1); tgt.cy = clamp(tgt.cy, BB.y0, BB.y1); tgt.ls = clamp(tgt.ls, Math.log(SMIN), Math.log(SMAX)); }
function zoomAt(mx, my, f) {
  const s0 = Math.exp(tgt.ls), s1 = clamp(s0 * f, SMIN, SMAX);
  const wx = (mx - W / 2) / s0 + tgt.cx, wy = (my - cy0()) / s0 + tgt.cy;
  tgt.ls = Math.log(s1); tgt.cx = wx - (mx - W / 2) / s1; tgt.cy = wy - (my - cy0()) / s1; clampTgt();
  if (reduce) snap();
}
function stepCam(dt) {
  const k = 150, d = 2 * Math.sqrt(k) * 0.8;
  for (const key of ["cx", "cy", "ls"]) {
    const a = k * (tgt[key] - cam[key]) - d * vel[key];
    vel[key] += a * dt; cam[key] += vel[key] * dt;
  }
}

function resize() {
  const r = cv.parentElement.getBoundingClientRect();
  W = Math.max(200, r.width); H = Math.max(200, r.height); dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
}
let touched = false;
new ResizeObserver(() => { resize(); if (!touched && S.sel === root && !S.trav) { fitTarget(); snap(); } }).observe(cv.parentElement);
resize(); fitTarget(); snap();

/* ---------- Hilfen: Stationen ---------- */
const named = (n) => n.here.length > 0;
const isTerm = (n) => n.kids.length === 0;
function activeNode(n) {
  if (!n.match[S.filter]) return false;
  return true;
}
const rsOf = (n, s) => { const o = opOf(n); const r = 4.2 + 3.4 * (o ? gnOp(o.games) : 0.3); return r * (0.5 + 0.68 * Math.min(s, 1.15)); };
const chainOf = (n) => { const a = []; for (let k = n; k; k = k.parent) a.unshift(k); return a; };
const isAnc = (a, n) => { for (let k = n; k; k = k.parent) if (k === a) return true; return false; };
const nameOf = (n) => { let k = n; while (k && !k.here.length) k = k.parent; return k && k.here[0] ? k.here[0].name : null; };
const titleOf = (n) => (n === root ? "Grundstellung" : opOf(n)?.name || nameOf(n) || D.pgn(n.path));
const statOf = (n) => {
  const o = opOf(n);
  if (o) return { mastery: o.mastery, due: o.due, games: o.games, w: o.white, d: o.draw, b: o.black, o };
  return { mastery: n.mastery, due: n.due, games: n.games, w: n.pct.w, d: n.pct.d, b: n.pct.b, o: null, cnt: n.all.length };
};

/* ---------- Fahrt ---------- */
const board = new Board($("#board"), { step: 150 });
function buildRoute(chain, L) {
  const pts = [[chain[0].x, slotY(chain[0], L)]], marks = [0];
  for (let i = 1; i < chain.length; i++) {
    const tr = chain[i].tracks.find((t) => t.L === L);
    for (let k = 1; k < tr.pts.length; k++) pts.push(tr.pts[k]);
    marks.push(pts.length - 1);
  }
  const cum = cumOf(pts);
  return { pts, cum, md: marks.map((m) => cum[m]), total: cum[cum.length - 1], chain, L, tracks: chain.slice(1).map((c) => c.tracks.find((t) => t.L === L)) };
}
function pointAt(R, d) {
  const { pts, cum } = R; d = clamp(d, 0, R.total);
  let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
  const seg = cum[hi] - cum[lo] || 1, t = (d - cum[lo]) / seg;
  return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t];
}
const ease = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

function travelTo(n, { instant = false } = {}) {
  touched = true;
  if (n === root) { deselect(); return; }
  if (n === S.sel && !S.trav) { frameOn(n); return; }
  const L = n.lines[0], full = chainOf(n);
  const startNode = !instant && S.pos !== root && isAnc(S.pos, n) ? S.pos : root;
  if (S.pos !== startNode) { board.setMoves([], { animate: false }); }
  const R = buildRoute(full, L), i0 = full.indexOf(startNode);
  S.route = R; S.routeNodes = full; S.routeSet = new Set([...full, ...R.tracks]);
  S.dimT = 1; S.sel = n; S.follow = true;
  document.body.classList.add("has-route");
  const from = R.md[i0], to = R.total;
  const dur = instant || reduce ? 0.001 : clamp(1.3 + (to - from) / 650, 1.3, 4.6);
  S.trav = { from, to, t0: S.t, dur, next: i0 + 1, d: from, tail: [] };
  S.pos = startNode;
  if (startNode === root) board.setMoves([], { animate: false });
  setStatus(R, null);
  $("#hint").classList.add("gone");
  if (S.follow && !reduce) { const s = clamp(Math.exp(tgt.ls), 0.8, 1.05); tgt.ls = Math.log(s); }
  renderPanel(startNode, true);
}
function arrive(node) {
  S.pos = node;
  board.setMoves(node.path);
  renderPanel(node, true);
  setStatus(S.route, node);
}
function finishTravel() {
  const n = S.sel; S.trav = null; S.pos = n;
  board.setMoves(n.path);
  renderPanel(n, false);
  setStatus(S.route, n, true);
  frameOn(n);
}
function frameOn(n) {
  const ch = chainOf(n).slice(-7), lw = isTerm(n) ? 22 + (opOf(n)?.name.length || 6) * 7 : 70;
  const box = { x0: Math.min(...ch.map((k) => k.x)) - 50, x1: Math.max(...ch.map((k) => k.x)) + lw + 60, y0: Math.min(...ch.map((k) => k.y)) - 70, y1: Math.max(...ch.map((k) => k.y)) + 90 };
  const f = clamp(Math.min((W - 60) / (box.x1 - box.x0), (H - RULER - 60) / (box.y1 - box.y0)), 0.6, 1.25);
  tgt.ls = Math.log(f); tgt.cx = (box.x0 + box.x1) / 2; tgt.cy = (box.y0 + box.y1) / 2; clampTgt();
  if (reduce) snap();
}
function deselect() {
  S.trav = null; S.sel = S.pos = root; S.route = null; S.routeNodes = [root]; S.routeSet = new Set(); S.dimT = 0;
  document.body.classList.remove("has-route");
  board.setMoves([], { animate: false }); board.setArrows([]); board.setLast(null);
  renderPanel(root, false); setStatus(null);
}
function setStatus(R, node, done) {
  const st = $("#stop"), ps = $("#p-status");
  if (!R) { st.hidden = true; ps.className = "p-status"; ps.textContent = "Bereit · Station wählen"; return; }
  const L = R.L, tgtN = R.chain[R.chain.length - 1];
  st.hidden = false; st.style.setProperty("--c", famCol[L]); st.style.setProperty("--on", famOn[L]);
  if (done) {
    st.innerHTML = `<div class="sl">${L + 1}</div><div class="sr2"><em>Endstation</em><b>${esc(titleOf(tgtN))}</b></div>`;
    ps.className = "p-status"; ps.textContent = `Angekommen · Linie ${L + 1} ${FAMS[L].name}`;
  } else {
    const nx = R.chain[Math.min(S.trav ? S.trav.next : R.chain.length - 1, R.chain.length - 1)];
    st.innerHTML = `<div class="sl">${L + 1}</div><div class="sr2"><em>Nächster Halt</em><b><span>${esc(D.moveLabel(nx))}</span> ${esc(nameOf(nx) || "")}</b></div>`;
    ps.className = "p-status go"; ps.textContent = `Fahrt auf Linie ${L + 1} · ${FAMS[L].name}`;
  }
}

/* ---------- Panel ---------- */
function renderPanel(n, traveling) {
  const L = n === root ? S.route ? S.route.L : 0 : n.lines[0];
  const col = famCol[L], panel = $("#panel");
  panel.style.setProperty("--c", n === root ? pal.text : col); panel.style.setProperty("--on", n === root ? pal.bg : famOn[L]);
  const bd = $("#p-badge"); bd.textContent = n === root ? "0" : String(L + 1); bd.style.setProperty("--c", n === root ? pal.text : col); bd.style.setProperty("--on", n === root ? pal.bg : famOn[L]);
  $("#p-name").textContent = titleOf(n);
  const o = opOf(n), anc = nameOf(n);
  $("#p-sub").textContent = n === root ? `${OPS.length} Openings · ${FAMS.length} Linien` : o ? `${o.eco} · du spielst ${o.side === "white" ? "Weiß" : "Schwarz"} · ${o.lines} Varianten` : anc ? `Zwischenstation · ${anc}` : "Zwischenstation";
  /* Zugfolge */
  const mv = $("#p-moves"); let h = "";
  n.path.forEach((san, i) => { if (i % 2 === 0) h += `<span class="no">${i / 2 + 1}.</span>`; h += `<button type="button" data-p="${i + 1}" class="${i === n.path.length - 1 ? "now" : ""}" title="Zurück zu dieser Station">${esc(san)}</button>`; });
  mv.innerHTML = h || `<span class="dim">Grundstellung · noch kein Zug</span>`;
  /* Statistik */
  const st = statOf(n);
  $("#p-stats").innerHTML =
    `<div class="r"><span>Lernstand</span><i></i><b>${Math.round(st.mastery * 100)} %</b></div><div class="mbar"><u style="width:${Math.round(st.mastery * 100)}%"></u></div>` +
    `<div class="r"><span>Partien</span><i></i><b>${D.fmt(st.games)}</b></div>` +
    `<div class="r"><span>Fällig</span><i></i><b class="${st.due ? "warn" : ""}">${st.due ? st.due + " Wiederholungen" : "nichts fällig"}</b></div>` +
    `<div class="wdb" title="Weiß / Remis / Schwarz"><s style="width:${st.w}%"></s><s style="width:${st.d}%"></s><s style="width:${st.b}%"></s></div>` +
    `<div class="legend2"><span><i style="background:var(--text)"></i>Weiß <b>${st.w}%</b></span><span><i style="background:var(--faint)"></i>Remis <b>${st.d}%</b></span><span><i style="background:var(--a2)"></i>Schwarz <b>${st.b}%</b></span></div>`;
  const rep = $("#a-rep"); rep.innerHTML = "Wiederholen" + (st.due ? `<em>${st.due}</em>` : "");
  /* Weiter */
  const nx = $("#p-next");
  if (traveling) { nx.innerHTML = ""; } else {
    nx.innerHTML = n.kids.length ? `<h4><span>Weiterfahren</span><span>${n.kids.length} Gleise</span></h4>` + n.kids.slice(0, 8).map((k) => {
      const best = k.here[0] || k.all.slice().sort((a, b) => b.games - a.games)[0];
      return `<button type="button" class="nx" data-n="${k.i}" style="--c:${famCol[k.lines[0]]}"><i></i><b>${esc(D.moveLabel(k))}</b><span>${esc(best ? (k.here[0] ? "" : "… ") + best.name : "")}</span><em>${D.fmt(k.games)}</em></button>`;
    }).join("") + (n.kids.length > 8 ? `<span class="dim" style="font-size:10.5px;padding:4px">+ ${n.kids.length - 8} weitere</span>` : "") : `<h4><span>Endstation</span><span></span></h4><span class="dim" style="font-size:11px">Hier endet die Linie dieses Openings.</span>`;
  }
  const xf = $("#p-xfer");
  xf.innerHTML = !traveling && n.xf ? `<h4><span>Umsteigen</span><span>${n.xf.length}</span></h4>` + n.xf.map((x) => `<button type="button" class="nx" data-n="${x.to.i}" style="--c:${famCol[x.to.lines[0]]}"><i></i><b>L${x.to.lines[0] + 1}</b><span>${esc(titleOf(x.to))} · ${esc(x.why)}</span><em>→</em></button>`).join("") : "";
  /* Brett: Pfeile zu den Fortsetzungen */
  if (!traveling) {
    board.setArrows(n.kids.slice(0, 5).map((k, i) => ({ from: k.from, to: k.to, color: famCol[k.lines[0]], w: i ? 10 : 14, o: i ? 0.7 : 0.92 })));
  } else board.setArrows([]);
}
$("#p-moves").addEventListener("click", (e) => { const b = e.target.closest("button[data-p]"); if (!b) return; const n = S.sel.path.length ? chainOf(S.sel)[+b.dataset.p] : null; if (n && n !== S.sel) { S.pos = root; travelTo(n); } });
$("#panel").addEventListener("click", (e) => {
  const b = e.target.closest("button.nx"); if (b) { travelTo(nodes[+b.dataset.n]); return; }
  const a = e.target.closest("button.act"); if (a) { const t = $("#p-toast"); t.textContent = `${a.dataset.a}: ${titleOf(S.sel)} (Demo, nur visuell)`; clearTimeout(a._t); a._t = setTimeout(() => (t.textContent = ""), 2400); }
});

/* ---------- Legende, Filter, Meta ---------- */
function buildLegend() {
  const ul = $("#lines");
  ul.innerHTML = FAMS.map((f, i) => `<li><button type="button" class="ln" data-l="${i}" style="--c:var(--l${i});--on:var(--lo${i})"><span class="bd">${i + 1}</span><span class="nm"><b>${esc(f.name)}</b><i title="${famStat[i].n} Openings, ${famStat[i].due} fällig">${esc(f.short)}</i></span><span class="pc">${Math.round(famStat[i].mastery * 100)}%</span><span class="bar"><u style="width:${Math.round(famStat[i].mastery * 100)}%"></u></span></button></li>`).join("");
  ul.addEventListener("click", (e) => { const b = e.target.closest(".ln"); if (!b) return; const i = +b.dataset.l; setIso(S.iso === i ? null : i); });
  ul.addEventListener("pointerover", (e) => { const b = e.target.closest(".ln"); S.hoverLine = b ? +b.dataset.l : null; });
  ul.addEventListener("pointerleave", () => (S.hoverLine = null));
  $("#lg-all").addEventListener("click", () => { setIso(null); if (S.sel !== root) deselect(); fitTarget(); });
  const total = OPS.length, dueN = OPS.reduce((s, o) => s + o.due, 0);
  $("#meta").innerHTML = `${total} Openings · ${FAMS.length} Linien<br>${OPS.filter((o) => o.due > 0).length} Stationen mit Wiederholung`;
  const cnt = { all: total, white: OPS.filter((o) => o.side === "white").length, black: OPS.filter((o) => o.side === "black").length, due: OPS.filter((o) => o.due > 0).length, new: OPS.filter((o) => o.mastery < 0.02).length };
  document.querySelectorAll("#filters button").forEach((b) => { b.querySelector("i").textContent = cnt[b.dataset.f]; b.addEventListener("click", () => { S.filter = b.dataset.f; document.querySelectorAll("#filters button").forEach((x) => x.classList.toggle("on", x === b)); }); });
}
function setIso(i) {
  S.iso = i;
  document.querySelectorAll(".ln").forEach((b) => { b.classList.toggle("on", +b.dataset.l === i); b.classList.toggle("off", i !== null && +b.dataset.l !== i); });
  if (i === null) { fitTarget(); return; }
  const ns = nodes.filter((n) => n.lines.includes(i) && n.lines.length === 1);
  const box = { x0: Math.min(...ns.map((n) => n.x)) - 40, x1: Math.max(...ns.map((n) => n.x + 22 + (isTerm(n) ? (opOf(n)?.name.length || 6) * 6.9 : 0))) + 20, y0: Math.min(...ns.map((n) => n.y)) - 70, y1: Math.max(...ns.map((n) => n.y)) + 40 };
  fitTarget(box, 36);
}

/* ---------- Tooltip (Fahrplan) ---------- */
const tip = $("#tip");
function showTip(n, mx, my) {
  const L = n.lines[0], st = statOf(n), o = opOf(n);
  tip.style.setProperty("--c", famCol[L]); tip.style.setProperty("--on", famOn[L]);
  const title = n === root ? "Grundstellung" : titleOf(n);
  tip.innerHTML = `<div class="th"><span class="bd">${n === root ? "0" : L + 1}</span><span>${n === root ? "Alle Linien" : "Linie " + (L + 1) + " · " + esc(FAMS[L].name)}</span></div>` +
    `<div class="tb"><h3>${esc(title)}${o ? `<small>${esc(o.eco)}</small>` : ""}</h3><div class="pg">${n.path.length ? esc(D.pgn(n.path)) : "Ausgangsstellung"}</div>` +
    `<div class="r"><span>Partien</span><i></i><b>${D.fmt(st.games)}</b></div>` +
    `<div class="r"><span>Lernstand</span><i></i><b>${Math.round(st.mastery * 100)} %</b></div>` +
    `<div class="r"><span>W / R / S</span><i></i><b>${st.w} / ${st.d} / ${st.b} %</b></div>` +
    `<div class="wdb"><s style="width:${st.w}%"></s><s style="width:${st.d}%"></s><s style="width:${st.b}%"></s></div>` +
    `<div class="r"><span>Fällig</span><i></i><b class="${st.due ? "warn" : ""}">${st.due ? st.due + " Wiederholungen" : "–"}</b></div>` +
    (n.xf ? `<div class="r"><span>Umsteigen</span><i></i><b>${n.xf.map((x) => "L" + (x.to.lines[0] + 1)).join(" ")}</b></div>` : "") + `</div>`;
  tip.hidden = false;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let x = mx + 18, y = my + 14;
  if (x + tw > W - 8) x = mx - tw - 18;
  if (y + th > H - 8) y = H - th - 8;
  tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
}
const hideTip = () => { tip.hidden = true; };

/* ---------- Zeichnen ---------- */
const wcache = new Map();
function tw(text, font) { const k = font + "|" + text; let w = wcache.get(k); if (w === undefined) { ctx.font = font; w = ctx.measureText(text).width; wcache.set(k, w); } return w; }
const FONT = (px, w = 600) => `${w} ${px}px ${pal.font}`;
const FONTD = (px) => `${pal.dw} ${px}px ${pal.fontD}`;

function trackAlpha(tr) {
  let a = 1;
  if (!tr.c.match[S.filter]) a *= 0.09;
  if (S.iso !== null && tr.L !== S.iso) a *= 0.09;
  else if (S.hoverLine !== null && S.iso === null && tr.L !== S.hoverLine) a *= 0.3;
  if (S.dim > 0.01 && !S.routeSet.has(tr)) a *= 1 - 0.8 * S.dim;
  return a;
}
function nodeAlpha(n) {
  let a = 1;
  if (!n.match[S.filter]) a *= 0.1;
  if (S.iso !== null && !n.lines.includes(S.iso)) a *= 0.1;
  else if (S.hoverLine !== null && S.iso === null && !n.lines.includes(S.hoverLine)) a *= 0.3;
  if (S.dim > 0.01 && !S.routeSet.has(n)) a *= 1 - 0.7 * S.dim;
  return a;
}

function drawTracks() {
  const s = sc(), g = pal.glow;
  ctx.save(); ctx.translate(W / 2 - cam.cx * s, cy0() - cam.cy * s); ctx.scale(s, s);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  /* Layer 1: Glow */
  if (g > 0.05) {
    for (const tr of tracks) {
      const a = trackAlpha(tr); if (a < 0.02) continue;
      const w = Math.max(tr.w, 1.9 / s);
      ctx.strokeStyle = famCol[tr.L];
      ctx.globalAlpha = a * 0.12 * g; ctx.lineWidth = w + 11; ctx.stroke(tr.path);
      ctx.globalAlpha = a * 0.2 * g; ctx.lineWidth = w + 4.5; ctx.stroke(tr.path);
    }
  }
  /* Layer 2: Spuren; Familienlinien bündig, damit überlappende Stummel gleicher Farbe zusammenlaufen */
  for (const tr of tracks) {
    const a = trackAlpha(tr); if (a < 0.02) continue;
    ctx.globalAlpha = a; ctx.strokeStyle = famCol[tr.L]; ctx.lineWidth = Math.min(Math.max(tr.w, 1.9 / s), TW - 1.4); ctx.stroke(tr.path);
  }
  /* Hover-Vorschau der Strecke */
  if (S.hover && !S.trav && S.hover !== S.sel && S.hover.parent) {
    const ch = chainOf(S.hover), L = S.hover.lines[0];
    ctx.globalAlpha = 0.9; ctx.strokeStyle = pal.text; ctx.lineWidth = 1.6 / Math.max(s, .5); ctx.setLineDash([3 / s * 2, 4 / s * 2]);
    for (let i = 1; i < ch.length; i++) ctx.stroke(ch[i].tracks.find((t) => t.L === L).path);
    ctx.setLineDash([]);
  }
  /* Umsteige-Verbindung der ausgewählten Station */
  if (S.sel.xf && !S.trav) {
    ctx.strokeStyle = pal.text; ctx.lineWidth = 1.8 / Math.max(s, .5); ctx.globalAlpha = .75; ctx.setLineDash([2 / s * 3, 5 / s * 3]); ctx.lineDashOffset = -S.t * 18 / s;
    for (const x of S.sel.xf) {
      const A = S.sel, B = x.to, xv = Math.max(A.x, B.x) + 54 + Math.abs(A.row - B.row) * 0.2;
      ctx.stroke(mkPath(rounded(xElbow(A, B, xv), 12)));
    }
    ctx.setLineDash([]);
  }
  /* Fahrstrecke */
  if (S.route && S.dim > 0.01) {
    const R = S.route, dist = S.trav ? S.trav.d : R.total;
    const ghost = mkPath(R.pts);
    ctx.strokeStyle = famCol[R.L];
    if (g > 0.05) { ctx.globalAlpha = 0.14 * g * S.dim; ctx.lineWidth = 15; ctx.stroke(ghost); }
    ctx.globalAlpha = 0.55 * S.dim; ctx.lineWidth = Math.max(4.6, 2.4 / s); ctx.stroke(ghost);
    const done = partial(R, dist);
    if (done) {
      const p = mkPath(done);
      if (g > 0.05) { ctx.globalAlpha = 0.3 * g; ctx.strokeStyle = famCol[R.L]; ctx.lineWidth = 15; ctx.stroke(p); }
      ctx.globalAlpha = 1; ctx.strokeStyle = famCol[R.L]; ctx.lineWidth = Math.max(5.8, 2.8 / s); ctx.stroke(p);
      ctx.strokeStyle = pal.ring ? pal.bg : "#ffffff"; ctx.globalAlpha = pal.ring ? 0.55 : 0.75; ctx.lineWidth = Math.max(1.6, 0.8 / s); ctx.stroke(p);
    }
    /* Zug mit Spur */
    if (S.trav) {
      const head = pointAt(R, dist), tail = 150, n = 14;
      for (let i = 0; i < n; i++) {
        const d0 = Math.max(0, dist - tail * (i + 1) / n), d1 = Math.max(0, dist - tail * i / n);
        const a = pointAt(R, d0), b = pointAt(R, d1);
        ctx.globalAlpha = (1 - i / n) * 0.9; ctx.strokeStyle = pal.ring ? pal.text : "#ffffff"; ctx.lineWidth = (1 - i / n) * 7 + 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = pal.ring ? pal.text : "#ffffff";
      if (g > 0.05) { ctx.shadowColor = famCol[R.L]; ctx.shadowBlur = 18 * g; }
      ctx.beginPath(); ctx.arc(head[0], head[1], 8 / Math.max(s, 0.5), 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = famCol[R.L]; ctx.lineWidth = 2.4 / Math.max(s, 0.5); ctx.stroke();
    }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function xElbow(A, B, xv) { return [[A.x, A.y], [xv - 12, A.y], [xv, A.y + Math.sign(B.y - A.y) * 12], [xv, B.y - Math.sign(B.y - A.y) * 12], [xv - 12, B.y], [B.x, B.y]]; }
function partial(R, d) {
  if (d <= 0) return null;
  const out = []; const { pts, cum } = R;
  for (let i = 0; i < pts.length; i++) { if (cum[i] <= d) out.push(pts[i]); else { const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); break; } }
  return out.length > 1 ? out : null;
}

function ringCol(n) { return pal.ring ? pal.text : famCol[n.lines[0]]; }
function drawStationDot(n, x, y, r, a, o) {
  const col = famCol[n.lines[0]], m = o ? o.mastery : n.mastery;
  ctx.globalAlpha = a;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = pal.panel; ctx.fill();
  if (m > 0.02) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + TAU * m); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  ctx.lineWidth = pal.ring ? 2.6 : 2; ctx.strokeStyle = ringCol(n); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
}
function drawStations(t, hl) {
  const s = sc(), cands = [];
  const kx = c01((s - 0.7) / 0.2), mv = c01((s - 0.95) / 0.2);
  for (const n of nodes) {
    const x = X(n.x), y = Y(n.y);
    if (x < -120 || x > W + 220 || y < RULER - 40 || y > H + 30) continue;
    const a = nodeAlpha(n); if (a < 0.02) continue;
    const S_ = n.lines.length, o = opOf(n);
    const hov = S.hover === n, sel = S.sel === n, onR = S.dim > 0.3 && S.routeSet.has(n);
    const rl = onR ? c01((s - 0.5) / 0.15) : 0, mvl = Math.max(mv, rl);
    ctx.globalAlpha = a;
    if (S_ > 1) { /* Umsteigebahnhof: Kapsel über alle Spuren */
      const pad = 5.5 + 2 * Math.min(s, 1.4), h = (S_ - 1) * TW * s;
      ctx.beginPath(); ctx.roundRect(x - pad, y - pad, pad * 2, h + pad * 2, pad); ctx.fillStyle = pal.panel; ctx.fill();
      ctx.lineWidth = pal.ring ? 2.8 : 2.2; ctx.strokeStyle = pal.text; ctx.stroke();
      cands.push({ pr: 95, x: x - pad, y: y - pad - 9, t: n === root ? "Start" : D.moveLabel(n), font: FONT(n === root ? 12 : 11, 800), col: pal.text, al: "left", n });
      continue;
    }
    if (o) { /* benannte Station */
      const r = rsOf(n, s) + (hov ? 2 : 0);
      if (n.xf) { ctx.beginPath(); ctx.arc(x, y, r + 3.4, 0, TAU); ctx.lineWidth = 1.5; ctx.strokeStyle = pal.text; ctx.stroke(); }
      if (hov || sel) { if (pal.glow > 0.05) { ctx.save(); ctx.shadowColor = famCol[n.lines[0]]; ctx.shadowBlur = 14 * pal.glow; drawStationDot(n, x, y, r, a, o); ctx.restore(); } }
      drawStationDot(n, x, y, r, a, o);
      if (o.due > 0) {
        if (reduce) { ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.lineWidth = 1.6; ctx.strokeStyle = pal.text; ctx.stroke(); }
        else { const ph = (t * 0.8 + (n.i * 0.37)) % 1; ctx.beginPath(); ctx.arc(x, y, r + 2 + ph * 11, 0, TAU); ctx.globalAlpha = a * (1 - ph) * 0.95; ctx.lineWidth = 1.8; ctx.strokeStyle = pal.text; ctx.stroke(); ctx.globalAlpha = a; }
      }
      if (sel) { ctx.beginPath(); ctx.arc(x, y, r + 6 + Math.sin(t * 3) * 0.8, 0, TAU); ctx.lineWidth = 2.2; ctx.strokeStyle = pal.text; ctx.stroke(); }
      const term = isTerm(n);
      const pr = (term ? 70 : 55) + gnOp(o.games) * 15 + (hov ? 100 : 0) + (sel ? 100 : 0);
      const fs = s < 0.55 ? 10 : 11;
      const eco = s > 1.35 ? "  " + o.eco : "";
      const af = term ? c01((s - 0.27) / 0.05) : c01((s - 0.72) / 0.2);
      if (af > 0.02) cands.push({ pr, x: term ? x + r + 7 : x - 3, y: term ? y : y - r - 7, t: o.name, eco, font: FONT(fs, 700), col: pal.text, al: "left", n, af, term });
      if (o.due > 0 && s > 1.2) { const bx = x + r * 0.75, by = y - r * 0.9; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(bx, by, 6.5, 0, TAU); ctx.fillStyle = pal.text; ctx.fill(); ctx.fillStyle = pal.bg; ctx.font = FONT(9, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(o.due), bx, by + 0.5); }
    } else if (n.kids.length > 1) { /* Abzweig */
      const r = 3.4 * (0.6 + 0.7 * Math.min(s, 1.3)) + (hov ? 1.5 : 0);
      drawStationDot(n, x, y, r, a, null);
      if (sel) { ctx.beginPath(); ctx.arc(x, y, r + 5, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = pal.text; ctx.stroke(); }
      if (mvl > 0.02) cands.push({ pr: onR ? 62 : 30, x: x, y: y - r - 8, t: D.moveLabel(n), font: FONT(10, onR ? 800 : 600), col: onR ? pal.text : pal.dim, al: "center", n, af: mvl });
    } else if (kx > 0.02 || hov || sel || onR) { /* Haltestellen-Strich */
      const h = (3.4 + 2.4 * Math.min(s, 1.6)) * (hov ? 1.5 : 1);
      ctx.globalAlpha = a * Math.max(kx, hov || sel || onR ? 1 : 0); ctx.strokeStyle = pal.ring ? pal.text : "#ffffff"; ctx.lineWidth = pal.ring ? 2.4 : 2; ctx.lineCap = "butt";
      ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h); ctx.stroke(); ctx.lineCap = "round";
      if (sel) { ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = pal.text; ctx.globalAlpha = a; ctx.stroke(); }
      if (mvl > 0.02) cands.push({ pr: onR ? 60 : 10, x: x, y: y - h - 7, t: D.moveLabel(n), font: FONT(10, onR ? 800 : 600), col: onR ? pal.text : pal.dim, al: "center", n, af: mvl });
    }
  }
  ctx.globalAlpha = 1;
  /* Beschriftungen mit Kollisionsprüfung */
  cands.sort((a, b) => b.pr - a.pr);
  const placed = hl.map((h) => h.rect);
  ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  for (const c of cands) {
    const w = tw(c.t, c.font) + (c.eco ? tw(c.eco, FONT(10, 500)) : 0), h = 13;
    const x0 = c.al === "center" ? c.x - w / 2 : c.x, y0 = c.y - h / 2;
    if (x0 + w < 0 || x0 > W || c.y < RULER || c.y > H) continue;
    let hit = false;
    for (const p of placed) if (x0 < p[2] + 3 && x0 + w > p[0] - 3 && y0 < p[3] + 1 && y0 + h > p[1] - 1) { hit = true; break; }
    if (hit) continue;
    placed.push([x0, y0, x0 + w, y0 + h]);
    const a = nodeAlpha(c.n) * (c.af ?? 1);
    ctx.globalAlpha = a; ctx.textAlign = "left"; ctx.font = c.font;
    ctx.lineWidth = 4; ctx.strokeStyle = pal.bg; ctx.strokeText(c.t, x0, c.y);
    ctx.fillStyle = c.col; ctx.fillText(c.t, x0, c.y);
    if (c.eco) { const w1 = tw(c.t, c.font); ctx.font = FONT(10, 500); ctx.fillStyle = pal.dim; ctx.fillText(c.eco, x0 + w1, c.y); }
  }
  ctx.globalAlpha = 1;
}

function headLayout() {
  const s = sc(), out = [];
  FAMS.forEach((f, i) => {
    const n = famStart[i]; if (!n) return;
    const x = X(n.x) - 6, y = Y(n.y) - 17;
    if (x > W + 50 || y < RULER - 10 || y > H + 20) return;
    const fs = s < 0.7 ? 13 : 15, w1 = tw(f.name, FONTD(fs)), sub = f.short + " · " + famStat[i].n, w2 = tw(sub, FONT(10, 500));
    const rect = [x - 2, y - 10, x + 24 + w1 + 10 + w2 + 2, y + 10];
    if (out.some((o) => rect[0] < o.rect[2] && rect[2] > o.rect[0] && rect[1] < o.rect[3] && rect[3] > o.rect[1])) return;
    out.push({ i, f, x, y, fs, sub, w1, w: 24 + w1 + 10 + w2, rect });
  });
  return out;
}
function drawHeadings(hl) {
  for (const h of hl) {
    const { i, f, x, y } = h;
    let a = 1;
    if (S.iso !== null && S.iso !== i) a *= 0.15; else if (S.hoverLine !== null && S.hoverLine !== i && S.iso === null) a *= 0.35;
    if (S.filter !== "all") { const has = nodes.some((m) => m.lines.length === 1 && m.lines[0] === i && m.match[S.filter]); if (!has) a *= 0.2; }
    if (S.dim > 0.01 && !(S.route && S.route.L === i)) a *= 1 - 0.6 * S.dim;
    ctx.globalAlpha = a;
    const col = famCol[i];
    ctx.beginPath(); ctx.arc(x + 9, y, 9, 0, TAU); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = famOn[i]; ctx.font = FONT(11, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(i + 1), x + 9, y + 0.5);
    ctx.textAlign = "left"; ctx.font = FONTD(h.fs); ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.strokeStyle = pal.bg;
    ctx.strokeText(f.name, x + 24, y); ctx.fillStyle = pal.text; ctx.fillText(f.name, x + 24, y);
    ctx.font = FONT(10, 500); ctx.strokeText(h.sub, x + 34 + h.w1, y + 1); ctx.fillStyle = pal.dim; ctx.fillText(h.sub, x + 34 + h.w1, y + 1);
  }
  ctx.globalAlpha = 1;
}
function drawRuler() {
  ctx.fillStyle = pal.line; ctx.globalAlpha = 0.55;
  for (let p = 0; p <= 16; p++) { const x = X(xs[p]); if (x < 64 || x > W - 8) continue; ctx.fillRect(Math.round(x), RULER, 1, H); }
  ctx.globalAlpha = 1;
}
function draw(t) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  drawRuler();
  drawTracks();
  const hl = headLayout();
  drawStations(t, hl);
  drawHeadings(hl);
  drawRulerOverlay();
}
function drawRulerOverlay() { /* Ruler bleibt über Gleisen */
  ctx.globalAlpha = 1; ctx.fillStyle = pal.panel; ctx.fillRect(0, 0, W, RULER); ctx.fillStyle = pal.line2; ctx.fillRect(0, RULER - 1, W, 1);
  ctx.textBaseline = "middle"; ctx.font = FONT(9.5, 600); ctx.textAlign = "left"; ctx.fillStyle = pal.dim; ctx.fillText("HALBZUG", 10, RULER / 2);
  const selPly = S.sel.ply;
  for (let p = 0; p <= 16; p++) {
    const x = X(xs[p]); if (x < 64 || x > W - 8) continue;
    const on = p === selPly && S.sel !== root;
    ctx.textAlign = "center"; ctx.fillStyle = on ? famCol[S.sel.lines[0]] : pal.dim; ctx.font = FONT(10, on ? 800 : 600);
    ctx.fillText(p === 0 ? "S" : String(p), x, RULER / 2 + 0.5);
  }
}

/* ---------- Hit-Test, Zeiger ---------- */
function hitNode(mx, my) {
  const s = sc(); let best = null, bd = 1e9;
  for (const n of nodes) {
    if (!n.match[S.filter]) continue;
    if (S.iso !== null && !n.lines.includes(S.iso)) continue;
    const vis = named(n) || n.kids.length !== 1 || n.lines.length > 1 || s >= 0.8;
    if (!vis) continue;
    const x = X(n.x), y = Y(n.y), y2 = Y(n.y + (n.lines.length - 1) * TW);
    const dy = my < y ? y - my : my > y2 ? my - y2 : 0, d = Math.hypot(mx - x, dy);
    const lim = named(n) ? rsOf(n, s) + 6 : n.lines.length > 1 ? 11 : 8;
    if (d < lim && d < bd) { bd = d; best = n; }
  }
  return best;
}
const pts = new Map(); let drag = null, pinch = null;
const rel = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener("pointerdown", (e) => {
  touched = true;
  cv.setPointerCapture(e.pointerId); const p = rel(e); pts.set(e.pointerId, p);
  if (pts.size === 1) drag = { x: p[0], y: p[1], moved: 0 };
  else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag = null; }
  hideTip();
});
cv.addEventListener("pointermove", (e) => {
  const p = rel(e); S.mouse = p;
  if (pts.has(e.pointerId)) pts.set(e.pointerId, p);
  if (pts.size === 2 && pinch) {
    const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch); pinch = d; S.follow = false; return;
  }
  if (drag && pts.size === 1) {
    const dx = p[0] - drag.x, dy = p[1] - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 4) {
      cv.classList.add("drag"); const s = Math.exp(tgt.ls);
      tgt.cx -= dx / s; tgt.cy -= dy / s; clampTgt(); cam.cx = tgt.cx; cam.cy = tgt.cy; vel.cx = vel.cy = 0; S.follow = false; hideTip();
    }
    drag.x = p[0]; drag.y = p[1]; return;
  }
  if (!pts.size) updateHover(p);
});
function updateHover(p) {
  const n = hitNode(p[0], p[1]);
  if (n !== S.hover) { S.hover = n; cv.classList.toggle("hit", !!n); }
  if (n) showTip(n, p[0], p[1]); else hideTip();
}
const endPtr = (e) => {
  const was = drag; pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
  if (!pts.size) {
    cv.classList.remove("drag");
    if (was && was.moved <= 4 && e.type === "pointerup") { const p = rel(e); const n = hitNode(p[0], p[1]); if (n) travelTo(n); else if (S.sel !== root) deselect(); }
    drag = null;
  }
};
cv.addEventListener("pointerup", endPtr); cv.addEventListener("pointercancel", endPtr);
cv.addEventListener("pointerleave", () => { if (!pts.size) { S.hover = null; hideTip(); cv.classList.remove("hit"); } });
cv.addEventListener("wheel", (e) => {
  touched = true; e.preventDefault(); const p = rel(e); const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
  zoomAt(p[0], p[1], Math.exp(-dy * 0.0021)); S.follow = false; hideTip();
}, { passive: false });
cv.addEventListener("dblclick", (e) => { const p = rel(e); if (hitNode(p[0], p[1])) return; fitTarget(); S.follow = false; });
$("#zin").onclick = () => zoomAt(W / 2, cy0(), 1.45);
$("#zout").onclick = () => zoomAt(W / 2, cy0(), 1 / 1.45);
$("#zfit").onclick = () => fitTarget();

/* ---------- Suche (Fahrplanauskunft) ---------- */
const sbox = $("#search"), sq = $("#sq"), sres = $("#sres");
let sItems = [], sSel = 0;
function sRender() {
  const q = sq.value.trim();
  let list, cap = "";
  if (q) list = D.search(q).slice(0, 9);
  else { const due = OPS.filter((o) => o.due > 0).sort((a, b) => b.due - a.due).slice(0, 4); const pop = OPS.slice().sort((a, b) => b.games - a.games).filter((o) => !due.includes(o)).slice(0, 4); list = [...due, ...pop]; cap = "due"; }
  sItems = list; sSel = clamp(sSel, 0, Math.max(0, list.length - 1));
  sres.innerHTML = (cap ? `<li class="cap">Fällig, dann beliebt</li>` : "") + (list.length ? list.map((o, i) => `<li role="option" data-i="${i}" class="${i === sSel ? "sel" : ""}" style="--c:${famCol[famOf(o)]}"><span class="bd" style="--c:${famCol[famOf(o)]};--on:${famOn[famOf(o)]}">${famOf(o) + 1}</span><span><b>${esc(o.name)}</b><small>${esc(D.pgn(o.moves))}</small></span><em>${esc(o.eco)}${o.due ? " · " + o.due + " fällig" : ""}</em></li>`).join("") : `<li class="cap">Keine Verbindung gefunden.</li>`);
}
function sOpen() { sbox.hidden = false; sq.value = ""; sSel = 0; sRender(); sq.focus(); hideTip(); }
function sClose() { sbox.hidden = true; cv.focus({ preventScroll: true }); }
function sGo(i) { const o = sItems[i]; if (!o) return; const n = byOp.get(o.id); sClose(); setIso(null); S.hoverLine = null; if (n) { travelTo(n); } }
sq.addEventListener("input", () => { sSel = 0; sRender(); });
sq.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sSel = Math.min(sItems.length - 1, sSel + 1); sRender(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sSel = Math.max(0, sSel - 1); sRender(); }
  else if (e.key === "Enter") { e.preventDefault(); sGo(sSel); }
  else if (e.key === "Escape") { e.stopPropagation(); sClose(); }
});
sres.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) sGo(+li.dataset.i); });
sres.addEventListener("pointermove", (e) => { const li = e.target.closest("li[data-i]"); if (li && +li.dataset.i !== sSel) { sSel = +li.dataset.i; sres.querySelectorAll("li").forEach((x) => x.classList.toggle("sel", x === li)); } });
sbox.addEventListener("pointerdown", (e) => { if (e.target === sbox) sClose(); });
$("#sbtn").onclick = sOpen;
window.addEventListener("keydown", (e) => {
  const tg = e.target && e.target.tagName; const typing = tg === "INPUT" || tg === "TEXTAREA";
  if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); sOpen(); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); sOpen(); }
  else if (e.key === "+" || e.key === "=") zoomAt(W / 2, cy0(), 1.3);
  else if (e.key === "-" || e.key === "_") zoomAt(W / 2, cy0(), 1 / 1.3);
  else if (e.key === "0") fitTarget();
});

/* ---------- Schleife ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; S.t += dt;
  if (reduce) snap(); else stepCam(dt);
  S.dim += (S.dimT - S.dim) * Math.min(1, dt * 5);
  if (S.trav) {
    const T = S.trav, R = S.route, u = clamp((S.t - T.t0) / T.dur, 0, 1);
    T.d = T.from + (T.to - T.from) * ease(u);
    while (T.next < R.chain.length && T.d >= R.md[T.next] - 0.01) { arrive(R.chain[T.next]); T.next++; }
    if (S.follow && !reduce) { const p = pointAt(R, T.d); tgt.cx = p[0] + 30; tgt.cy = p[1]; clampTgt(); }
    if (u >= 1) finishTravel();
  }
  draw(S.t);
  requestAnimationFrame(frame);
}

/* ---------- Start ---------- */
function applyTheme() {
  readTheme(); wcache.clear();
  document.querySelectorAll(".ln").forEach((b) => { const i = +b.dataset.l; b.style.setProperty("--c", famCol[i]); b.style.setProperty("--on", famOn[i]); });
  if (S.route || S.sel !== root) { renderPanel(S.trav ? S.pos : S.sel, !!S.trav); if (S.route) setStatus(S.route, S.pos, !S.trav); } else renderPanel(root, false);
}
buildLegend();
window.addEventListener("labtheme", applyTheme);
document.fonts && document.fonts.ready.then(() => wcache.clear());
renderPanel(root, false); setStatus(null);
requestAnimationFrame(frame);
setTimeout(() => $("#hint").classList.add("gone"), 9000);
/* Testzugriff (Prototyp) */
window.__r4b = { nodes, byOp, travelTo, w2s: (n) => [X(n.x), Y(n.y)], nodeByName: (nm) => nameNode(nm), cam, tgt, OPS, setIso, S };
/* Vorführung: zu Beginn eine Fahrt, damit das Konzept sofort sichtbar ist */
const demo = new URLSearchParams(location.search).get("demo");
if (demo !== "0") setTimeout(() => { if (S.sel === root && !drag) { const n = nameNode("Sicilian: Najdorf"); if (n) travelTo(n); } }, 900);

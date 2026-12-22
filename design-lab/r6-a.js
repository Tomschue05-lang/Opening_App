import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";
import { Chess } from "./lib/chess.js";

const root = D.buildTree();
const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const NW = 252, NH = 88, COL = 352, ROW = 112;
const HERO_COL = ["--a1", "--a2", "--a3", "--a4", "--a6"];

/* ---------- Filter ---------- */
const FILTERS = { all: ["Alle", () => true], white: ["Weiß", (o) => o.side === "white"], black: ["Schwarz", (o) => o.side === "black"], due: ["Fällig", (o) => o.due > 0], fresh: ["Neu", (o) => o.mastery < 0.05] };
let filter = "all";
const cnt = (n) => n.all.filter(FILTERS[filter][1]).length;
const mastery = (n) => { const a = n.all.filter(FILTERS[filter][1]); return a.length ? a.reduce((s, o) => s + o.mastery, 0) / a.length : 0; };
const dueOf = (n) => n.all.filter(FILTERS[filter][1]).reduce((s, o) => s + o.due, 0);

/* ---------- Zustand ---------- */
let path = [];            // Knoten ab 1. Zug
let hi = -1;              // markiertes Kind (Tastatur/Hover)
let expanded = new Set(); // Knoten, deren Kinder komplett gezeigt werden
let held = false;         // Kameraflug: ausgezoomt halten
const sel = () => (path.length ? path[path.length - 1] : root);
const kidsOf = (n) => n.kids.filter((k) => cnt(k) > 0);
/* Linien-Kompression: Züge ohne Abzweigung und ohne Opening-Ende werden zu EINEM Knoten (Kette) */
function chainFrom(k) { const c = [k]; let n = k; for (;;) { const ks = kidsOf(n); if (ks.length !== 1 || n.here.length) break; n = ks[0]; c.push(n); } return c; }
const kidChains = (n) => kidsOf(n).map(chainFrom);
function groupsOf(trail) { const g = []; let cur = []; trail.forEach((n, i) => { cur.push(n); if (i === trail.length - 1 || kidsOf(n).length !== 1 || n.here.length) { g.push(cur); cur = []; } }); return g; }
const ncol = () => groupsOf(path).length;

/* ---------- Layout ---------- */
function layout() {
  const vis = new Map(), gs = groupsOf(path);
  gs.forEach((grp, d) => {
    const parent = d === 0 ? root : gs[d - 1][gs[d - 1].length - 1];
    const sibs = kidChains(parent), idx = sibs.findIndex((c) => c[0] === grp[0]);
    const lo = Math.max(0, Math.min(idx - 3, sibs.length - 7)), hi2 = Math.min(sibs.length, lo + 7);
    sibs.slice(lo, hi2).forEach((c0, j) => {
      const chain = lo + j === idx ? grp : c0, end = chain[chain.length - 1];
      vis.set(end.id, { n: end, chain, x: d * COL, y: (lo + j - idx) * ROW, kind: lo + j === idx ? "spine" : "sib", parent: d === 0 ? "start" : gs[d - 1][gs[d - 1].length - 1].id });
    });
  });
  const s = sel(), kids = kidChains(s), col = gs.length;
  const show = expanded.has(s.id) ? Math.min(kids.length, 14) : Math.min(kids.length, 7);
  kids.slice(0, show).forEach((chain, j) => { const end = chain[chain.length - 1]; vis.set(end.id, { n: end, chain, x: col * COL, y: (j - (show - 1) / 2) * ROW, kind: "child", parent: s.id === "" ? "start" : s.id, idx: j }); });
  if (kids.length > show) vis.set("more:" + s.id, { n: s, more: kids.length - show, x: col * COL, y: ((show) - (show - 1) / 2) * ROW, kind: "more", parent: s.id === "" ? "start" : s.id });
  return vis;
}

/* ---------- Federn ---------- */
class Sp { constructor(v = 0, k = 150, z = 0.55) { this.x = v; this.t = v; this.v = 0; this.k = k; this.z = z; }
  step(dt) { const c = 2 * this.z * Math.sqrt(this.k); const a = this.k * (this.t - this.x) - c * this.v; this.v += a * dt; this.x += this.v * dt; } }

const board = new Board($("#bd"));
const nodesEl = $("#nodes"), edgesEl = $("#edges"), cam = $("#cam");
const W = { map: new Map(), edges: new Map(), cx: new Sp(0, 90, .8), cy: new Sp(0, 90, .8), cs: new Sp(1, 80, .72) };
let vw = innerWidth, vh = innerHeight, mode = "hero";
const startNode = document.createElementNS(NS, "g");
startNode.setAttribute("class", "start"); startNode.innerHTML = `<circle r="22"/><text y="4">START</text>`;
nodesEl.appendChild(startNode);
startNode.addEventListener("click", () => backToHero());
const startPos = { x: new Sp(-COL, 120, .7), y: new Sp(0, 120, .7) };

function mk(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

function makeNode(rec) {
  const g = mk("g", { class: "node" }); const n = rec.n;
  if (rec.kind === "more") {
    g.classList.add("more");
    mk("rect", { class: "hard", x: -NW / 2 + 5, y: -NH / 2 + 5, width: NW, height: NH }, g);
    mk("rect", { class: "body", x: -NW / 2, y: -NH / 2, width: NW, height: NH }, g);
    const t = mk("text", { class: "san", x: 0, y: 9, "text-anchor": "middle" }, g); t.textContent = "+" + rec.more + " weitere";
    g.addEventListener("click", () => { expanded.add(n.id); refresh(); });
    return g;
  }
  const c = D.moveLabel(rec.chain[0]), numPart = c.match(/^\d+[.…]+/)[0], san = c.slice(numPart.length);
  mk("rect", { class: "hard", x: -NW / 2 + 5, y: -NH / 2 + 5, width: NW, height: NH }, g);
  mk("rect", { class: "body", x: -NW / 2, y: -NH / 2, width: NW, height: NH }, g);
  mk("path", { class: "brk", d: `M${-NW / 2 - 4} ${-NH / 2 + 14}V${-NH / 2 - 4}H${-NW / 2 + 14}M${NW / 2 + 4} ${NH / 2 - 14}V${NH / 2 + 4}H${NW / 2 - 14}` }, g);
  const a = mk("text", { class: "num", x: -NW / 2 + 14, y: -10 }, g); g._num = mk("text", { class: "chn", x: -NW / 2, y: -NH / 2 - 9 }, g);
  const b = mk("text", { class: "san", x: -NW / 2 + 14 + numPart.length * 7.4 + 6, y: 12 }, g); b.textContent = san;
  const nm = n.here[0] ? n.here[0].name : null;
  const s = mk("text", { class: "sub", x: -NW / 2 + 14, y: 26 }, g); g._sub = s;
  mk("rect", { class: "mb", x: -NW / 2 + 14, y: NH / 2 - 8, width: NW - 28, height: 3 }, g);
  g._mf = mk("rect", { class: "mf", x: -NW / 2 + 14, y: NH / 2 - 8, width: 0, height: 3 }, g);
  g._gm = mk("text", { class: "gm", x: NW / 2 - 14, y: -8 }, g);
  g._due = mk("g", { class: "due" }, g); mk("circle", { cx: NW / 2 - 10, cy: -NH / 2, r: 11 }, g._due); g._dt = mk("text", { x: NW / 2 - 10, y: -NH / 2 + 3.5 }, g._due);
  g._nm = nm;
  g.addEventListener("click", () => choose(rec.n, rec.kind));
  g.addEventListener("pointerenter", () => { if (rec.kind === "child") { hi = rec.idx; paintHi(); renderDock(); } });
  return g;
}
function paintNode(g, rec) {
  if (rec.kind === "more") return;
  const n = rec.n, c = cnt(n);
  const L = rec.chain.length - 1; g._num.textContent = L ? "+" + L + (L === 1 ? " Zug" : " Züge") : "";
  let sub = (L ? rec.chain.slice(1).map((x) => x.san).join(" ") + " · " : "") + (g._nm ? g._nm + " · " : "") + (c + (c === 1 ? " Opening" : " Openings"));
  g._sub.textContent = sub.length > 38 ? sub.slice(0, 37) + "…" : sub;
  g._mf.setAttribute("width", (NW - 28) * mastery(n));
  g._gm.textContent = D.fmt(n.games);
  const d = dueOf(n); g._due.style.display = d ? "" : "none"; g._dt.textContent = d > 9 ? "9+" : d;
}

function sync() {
  const vis = layout();
  // entfernen
  for (const [id, w] of W.map) if (!vis.has(id)) { w.dead = true; w.sx.t = w.px.x; w.sy.t = w.py.x; w.ss.t = 0; }
  for (const [id, rec] of vis) {
    let w = W.map.get(id);
    if (w && w.dead) { w.dead = false; }
    if (!w) {
      const par = rec.parent === "start" ? { x: startPos.x, y: startPos.y } : (W.map.get(rec.parent) ? { x: W.map.get(rec.parent).sx, y: W.map.get(rec.parent).sy } : null);
      const x0 = par ? par.x.x : rec.x, y0 = par ? par.y.x : rec.y;
      w = { id, g: makeNode(rec), sx: new Sp(x0, 120, .5), sy: new Sp(y0, 120, .5), ss: new Sp(0, 170, .46), delay: 0, rec };
      w.px = w.sx; w.py = w.sy;
      nodesEl.appendChild(w.g); W.map.set(id, w);
      w.ribbon = mk("path", { class: "ribbon" }, edgesEl); const e = mk("path", { class: "edge" }, edgesEl); const sp = mk("circle", { class: "spark", r: 3.2 }, edgesEl); w.edge = e; w.spark = sp;
      w.delay = (rec.idx || 0) * 0.045;
    }
    w.rec = rec; paintNode(w.g, rec);
    { const f0 = rec.chain ? rec.chain[0] : rec.n, sibs = f0.parent ? kidsOf(f0.parent) : []; const tot = sibs.reduce((s, k) => s + k.games, 0) || 1; w.share = rec.kind === "more" ? .03 : f0.games / tot; }
    const sel1 = rec.kind === "spine" && rec.n === sel();
    w.g.classList.toggle("sel", sel1); w.g.classList.toggle("sib", rec.kind === "sib");
    const target = { x: rec.x, y: rec.y, s: rec.kind === "sib" ? 0.82 : rec.kind === "child" ? 0.96 : sel1 ? 1.08 : 0.94 };
    const go = () => { w.sx.t = target.x; w.sy.t = target.y; w.ss.t = target.s; };
    if (w.delay > 0) { const d = w.delay; w.delay = 0; setTimeout(go, d * 1000); } else go();
    w.edge.setAttribute("class", "edge " + (rec.kind === "spine" ? "spine" : rec.kind === "sib" ? "sib" : rec.kind === "child" || rec.kind === "more" ? "child" : ""));
    w.spark.style.display = rec.kind === "sib" ? "none" : "";
    w.sparkOff = Math.random();
  }
  const st = sel();
  startPos.x.t = -COL * 1 + 0; startPos.y.t = 0;
  if (path.length) { const first = vis.get(path[0].id); startPos.y.t = 0; }
  paintHi();
  computeCamera(vis);
}
function computeCamera(vis) {
  let minY = 0, maxY = 0;
  for (const r of vis.values()) { if (r.x >= (ncol() - 1) * COL) { minY = Math.min(minY, r.y); maxY = Math.max(maxY, r.y); } }
  const ext = (maxY - minY) + NH + 110;
  const availW = vw - (vw < 900 ? 0 : Math.min(420, vw * 0.34)), availH = vh - 90 - (vw < 900 && path.length ? vh * 0.4 : 0);
  let s = Math.min(1.0, availH / ext, availW / (COL * 2.6));
  s = Math.max(0.55, s);
  W.cs.t = held ? 0.3 : s;
  const hasKids = kidsOf(sel()).length > 0, cxw = Math.max(0, ncol() - 1) * COL + (hasKids ? COL * 0.52 : 0);
  W.cx.t = availW * (hasKids ? 0.64 : 0.6) - cxw * s; W.cy.t = 52 + availH * 0.5 - ((minY + maxY) / 2) * s * 0.85;
  if (held) { W.cx.t = availW * 0.5 - cxw * 0.3; }
}
function paintHi() {
  for (const w of W.map.values()) { const on = w.rec.kind === "child" && w.rec.idx === hi; w.g.classList.toggle("hi", on); w.edge.classList.toggle("hi", on); }
}

/* ---------- Auswahl ---------- */
function choose(n, kind) {
  if (kind === "spine" && n === sel()) return;
  const trail = []; for (let x = n; x && x.san; x = x.parent) trail.unshift(x);
  setPath(trail);
}
function setPath(trail, flip = true) {
  const old = sel(); path = trail; hi = -1;
  sync(); renderDock(); renderCrumbs(); if (flip) flipBoard();
  mode = path.length ? "tree" : "hero";
}
function refresh() { sync(); }

/* ---------- Dock / Brett ---------- */
function bestName(n) { for (let x = n; x; x = x.parent) if (x.here && x.here.length) return x.here[0]; return null; }
function renderDock() {
  const n = sel(); const dock = $("#dock"); if (!path.length) { dock.classList.remove("on"); return; }
  const kids = kidChains(n), arrows = [];
  const total = kids.reduce((s, k) => s + k[0].games, 0) || 1;
  kids.slice(0, 5).forEach((k, i) => arrows.push({ from: k[0].from, to: k[0].to, color: i === hi ? "var(--a2)" : "var(--a1)", w: i === hi ? 20 : 8 + 12 * (k[0].games / total), o: i === hi ? 1 : 0.55 }));
  const hk = hi >= 0 && kids[hi] ? kids[hi][0] : null;
  board.setMoves(n.path); board.setArrows(hk ? [{ from: hk.from, to: hk.to, color: "var(--a2)", w: 20 }] : arrows);
  const o = bestName(n), here = n.here[0];
  const p = n.pct;
  const c = cnt(n), d = dueOf(n);
  $("#info").innerHTML =
    `<h2>${here ? here.name : o ? o.name : "Freie Stellung"}</h2>` +
    `<div class="meta"><b>${D.pgn(n.path.slice(0, n.path.length))}</b><br>${here ? "ECO " + here.eco + " · " : ""}${c} ${c === 1 ? "Opening" : "Openings"} darunter · ${D.fmt(n.games)} Partien${d ? ` · <span style="color:var(--a5)">${d} fällig</span>` : ""}</div>` +
    `<div class="wdb"><i style="width:${p.w}%"></i><i style="width:${p.d}%"></i><i style="width:${p.b}%"></i></div><div class="wdl"><span>Weiß ${p.w}%</span><span>Remis ${p.d}%</span><span>Schwarz ${p.b}%</span></div>` +
    `<div class="meta">Lernstand <b>${Math.round(mastery(n) * 100)}%</b>${hk ? ` · Vorschau <b>${D.moveLabel(hk)}</b>` : ""}</div>` +
    `<div class="acts"><button class="btn p">Üben</button><button class="btn">Wiederholen</button><button class="btn">Ansehen</button></div>`;
  dock.classList.add("on");
  const pb = $("#info .btn.p"); if (pb) pb.onclick = startTrain;
}
function flipBoard() {
  const n = sel(); const w = W.map.get(n.id); const bd = $("#bd"); if (!w) return;
  requestAnimationFrame(() => {
    const r = w.g.getBoundingClientRect(), b = bd.getBoundingClientRect();
    if (!b.width) return;
    const dx = r.left + r.width / 2 - (b.left + b.width / 2), dy = r.top + r.height / 2 - (b.top + b.height / 2), sc = Math.max(0.12, r.width / b.width);
    bd.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: 0.2, filter: "blur(4px)" }, { transform: "none", opacity: 1, filter: "none" }], { duration: 850, easing: "cubic-bezier(.2,1.25,.3,1)" });
  });
}
function renderCrumbs() {
  if (typeof drawMM === "function") { if (!mmN.length) buildMM(); drawMM(); }
  const c = $("#crumbs"); c.innerHTML = "";
  path.forEach((n, i) => { const b = document.createElement("button"); b.textContent = (i % 2 === 0 ? (i / 2 + 1) + "." : "") + n.san; b.onclick = () => setPath(path.slice(0, i + 1)); c.appendChild(b); });
  c.scrollLeft = 9999;
}
function renderChips() {
  const c = $("#chips"); c.innerHTML = "";
  for (const k in FILTERS) { const b = document.createElement("button"); b.className = "chip" + (k === filter ? " on" : ""); b.textContent = FILTERS[k][0]; b.onclick = () => { filter = k; renderChips(); fullRefresh(); }; c.appendChild(b); }
}
function fullRefresh() {
  buildMM();
  // Pfad auf gültige Knoten kürzen
  let ok = []; for (const n of path) { if (cnt(n) > 0) ok.push(n); else break; }
  path = ok; for (const w of W.map.values()) w.rec = w.rec;
  sync(); renderDock(); renderCrumbs(); renderHero();
  if (!path.length) backToHero(true);
}

/* ---------- Hero ---------- */
function renderHero() {
  const st = $("#stage"); st.innerHTML = "";
  const firsts = D.FIRST.map((f) => root.kids.find((k) => k.san === f.san)).filter(Boolean);
  const maxG = Math.max(...firsts.map((k) => k.games));
  firsts.forEach((k, i) => {
    const f = D.FIRST[i], c = cnt(k), col = `var(${HERO_COL[i]})`;
    const b = document.createElement("button"); b.className = "big"; b.disabled = !c; if (!c) b.style.opacity = ".2";
    b.style.setProperty("--c", col); b.style.setProperty("--d", (-i * 1.3) + "s"); b.style.setProperty("--sz", (1.6 + 4.6 * Math.sqrt(k.games / maxG)).toFixed(2)); b.style.setProperty("--p", mastery(k).toFixed(2));
    b.innerHTML = `<span class="n">1.</span><span class="m">${k.san}</span><span class="i">${f.name} · ${c} Openings · ${D.fmt(k.games)} Partien</span><span class="u"><i></i></span>`;
    b.addEventListener("click", () => enter(k, b));
    b.addEventListener("pointerenter", () => peek(k, b, col)); b.addEventListener("pointerleave", unpeek); b.addEventListener("focus", () => peek(k, b, col)); b.addEventListener("blur", unpeek);
    st.appendChild(b);
  });
  const due = root.all.filter(FILTERS[filter][1]).reduce((s, o) => s + o.due, 0);
  $("#foot").innerHTML = `<span><b>${cnt(root)}</b> Openings</span><span class="due"><b>${due}</b> fällig</span><span><b>${Math.round(mastery(root) * 100)}%</b> Lernstand</span><span>Tasten <b>1</b>–<b>5</b> · <b>⌘K</b> Suche</span>`;
}
function peek(k, b, col) {
  const p = $("#ghost");
  p.innerHTML = D.boardSVG(k.fen, { arrows: [{ from: k.from, to: k.to, color: col, w: 22 }], last: [k.from, k.to], coords: false }); p.classList.add("on");
}
function unpeek() { $("#ghost").classList.remove("on"); }
function enter(k, btn) {
  unpeek();
  const hero = $("#hero");
  if (btn) { const r = btn.getBoundingClientRect(); hero.style.transformOrigin = "0 0"; btn.style.transformOrigin = "50% 60%"; btn.classList.add("pick"); }
  hero.classList.add("zoom");
  W.cs.x = 2.8; W.cx.x -= 200; W.cy.x -= 40;
  setTimeout(() => { hero.classList.add("gone"); hero.classList.remove("zoom"); btn && btn.classList.remove("pick"); }, 700);
  $("#world").classList.add("on");
  mode = "tree";
  setPath([k]);
}
function backToHero(quiet) {
  path = []; hi = -1; sync(); renderDock(); renderCrumbs();
  const hero = $("#hero"); hero.classList.remove("gone"); $("#world").classList.remove("on"); $("#dock").classList.remove("on");
  mode = "hero"; for (const w of W.map.values()) { w.ss.t = 0; w.dead = true; }
}

/* ---------- Suche & Kameraflug ---------- */
const pal = $("#pal"), q = $("#q"), res = $("#res"); let results = [], ri = 0;
function openPal() { pal.classList.add("on"); q.value = ""; q.focus(); drawRes(); }
function closePal() { pal.classList.remove("on"); }
function drawRes() {
  results = D.search(q.value).filter(FILTERS[filter][1]).slice(0, 9); ri = Math.min(ri, Math.max(0, results.length - 1));
  res.innerHTML = results.length ? results.map((o, i) => `<div class="r${i === ri ? " on" : ""}" data-i="${i}"><b>${o.name}</b><em>${o.eco}</em><span>${D.pgn(o.moves.slice(0, 6))}${o.moves.length > 6 ? " …" : ""}</span></div>`).join("") : `<div class="ph">${q.value ? "Nichts gefunden." : "Tippe, um durch den Baum zu fliegen."}</div>`;
  res.querySelectorAll(".r").forEach((e) => { e.onclick = () => fly(results[+e.dataset.i]); e.onpointermove = () => { ri = +e.dataset.i; res.querySelectorAll(".r").forEach((x, j) => x.classList.toggle("on", j === ri)); }; });
}
function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function fly(o) {
  closePal();
  const trail = []; let n = root; for (const s of o.moves) { n = n.kids.find((c) => c.san === s); if (!n) break; trail.push(n); }
  if (!trail.length) return;
  if (mode === "hero") { enter(trail[0], null); await wait(350); }
  held = true; sync(); await wait(520);
  held = false; setPath(trail);
}
q.addEventListener("input", () => { ri = 0; drawRes(); });
q.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { ri = Math.min(results.length - 1, ri + 1); drawRes(); e.preventDefault(); }
  else if (e.key === "ArrowUp") { ri = Math.max(0, ri - 1); drawRes(); e.preventDefault(); }
  else if (e.key === "Enter" && results[ri]) fly(results[ri]);
  else if (e.key === "Escape") closePal();
  e.stopPropagation();
});
pal.addEventListener("pointerdown", (e) => { if (e.target === pal) closePal(); });
$("#sbtn").onclick = openPal; $("#brand").onclick = () => mode === "tree" && backToHero();

addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPal(); return; }
  if (pal.classList.contains("on") || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openPal(); return; }
  if (mode === "hero" && /^[1-5]$/.test(e.key)) { const b = $("#stage").children[+e.key - 1]; b && !b.disabled && b.click(); return; }
  if (mode !== "tree") return;
  const kids = kidChains(sel());
  if (e.key === "ArrowDown") { hi = Math.min(kids.length - 1, hi + 1); paintHi(); renderDock(); e.preventDefault(); }
  else if (e.key === "ArrowUp") { hi = hi < 0 ? 0 : Math.max(0, hi - 1); paintHi(); renderDock(); e.preventDefault(); }
  else if ((e.key === "Enter" || e.key === " ") && hi >= 0 && kids[hi]) { choose(kids[hi][kids[hi].length - 1], "child"); e.preventDefault(); }
  else if (e.key.toLowerCase() === "p" && path.length) { startTrain(); e.preventDefault(); }
  else if (e.key === "Backspace") { path.length > 1 ? setPath(path.slice(0, -1)) : backToHero(); e.preventDefault(); }
});

/* ---------- Minimap: der ganze Baum auf einen Blick ---------- */
const mmc = $("#mm"), mx = mmc.getContext("2d"); let mmN = [], mmMaxPly = 1, mmRows = 1, mmHover = null;
function buildMM() {
  mmN = []; let row = 0; mmMaxPly = 1;
  (function dfs(n) { const ks = kidsOf(n); let y; if (!ks.length) y = row++; else { const ys = ks.map(dfs); y = (ys[0] + ys[ys.length - 1]) / 2; } if (n.san) { mmN.push({ n, y }); mmMaxPly = Math.max(mmMaxPly, n.ply); } return y; })(root);
  mmRows = Math.max(1, row);
}
const mmPos = (o) => { const W = mmc.clientWidth, H = mmc.clientHeight; return [10 + (o.n.ply - 1) / Math.max(1, mmMaxPly - 1) * (W - 20), 10 + o.y / Math.max(1, mmRows - 1) * (H - 20)]; };
function drawMM() {
  const dpr = Math.min(2, devicePixelRatio || 1), W = mmc.clientWidth, H = mmc.clientHeight; if (!W) return;
  if (mmc.width !== W * dpr) { mmc.width = W * dpr; mmc.height = H * dpr; }
  mx.setTransform(dpr, 0, 0, dpr, 0, 0); mx.clearRect(0, 0, W, H);
  const line = D.css("--line2"), a1 = D.css("--a1"), a2 = D.css("--a2"), a4 = D.css("--a4"), dim = D.css("--faint");
  const onPath = new Set(path.map((n) => n.id)); const byId = new Map(mmN.map((o) => [o.n.id, o]));
  mx.lineWidth = 1; mx.strokeStyle = line; mx.globalAlpha = 0.7; mx.beginPath();
  for (const o of mmN) { const p = o.n.parent && byId.get(o.n.parent.id); const [x, y] = mmPos(o); if (p) { const [px, py] = mmPos(p); mx.moveTo(px, py); mx.lineTo(x, y); } else { mx.moveTo(4, y); mx.lineTo(x, y); } }
  mx.stroke(); mx.globalAlpha = 1;
  for (const o of mmN) { const [x, y] = mmPos(o); const m = mastery(o.n); mx.fillStyle = onPath.has(o.n.id) ? a1 : m > 0.45 ? a4 : dim; mx.globalAlpha = onPath.has(o.n.id) ? 1 : 0.75; mx.fillRect(x - 1.5, y - 1.5, 3, 3); }
  mx.globalAlpha = 1; mx.strokeStyle = a1; mx.lineWidth = 2; mx.shadowColor = a1; mx.shadowBlur = 8 * (+D.css("--glow") || 0); mx.beginPath();
  path.forEach((n, i) => { const o = byId.get(n.id); if (!o) return; const [x, y] = mmPos(o); i ? mx.lineTo(x, y) : mx.moveTo(x, y); }); mx.stroke(); mx.shadowBlur = 0;
  const s = sel(), so = byId.get(s.id); if (so) { const [x, y] = mmPos(so); mx.fillStyle = a2; mx.beginPath(); mx.arc(x, y, 4.5, 0, 7); mx.fill(); }
  if (mmHover) { const [x, y] = mmPos(mmHover); mx.strokeStyle = a2; mx.lineWidth = 1.5; mx.strokeRect(x - 5, y - 5, 10, 10); mx.fillStyle = D.css("--text"); mx.font = "11px " + D.css("--font"); const t = mmHover.n.here[0] ? mmHover.n.here[0].name : D.pgn(mmHover.n.path.slice(-3)); mx.textAlign = x > W / 2 ? "right" : "left"; mx.fillText(t, x + (x > W / 2 ? -9 : 9), Math.max(14, y - 8)); }
}
function mmNear(e) { const r = mmc.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let best = null, bd = 14; for (const o of mmN) { const [x, y] = mmPos(o), d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = o; } } return best; }
mmc.addEventListener("pointermove", (e) => { mmHover = mmNear(e); drawMM(); });
mmc.addEventListener("pointerleave", () => { mmHover = null; drawMM(); });
mmc.addEventListener("click", (e) => { const o = mmNear(e); if (!o) return; const trail = []; for (let x = o.n; x && x.san; x = x.parent) trail.unshift(x); setPath(trail); });
addEventListener("labtheme", () => drawMM());

/* ---------- Training: aus dem Baum direkt ins Spielen ---------- */
let tb = null, TR = null;
function lineFor(n) { const l = [...n.path]; let x = n; while (kidsOf(x).length) { x = kidsOf(x)[0]; l.push(x.san); } return { moves: l, op: x.here[0] || bestName(n) }; }
function startTrain() {
  if (!path.length) return;
  const { moves, op } = lineFor(sel()); const side = op && op.side === "black" ? "b" : "w";
  TR = { line: moves, op, side, i: 0, fails: 0, errors: 0, streak: 0, best: 0, sel: null, expect: null, done: false, mine: moves.filter((_, k) => (k % 2 === 0) === (side === "w")).length };
  const from = $("#bd").getBoundingClientRect();
  $("#train").classList.add("on"); document.body.classList.add("training");
  tb = new Board($("#tr-board"), { flip: side === "b" });
  const to = $("#tr-board").getBoundingClientRect();
  $("#tr-board").animate([{ transform: `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px,${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width})`, opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 800, easing: "cubic-bezier(.2,1.2,.3,1)" });
  $("#tr-side").innerHTML = `<h2>${TR.op ? TR.op.name : "Linie"}</h2><div class="meta">${TR.op ? "ECO " + TR.op.eco + " · " : ""}Du spielst <b>${side === "w" ? "Weiß" : "Schwarz"}</b> · ${TR.mine} eigene Züge</div><div id="tr-msg"></div><div class="tr-acts"><button class="btn" id="tr-hint">Tipp <small>H</small></button></div><div class="tr-res" id="tr-res"></div>`;
  $("#tr-hint").onclick = hint; renderTrain(); setTimeout(trNext, 900);
}
function endTrain() { $("#train").classList.remove("on"); document.body.classList.remove("training"); TR = null; }
function renderTrain() {
  $("#tr-fill").style.width = (TR.i / TR.line.length * 100) + "%";
  $("#tr-streak").textContent = TR.streak > 1 ? "Serie ×" + TR.streak : "";
  const rows = []; for (let k = 0; k < TR.line.length; k += 2) { const cell = (m) => { const idx = m; if (idx >= TR.line.length) return "<span></span>"; const mine = (idx % 2 === 0) === (TR.side === "w"); const cls = idx < TR.i ? "done" : idx === TR.i && TR.expect ? "cur" : ""; return `<span class="${cls}">${idx < TR.i ? TR.line[idx] : mine ? (idx === TR.i ? "?" : "··") : (idx === TR.i ? "…" : "··")}</span>`; }; rows.push(`<div class="row"><span class="num">${k / 2 + 1}.</span>${cell(k)}${cell(k + 1)}</div>`); }
  const cur = Math.floor(TR.i / 2), from = Math.max(0, cur - 5); $("#tr-moves").innerHTML = rows.slice(from, from + 12).join("");
}
function msg(t, cls = "") { const m = $("#tr-msg"); m.textContent = t; m.className = cls; }
function trNext() {
  if (!TR) return;
  if (TR.i >= TR.line.length) return finishTrain();
  const white = TR.i % 2 === 0;
  if ((white ? "w" : "b") === TR.side) { TR.expect = TR.line[TR.i]; TR.fails = 0; msg("Dein Zug."); renderTrain(); }
  else { TR.expect = null; setTimeout(() => { if (!TR) return; tb.setMoves(TR.line.slice(0, TR.i + 1)); TR.i++; renderTrain(); setTimeout(trNext, 600); }, 700); }
}
function hint() {
  if (!TR || !TR.expect) return; const m = tb.chess.moves({ verbose: true }).find((x) => x.san === TR.expect); if (!m) return;
  tb.setArrows([{ from: m.from, to: m.to, color: "var(--a3)", w: 22 }]); msg("Tipp: der gelbe Pfeil.");
}
$("#tr-board").addEventListener("click", (e) => {
  if (!TR || !TR.expect || TR.done) return;
  const r = $("#tr-board").getBoundingClientRect(); let f = Math.floor((e.clientX - r.left) / r.width * 8), rk = Math.floor((e.clientY - r.top) / r.height * 8);
  if (TR.side === "b") { f = 7 - f; rk = 7 - rk; } const sq = "abcdefgh"[f] + (8 - rk);
  const piece = tb.chess.get(sq);
  if (!TR.sel) { if (piece && piece.color === TR.side) { TR.sel = sq; tb.setLast([sq]); } return; }
  if (piece && piece.color === TR.side) { TR.sel = sq; tb.setLast([sq]); return; }
  const mv = tb.chess.moves({ verbose: true }).find((m) => m.from === TR.sel && m.to === sq);
  tb.setLast(null); TR.sel = null;
  if (!mv) return;
  if (mv.san === TR.expect) {
    tb.setArrows([]); tb.setMoves(TR.line.slice(0, TR.i + 1)); TR.i++; TR.streak++; TR.best = Math.max(TR.best, TR.streak);
    const b = $("#tr-board"); b.classList.add("good"); setTimeout(() => b.classList.remove("good"), 500); msg(TR.fails ? "Richtig." : "Richtig. " + (TR.op && TR.i === TR.line.length ? "" : ""), "ok"); TR.expect = null; renderTrain(); setTimeout(trNext, 500);
  } else {
    TR.errors++; TR.fails++; TR.streak = 0; const b = $("#tr-board"); b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 600);
    msg(TR.fails >= 2 ? "Noch nicht. Der Tipp zeigt den Zug." : "Das ist nicht der Repertoire-Zug. Nochmal.", "err"); if (TR.fails >= 2) hint(); renderTrain();
  }
});
function finishTrain() {
  TR.done = true; const acc = Math.max(0, Math.round((1 - TR.errors / Math.max(1, TR.mine)) * 100));
  $("#tr-fill").style.width = "100%"; msg("Linie geschafft.", "ok");
  const r = $("#tr-res"); r.innerHTML = `<div class="big2">${acc}%</div><div class="meta">Treffsicherheit · ${TR.errors} Fehler · beste Serie ×${TR.best}</div><div class="tr-acts"><button class="btn p" id="tr-again">Nochmal</button><button class="btn" id="tr-back">Zum Baum</button></div>`; r.classList.add("on");
  $("#tr-again").onclick = () => { endTrain(); startTrain(); }; $("#tr-back").onclick = endTrain;
}
$("#tr-x").onclick = endTrain;
addEventListener("keydown", (e) => { if (!TR) return; if (e.key === "Escape") endTrain(); else if (e.key.toLowerCase() === "h") hint(); });

/* ---------- App-Shell: Tabs, Wiederholen, Insights ---------- */
const TABS = [["op", "Openings"], ["rev", "Wiederholen"], ["perf", "Perfektionieren"], ["puz", "Puzzles"], ["maia", "Gegen Maia"], ["ins", "Insights"]];
const dueTotal = D.OPENINGS.reduce((s, o) => s + o.due, 0);
let tab = "op";
function renderTabs() {
  const t = $("#tabs"); t.innerHTML = "";
  TABS.forEach(([k, n]) => { const b = document.createElement("button"); const off = ["perf", "puz", "maia"].includes(k); b.className = (k === tab ? "on" : "") + (off ? " off" : ""); b.innerHTML = n + (k === "rev" && dueTotal ? `<span class="cnt">${dueTotal}</span>` : ""); if (off) b.title = "Im Prototyp nicht ausgebaut"; else b.onclick = () => setTab(k); t.appendChild(b); });
}
function setTab(k) {
  tab = k; renderTabs(); document.body.classList.toggle("shell-x", k !== "op");
  $("#v-rev").classList.toggle("on", k === "rev"); $("#v-ins").classList.toggle("on", k === "ins");
  if (k === "rev") renderRev(); if (k === "ins") renderIns();
}
function trainOpening(o) {
  const trail = []; let n = root; for (const s of o.moves) { n = n.kids.find((c) => c.san === s); if (!n) break; trail.push(n); }
  if (!trail.length) return; path = trail; setTab("op"); $("#hero").classList.add("gone"); $("#world").classList.add("on"); mode = "tree"; sync(); renderDock(); renderCrumbs();
  setTimeout(startTrain, 120);
}
function renderRev() {
  const due = D.OPENINGS.filter((o) => o.due > 0).sort((a, b) => b.due - a.due || a.mastery - b.mastery);
  $("#v-rev").innerHTML = `<h1>Heute <em>${dueTotal}</em> fällig</h1><p class="sub">${due.length} Openings warten auf Wiederholung. Das Schwächste zuerst.</p><div class="rows">` +
    due.slice(0, 12).map((o, i) => `<div class="rrow"><div class="d">${o.due}</div><div><b>${o.name}</b><small>${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"} · ${D.pgn(o.moves.slice(0, 4))}…</small></div><div class="mbar2"><i style="width:${o.mastery * 100}%"></i></div><small>Lernstand ${Math.round(o.mastery * 100)}%</small><button class="btn ${i === 0 ? "p" : ""}" data-i="${D.OPENINGS.indexOf(o)}">Üben</button></div>`).join("") + `</div>`;
  $("#v-rev").querySelectorAll("button[data-i]").forEach((b) => (b.onclick = () => trainOpening(D.OPENINGS[+b.dataset.i])));
}
function renderIns() {
  const fam = D.FIRST.map((f) => ({ f, os: D.OPENINGS.filter((o) => o.moves[0] === f.san) })).filter((x) => x.os.length);
  const avg = (os) => os.reduce((s, o) => s + o.mastery, 0) / (os.length || 1), all = D.OPENINGS;
  const sorted = [...all].sort((a, b) => a.mastery - b.mastery);
  const weak = all.filter((o) => o.mastery < 0.35).sort((a, b) => b.games - a.games).slice(0, 6);
  $("#v-ins").innerHTML = `<h1>Dein <em>Repertoire</em></h1><p class="sub">Beispieldaten. Lernstand je Familie, jedes Opening als Feld, die größten Lücken zuerst.</p>
  <div class="kpi"><div><b>${Math.round(avg(all) * 100)}%</b>Lernstand gesamt</div><div><b>${all.filter((o) => o.mastery > 0.6).length}</b>sicher (&gt;60%)</div><div><b>${dueTotal}</b>fällig</div><div><b>78%</b>Treffsicherheit (7 Tage)</div></div>
  <div class="ins"><div>${fam.map(({ f, os }) => `<div class="fam"><div class="t"><b>${f.key} · ${f.name}</b><span class="dim">${os.length} Openings · ${Math.round(avg(os) * 100)}%</span></div><div class="bar"><i data-w="${avg(os) * 100}"></i></div></div>`).join("")}</div>
  <div><div class="heat">${sorted.map((o) => `<i title="${o.name} · ${Math.round(o.mastery * 100)}%" style="background:color-mix(in srgb, var(--a4) ${Math.round(o.mastery * 100)}%, var(--panel2))"></i>`).join("")}</div><div class="weak"><h3>Größte Lücken (häufig, kaum gelernt)</h3>${weak.map((o) => `<div><span>${o.name}</span><span class="dim">${D.fmt(o.games)} · ${Math.round(o.mastery * 100)}%</span></div>`).join("")}</div></div></div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => $("#v-ins").querySelectorAll(".bar i").forEach((i) => (i.style.width = i.dataset.w + "%"))));
}
renderTabs();

/* ---------- Render-Schleife ---------- */
const bg = $("#bg"), bx = bg.getContext("2d"); let dpr = 1;
const stars = Array.from({ length: 110 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8, p: Math.random() * 6 }));
function resize() { vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); bg.width = vw * dpr; bg.height = vh * dpr; if (path.length) computeCamera(layout()); }
addEventListener("resize", resize); resize();
let last = performance.now(), T = 0;
function edgePath(x1, y1, x2, y2) { const a = x1 + NW / 2, b = x2 - NW / 2, m = (a + b) / 2; return `M${a} ${y1}C${m} ${y1} ${m} ${y2} ${b} ${y2}`; }
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now; T += dt;
  const sub = 2; for (let k = 0; k < sub; k++) { const d = dt / sub; W.cx.step(d); W.cy.step(d); W.cs.step(d); startPos.x.step(d); startPos.y.step(d); for (const w of W.map.values()) { w.sx.step(d); w.sy.step(d); w.ss.step(d); } }
  cam.setAttribute("transform", `translate(${W.cx.x.toFixed(2)} ${W.cy.x.toFixed(2)}) scale(${Math.max(0.01, W.cs.x).toFixed(4)})`);
  startNode.setAttribute("transform", `translate(${startPos.x.x} ${startPos.y.x}) scale(${path.length ? 1 : 0})`);
  startNode.style.opacity = path.length ? 1 : 0;
  for (const [id, w] of W.map) {
    const s = Math.max(0, w.ss.x);
    w.g.setAttribute("transform", `translate(${w.sx.x.toFixed(2)} ${w.sy.x.toFixed(2)}) scale(${s.toFixed(4)})`);
    const par = w.rec.parent === "start" ? { sx: startPos.x, sy: startPos.y, simple: true } : W.map.get(w.rec.parent);
    if (par) {
      const px = par.simple ? par.sx.x + NW / 2 - 22 : par.sx.x, py = par.simple ? par.sy.x : par.sy.x;
      const d = par.simple ? `M${px + 22} ${py}C${(px + w.sx.x - NW / 2) / 2} ${py} ${(px + w.sx.x - NW / 2) / 2} ${w.sy.x} ${w.sx.x - NW / 2} ${w.sy.x}` : edgePath(px, py, w.sx.x, w.sy.x);
      w.edge.setAttribute("d", d); w.edge.style.opacity = Math.min(1, s * 1.2); w.ribbon.setAttribute("d", d); w.ribbon.style.strokeWidth = w.share * 30 + 2; w.ribbon.style.opacity = Math.min(1, s) * (w.rec.kind === "sib" ? .08 : w.rec.kind === "spine" ? .34 : .2);
      // Funken wandern entlang der Kante
      if (w.spark.style.display !== "none") { const L = w.edge.getTotalLength ? w.edge.getTotalLength() : 0; if (L) { const f = ((T * 0.45 + w.sparkOff) % 1); const pt = w.edge.getPointAtLength(L * f); w.spark.setAttribute("cx", pt.x); w.spark.setAttribute("cy", pt.y); w.spark.style.opacity = Math.sin(f * Math.PI) * Math.min(1, s); } }
    }
    if (w.dead && s < 0.02 && Math.abs(w.ss.v) < 0.05) { w.g.remove(); w.ribbon.remove(); w.edge.remove(); w.spark.remove(); W.map.delete(id); }
  }
  drawBg(T);
  requestAnimationFrame(frame);
}
function drawBg(t) {
  bx.setTransform(dpr, 0, 0, dpr, 0, 0); bx.clearRect(0, 0, vw, vh);
  const a1 = D.css("--a1") || "#1af0ff", line = D.css("--line") || "#1d2142", a2 = D.css("--a2") || "#ff20b6";
  const ox = W.cx.x * 0.18, oy = W.cy.x * 0.1;
  // Raster mit Parallax
  const g = 64; bx.strokeStyle = line; bx.globalAlpha = 0.55; bx.lineWidth = 1; bx.beginPath();
  for (let x = ((ox % g) + g) % g; x < vw; x += g) { bx.moveTo(x, 0); bx.lineTo(x, vh); }
  for (let y = ((oy % g) + g) % g; y < vh; y += g) { bx.moveTo(0, y); bx.lineTo(vw, y); }
  bx.stroke(); bx.globalAlpha = 1;
  for (const s of stars) { const x = ((s.x * vw + ox * s.z * 2.2 + t * 6 * s.z) % vw + vw) % vw, y = ((s.y * vh + oy * s.z * 2) % vh + vh) % vh; bx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * s.z + s.p)); bx.fillStyle = s.z > 0.7 ? a1 : a2; bx.fillRect(x, y, s.z * 2.2, s.z * 2.2); }
  bx.globalAlpha = 1;
}
addEventListener("labtheme", () => {});

renderChips(); renderHero(); sync(); requestAnimationFrame(frame);

/* R4-C · Periodensystem der Eröffnungen.
   Eine Kachelwand, alle 73 Openings als "Elemente": Spalte = Familie, Zeile = Komplexität (kürzeste Linie oben),
   Füllstand = Lernstand, Punkt = fällig, Rahmen durchgezogen = Weiß, gestrichelt = Schwarz.
   Lupe (Dock-Effekt) per Federphysik, Gruppierung per Umordnung, Klick = Kachel morpht zum Detail-Panel (FLIP). */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = 100, G = 8, P = T + G;

/* ---------- Kürzel [Symbol, Kurzname] ---------- */
const NAMES = {
  "Italian Game": ["It", "Italian"], "Giuoco Piano": ["Gp", "Giuoco Piano"], "Evans Gambit": ["Ev", "Evans"],
  "Two Knights Defense": ["Tk", "Two Knights"], "Fried Liver Attack": ["Fl", "Fried Liver"], "Ruy Lopez": ["Ru", "Ruy Lopez"],
  "Berlin Defense": ["Be", "Berlin"], "Marshall Attack": ["Ma", "Marshall"], "Scotch Game": ["Sc", "Scotch"],
  "Scotch Gambit": ["Sg", "Scotch Gambit"], "Ponziani Opening": ["Po", "Ponziani"], "Petrov Defense": ["Pe", "Petrov"],
  "Philidor Defense": ["Ph", "Philidor"], "Latvian Gambit": ["Lv", "Latvian"], "King's Gambit": ["Kg", "King's Gambit"],
  "Vienna Game": ["Vi", "Vienna"], "Vienna Gambit": ["Vg", "Vienna Gambit"], "Danish Gambit": ["Da", "Danish"],
  "Center Game": ["Ce", "Center"], "Bishop's Opening": ["Bi", "Bishop's"], "Sicilian Defense": ["Si", "Sicilian"],
  "Sicilian: Najdorf": ["Nj", "Najdorf"], "Sicilian: Dragon": ["Dr", "Dragon"], "Sicilian: Sveshnikov": ["Sv", "Sveshnikov"],
  "Sicilian: Alapin": ["Al", "Alapin"], "Sicilian: Closed": ["Cl", "Closed"], "French Defense": ["Fr", "French"],
  "French: Advance": ["Fa", "Advance"], "French: Winawer": ["Wi", "Winawer"], "French: Tarrasch": ["Ta", "Tarrasch"],
  "Caro-Kann Defense": ["Ck", "Caro-Kann"], "Caro-Kann: Advance": ["Ca", "Advance"], "Caro-Kann: Classical": ["Cc", "Classical"],
  "Caro-Kann: Fantasy": ["Fn", "Fantasy"], "Scandinavian Defense": ["Sd", "Scandinavian"], "Scandinavian: Main Line": ["Sm", "Main Line"],
  "Pirc Defense": ["Pi", "Pirc"], "Pirc: Austrian Attack": ["Au", "Austrian"], "Modern Defense": ["Mo", "Modern"],
  "Alekhine's Defense": ["Ak", "Alekhine"], "Englund Gambit": ["En", "Englund"], "Queen's Gambit": ["Qg", "Queen's Gambit"],
  "QG Declined": ["Qd", "QG Declined"], "QG Accepted": ["Qa", "QG Accepted"], "Slav Defense": ["Sl", "Slav"],
  "Semi-Slav": ["Ss", "Semi-Slav"], "Nimzo-Indian": ["Nz", "Nimzo-Indian"], "Queen's Indian": ["Qi", "Queen's Indian"],
  "King's Indian Defense": ["Ki", "King's Indian"], "King's Indian: Classical": ["Kc", "KI Classical"], "Grünfeld Defense": ["Gr", "Grünfeld"],
  "Benoni Defense": ["Bn", "Benoni"], "Benko Gambit": ["Bk", "Benko"], "Budapest Gambit": ["Bu", "Budapest"],
  "Old Indian Defense": ["Oi", "Old Indian"], "Dutch Defense": ["Du", "Dutch"], "London System": ["Lo", "London"],
  "Colle System": ["Co", "Colle"], "Catalan Opening": ["Ct", "Catalan"], "Trompowsky Attack": ["Tr", "Trompowsky"],
  "English Opening": ["Eo", "English"], "English: Symmetrical": ["Es", "Symmetrical"], "English: Four Knights": ["Ef", "Four Knights"],
  "Réti Opening": ["Re", "Réti"], "Réti: Gambit": ["Rg", "Réti Gambit"], "King's Indian Attack": ["Ka", "KI Attack"],
  "Bird's Opening": ["Bd", "Bird's"], "Larsen's Opening": ["La", "Larsen's"], "Grob Opening": ["Gb", "Grob"],
  "Polish Opening": ["Pl", "Polish"], "Hungarian Opening": ["Hu", "Hungarian"], "Hungarian: Fianchetto": ["Hf", "Fianchetto"],
  "Hungarian: Reti-Hybrid": ["Hr", "Réti-Hybrid"],
};
const GROUPS = { 1: "Offenes Spiel", 2: "Halboffen", 6: "Damenbauer", 3: "Englisch", 4: "Réti", 5: "Flügel" };
const COLS = [
  { id: "ital", lab: "Italienisch", sg: 0, g: 1 }, { id: "ruy", lab: "Spanisch", sg: 0, g: 1 }, { id: "scot", lab: "Schottisch", sg: 0, g: 1 },
  { id: "russ", lab: "Petrov & Co.", sg: 0, g: 1 }, { id: "e4x", lab: "Königsbauer", sg: 0, g: 1 },
  { id: "sici", lab: "Sizilianisch", sg: 1, g: 2 }, { id: "fren", lab: "Französisch", sg: 1, g: 2 }, { id: "caro", lab: "Caro-Kann", sg: 1, g: 2 },
  { id: "semi", lab: "Sonstige", sg: 1, g: 2 },
  { id: "dame", lab: "Damengambit", sg: 2, g: 6 }, { id: "indO", lab: "Königsindisch", sg: 2, g: 6 }, { id: "indW", lab: "Nimzo & Co.", sg: 2, g: 6 },
  { id: "d4x", lab: "Sonstige", sg: 2, g: 6 },
  { id: "eng", lab: "Englisch", sg: 3, g: 3 }, { id: "reti", lab: "Réti", sg: 3, g: 4 },
  { id: "fl", lab: "Flügel", sg: 4, g: 5 },
];
const SGS = [["1.e4 e5", "Offenes Spiel"], ["1.e4", "Halboffen"], ["1.d4", "Damenbauer"], ["1.c4 · 1.Nf3", "Flanke"], ["1.g3 b3", ""]];
function colOf(o) {
  const m = o.moves;
  if (m[0] === "e4") {
    if (m[1] === "e5") {
      if (m[2] === "Nf3") { if (m[3] === "Nc6") return m[4] === "Bc4" ? "ital" : m[4] === "Bb5" ? "ruy" : "scot"; return "russ"; }
      return "e4x";
    }
    return m[1] === "c5" ? "sici" : m[1] === "e6" ? "fren" : m[1] === "c6" ? "caro" : "semi";
  }
  if (m[0] === "d4") {
    if (m[1] === "d5") return "dame";
    if (m[1] === "Nf6" && m[2] === "c4") return m[3] === "g6" || m[3] === "d6" ? "indO" : "indW";
    return "d4x";
  }
  return m[0] === "c4" ? "eng" : m[0] === "Nf3" ? "reti" : "fl";
}
const O = D.OPENINGS;
{
  const seen = new Set();
  O.forEach((o) => {
    const [sym, short] = NAMES[o.name] || [o.name.slice(0, 2), o.name];
    if (seen.has(sym)) console.warn("doppeltes Symbol", sym);
    seen.add(sym); o.sym = sym; o.short = short;
    o.col = COLS.find((c) => c.id === colOf(o)); o.g = o.col.g;
  });
}
const byId = new Map(O.map((o) => [o.id, o]));
const gKey = (o) => o.g;
const cmp = (a, b) => a.ply - b.ply || b.games - a.games;
const ci = (o) => COLS.indexOf(o.col);

/* ---------- Layouts (virtuelle Einheiten, Kachel = 100) ---------- */
function shelf(items, kf, maxW, center) {
  const rows = []; let cur = { it: [], w: 0, h: 0 };
  for (const o of items) {
    const w = kf(o) * T;
    if (cur.it.length && cur.w + G + w > maxW) { rows.push(cur); cur = { it: [], w: 0, h: 0 }; }
    cur.w += (cur.it.length ? G : 0) + w; cur.h = Math.max(cur.h, w); cur.it.push([o, w]);
  }
  if (cur.it.length) rows.push(cur);
  let y = 0; const out = [];
  for (const r of rows) {
    let x = center ? (maxW - r.w) / 2 : 0;
    for (const [o, w] of r.it) { out.push({ o, x: x + w / 2, y: y + r.h / 2, k: w / T }); x += w + G; }
    y += r.h + G;
  }
  return { out, h: Math.max(0, y - G) };
}
function layoutFamily() {
  const AX = 44, SG = 36, CY = 38, TY = 76;
  const pos = new Map(), heads = []; let x = AX, rows = 0;
  COLS.forEach((c, i) => {
    if (i > 0 && c.sg !== COLS[i - 1].sg) x += SG;
    c.x = x; x += P;
    c.items = O.filter((o) => o.col === c).sort(cmp);
    rows = Math.max(rows, c.items.length);
    c.items.forEach((o, r) => pos.set(o.id, { cx: c.x + 50, cy: TY + r * P + 50, k: 1 }));
    heads.push({ x: c.x, y: CY, w: T, cls: "cl", html: esc(c.lab) });
  });
  SGS.forEach((s, i) => {
    const cs = COLS.filter((c) => c.sg === i), x0 = cs[0].x, x1 = cs[cs.length - 1].x + T;
    heads.push({ x: x0, y: 0, w: x1 - x0, cls: "sg", hc: `var(--a${cs[0].g})`, html: `<b>${esc(s[0])}</b> ${esc(s[1])}` });
  });
  const H = rows * P - G;
  heads.push({ x: 0, y: TY, w: H, cls: "axis", html: "<span>kurze Linie</span><i></i><span>komplex</span>" });
  return { pos, heads, w: x - G, h: TY + H };
}
function sectionLayout(secs, mode, opt = {}) {
  const pos = new Map(), heads = [];
  if (mode === "cols") {
    const n = opt.cols || 8, W = n * P - G; let x = 0, H = 0;
    for (const s of secs) {
      heads.push({ x, y: 0, w: W, cls: "sec" + (s.cls ? " " + s.cls : ""), hc: s.hc, html: `<b>${esc(s.label)}</b><em>${esc(s.sub)}</em>` });
      const sh = shelf(s.items, () => 1, W);
      sh.out.forEach((i) => pos.set(i.o.id, { cx: x + i.x, cy: 66 + i.y, k: 1 }));
      x += W + 70; H = Math.max(H, 66 + sh.h);
    }
    return { pos, heads, w: x - 70, h: H };
  }
  const LW = 200, n = opt.cols || 13, W = n * P - G; let y = opt.top || 0;
  if (opt.title) heads.push({ x: 0, y: 0, w: 600, cls: "sec flat", hc: "var(--a1)", html: `<b>${esc(opt.title)}</b><em>${esc(opt.sub || "")}</em>` });
  for (const s of secs) {
    const sh = shelf(s.items, opt.kf || (() => 1), opt.free ? opt.free : W, !!opt.center);
    const hh = Math.max(sh.h, 70);
    if (s.label) heads.push({ x: 0, y, w: LW - 24, h: hh, cls: "sec row" + (s.cls ? " " + s.cls : ""), hc: s.hc, html: `<b>${esc(s.label)}</b><em>${esc(s.sub)}</em>` });
    sh.out.forEach((i) => pos.set(i.o.id, { cx: (s.label ? LW : 0) + i.x, cy: y + (hh - sh.h) / 2 + i.y, k: i.k }));
    y += hh + 30;
  }
  return { pos, heads, w: (opt.free ? opt.free : W) + (secs[0].label ? LW : 0), h: y - 30 };
}
const pct = (m) => Math.round(m * 100);
function layoutFor(mode) {
  const col = [...O].sort((a, b) => ci(a) - ci(b) || cmp(a, b));
  if (mode === "family") return layoutFamily();
  if (mode === "side") {
    const ws = col.filter((o) => o.side === "white"), bs = col.filter((o) => o.side === "black");
    return sectionLayout([
      { label: "Weiß", sub: ws.length + " Openings · durchgezogen", items: ws, hc: "var(--text)" },
      { label: "Schwarz", sub: bs.length + " Openings · gestrichelt", items: bs, hc: "var(--text)", cls: "dashed" },
    ], "cols", { cols: 7 });
  }
  if (mode === "mastery") {
    const b = [
      ["Gemeistert", "ab 70 %", (o) => o.mastery >= 0.7, "var(--a4)"],
      ["Sitzt halb", "40 bis 70 %", (o) => o.mastery >= 0.4 && o.mastery < 0.7, "var(--a3)"],
      ["Im Aufbau", "unter 40 %", (o) => o.mastery > 0 && o.mastery < 0.4, "var(--a2)"],
      ["Neu", "noch 0 %", (o) => o.mastery === 0, "var(--a5)"],
    ];
    return sectionLayout(b.map(([label, sub, fn, hc]) => {
      const items = O.filter(fn).sort((a, c) => c.mastery - a.mastery || cmp(a, c));
      return { label, sub: items.length + " · " + sub, items, hc };
    }), "rows", { cols: 14 });
  }
  if (mode === "cplx") {
    const b = [["1 bis 3 Halbzüge", 1, 3], ["4 bis 5 Halbzüge", 4, 5], ["6 bis 8 Halbzüge", 6, 8], ["9 bis 16 Halbzüge", 9, 16]];
    return sectionLayout(b.map(([label, a, z], i) => {
      const items = col.filter((o) => o.ply >= a && o.ply <= z);
      return { label: label.split(" ")[0] + "–" + z, sub: items.length + " · Halbzüge", items, hc: `var(--a${[1, 4, 3, 5][i]})` };
    }), "rows", { cols: 14 });
  }
  const mx = Math.max(...O.map((o) => o.games));
  const sorted = [...O].sort((a, b) => b.games - a.games);
  return sectionLayout([{ label: "", items: sorted }], "rows", { free: 1230, center: true, top: 44, kf: (o) => 0.52 + 0.95 * Math.sqrt(o.games / mx), title: "Größe = Partien", sub: "größte Kachel: " + D.fmt(mx) });
}

/* ---------- DOM: Kacheln ---------- */
const wall = $("#wall"), tilesEl = $("#tiles"), headsEl = $("#heads"), box = $("#wallbox"), sizer = $("#sizer");
const det = $("#det"), links = $("#links"), read = $("#read");
const S = { group: "family", filter: "all", open: null, spot: null, hover: null, gf: 0, compact: false, fit: 1, ox: 0, oy: 0 };
let L = null;
const tiles = [];
const lblW = (o) => (o.side === "white" ? "Weiß" : "Schwarz");
O.slice().sort((a, b) => ci(a) - ci(b) || cmp(a, b)).forEach((o, i) => {
  const el = document.createElement("div");
  el.className = "tile g" + o.g + " " + (o.side === "white" ? "w" : "b");
  el.dataset.id = o.id; el.tabIndex = 0; el.setAttribute("role", "button");
  el.setAttribute("aria-label", `${o.name}, ${o.eco}, ${lblW(o)}, Lernstand ${pct(o.mastery)} Prozent${o.due ? ", " + o.due + " fällig" : ""}`);
  el.style.setProperty("--m", 0); el.style.setProperty("--i", i);
  el.innerHTML = `<div class="body"><div class="liq"></div><span class="eco">${o.eco}</span><span class="gm">${D.fmt(o.games)}</span>` +
    `<span class="sym">${o.sym}</span><span class="nm">${esc(o.short)}</span>${o.due ? '<i class="due"></i>' : ""}</div>`;
  tilesEl.appendChild(el);
  tiles.push({ id: o.id, o, el, vis: true });
});
const tById = new Map(tiles.map((t) => [t.id, t]));

/* Legende */
$("#lg-groups").innerHTML = Object.entries(GROUPS).map(([g, n]) => `<button type="button" class="lg gb g${g}" data-gf="${g}"><i></i>${esc(n)}</button>`).join("");

/* ---------- Layout anwenden ---------- */
function renderHeads() {
  headsEl.innerHTML = L.heads.map((h) => `<div class="hd ${h.cls}" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;${h.h ? "height:" + h.h + "px;" : ""}${h.hc ? "--hc:" + h.hc : ""}">${h.html}</div>`).join("");
}
function placeTiles() {
  for (const t of tiles) {
    const p = L.pos.get(t.id);
    t.el.style.translate = `${p.cx - 50}px ${p.cy - 50}px`;
    t.el.style.transitionDelay = (p.cx / L.w * 0.3).toFixed(3) + "s";
    t.el.style.setProperty("--k", p.k.toFixed(3));
  }
}
function fit(snap) {
  const br = box.getBoundingClientRect(); S.compact = innerWidth < 800;
  const pw = S.open && !S.compact ? panelW() + 20 : 0;
  const aw = br.width - 28 - pw, ah = br.height - 18;
  let f = Math.min(aw / L.w, ah / L.h, 1.3);
  if (S.compact) f = Math.max(f, 0.62);
  let ox = S.open && !S.compact ? 14 : Math.max(14, (br.width - L.w * f) / 2);
  let oy = S.open && !S.compact ? 10 : Math.max(6, (br.height - L.h * f) / 2);
  if (S.compact) { oy = 8; sizer.style.width = L.w * f + ox + 14 + "px"; sizer.style.height = L.h * f + 24 + "px"; }
  else { sizer.style.width = ""; sizer.style.height = ""; }
  Object.assign(S, { fit: f, ox, oy, bl: br.left, bt: br.top });
  if (snap) wall.style.transition = "none";
  wall.style.width = L.w + "px"; wall.style.height = L.h + "px";
  wall.style.transform = `translate(${ox}px,${oy}px) scale(${f})`;
  if (snap) { void wall.offsetWidth; wall.style.transition = ""; }
}
function setGroup(g, first) {
  S.group = g; L = layoutFor(g); wall.dataset.mode = g;
  $$("#grp button").forEach((b) => b.classList.toggle("on", b.dataset.g === g));
  headsEl.classList.add("out");
  const swap = () => { renderHeads(); headsEl.classList.remove("out"); };
  if (first || RM) swap(); else setTimeout(swap, 160);
  placeTiles(); fit(first); applyStates(); ptr = null; kick();
}
const matchF = (o, f) => f === "all" || (f === "white" && o.side === "white") || (f === "black" && o.side === "black") || (f === "due" && o.due > 0) || (f === "new" && o.mastery === 0);
let relSet = new Set();
function applyStates() {
  let n = 0;
  for (const t of tiles) {
    const o = t.o; const vis = matchF(o, S.filter); t.vis = vis; if (vis) n++;
    let f = vis ? 1 : 0.5, op = vis ? 1 : 0.17;
    if (S.gf && o.g !== S.gf) { f *= 0.84; op = Math.min(op, 0.26); }
    if (S.spot && S.spot !== o.id) op = Math.min(op, 0.14);
    if (S.open) { const keep = o.id === S.open || relSet.has(o.id); if (!keep) op = Math.min(op, 0.3); }
    t.el.style.setProperty("--f", f); t.el.style.setProperty("--o", op);
    t.el.classList.toggle("sel", o.id === S.open);
    t.el.classList.toggle("rel", S.open && relSet.has(o.id));
    t.el.classList.toggle("hit", o.id === S.spot);
    t.el.tabIndex = vis ? 0 : -1;
  }
  const w = O.filter((o) => o.side === "white").length, due = O.reduce((s, o) => s + (o.due ? 1 : 0), 0);
  $("#meta").textContent = S.filter === "all" ? `${O.length} Elemente · ${w} Weiß · ${O.length - w} Schwarz · ${due} fällig` : `${n} von ${O.length} Elementen sichtbar`;
  $$("#flt button").forEach((b) => b.classList.toggle("on", b.dataset.f === S.filter));
  $$("#lg-groups .gb").forEach((b) => b.classList.toggle("on", +b.dataset.gf === S.gf));
  wall.classList.toggle("spotting", !!S.spot);
  updateRead();
}

/* ---------- Lupe (Dock-Effekt, Federn) ---------- */
const springs = new Map(tiles.map((t) => [t.id, { s: 1, vs: 0, x: 0, vx: 0, y: 0, vy: 0, z: 0 }]));
let ptr = null, raf = 0, last = 0;
function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
const SIG = 105, A = 0.58;
function erf(x) { const t = 1 / (1 + 0.3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return y; }
function spring(sp, key, vk, target, dt) {
  const a = (target - sp[key]) * 230 - sp[vk] * 19;
  sp[vk] += a * dt; sp[key] += sp[vk] * dt;
  return Math.abs(sp[key] - target) > 0.0015 || Math.abs(sp[vk]) > 0.01;
}
function tick(now) {
  raf = 0; const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now; let busy = false;
  for (const t of tiles) {
    const sp = springs.get(t.id), p = L.pos.get(t.id);
    let ts = 1, tx = 0, ty = 0;
    if (ptr && !RM) {
      const dx = p.cx - ptr.x, dy = p.cy - ptr.y, d = Math.hypot(dx, dy), q = d / (SIG * ptr.r), e = Math.exp(-q * q);
      const only = ptr.only && ptr.only !== t.id;
      if (t.vis && !only) ts = 1 + A * ptr.b * e;
      const push = (only ? 0.3 : 1) * (0.886 * A * ptr.b * SIG * ptr.r) * erf(q) * Math.exp(-((q / 3.6) ** 2));
      if (d > 0.5) { tx = (dx / d) * push; ty = (dy / d) * push; }
    }
    const b1 = spring(sp, "s", "vs", ts, dt), b2 = spring(sp, "x", "vx", tx, dt), b3 = spring(sp, "y", "vy", ty, dt);
    if (b1 || b2 || b3) busy = true;
    else { sp.s = ts; sp.x = tx; sp.y = ty; sp.vs = sp.vx = sp.vy = 0; }
    const moved = Math.abs(sp.s - 1) > 0.002 || Math.abs(sp.x) > 0.05 || Math.abs(sp.y) > 0.05;
    if (moved || sp.on) {
      t.el.style.scale = sp.s.toFixed(3); t.el.style.transform = `translate(${sp.x.toFixed(2)}px,${sp.y.toFixed(2)}px)`;
      const z = moved ? Math.round(sp.s * 100) : ""; if (z !== sp.z) { t.el.style.zIndex = z; sp.z = z; }
      sp.on = moved;
    }
  }
  if (busy || ptr) { raf = requestAnimationFrame(tick); }
}
function wallPoint(e) {
  const r = wall.getBoundingClientRect(), s = r.width / L.w || 1;
  return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
}
function nearest(x, y) {
  let best = null, bd = 1e9;
  for (const t of tiles) {
    if (!t.vis) continue;
    const p = L.pos.get(t.id), d = Math.hypot(p.cx - x, p.cy - y);
    if (d < bd && d <= 50 * p.k + 8) { bd = d; best = t.id; }
  }
  return best;
}
function setHover(id) {
  if (S.hover === id) return;
  if (S.hover) tById.get(S.hover)?.el.classList.remove("hov");
  S.hover = id; if (id) tById.get(id).el.classList.add("hov");
  box.style.cursor = id ? "pointer" : "";
  updateRead();
}
function onPoint(e) {
  const p = wallPoint(e); ptr = { x: p.x, y: p.y, b: 1, r: 1 }; setHover(nearest(p.x, p.y)); kick();
}
box.addEventListener("pointermove", onPoint);
box.addEventListener("pointerdown", onPoint);
box.addEventListener("pointerleave", () => { if (!ptr || !ptr.fixed) { ptr = null; setHover(null); kick(); } });
box.addEventListener("click", (e) => {
  const tEl = e.target.closest(".tile");
  const id = e.detail === 0 ? tEl?.dataset.id : S.hover;
  if (id) { if (S.spot) clearSpot(); openDet(id); }
  else if (S.spot) clearSpot();
  else if (S.open && !e.target.closest(".tile")) closeDet();
});
tilesEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { const id = e.target.closest(".tile")?.dataset.id; if (id) { e.preventDefault(); openDet(id); } }
});
tilesEl.addEventListener("focusin", (e) => {
  const id = e.target.closest?.(".tile")?.dataset.id; if (!id) return;
  const p = L.pos.get(id); ptr = { x: p.cx, y: p.cy, b: 1, r: 1, fixed: true }; setHover(id); kick();
});
tilesEl.addEventListener("focusout", () => { if (ptr && ptr.fixed && !S.spot) { ptr = null; setHover(null); kick(); } });

/* ---------- Readout unten ---------- */
function updateRead() {
  const id = S.hover || S.spot || S.open, o = id && byId.get(id);
  if (!o) { read.innerHTML = `<span class="hint">Maus über die Wand: Lupe · Klick: Kachel öffnet das Detail · <kbd>/</kbd> oder <kbd>⌘K</kbd> sucht</span>`; return; }
  read.innerHTML = `<b class="rs g${o.g}">${o.sym}</b><span class="rn">${esc(o.name)}</span><span>${o.eco}</span><span class="rm">${esc(D.pgn(o.moves.slice(0, 6)))}${o.moves.length > 6 ? " …" : ""}</span>` +
    `<span>${D.fmt(o.games)} Partien</span><span>Lernstand ${pct(o.mastery)} %</span>${o.due ? `<span class="rd"><i></i>${o.due} fällig</span>` : ""}` +
    (S.spot && !S.open ? `<span class="rk"><kbd>Enter</kbd> öffnet</span>` : "");
}

/* ---------- Detail-Panel ---------- */
let board = null, boardFlip = null, anim = null, tok = 0;
function panelW() { return clamp(innerWidth * (innerWidth < 1200 ? 0.62 : 0.54), 540, 920); }
function related(o) {
  const cp = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
  return O.filter((x) => x !== o).map((x) => [cp(o.moves, x.moves), x]).filter((r) => r[0] >= 1)
    .sort((a, b) => b[0] - a[0] || (a[1].col === o.col ? -1 : 0) - (b[1].col === o.col ? -1 : 0) || b[1].games - a[1].games).slice(0, 6).map((r) => r[1]);
}
function fillPanel(o) {
  det.style.setProperty("--gc", `var(--a${o.g})`);
  det.className = (det.hidden ? "" : "open ") + "g" + o.g;
  det.dataset.side = o.side;
  $("#d-head").innerHTML = `<div class="d-el"><div class="liq" style="--m:0"></div><span class="eco">${o.eco}</span><span class="gm">${D.fmt(o.games)}</span><span class="sym">${o.sym}</span></div>` +
    `<div class="d-t"><h2>${esc(o.name)}</h2><p class="pg">${esc(D.pgn(o.moves))}</p>` +
    `<div class="d-tags"><span class="side ${o.side === "white" ? "w" : "b"}">${lblW(o)} spielt</span><span>${o.ply} Halbzüge</span><span>${o.lines} Linien</span><span>${GROUPS[o.g]}</span></div></div>`;
  $("#d-mv").innerHTML = o.moves.map((s, i) => `<button type="button" data-i="${i}" class="${i === o.moves.length - 1 ? "on" : ""}">${i % 2 ? "" : `<em>${i / 2 + 1}.</em>`}${esc(s)}</button>`).join("");
  $("#d-ls").innerHTML = `<div class="tube"><div class="liq" style="--m:0"></div><i class="tk"></i></div>` +
    `<div class="d-nums"><div class="big">${pct(o.mastery)}<small>%</small></div><div class="cap">Lernstand</div>` +
    `<div class="due-l ${o.due ? "on" : ""}"><i></i>${o.due ? o.due + " Wiederholung" + (o.due > 1 ? "en" : "") + " fällig" : "nichts fällig"}</div>` +
    `<div class="cap">${D.fmt(o.games)} Partien · ${o.lines} Linien</div></div>`;
  $("#d-wdb").innerHTML = `<div class="cap">Ergebnisse in Partien</div><div class="bar"><i class="bw" style="flex:${o.white}"></i><i class="bd" style="flex:${o.draw}"></i><i class="bb" style="flex:${o.black}"></i></div>` +
    `<div class="bl"><span>Weiß ${o.white} %</span><span>Remis ${o.draw} %</span><span>Schwarz ${o.black} %</span></div>`;
  const rel = related(o); relSet = new Set(rel.map((r) => r.id));
  $("#d-rel").innerHTML = rel.map((r) => `<button type="button" class="chip g${r.g}" data-id="${r.id}" style="--gc:var(--a${r.g})"><b>${r.sym}</b><span>${esc(r.short)}</span><em>${r.eco}</em></button>`).join("");
  const tok0 = ++tok;
  setTimeout(() => { if (tok0 !== tok) return; $$(".liq", det).forEach((l) => l.style.setProperty("--m", o.mastery.toFixed(3))); }, 380);
  const flip = o.side === "black";
  if (!board || boardFlip !== flip) {
    board = new Board($("#dboard"), { flip, step: 150 }); boardFlip = flip;
    board.onmove = (m) => board.setArrows([{ from: m.from, to: m.to, color: "var(--gc)", w: 18 }]);
  }
  board.setMoves(o.moves);
}
function tileRect(id, final) {
  const t = tById.get(id), p = L.pos.get(id);
  if (!final) return t.el.getBoundingClientRect();
  const f = S.fit, k = p.k;
  return new DOMRect(S.bl + S.ox + f * (p.cx - 50 * k), S.bt + S.oy + f * (p.cy - 50 * k), 100 * k * f, 100 * k * f);
}
function placePanel() {
  if (S.compact) { Object.assign(det.style, { left: "", top: "", width: "", maxHeight: "" }); return; }
  const br = box.getBoundingClientRect(), w = panelW();
  Object.assign(det.style, { left: innerWidth - w - 16 + "px", top: br.top + 4 + "px", width: w + "px", maxHeight: br.height - 8 + "px" });
}
function flip(from, to, out, done) {
  anim?.cancel();
  const dx = from.left - to.left, dy = from.top - to.top, sx = from.width / to.width, sy = from.height / to.height;
  const a = `translate(${dx}px,${dy}px) scale(${sx},${sy})`;
  det.style.transformOrigin = "0 0";
  const kf = out ? [{ transform: "none", opacity: 1 }, { transform: a, opacity: 0.0 }] : [{ transform: a, opacity: 0.35 }, { transform: "none", opacity: 1 }];
  anim = det.animate(kf, { duration: RM ? 1 : out ? 520 : 780, fill: out ? "forwards" : "none", easing: out ? "cubic-bezier(.5,0,.2,1)" : "cubic-bezier(.2,1.12,.3,1)" });
  anim.onfinish = () => { if (!out) { anim = null; det.style.transformOrigin = ""; } done && done(); };
}
function openDet(id) {
  const o = byId.get(id); if (!o) return;
  const was = S.open;
  clearTimeout(closeT);
  if (!was) {
    const from = tileRect(id, false);
    S.open = id; det.hidden = false; placePanel(); fillPanel(o);
    document.body.classList.add("opened"); fit(); applyStates();
    flip(from, det.getBoundingClientRect(), false);
    det.classList.add("enter"); setTimeout(() => det.classList.remove("enter"), 1200);
  } else if (was !== id) {
    S.open = id; fillPanel(o); applyStates();
    det.classList.remove("swap"); void det.offsetWidth; det.classList.add("swap");
  }
  setHover(null); ptr = null; kick();
  setTimeout(drawLinks, S.open && !was ? 700 : 60);
}
let closeT = 0;
function closeDet() {
  if (!S.open) return;
  const id = S.open; S.open = null; relSet = new Set(); tok++;
  document.body.classList.remove("opened"); fit(); applyStates(); links.innerHTML = "";
  const to = tileRect(id, true), from = det.getBoundingClientRect();
  flip(to, from, true, null);
  clearTimeout(closeT); closeT = setTimeout(() => { if (!S.open) { anim?.cancel(); anim = null; det.hidden = true; det.classList.remove("open"); det.style.transformOrigin = ""; } }, RM ? 5 : 560);
}
function drawLinks() {
  links.innerHTML = "";
  if (!S.open || S.compact) return;
  const o = byId.get(S.open), cen = (id) => { const p = L.pos.get(id); return [S.bl + S.ox + S.fit * p.cx, S.bt + S.oy + S.fit * p.cy]; };
  const [sx, sy] = cen(o.id), pr = det.getBoundingClientRect();
  let s = `<defs></defs>`;
  const col = `var(--a${o.g})`;
  [...relSet].forEach((id, i) => {
    const [x, y] = cen(id), mx = (sx + x) / 2, my = (sy + y) / 2 - 18 - (i % 2) * 14;
    s += `<path class="ln" style="--d:${i * 70}ms;color:${col}" d="M${sx},${sy} Q${mx},${my} ${x},${y}" stroke="${col}" fill="none"/><circle class="nd" style="--d:${i * 70 + 300}ms" cx="${x}" cy="${y}" r="3.2" fill="${col}"/>`;
  });
  const ey = clamp(sy, pr.top + 90, pr.bottom - 90);
  s += `<path class="ln main" d="M${sx},${sy} C${sx + 70},${sy} ${pr.left - 80},${ey} ${pr.left},${ey}" stroke="${col}" fill="none"/><circle cx="${sx}" cy="${sy}" r="4" fill="${col}"/>`;
  links.innerHTML = s;
}
det.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.act === "close") return closeDet();
  if (b.dataset.act) { b.classList.remove("press"); void b.offsetWidth; b.classList.add("press"); return; }
  if (b.dataset.id) return openDet(b.dataset.id);
  if (b.dataset.i !== undefined) {
    const o = byId.get(S.open), i = +b.dataset.i;
    $$("#d-mv button").forEach((x) => x.classList.toggle("on", +x.dataset.i === i));
    board.setMoves(o.moves.slice(0, i + 1));
  }
});
det.addEventListener("pointerover", (e) => {
  const b = e.target.closest(".chip"); $$(".tile.hl").forEach((t) => t.classList.remove("hl"));
  if (b) tById.get(b.dataset.id)?.el.classList.add("hl");
});
det.addEventListener("pointerleave", () => $$(".tile.hl").forEach((t) => t.classList.remove("hl")));

/* ---------- Suche ---------- */
const sbox = $("#search"), sq = $("#sq"), sres = $("#sres");
let sel = 0, sList = [];
function renderSearch() {
  const q = sq.value.trim();
  sList = (q ? D.search(q) : [...O].sort((a, b) => b.games - a.games)).slice(0, 6);
  sel = Math.min(sel, Math.max(0, sList.length - 1));
  sres.innerHTML = sList.map((o, i) => `<li role="option" data-i="${i}" class="${i === sel ? "on" : ""}" style="--gc:var(--a${o.g})"><b>${o.sym}</b><span class="n">${esc(o.name)}</span><em>${o.eco}</em><span class="sd">${o.side === "white" ? "W" : "S"}</span></li>`).join("") || `<li class="none">Kein Treffer</li>`;
  if (sList[sel]) previewSpot(sList[sel].id); else clearSpot();
}
function openSearch() {
  if (sbox.hidden === false) return;
  if (S.open) closeDet();
  sbox.hidden = false; sq.value = ""; sel = 0; renderSearch(); sq.focus();
}
function closeSearch(keep) { sbox.hidden = true; sq.blur(); if (!keep) clearSpot(); }
function previewSpot(id) {
  if (S.spot === id) return;
  S.spot = id; const p = L.pos.get(id); ptr = { x: p.cx, y: p.cy, b: 1.45, r: 1.1, fixed: true, only: id };
  applyStates(); kick();
}
function ripple(id) {
  const p = L.pos.get(id), rp = $("#ripples");
  for (let i = 0; i < 3; i++) {
    const r = document.createElement("i"); r.className = "rip"; r.style.cssText = `left:${p.cx}px;top:${p.cy}px;animation-delay:${i * 0.22}s`;
    rp.appendChild(r); r.addEventListener("animationend", () => r.remove());
  }
}
function clearSpot() { if (!S.spot) return; S.spot = null; if (ptr && ptr.fixed) ptr = null; applyStates(); kick(); }
sq.addEventListener("input", () => { sel = 0; renderSearch(); });
sq.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, sList.length); renderSearch(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + sList.length) % Math.max(1, sList.length); renderSearch(); }
  else if (e.key === "Enter" && sList[sel]) { e.preventDefault(); const id = sList[sel].id; closeSearch(true); previewSpot(id); ripple(id); }
  else if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
});
sres.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (!li) return; const id = sList[+li.dataset.i].id; closeSearch(true); previewSpot(id); ripple(id); });
sbox.addEventListener("pointerdown", (e) => { if (e.target === sbox) closeSearch(); });
$("#sbtn").addEventListener("click", openSearch);
window.addEventListener("keydown", (e) => {
  const tg = e.target.tagName, typing = tg === "INPUT" || tg === "TEXTAREA";
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); sbox.hidden ? openSearch() : closeSearch(); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openSearch(); }
  else if (e.key === "Escape") { if (S.open) closeDet(); else if (S.spot) clearSpot(); }
  else if (e.key === "Enter" && S.spot && !S.open && !e.target.closest(".tile")) { const id = S.spot; clearSpot(); openDet(id); }
});

/* ---------- Steuerung ---------- */
$("#grp").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (S.open) closeDet(); clearSpot(); setGroup(b.dataset.g); });
$("#flt").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.filter = b.dataset.f; applyStates(); kick(); });
$("#lg-groups").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const g = +b.dataset.gf; S.gf = S.gf === g ? 0 : g; applyStates(); });
let rz = 0;
addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (!L) return; fit(true); if (S.open) { placePanel(); drawLinks(); } }); });

/* ---------- Start ---------- */
setGroup("family", true);
tiles.forEach((t) => { t.el.style.animationDelay = (L.pos.get(t.id).cx / L.w * 0.55 + (L.pos.get(t.id).cy / L.h) * 0.25).toFixed(2) + "s"; });
setTimeout(() => { tiles.forEach((t) => t.el.style.setProperty("--m", t.o.mastery.toFixed(3))); }, 450);
document.body.classList.add("ready");
if (document.fonts) document.fonts.ready.then(() => fit(true));

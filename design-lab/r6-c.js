/* R6-C · Bibliothek / Buchrücken-Regal */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";
import { Chess } from "./lib/chess.js";

const $ = (s, r = document) => r.querySelector(s);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dur = (ms) => (REDUCED ? 1 : ms);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const wait = (ms) => new Promise((r) => setTimeout(r, REDUCED ? 1 : ms));
const CW = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cw")) || 0.62;

/* ---------- Familien und Regale ---------- */
const FAMS = {
  e4e5: { n: "Offenes Spiel", col: "var(--a1)", shelf: 0, ord: 0 },
  sic: { n: "Sizilianisch", col: "var(--a2)", shelf: 1, ord: 0 },
  fr: { n: "Französisch", col: "var(--a6)", shelf: 1, ord: 1 },
  ck: { n: "Caro-Kann", col: "var(--a4)", shelf: 1, ord: 2 },
  e4x: { n: "Weitere 1.e4", col: "color-mix(in srgb, var(--a3) 62%, var(--a2))", shelf: 1, ord: 3 },
  dq: { n: "Damenbauer", col: "var(--a3)", shelf: 2, ord: 0 },
  ind: { n: "Indisch und Gambit", col: "color-mix(in srgb, var(--a6) 55%, var(--a1))", shelf: 2, ord: 1 },
  eng: { n: "Englisch", col: "var(--a5)", shelf: 3, ord: 0 },
  reti: { n: "Réti und KIA", col: "color-mix(in srgb, var(--a4) 55%, var(--a1))", shelf: 3, ord: 1 },
  wing: { n: "Flügel und Exoten", col: "color-mix(in srgb, var(--a2) 55%, var(--a6))", shelf: 3, ord: 2 },
};
const SHELVES = [
  { no: "I", t: "Offenes Spiel", s: "1.e4 e5" },
  { no: "II", t: "Halboffen", s: "1.e4 …" },
  { no: "III", t: "Damenbauer und Indisch", s: "1.d4" },
  { no: "IV", t: "Flügel und Systeme", s: "1.c4 · 1.Nf3 · …" },
];
function famOf(o) {
  const [a, b] = o.moves;
  if (a === "e4") { if (b === "e5") return "e4e5"; if (b === "c5") return "sic"; if (b === "e6") return "fr"; if (b === "c6") return "ck"; return "e4x"; }
  if (a === "d4") return b === "d5" ? "dq" : "ind";
  if (a === "c4") return "eng";
  if (a === "Nf3") return "reti";
  return "wing";
}

const O = D.OPENINGS;
const lg = O.map((o) => Math.log(o.games)), lmin = Math.min(...lg), lmax = Math.max(...lg);
O.forEach((o, i) => {
  const f = famOf(o);
  o.meta = { fam: f, col: FAMS[f].col, hf: 0.7 + 0.3 * ((lg[i] - lmin) / (lmax - lmin)), wear: o.mastery > 0 ? 0.28 + o.mastery * 0.72 : 0, idx: i };
});

const state = { sort: "fam", filter: "all" };
const books = [];
const wall = $("#wall"), caseEl = $("#case");
let rows = [], plates = [], order = [];

/* ---------- Rücken ---------- */
function splitName(n) {
  if (n.includes(": ")) return n.split(": ");
  if (n.length > 12 && n.includes(" ")) {
    const w = n.split(" ");
    let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), m = Math.max(a.length, b.length); if (!best || m < best[0]) best = [m, [a, b]]; }
    return best[1];
  }
  return [n];
}
function makeSpine(o, w, h, extra = "") {
  const m = o.meta, lines = splitName(o.name);
  const showEm = h >= 118 && w >= 30;
  const em = showEm ? clamp(w - 15, 15, 26) : 0;
  const nmH = h - 8 - (showEm ? em + 7 : 6) - 8 - 15 - 8 - 6;
  const maxc = Math.max(...lines.map((l) => l.length));
  const fmax = (w - 8) / (lines.length * 1.18);
  const fs = clamp(Math.min(15, fmax, nmH / (maxc * (CW() + 0.04))), 7, 15);
  const sp = document.createElement("div");
  sp.className = "sp " + extra;
  sp.style.cssText = `--fam:${m.col};--wear:${m.wear.toFixed(2)};--dl:${((m.idx * 0.77) % 7).toFixed(2)}s`;
  sp.innerHTML = `<i class="band t"></i><i class="band b"></i>` +
    (showEm ? `<span class="em" style="width:${em}px;height:${em}px;font-size:${(em * 0.4).toFixed(1)}px">${esc(o.moves[0])}</span>` : "") +
    `<span class="nm" style="font-size:${fs.toFixed(1)}px">${lines.map((l) => `<span>${esc(l)}</span>`).join("")}</span><span class="eco">${o.eco}</span><i class="wear"></i><i class="gl"></i>`;
  return sp;
}

/* ---------- Regal aufbauen ---------- */
function buildCase() {
  caseEl.innerHTML = "";
  rows = []; plates = [];
  SHELVES.forEach((s, i) => {
    const sh = document.createElement("div"); sh.className = "shelf";
    const row = document.createElement("div"); row.className = "row"; row.setAttribute("role", "list");
    const pl = document.createElement("div"); pl.className = "plank";
    sh.append(row, pl); caseEl.append(sh); rows.push(row); plates.push(pl);
  });
  const cab = D.el(`<button class="cab" type="button" aria-label="Katalog öffnen (Karteikasten)"><span class="dr"><b>A–B</b></span><span class="dr"><b>C</b></span><span class="dr"><b>D–E</b></span><span class="dr"><b>F–K</b></span><span class="dr"><b>L–P</b></span><span class="dr"><b>Q–Z</b></span></button>`);
  rows[3].append(cab); cab.addEventListener("click", openIdx);
  O.forEach((o) => {
    const el = document.createElement("button");
    el.className = "bk"; el.type = "button"; el.setAttribute("role", "listitem");
    el.setAttribute("aria-label", `${o.name}, ${o.eco}, ${o.lines} Linien${o.due ? ", " + o.due + " fällig" : ""}`);
    el.style.setProperty("--fam", o.meta.col);
    const h = (o.meta.idx * 2654435761) >>> 0;
    el.style.setProperty("--lean", (h % 2 ? 1 : -1) * (5 + (h % 6)) + "deg");
    el.classList.toggle("new", o.mastery === 0); el.classList.toggle("due", o.due > 0); el.classList.toggle("learned", o.mastery >= 0.55);
    books.push({ o, el });
    el.__b = books[books.length - 1];
  });
}
function calcU() {
  const avail = innerWidth - 32 - 54;
  const sums = [0, 0, 0, 0];
  O.forEach((o) => { sums[FAMS[o.meta.fam].shelf] += 26 + o.lines * 2.7 + 2; });
  const rowH = rows[0].clientHeight - 20;
  return clamp(Math.min((avail / Math.max(...sums)) * 0.97, rowH / 100), 0.8, 2.0);
}
function fitAll() {
  const U = calcU(), rowH = rows[0].clientHeight - 20;
  for (const b of books) {
    const w = Math.round((26 + b.o.lines * 2.7) * U), h = Math.round(b.o.meta.hf * rowH);
    b.w = w; b.h = h;
    b.el.style.width = w + "px"; b.el.style.height = h + "px";
    b.el.replaceChildren(makeSpine(b.o, w, h), D.el('<i class="rb due"></i>'), D.el('<i class="rb ok"></i>'));
  }
}
function computeOrder() {
  const L = [...O];
  const s = state.sort;
  if (s === "fam") {
    L.sort((a, b) => FAMS[a.meta.fam].shelf - FAMS[b.meta.fam].shelf || FAMS[a.meta.fam].ord - FAMS[b.meta.fam].ord || b.games - a.games);
    const g = [[], [], [], []]; L.forEach((o) => g[FAMS[o.meta.fam].shelf].push(o)); return g;
  }
  if (s === "games") L.sort((a, b) => b.games - a.games);
  else if (s === "mastery") L.sort((a, b) => b.mastery - a.mastery || b.games - a.games);
  else L.sort((a, b) => a.eco.localeCompare(b.eco) || a.name.localeCompare(b.name));
  const wd = (o) => 26 + o.lines * 2.7 + 2, tot = L.reduce((x, o) => x + wd(o), 0);
  const g = [[], [], [], []]; let acc = 0, k = 0;
  for (const o of L) { if (acc > ((k + 1) * tot) / 4 && k < 3) k++; g[k].push(o); acc += wd(o); }
  return g;
}
const bookOf = new Map(); // opening -> book
function renderPlates(g) {
  g.forEach((list, i) => {
    let left, right = "";
    if (state.sort === "fam") {
      const S = SHELVES[i], fams = [...new Set(list.map((o) => o.meta.fam))];
      left = `<span class="no">${S.no}</span><b>${S.t}</b><i>${S.s}</i>`;
      right = fams.map((f) => `<span><s style="--c:${FAMS[f].col}"></s>${FAMS[f].n}</span>`).join("");
    } else {
      const a = list[0], z = list[list.length - 1], no = SHELVES[i].no;
      const base = SHELVES.slice(0, i).reduce((n, _, j) => n + g[j].length, 0);
      const t = { games: `Meistgelesen, Rang ${base + 1}–${base + list.length}`, mastery: `Abgegriffen bis makellos, ${base + 1}–${base + list.length}`, eco: "ECO " + a.eco + " bis " + z.eco }[state.sort];
      const r = { games: `${D.fmt(a.games)} – ${D.fmt(z.games)} Partien`, mastery: `${Math.round(a.mastery * 100)} % – ${Math.round(z.mastery * 100)} %`, eco: "" }[state.sort];
      left = `<span class="no">${no}</span><b>${t}</b>`; right = `<span>${r}</span>`;
    }
    plates[i].innerHTML = `<span class="plate">${left}</span><span class="legend">${right}</span>`;
  });
}
const frag = (list) => { const f = document.createDocumentFragment(); list.forEach((o) => f.append(bookOf.get(o).el)); return f; };
function layout(animate) {
  unpan(true);
  const g = computeOrder();
  order = g.flat();
  const before = animate ? new Map(books.map((b) => [b, b.el.getBoundingClientRect()])) : null;
  g.forEach((list, i) => rows[i].insertBefore(frag(list), rows[i].querySelector('.cab')));
  renderPlates(g);
  if (before) {
    let n = 0;
    for (const b of books) {
      const a = before.get(b), r = b.el.getBoundingClientRect();
      const dx = a.left - r.left, dy = a.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) < 2) continue;
      const lift = Math.abs(dy) > 8 ? -46 : -14;
      b.el.animate([
        { transform: `translate(${dx}px,${dy}px)`, zIndex: 9 },
        { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) scale(1.05)`, zIndex: 9, offset: 0.45 },
        { transform: "translate(0,0)", zIndex: 9 },
      ], { duration: dur(950), delay: dur((n++ % 40) * 14), easing: "cubic-bezier(.34,1.25,.5,1)", fill: "backwards" });
    }
  }
}
function passes(o) {
  const f = state.filter;
  return f === "all" || (f === "white" && o.side === "white") || (f === "black" && o.side === "black") || (f === "due" && o.due > 0) || (f === "new" && o.mastery === 0);
}
function applyFilter() {
  let n = 0;
  for (const b of books) { const ok = passes(b.o); b.el.classList.toggle("off", !ok); if (ok) n++; }
  $("#count").textContent = `${n} von ${O.length} Bänden`;
}

/* ---------- Tooltip ---------- */
const tip = $("#tip");
function showTip(b) {
  if (R.cur) return;
  const o = b.o, r = b.el.getBoundingClientRect(), row = b.el.parentElement, rr0 = row.getBoundingClientRect();
  row.style.perspectiveOrigin = `${r.left + r.width / 2 - rr0.left}px ${r.top + r.height / 2 - rr0.top}px`;
  tip.innerHTML = `<b>${esc(o.name)}</b><span>${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"} · ${o.lines} Linien · ${D.fmt(o.games)} Partien</span><br><span>Lernstand ${Math.round(o.mastery * 100)} %</span>${o.due ? ` · <em>${o.due} fällig</em>` : o.mastery === 0 ? " · <u>ungelesen</u>" : ""}`;
  tip.hidden = false;
  const x = clamp(r.left + r.width / 2, 130, innerWidth - 130), y = Math.max(r.top - 14, 128);
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
const hideTip = () => { tip.hidden = true; };
caseEl.addEventListener("pointerover", (e) => { const el = e.target.closest(".bk"); if (el) showTip(el.__b); else hideTip(); });
caseEl.addEventListener("pointerleave", hideTip);
caseEl.addEventListener("focusin", (e) => { const el = e.target.closest(".bk"); if (el) showTip(el.__b); });
caseEl.addEventListener("focusout", hideTip);
caseEl.addEventListener("click", (e) => { const el = e.target.closest(".bk"); if (el) openBook(el.__b); });

/* ---------- Kamera ---------- */
let cam = { s: 1, tx: 0, ty: 0 }, hitEl = null, panTimer = 0;
function pan(b) {
  clearTimeout(panTimer);
  const vr = $("#viewport").getBoundingClientRect(), wr = wall.getBoundingClientRect(), r = b.el.getBoundingClientRect();
  const lx = (r.left + r.width / 2 - wr.left) / cam.s, ly = (r.top + r.height / 2 - wr.top) / cam.s;
  const s = innerWidth < 760 ? 1.6 : 2.1, W = vr.width, H = vr.height;
  const tx = clamp(W / 2 - s * lx, W - s * W, 0), ty = clamp(H / 2 - s * ly, H - s * H, 0);
  cam = { s, tx, ty };
  wall.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  wall.classList.add("focus");
  if (hitEl) hitEl.classList.remove("hit");
  hitEl = b.el; b.el.classList.add("hit"); hideTip();
}
function unpan(now) {
  clearTimeout(panTimer);
  if (hitEl) { hitEl.classList.remove("hit"); hitEl = null; }
  if (cam.s === 1) return;
  cam = { s: 1, tx: 0, ty: 0 };
  if (now) { wall.style.transition = "none"; wall.style.transform = ""; wall.offsetWidth; wall.style.transition = ""; } else wall.style.transform = "translate(0px,0px) scale(1)";
  wall.classList.remove("focus");
}
wall.addEventListener("pointerdown", (e) => { if (cam.s !== 1 && !e.target.closest(".bk")) unpan(); });

/* ---------- Katalog-Karteikarte ---------- */
const idx = $("#idx"), qi = $("#q"), resEl = $("#res");
let results = [], sel = 0, prevIds = new Set();
function openIdx() {
  if (R.cur || R.busy) return;
  idx.classList.add("open"); idx.setAttribute("aria-hidden", "false");
  qi.value = ""; prevIds = new Set(); renderRes(); qi.focus();
}
function closeIdx(keepCam) {
  idx.classList.remove("open"); idx.setAttribute("aria-hidden", "true"); qi.blur();
  if (keepCam && cam.s !== 1) panTimer = setTimeout(() => unpan(), 5000); else unpan();
}
function renderRes() {
  const q = qi.value.trim();
  results = q ? D.search(q).slice(0, 7) : O.filter((o) => o.due).sort((a, b) => b.due - a.due).slice(0, 6);
  sel = 0;
  const head = q ? "" : `<li class="none" style="cursor:default">fällig zuerst · tippe Name, ECO oder Züge (e4 c5)</li>`;
  resEl.innerHTML = head + (results.length ? results.map((o, i) => {
    const fresh = !prevIds.has(o.id);
    return `<li data-i="${i}" class="${i === 0 ? "sel" : ""}"><span class="eco">${o.eco}</span><span class="nm"><span class="t" style="--i:${fresh ? i : 0};${fresh ? "" : "animation:none"}">${esc(o.name)}</span></span><span class="mv">${esc(D.pgn(o.moves.slice(0, 6)))}</span></li>`;
  }).join("") : `<li class="none" style="cursor:default">Kein Eintrag im Katalog.</li>`);
  prevIds = new Set(results.map((o) => o.id));
  if (results[0]) pan(bookOf.get(results[0])); else unpan();
}
function selectRes(i) {
  sel = (i + results.length) % results.length;
  resEl.querySelectorAll("li[data-i]").forEach((li) => li.classList.toggle("sel", +li.dataset.i === sel));
  pan(bookOf.get(results[sel]));
}
qi.addEventListener("input", renderRes);
qi.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); if (results.length) selectRes(sel + 1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); if (results.length) selectRes(sel - 1); }
  else if (e.key === "Enter" && results[sel]) { e.preventDefault(); const b = bookOf.get(results[sel]); closeIdx(true); openBook(b); }
  else if (e.key === "Escape") closeIdx();
});
resEl.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) { const b = bookOf.get(results[+li.dataset.i]); closeIdx(true); openBook(b); } });
idx.addEventListener("pointerdown", (e) => { if (e.target === idx) closeIdx(); });
$("#btn-search").addEventListener("click", openIdx);

/* ---------- Linien eines Buchs ---------- */
function genLines(o) {
  const rr = D.rnd("ln" + o.name), want = Math.max(o.lines, 2);
  const out = [{ moves: o.moves, label: "Hauptlinie" }], seen = new Set([o.moves.join(" ")]);
  for (const x of O) {
    if (out.length >= want) break;
    if (x === o || x.moves.length <= o.moves.length || !o.moves.every((m, i) => x.moves[i] === m)) continue;
    const k = x.moves.join(" "); if (seen.has(k)) continue; seen.add(k);
    out.push({ moves: x.moves, label: x.name.split(": ")[1] || x.name });
  }
  let guard = 0;
  while (out.length < want && guard++ < 120) {
    const base = o.moves.length >= 5 && rr() < 0.35 ? o.moves.length - 1 : o.moves.length;
    const mv = o.moves.slice(0, base), ch = new Chess(); mv.forEach((m) => ch.move(m));
    const add = 2 + Math.floor(rr() * 5) + (o.moves.length - base), moved = new Set();
    for (let i = 0; i < add; i++) {
      const ms = ch.moves({ verbose: true }); if (!ms.length) break;
      let best = null, bs = -99;
      for (const m of ms) {
        let s = rr() * 1.6; const castle = m.flags.includes("k") || m.flags.includes("q");
        if (m.piece === "n" || m.piece === "b") s += m.from[1] === (m.color === "w" ? "1" : "8") ? 2.6 : -1;
        if (castle) s += 3.2;
        if (m.piece === "p") s += "cde".includes(m.from[0]) ? 1.3 : -0.2;
        if (m.piece === "q") s -= 2; if (m.piece === "r") s -= 1.6; if (m.piece === "k" && !castle) s -= 3.5;
        if (m.captured) s += 0.8; if (moved.has(m.from)) s -= 2.5;
        if ((m.piece === "b" || m.piece === "n") && "ah".includes(m.to[0])) s -= 2.6;
        if (m.piece !== "p") { ch.move(m.san); const hit = ch.isAttacked(m.to, m.color === "w" ? "b" : "w"); ch.undo(); if (hit) s -= 3.2; }
        if (s > bs) { bs = s; best = m; }
      }
      ch.move(best.san); mv.push(best.san); moved.add(best.to);
    }
    const k = mv.join(" "); if (seen.has(k)) continue; seen.add(k);
    out.push({ moves: mv, label: `Linie ${out.length + 1}` });
  }
  let dueLeft = o.due;
  out.forEach((l, i) => {
    l.mastery = o.mastery === 0 ? 0 : clamp(o.mastery + (rr() - 0.5) * 0.55 + (i === 0 ? 0.15 : 0), 0.04, 1);
    l.due = dueLeft > 0 && rr() < 0.55 ? (dueLeft--, true) : false;
  });
  if (dueLeft > 0) out[out.length - 1].due = true;
  return out;
}

/* ---------- Leser ---------- */
const rd = $("#reader"), spread = $("#spread"), fly = $("#fly"), pgL = $("#pgL"), pgR = $("#pgR"), leafC = $("#leafC"), leafT = $("#leafT"), stash = $("#stash"), frame = $("#frame"), scrim = $("#scrim");
const R = { cur: null, busy: false, spread: 0, li: 0, ply: 0, lines: [], board: null, P: null, g: null, pane: "L" };

function geom() {
  const vw = innerWidth, vh = innerHeight, mobile = vw < 760;
  let pw, ph;
  if (mobile) { pw = vw - 22; ph = Math.min(vh - 130, pw * 1.5); }
  else { ph = Math.max(380, vh - 124); pw = Math.min(ph * 0.82, (vw - 80) / 2); ph = Math.min(ph, pw / 0.64); }
  return { vw, vh, mobile, pw: Math.round(pw), ph: Math.round(ph), cx: vw / 2, cy: vh / 2 - 12 };
}
function makeCover(o, w, h) {
  const lines = splitName(o.name), maxc = Math.max(...lines.map((l) => l.length));
  const fs = clamp(Math.min(w * 0.118, (w * 0.7) / (maxc * (CW() + 0.04))), 14, 80);
  const el = D.el(`<div class="cv" style="width:${w}px;height:${h}px;font-size:${(w * 0.024).toFixed(1)}px"><i class="cvg t"></i><i class="cvg b"></i><div class="cvin"><div class="cvem" style="font-size:${(w * 0.052).toFixed(1)}px">${esc(o.moves[0])}</div><div class="cvt" style="font-size:${fs.toFixed(1)}px">${lines.map((l) => `<span>${esc(l)}</span>`).join("")}</div><div><div class="cvo">${o.eco}</div><div class="cvf">${o.lines} Linien · ${D.fmt(o.games)} Partien</div></div></div><i class="cvs"></i></div>`);
  return el;
}
function makeCB(o, g, rcw, rch, s0) {
  const d = rcw / s0, cw = g.pw, ch = g.ph, cb = document.createElement("div"); cb.className = "cb";
  const face = (cls, w, h, tf, inner) => { const f = document.createElement("div"); f.className = "fc " + cls; f.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px;transform:${tf}`; if (inner) f.append(inner); cb.append(f); return f; };
  const spf = document.createElement("div"); spf.className = "spf"; spf.style.cssText = `width:${rcw}px;height:${rch}px;transform:scale(${(1 / s0).toFixed(4)})`; spf.append(makeSpine(o, rcw, rch));
  face("spine", d, ch, `translateZ(${cw / 2}px)`, spf);
  face("cover", cw, ch, `rotateY(90deg) translateZ(${d / 2}px)`, makeCover(o, cw, ch));
  face("cover-back", cw, ch, `rotateY(-90deg) translateZ(${d / 2}px)`);
  face("edge", d, ch, `rotateY(180deg) translateZ(${cw / 2}px)`);
  face("edge", d, cw, `rotateX(90deg) translateZ(${ch / 2}px)`);
  face("edge", d, cw, `rotateX(-90deg) translateZ(${ch / 2}px)`);
  return { cb, d };
}
function flight(rc, g, s0, d) {
  const sx = rc.left + rc.width / 2, sy = rc.top + rc.height / 2;
  const sh = g.mobile ? -g.pw / 2 : 0;
  const tx = g.cx + g.pw / 2 + sh, ty = g.cy;
  const T = (x, y, z, s, r) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateZ(${z.toFixed(1)}px) scale(${s.toFixed(4)}) rotateY(${r}deg)`;
  const z0 = -s0 * g.pw / 2, mx = (a, b, t) => a + (b - a) * t;
  return [
    { transform: T(sx, sy, z0, s0, 0), offset: 0 },
    { transform: T(sx, sy - 18, z0 + 300, s0, 0), offset: 0.2 },
    { transform: T(mx(sx, tx, 0.62), mx(sy, ty, 0.62) - 20, 230, mx(s0, 1, 0.5), -52), offset: 0.62 },
    { transform: T(tx, ty, -d / 2, 1, -90), offset: 1 },
  ];
}
const mkShade = () => { const i = document.createElement("i"); i.className = "shade"; return i; };
const setFace = (face, page) => face.replaceChildren(page, mkShade());
async function flip(leaf, dir, ms) {
  const f = leaf.querySelector(".f .shade"), b = leaf.querySelector(".b .shade");
  const opt = { duration: dur(ms), easing: "cubic-bezier(.5,.02,.25,1)", fill: "forwards", direction: dir > 0 ? "normal" : "reverse" };
  const a = leaf.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }], opt);
  f?.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0.6 }], opt);
  b?.animate([{ opacity: 0.6 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0 }], opt);
  await a.finished;
  leaf.style.transform = `rotateY(${dir > 0 ? -180 : 0}deg)`;
  a.cancel();
}
function pageNo(n) { return n; }
function lineBlurb(o) { return o.side === "white" ? "Weiß" : "Schwarz"; }

function buildPages(o) {
  const m = o.meta, W = o.white, Dr = o.draw, B = o.black;
  const nlen = o.name.length, h2s = nlen > 22 ? 1.45 : nlen > 16 ? 1.8 : 2.35;
  const AL = D.el(`<section class="pg pgl"><div class="rh"><span>Inhaltsverzeichnis</span><b>${pageNo(1)}</b></div>
    <h2 style="font-size:${h2s}em">${esc(o.name)}</h2>
    <div class="sub"><span>${o.eco}</span><span>${lineBlurb(o)}</span><span><b>${R.lines.length}</b> Linien</span><span>${FAMS[m.fam].n}</span></div>
    <div class="orn"></div>
    <ul class="toc" role="listbox" aria-label="Linien"></ul>
    <div class="stamps"><button class="stamp s1" data-st="Üben">Üben</button><button class="stamp s2" data-st="Wiederholen">Wiederholen</button><button class="stamp s3" data-st="Ansehen">Ansehen</button><div class="stnote" aria-live="polite"></div></div></section>`);
  const toc = $(".toc", AL);
  R.lines.forEach((l, i) => {
    const st = l.mastery === 0 ? "" : l.mastery < 0.5 ? "s1" : l.mastery < 0.9 ? "s2" : "s3";
    const li = D.el(`<li class="ch" data-i="${i}" tabindex="0" role="option"><i class="dot ${st} ${l.due ? "dueD" : ""}"></i><span class="lb">${esc(l.label)}</span><span class="mv">${esc(D.pgn(l.moves))}</span><span class="pn">${l.due ? '<span class="due">fällig</span>' : ""}${l.moves.length} Z.</span></li>`);
    toc.append(li);
  });
  const AR = D.el(`<section class="pg pgr"><div class="rh"><span class="lnm"></span><b>${pageNo(2)}</b></div>
    <div class="bwrap"><div class="bd"></div></div>
    <div class="ctl"><button data-c="start" aria-label="Zum Anfang">|‹</button><button data-c="prev" aria-label="Zug zurück">‹</button><span class="ply"></span><button data-c="next" aria-label="Zug vor">›</button><button data-c="end" aria-label="Zum Ende">›|</button></div>
    <p class="mvs"></p>
    <div class="mini" title="Weiß ${W} · Remis ${Dr} · Schwarz ${B}"><i class="w" style="flex:${W}"></i><i class="d" style="flex:${Dr}"></i><i class="b" style="flex:${B}"></i></div>
    <div class="pfoot"><span>${o.eco} · ${esc(o.name)}</span><span>W ${W} · R ${Dr} · S ${B}</span></div>
    <button class="curl r" data-turn="1" aria-label="Seite umblättern"></button></section>`);
  const nb = order, at = nb.indexOf(o), near = [];
  for (let k = -4; k <= 4; k++) { const x = nb[at + k]; if (x) near.push(x); }
  const BL = D.el(`<section class="pg pgl"><div class="rh"><span>Auswertung</span><b>${pageNo(3)}</b></div>
    <div class="big">${D.fmt(o.games)}</div><div class="cap">Partien im Katalog</div>
    <div class="wdb"><i class="w" style="flex:${W}">${W}</i><i class="d" style="flex:${Dr}">${Dr}</i><i class="b" style="flex:${B}">${B}</i></div>
    <div class="kv"><span>Weiß / Remis / Schwarz</span><b>${W} · ${Dr} · ${B} %</b><span>Linien</span><b>${R.lines.length}</b><span>fällig</span><b style="color:${o.due ? "var(--a5)" : "inherit"}">${o.due}</b><span>Lernstand</span><b>${Math.round(o.mastery * 100)} %</b></div>
    <div class="ruler" aria-hidden="true"><i class="mk" style="left:${o.mastery * 100}%"></i></div>
    <div class="kv" style="margin-top:1.1em"><span>Lernstand je Linie</span><b></b></div>
    <div class="lbars">${R.lines.map((l) => `<i class="${l.due ? "d" : ""}" style="--v:${Math.max(6, l.mastery * 100)}%" title="${esc(l.label)}"></i>`).join("")}</div>
    <div class="pfoot"><span>${o.eco} · ${esc(o.name)}</span><span></span></div>
    <button class="curl l" data-turn="-1" aria-label="Zurückblättern"></button></section>`);
  const BR = D.el(`<section class="pg pgr"><div class="rh"><span>Im selben Regal</span><b>${pageNo(4)}</b></div>
    <h2 style="font-size:1.5em">Nachbarbände</h2><div class="sub"><span>zum Herausziehen anklicken</span></div><div class="orn"></div>
    <ul class="nbl">${near.map((x) => `<li><button class="${x === o ? "cur" : ""}" data-nb="${x.meta.idx}"><i class="sw" style="--c:${x.meta.col}"></i><span class="t"><b>${esc(x.name)}</b><span>${x.eco} · ${x.lines} Linien${x.due ? " · " + x.due + " fällig" : ""}</span></span><span class="g">${D.fmt(x.games)}</span></button></li>`).join("")}</ul>
    <div class="pfoot"><span>${FAMS[m.fam].n}</span><span></span></div></section>`);
  return { AL, AR, BL, BR };
}

function renderMoves() {
  const l = R.lines[R.li], p = $(".mvs", R.P.AR);
  let h = "";
  l.moves.forEach((s, i) => { if (i % 2 === 0) h += `<span class="n">${i / 2 + 1}.</span>`; h += `<span class="m" data-ply="${i + 1}">${esc(s)}</span> `; });
  p.innerHTML = h; $(".lnm", R.P.AR).textContent = `${l.label} · ${l.moves.length} Halbzüge`;
  $$(".ch", R.P.AL).forEach((c, i) => c.classList.toggle("cur", i === R.li));
}
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function showPly(n, animate = true) {
  const l = R.lines[R.li]; n = clamp(n, 0, l.moves.length); R.ply = n;
  if (n === 0) R.board.setArrows([]);
  R.board.setMoves(l.moves.slice(0, n), { animate });
  $(".ply", R.P.AR).textContent = `${n} / ${l.moves.length}`;
  $$(".m", R.P.AR).forEach((m) => m.classList.toggle("cur", +m.dataset.ply === n));
  const cur = $(".m.cur", R.P.AR); cur?.scrollIntoView({ block: "nearest" });
}
async function selectLine(i) {
  if (R.busy) return;
  R.li = i; renderMoves();
  if (R.spread === 1) await turn(-1);
  if (R.g.mobile) setPane("R");
  showPly(R.lines[i].moves.length);
}
function setPane(p) {
  R.pane = p;
  if (!R.g.mobile) return;
  spread.style.setProperty("--shift", (p === "L" ? R.g.pw / 2 : -R.g.pw / 2) + "px");
  $$("#pane button").forEach((b) => b.classList.toggle("on", b.dataset.p === p));
}

async function openBook(b) {
  if (R.busy) return;
  if (R.cur) { if (R.cur === b) return; await closeBook(true); }
  R.busy = true; R.cur = b; hideTip(); if (idx.classList.contains("open")) closeIdx(true);
  const o = b.o, g = geom(); R.g = g;
  R.lines = genLines(o); R.li = 0; R.spread = 0;
  R.P = buildPages(o);
  rd.hidden = false; rd.style.setProperty("--pw", g.pw + "px"); rd.style.setProperty("--ph", g.ph + "px"); rd.style.setProperty("--fam", o.meta.col);
  spread.classList.remove("vis"); frame.classList.remove("on");
  spread.style.transition = "none"; spread.style.setProperty("--shift", g.mobile ? -g.pw / 2 + "px" : "0px"); spread.offsetWidth; spread.style.transition = "";
  pgL.replaceChildren(); pgR.replaceChildren(R.P.AR); stash.append(R.P.AL, R.P.BL, R.P.BR);
  $$("#pane button").forEach((x) => x.classList.toggle("on", x.dataset.p === "R"));
  R.board = new Board($(".bd", R.P.AR), { step: 150 });
  R.board.onmove = (m) => R.board.setArrows([{ from: m.from, to: m.to, color: "var(--a1)", w: 11, o: 0.75 }]);
  renderMoves(); $(".ply", R.P.AR).textContent = `0 / ${R.lines[0].moves.length}`;
  scrim.classList.add("on");
  const rc = b.el.getBoundingClientRect(), s0 = rc.height / g.ph;
  b.el.classList.add("gone");
  const { cb, d } = makeCB(o, g, rc.width, rc.height, s0);
  fly.replaceChildren(cb);
  const a = cb.animate(flight(rc, g, s0, d), { duration: dur(1100), easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
  await a.finished;
  // flach: aufgeschlagener Deckel
  setFace($(".f", leafC), makeCover(o, g.pw, g.ph)); setFace($(".b", leafC), R.P.AL);
  leafC.hidden = false; leafC.style.transform = "rotateY(0deg)"; leafT.hidden = true;
  spread.classList.add("vis"); fly.replaceChildren();
  frame.classList.add("on");
  await wait(60);
  await flip(leafC, 1, 1000);
  pgL.replaceChildren(R.P.AL); leafC.hidden = true;
  R.busy = false;
  if (g.mobile) setPane("L");
  $("#btn-close").classList.add("on"); $("#hint").classList.add("on"); setTimeout(() => $("#hint").classList.remove("on"), 5200);
  showPly(R.lines[0].moves.length);
}

async function closeBook(fast) {
  if (!R.cur || R.busy) return;
  R.busy = true;
  const b = R.cur, o = b.o, g = R.g, k = fast ? 0.62 : 1;
  $("#btn-close").classList.remove("on"); $("#hint").classList.remove("on");
  if (R.spread === 1) { pgL.replaceChildren(R.P.AL); pgR.replaceChildren(R.P.AR); R.spread = 0; }
  if (g.mobile) { setPane("R"); await wait(300); }
  setFace($(".f", leafC), makeCover(o, g.pw, g.ph)); setFace($(".b", leafC), R.P.AL);
  pgL.replaceChildren(); leafC.hidden = false; leafC.style.transform = "rotateY(-180deg)";
  await flip(leafC, -1, 800 * k);
  frame.classList.remove("on");
  const rc = b.el.getBoundingClientRect(), s0 = rc.height / g.ph;
  const { cb, d } = makeCB(o, g, rc.width, rc.height, s0);
  fly.replaceChildren(cb); spread.classList.remove("vis"); leafC.hidden = true; scrim.classList.remove("on");
  const a = cb.animate(flight(rc, g, s0, d), { duration: dur(950 * k), easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards", direction: "reverse" });
  await a.finished;
  fly.replaceChildren(); b.el.classList.remove("gone");
  b.el.animate([{ transform: "translateZ(0) scale(1.05) translateY(-8px)" }, { transform: "none" }], { duration: dur(500), easing: "cubic-bezier(.3,1.6,.5,1)" });
  rd.hidden = true; R.cur = null; R.busy = false; R.board = null; stash.replaceChildren(); pgL.replaceChildren(); pgR.replaceChildren();
  if (!fast) unpan();
}

async function turn(dir) {
  if (R.busy || !R.cur) return;
  if ((dir > 0 && R.spread === 1) || (dir < 0 && R.spread === 0)) return;
  R.busy = true; const P = R.P;
  if (dir > 0) {
    setFace($(".f", leafT), P.AR); setFace($(".b", leafT), P.BL);
    pgR.replaceChildren(P.BR); leafT.hidden = false; leafT.style.transform = "rotateY(0deg)";
    await flip(leafT, 1, 950);
    pgL.replaceChildren(P.BL); leafT.hidden = true; stash.append(P.AL, P.AR); R.spread = 1;
    $$(".lbars i", P.BL).forEach((x) => (x.style.height = x.style.getPropertyValue("--v")));
  } else {
    setFace($(".f", leafT), P.AR); setFace($(".b", leafT), P.BL);
    pgL.replaceChildren(P.AL); leafT.hidden = false; leafT.style.transform = "rotateY(-180deg)";
    await flip(leafT, -1, 950);
    pgR.replaceChildren(P.AR); leafT.hidden = true; stash.append(P.BL, P.BR); R.spread = 0;
  }
  if (R.g.mobile) setPane("L");
  R.busy = false;
}

rd.addEventListener("click", (e) => {
  const t = e.target;
  if (t === scrim) { closeBook(); return; }
  const ch = t.closest(".ch"); if (ch) { selectLine(+ch.dataset.i); return; }
  const c = t.closest("[data-c]");
  if (c && R.board) { const n = R.lines[R.li].moves.length, a = c.dataset.c; showPly(a === "start" ? 0 : a === "end" ? n : R.ply + (a === "next" ? 1 : -1)); return; }
  const m = t.closest(".m"); if (m) { showPly(+m.dataset.ply); return; }
  const tn = t.closest("[data-turn]"); if (tn) { turn(+tn.dataset.turn); return; }
  const nb = t.closest("[data-nb]"); if (nb) { openBook(books[+nb.dataset.nb]); return; }
  const st = t.closest(".stamp");
  if (st) { st.classList.remove("press"); st.offsetWidth; st.classList.add("press"); const n = $(".stnote", R.P.AL); n.textContent = `${st.dataset.st}: ${R.lines[R.li].label} vorgemerkt (Demo)`; return; }
  const pn = t.closest("#pane button"); if (pn) setPane(pn.dataset.p);
});
rd.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList?.contains("ch")) selectLine(+e.target.dataset.i); });
$("#btn-close").addEventListener("click", () => closeBook());

/* ---------- Steuerung ---------- */
$("#sortG").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.dataset.sort === state.sort) return;
  state.sort = b.dataset.sort; $$("#sortG button").forEach((x) => x.classList.toggle("on", x === b)); layout(true);
});
$("#filtG").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  state.filter = b.dataset.f; $$("#filtG button").forEach((x) => x.classList.toggle("on", x === b)); applyFilter();
});
addEventListener("keydown", (e) => {
  const typing = e.target.closest?.("input,textarea");
  if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); idx.classList.contains("open") ? closeIdx() : openIdx(); return; }
  if (typing) return;
  if (e.key === "/" ) { e.preventDefault(); openIdx(); return; }
  if (e.key === "Escape" && idx.classList.contains("open")) { closeIdx(); return; }
  if (R.cur) {
    const k = e.key.toLowerCase();
    if (k === "n" || e.key === "PageDown") { e.preventDefault(); turn(1); }
    else if (k === "p" || e.key === "PageUp") { e.preventDefault(); turn(-1); }
    else if (k === "z" || e.key === "Backspace") { e.preventDefault(); closeBook(); }
  }
});
let rz = 0;
addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!R.cur) { unpan(true); fitAll(); } }, 160); });
addEventListener("labtheme", () => requestAnimationFrame(() => { if (!R.cur) fitAll(); }));

/* ---------- Start ---------- */
buildCase();
books.forEach((b) => bookOf.set(b.o, b));
order = [];
layout(false);
fitAll();
applyFilter();
document.fonts?.ready.then(() => fitAll());
window.__lab = { openBook: (i) => openBook(books[i]), books };

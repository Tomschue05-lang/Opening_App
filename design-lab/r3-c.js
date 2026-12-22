/* R3-C Plakat: ein Magazin-Poster aus Riesen-Typografie. Kein Baum, kein Orbit: ein Fortschrittszustand (Fokus 0..n) wird per Rad,
   Touch und Tasten bewegt; ein Klick flutet den Schirm mit dem gewählten Wort, das als Brotkrume an der Schiene landet. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ROOT = D.buildTree();
const CYC = ["--a1", "--a2", "--a3", "--a4", "--a6"];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPRING = "cubic-bezier(.3,1.4,.4,1)";
const PASS = { all: () => true, white: (o) => o.side === "white", black: (o) => o.side === "black", due: (o) => o.due > 0, new: (o) => o.mastery === 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (a, n) => ((a % n) + n) % n;
const wrapd = (d, n) => { d = mod(d, n); return d > n / 2 ? d - n : d; };
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nodeAt = (path) => D.nodeAt(ROOT, path);
const sidePre = (ply) => (ply % 2 ? Math.ceil(ply / 2) + "." : ply / 2 + "…");

const S = {
  path: [], poster: null, filter: "all", expanded: false, entries: [], nodes: [], mode: "v",
  f: 0, ft: 0, fv: 0, focus: -1, hover: -1, busy: false, search: false, ready: false,
  mx: 0, mxT: null, mv: 0, pause: 0, W: 0, H: 0, fs: 300, hl: null,
  num: { cur: 0, tgt: 0, txt: "" }, pct: { cur: 0, tgt: 0 }, board: null, pboard: null,
};

/* ---------- Textbreite messen (versteckter Messer, vermeidet Layout-Thrash) ---------- */
const msr = document.createElement("span");
msr.style.cssText = "position:fixed;left:-9999px;top:0;visibility:hidden;white-space:pre;font:var(--display-weight) 100px/1 var(--font-display);letter-spacing:var(--display-tracking)";
document.body.appendChild(msr);
const wcache = new Map();
function textW100(text) {
  const key = document.documentElement.dataset.theme + "|" + text;
  if (!wcache.has(key)) { msr.innerHTML = text; wcache.set(key, msr.getBoundingClientRect().width || 1); }
  return wcache.get(key);
}

/* ---------- Statistik über gefilterte Openings ---------- */
function stat(list) {
  const n = list.length, g = list.reduce((s, o) => s + o.games, 0) || 1;
  const top = [...list].sort((a, b) => b.games - a.games);
  return {
    n, g: list.reduce((s, o) => s + o.games, 0), top,
    mastery: n ? list.reduce((s, o) => s + o.mastery, 0) / n : 0,
    due: list.reduce((s, o) => s + o.due, 0), lines: list.reduce((s, o) => s + o.lines, 0),
    w: list.reduce((s, o) => s + o.white * o.games, 0) / g, d: list.reduce((s, o) => s + o.draw * o.games, 0) / g, b: list.reduce((s, o) => s + o.black * o.games, 0) / g,
  };
}
const fmtParts = (v) => v >= 1e6 ? [(v / 1e6).toFixed(1), "M"] : v >= 1e3 ? [String(Math.round(v / 1e3)), "k"] : [String(Math.round(v)), ""];
const passFn = () => PASS[S.filter];

/* ---------- Optionen des aktuellen Knotens ---------- */
function kidsOf(node) {
  const p = passFn();
  return node.kids.map((k) => ({ node: k, list: k.all.filter(p) })).filter((x) => x.list.length);
}
function computeOpts() {
  const node = nodeAt(S.path), root = !S.path.length;
  let kids = kidsOf(node);
  kids.forEach((k) => { k.st = stat(k.list); k.san = k.node.san; k.g = k.st.g; });
  if (root) kids.sort((a, b) => { const ia = D.FIRST.findIndex((f) => f.san === a.san), ib = D.FIRST.findIndex((f) => f.san === b.san); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || b.g - a.g; });
  else kids.sort((a, b) => b.g - a.g);
  const gmax = Math.max(1, ...kids.map((k) => k.g));
  kids.forEach((k, i) => { k.pop = 0.62 + 0.38 * Math.sqrt(k.g / gmax); k.color = CYC[i % 5]; k.pre = sidePre(k.node.ply); k.label = k.pre + k.san; });
  const limit = root ? 5 : 7;
  const vis = S.expanded ? kids : kids.slice(0, limit);
  const rest = kids.slice(vis.length);
  const entries = vis.slice();
  if (rest.length) {
    const list = rest.flatMap((k) => k.list);
    entries.push({ more: true, san: "+" + rest.length, pre: "", pop: 0.46, color: "--dim", list, st: stat(list), label: "weitere", rest: rest.length });
  } else if (S.expanded && kids.length > limit) {
    const list = kids.flatMap((k) => k.list);
    entries.push({ more: true, less: true, san: "−", pre: "", pop: 0.46, color: "--dim", list, st: stat(list), label: "weniger" });
  }
  if (!entries.length) entries.push({ empty: true, san: "Leer", pre: "", pop: 1, color: "--faint", list: [], st: stat([]), label: "leer" });
  S.entries = entries; S.vis = vis;
  S.mode = entries.length > 7 ? "h" : "v";
}

/* ---------- Items bauen und messen ---------- */
function mkItem(idx, copy) {
  const e = S.entries[idx], b = document.createElement("button");
  b.className = "item" + (e.more ? " more" : "") + (e.empty ? " empty" : "");
  b.style.setProperty("--c", `var(${e.color})`); b.style.setProperty("--n", idx);
  const t = (e.pre ? `<small>${esc(e.pre)}</small>` : "") + esc(e.san);
  b.innerHTML = `<span class="m"><span class="line" aria-hidden="true">${t}</span><span class="fill" aria-hidden="true">${t}</span></span>`;
  b.setAttribute("aria-label", e.empty ? "Keine Treffer in diesem Filter" : e.more ? (e.less ? "weniger anzeigen" : e.rest + " weitere Züge") : e.label + ", " + D.fmt(e.st.g) + " Partien");
  if (copy > 0) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }
  b.addEventListener("click", () => choose(idx, b));
  b.addEventListener("focus", () => { if (S.mode === "v") S.ft = idx; });
  b.addEventListener("pointerenter", () => { if (S.mode === "h") S.hover = idx; });
  b.addEventListener("pointerleave", () => { if (S.mode === "h") { S.hover = -1; S.pause = performance.now() + 700; } });
  $("#list").appendChild(b);
  return { el: b, fill: b.querySelector(".fill"), idx, c: copy, fo: 0, vis: true, br: 0 };
}
function buildItems() {
  $("#list").innerHTML = "";
  S.nodes = S.entries.map((_, i) => mkItem(i, 0));
}
function layout() {
  const list = $("#list"), r = list.getBoundingClientRect();
  S.W = r.width; S.H = r.height; S.narrow = innerWidth <= 820;
  S.fs = S.mode === "v" ? S.H * (S.narrow ? 0.7 : 0.8) : S.H * (S.narrow ? 0.7 : 0.78);
  list.style.setProperty("--fs", S.fs + "px");
  S.lineH = S.fs * 0.8;
  const logical = S.nodes.filter((n) => n.c === 0);
  logical.forEach((n) => { n.w = n.el.offsetWidth || 1; });
  if (S.mode === "v") {
    const padL = clamp(S.W * 0.03, 14, 56), zoneW = S.W * (S.narrow ? 0.94 : 0.64) - padL;
    logical.forEach((n) => { n.fit = Math.min(1, zoneW / n.w); });
    S.padL = padL;
  } else {
    const gap = S.H * 0.16, w = [], base = []; let x = 0;
    logical.forEach((n) => { const s = Math.min(S.entries[n.idx].pop, (S.W * 0.62) / n.w); n.s = s; w.push(n.w * s); base.push(x); x += n.w * s + gap; });
    const Wt = x, maxW = Math.max(...w);
    const copies = Math.max(2, Math.ceil((S.W + maxW) / Wt) + 1);
    for (let c = 1; c < copies; c++) for (let i = 0; i < S.entries.length; i++) if (!S.nodes.some((n) => n.idx === i && n.c === c)) S.nodes.push(mkItem(i, c));
    S.nodes = S.nodes.filter((n) => n.c < copies);
    S.hl = { w, base, Wt, fx: S.W * (S.narrow ? 0.4 : 0.27), gap };
    S.nodes.forEach((n) => { n.s = logical[n.idx].s; });
  }
}

/* ---------- Fokus, Panel ---------- */
function setFocus(idx) {
  idx = clamp(idx, 0, S.entries.length - 1);
  if (idx === S.focus) return;
  S.focus = idx;
  const e = S.entries[idx], st = e.st, n = S.entries.length;
  const chap = S.path.length ? "Nach " + D.pgn(S.path) : "Die fünf Eröffnungen";
  $("#pchap").textContent = S.expanded && !S.path.length ? "Alle Erstzüge" : chap;
  $("#pidx").textContent = pad(Math.min(idx + 1, n)) + "/" + pad(n);
  const [mainT, unit] = fmtParts(st.g);
  const panel = $("#panel"), a = $(".p-a"), nfs = $("#pnum");
  nfs.textContent = mainT; $("#punit").textContent = unit;
  // Zielgröße der Zahl messen
  panel.style.setProperty("--nfs", "100px");
  const w100 = (nfs.offsetWidth + $("#punit").offsetWidth) || 1;
  const maxH = panel.clientHeight * (S.mode === "h" ? 0.5 : 0.27);
  S.nfsT = Math.min(maxH / 0.78, (a.clientWidth || 300) * 100 / w100 * 0.98, 520);
  panel.style.setProperty("--nfs", S.nfsT + "px");
  S.num.tgt = st.g; S.num.txt = "";
  $("#plbl").innerHTML = e.empty ? "Kein Opening in diesem Filter" : `Partien · <b>${st.n}</b> ${st.n === 1 ? "Opening" : "Openings"} · <b>${st.due}</b> fällig`;
  const top = st.top[0];
  const nm = e.node && e.node.here.find(passFn()) || top;
  S.panelOpening = nm || null;
  $("#pn1").textContent = e.empty ? "Filter wechseln" : e.more ? (e.less ? "Weniger anzeigen" : e.rest + " weitere Züge") : nm ? nm.name : "";
  $("#pn2").textContent = e.empty || e.more ? "" : st.n > 1 ? "+" + (st.n - 1) : nm ? nm.eco : "";
  $("#pname").disabled = !nm || e.more || e.empty;
  const pct = Math.round(st.mastery * 100);
  $("#pbar").style.setProperty("--p", pct + "%"); $("#pbt").textContent = "Lernstand " + pct + " %";
  const wdb = $("#pwdb");
  [["w", st.w], ["d", st.d], ["b", st.b]].forEach(([k, v]) => { const i = wdb.querySelector("." + k); i.style.flexGrow = Math.max(8, Math.round(v)); i.querySelector("b").textContent = Math.round(v); });
  if (!RM) { $("#pname").animate([{ opacity: 0, transform: "translateX(-18px)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: SPRING }); $("#plbl").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); }
  // Brett: Pfeile zu allen sichtbaren Optionen, der Fokus leuchtet
  if (S.board) S.board.setArrows(S.entries.filter((x) => x.node).map((x) => ({ from: x.node.from, to: x.node.to, color: `var(${x.color})`, w: 9 + 11 * x.pop, o: S.entries[idx] === x ? 1 : 0.28 })));
  const g = $("#ghost"); g.textContent = e.empty ? "" : e.san; g.classList.remove("in"); void g.offsetWidth; g.classList.add("in");
  hotPattern(e);
  $$("#ticks i").forEach((t, i) => t.classList.toggle("on", i === idx));
}
function tweenNum(dt) {
  const n = S.num; if (n.cur === n.tgt) return;
  n.cur += (n.tgt - n.cur) * Math.min(1, dt * 8); if (Math.abs(n.tgt - n.cur) < 0.5 + n.tgt * 0.002) n.cur = n.tgt;
  const [t, u] = fmtParts(n.cur), txt = t + u;
  if (txt !== n.txt) { n.txt = txt; $("#pnum").textContent = t; $("#punit").textContent = u; }
}
function tweenPct(dt) {
  const p = S.pct; if (p.cur === p.tgt) return;
  p.cur += (p.tgt - p.cur) * Math.min(1, dt * 5); if (Math.abs(p.tgt - p.cur) < 0.3) p.cur = p.tgt;
  $("#ptpct").textContent = Math.round(p.cur);
}

/* ---------- Hintergrundmuster aus allen Namen ---------- */
const patSpans = new Map();
function buildPattern() {
  const names = D.OPENINGS, bg = $("#bgpat"); let h = "";
  for (let r = 0; r < 16; r++) for (let k = 0; k < names.length; k++) { const o = names[(k * 7 + r * 11) % names.length]; h += `<span data-o="${o.id}">${esc(o.name)}</span> `; }
  bg.innerHTML = h;
  $$("span", bg).forEach((s) => { const id = s.dataset.o; if (!patSpans.has(id)) patSpans.set(id, []); patSpans.get(id).push(s); });
}
let hotIds = new Set(), inIds = new Set();
function setSet(prevSet, nextSet, cls) {
  prevSet.forEach((id) => { if (!nextSet.has(id)) (patSpans.get(id) || []).forEach((s) => s.classList.remove(cls)); });
  nextSet.forEach((id) => { if (!prevSet.has(id)) (patSpans.get(id) || []).forEach((s) => s.classList.add(cls)); });
}
function hotPattern(e) {
  const node = S.poster ? nodeAt(S.poster.moves) : nodeAt(S.path), p = passFn();
  const inn = new Set(node.all.filter(p).map((o) => o.id));
  const hot = new Set(S.poster ? [S.poster.id] : (e && e.list ? e.list : []).map((o) => o.id));
  setSet(inIds, inn, "hot2"); setSet(hotIds, hot, "hot"); inIds = inn; hotIds = hot;
}

/* Chrome-Layoutfehler: Brett (size-container, absolut positionierte SVGs) bekommt nach Moduswechsel manchmal keine Boxen. Anstupsen hilft. */
function kickBoards() {
  const kick = () => ["#bd", "#pbd"].forEach((id) => { const e = $(id); if (!e || !e.offsetWidth) return; const bg = $(".abd-bg", e); if (bg && bg.getBoundingClientRect().width === 0) { e.style.display = "none"; void e.offsetWidth; e.style.display = ""; } });
  requestAnimationFrame(kick); setTimeout(kick, 250); setTimeout(kick, 900);
}

/* ---------- Rendern ---------- */
function setState(path, poster) {
  S.path = path; S.poster = poster; S.expanded = false; S.f = S.ft = S.fv = 0; S.mx = 0; S.mxT = null; S.focus = -1; S.hover = -1; S.mv = 0;
  render();
}
function render() {
  document.body.classList.toggle("is-poster", !!S.poster);
  $("#back").disabled = !S.path.length && !S.poster;
  updateRail(); updateFilters();
  if (S.poster) renderPoster(); else renderLevel();
  kickBoards();
}
function renderLevel() {
  computeOpts();
  $("#view").className = "mode-" + S.mode;
  S.f = clamp(S.f, 0, S.entries.length - 1); S.ft = clamp(S.ft, 0, S.entries.length - 1);
  buildItems(); layout();
  $("#ticks").innerHTML = S.entries.map(() => "<i></i>").join("");
  if (S.board) S.board.setMoves(S.path);
  S.focus = -1; S.num.cur = 0; S.num.txt = "";
  setFocus(S.mode === "v" ? Math.round(S.f) : 0);
  S.ready = true;
}
function updateRail() {
  const c = $("#crumbs");
  let h = `<button class="k${!S.path.length && !S.poster ? " cur" : ""}" data-d="0" aria-label="Start">Start</button>`;
  S.path.forEach((s, i) => {
    const cur = i === S.path.length - 1 && !S.poster;
    h += `<span class="sp" aria-hidden="true">·</span><button data-d="${i + 1}" class="${cur ? "cur" : ""}">${i % 2 === 0 ? i / 2 + 1 + "." : ""}${esc(s)}</button>`;
  });
  if (S.poster) h += `<span class="sp" aria-hidden="true">·</span><button class="cur" data-d="${S.path.length}" data-p="1">${esc(S.poster.eco)}</button>`;
  c.innerHTML = h;
  // Schriftgröße so wählen, dass der ganze Pfad in die Schiene passt
  const labs = ["Start", ...S.path.map((s, i) => (i % 2 === 0 ? i / 2 + 1 + "." : "") + s), ...(S.poster ? [S.poster.eco] : [])];
  const avail = innerHeight - 18 - 76 - labs.length * 20 - (labs.length - 1) * 16;
  const w100 = labs.reduce((s, l) => s + textW100(esc(l)), 0) || 1;
  c.style.setProperty("--cf", clamp(avail * 100 / w100, 11, 21) + "px");
}
function updateFilters() {
  $$("#filters button").forEach((b) => { b.classList.toggle("on", b.dataset.f === S.filter); b.querySelector("sup").textContent = D.OPENINGS.filter(PASS[b.dataset.f]).length; });
}

/* Poster-Finale */
function renderPoster() {
  const o = S.poster, node = nodeAt(o.moves);
  S.ready = true;
  $("#ptmeta").innerHTML = `<b>${o.eco}</b><span>${o.side === "white" ? "Weiß" : "Schwarz"}</span><span>${o.ply} Halbzüge</span><span>${o.lines} Linien</span>`;
  const words = o.name.split(" ");
  $("#ptname").innerHTML = words.map((w, i) => `<span class="ln ${i % 2 ? "o" : "f"}" style="--c:var(${CYC[i % 5]});--n:${i}"><span>${esc(w)}</span></span>`).join("");
  $("#ptpgn").innerHTML = D.pgn(o.moves).split(" ").map((t, i, a) => i === a.length - 1 ? `<b>${esc(t)}</b>` : esc(t)).join(" ");
  S.pct.cur = 0; S.pct.tgt = Math.round(o.mastery * 100); $("#ptpct").textContent = "0";
  $("#ptlbl").innerHTML = `Lernstand · <b>${o.due}</b> fällig · ${D.fmt(o.games)} Partien`;
  const wdb = $("#ptwdb");
  [["w", o.white], ["d", o.draw], ["b", o.black]].forEach(([k, v]) => { const i = wdb.querySelector("." + k); i.style.flexGrow = Math.max(8, v); i.querySelector("b").textContent = v; });
  const deeper = $("#ptdeeper"), nk = kidsOf(node).length;
  deeper.hidden = !nk; deeper.textContent = "Tiefer · " + nk;
  S.pboard = new Board($("#pbd"), { step: 230 }); S.pboard.setMoves(o.moves);
  fitPoster();
  hotPattern(null);
  $$("#ticks i").forEach((t) => t.classList.remove("on"));
  $("#ticks").innerHTML = "";
}
function fitPoster() {
  if (!S.poster) return;
  const left = $(".pt-left"), lines = $$("#ptname .ln");
  const availW = left.clientWidth - 14, availH = left.clientHeight - 90 - (innerWidth <= 820 ? 0 : 0);
  const capH = (availH - (lines.length - 1) * 8) / (lines.length * 0.8);
  lines.forEach((ln) => { const w = textW100($("span", ln).textContent); ln.style.fontSize = Math.max(18, Math.min(100 * availW / w, capH)) + "px"; });
  const right = $(".pt-right"), pc = $("#ptpct"), r = right.querySelector(".pt-pctrow");
  right.style.setProperty("--pfs", "100px");
  const w100 = pc.offsetWidth + $(".pt-pctu").offsetWidth || 1;
  right.style.setProperty("--pfs", Math.min(right.clientHeight * 0.3 / 0.78, right.clientWidth * 100 / w100 * 0.96, 480) + "px");
}

/* ---------- Auswahl und Morph ---------- */
function pickOpening(e) {
  return e.node.here.find(passFn()) || e.st.top[0];
}
function choose(i, el) {
  if (S.busy || S.search) return;
  const e = S.entries[i]; if (!e || e.empty) return;
  if (e.more) { S.expanded = !S.expanded; S.hover = -1; const keep = S.f; S.focus = -1; renderLevel(); S.f = S.ft = Math.min(keep, S.entries.length - 1); return; }
  const rect = (el || $$(".item", $("#list")).find((x) => x.style.getPropertyValue("--n") == i) || $("#list")).getBoundingClientRect();
  if (!kidsOf(e.node).length) { const o = pickOpening(e); return morph(o.name, rect, () => setState(o.moves, o)); }
  morph(e.label, rect, () => setState([...S.path, e.san], null));
}
function openOpening(o, rect) { if (!o || S.busy) return; morph(o.name, rect || null, () => setState(o.moves, o)); }

async function morph(label, rect, apply) {
  if (S.busy) return;
  if (RM) { apply(); return; }
  S.busy = true;
  const fl = $("#flood"), fw = $("#fw"), W = innerWidth, H = innerHeight;
  const lines = label.split(" ");
  fw.innerHTML = lines.map((l) => esc(l)).join("\n");
  const maxLine = Math.max(...lines.map((l) => textW100(esc(l))));
  const fs = Math.min(100 * W * 0.88 / maxLine, (H * 0.86) / (lines.length * 0.8), 700);
  fw.style.fontSize = fs + "px"; fw.style.lineHeight = ".8";
  const cx = rect ? rect.left + rect.width / 2 : W / 2, cy = rect ? rect.top + rect.height / 2 : H / 2;
  const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
  const s0 = rect ? clamp(rect.width / (maxLine * fs / 100), 0.03, 1) : 0.3;
  fl.hidden = false;
  fl.animate([{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${R}px at ${cx}px ${cy}px)` }], { duration: 480, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" });
  fw.animate([{ transform: `translate(${cx - W / 2}px,${cy - H / 2}px) scale(${s0})` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.34,1.56,.5,1)", fill: "forwards" });
  await sleep(640);
  $("#app").style.setProperty("--d", "260ms");
  apply();
  fw.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.12)" }], { duration: 380, easing: "ease-in", fill: "forwards" });
  const col = fl.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 calc(100% - var(--rail)) 0 0)" }], { duration: 760, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
  await col.finished.catch(() => {});
  fl.getAnimations().forEach((a) => a.cancel()); fw.getAnimations().forEach((a) => a.cancel());
  fl.hidden = true; $("#app").style.setProperty("--d", "0ms"); S.busy = false;
}

/* ---------- Navigation ---------- */
function ascendTo(depth) {
  if (S.busy) return;
  const same = depth === S.path.length && !S.poster; if (same) return;
  $("#app").style.setProperty("--d", "0ms");
  setState(S.path.slice(0, depth), null);
}
function goBack() {
  if (S.busy) return;
  if (S.poster) { const node = nodeAt(S.poster.moves); setState(kidsOf(node).length ? S.path : S.path.slice(0, -1), null); }
  else if (S.path.length) setState(S.path.slice(0, -1), null);
}
function step(dir) {
  if (S.busy || S.search || S.poster) return;
  const n = S.entries.length;
  if (S.mode === "v") S.ft = clamp(Math.round(S.ft) + dir, 0, n - 1);
  else { const i1 = mod((S.focus < 0 ? 0 : S.focus) + dir, n), H = S.hl; S.mxT = H.base[i1] + H.w[i1] / 2 - H.fx; S.hover = -1; }
}

/* ---------- Frame-Schleife ---------- */
const sdTab = [1, 0.5, 0.3, 0.2, 0.14];
const sd = (a) => a >= 4 ? 0.14 : sdTab[Math.floor(a)] + (sdTab[Math.floor(a) + 1] - sdTab[Math.floor(a)]) * (a - Math.floor(a));
const cumTab = [0, 0.75, 1.15, 1.4, 1.57];
const cum = (a) => { if (a >= 4) return 1.57 + (a - 4) * 0.14; const k = Math.floor(a); return cumTab[k] + (a - k) * (sdTab[k] + sd(a)) / 2; };
let last = performance.now();
function frameV(dt, t) {
  const n = S.entries.length;
  S.fv += ((S.ft - S.f) * 120 - S.fv * 16) * dt; S.f += S.fv * dt; S.f = clamp(S.f, -0.35, n - 1 + 0.35);
  if (Math.abs(S.ft - S.f) < 0.0004 && Math.abs(S.fv) < 0.002) { S.f = S.ft; S.fv = 0; }
  const fi = clamp(Math.round(S.f), 0, n - 1); if (fi !== S.focus) setFocus(fi);
  const skew = clamp(-S.fv * 1.5, -12, 12), lh = S.lineH;
  for (const it of S.nodes) {
    const d = it.idx - S.f, a = Math.abs(d);
    if (a > 4.4) { if (it.vis) { it.el.style.visibility = "hidden"; it.vis = false; } continue; }
    if (!it.vis) { it.el.style.visibility = ""; it.vis = true; }
    const e = S.entries[it.idx], s = sd(a) * e.pop * it.fit;
    const y = S.H / 2 + Math.sign(d) * cum(a) * lh - lh / 2;
    const x = S.padL + (it.idx % 2 ? 1 : 0) * Math.min(a, 1.6) * S.W * 0.028 + S.fv * (it.idx % 2 ? 1 : -1) * 14;
    it.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) skewX(${skew.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    it.el.style.opacity = a < 2.8 ? 1 : clamp(1 - (a - 2.8) / 1.5, 0, 1);
    it.el.style.pointerEvents = a > 3.6 ? "none" : "";
    const fo = clamp(1 - a * 1.7, 0, 1); it.fill.style.opacity = fo;
    const br = a < 0.6 && !RM ? Math.sin(t * 1.7) * 0.014 * fo : 0;
    if (br !== it.br) { it.el.style.setProperty("--br", br.toFixed(4)); it.br = br; }
  }
}
function frameH(dt, t, now) {
  const H = S.hl; if (!H) return;
  const hovered = S.hover >= 0; let moved = 0;
  if (S.mxT != null) { const diff = wrapd(S.mxT - S.mx, H.Wt); S.mx += diff * Math.min(1, dt * 7); moved = diff * 7; if (Math.abs(diff) < 0.6) { S.mx = S.mxT; S.mxT = null; S.pause = now + 2600; } }
  else if (!hovered && now > S.pause && !RM) { S.mx += 46 * dt; moved = 46; }
  S.mv += (moved - S.mv) * Math.min(1, dt * 6);
  const m = mod(S.mx, H.Wt); let best = -1, bd = 1e9;
  for (const it of S.nodes) {
    const w = H.w[it.idx]; it.x = H.base[it.idx] + it.c * H.Wt - m; it.sw = w;
    if (!hovered && S.mxT == null && it.x + w > 0 && it.x < S.W) { const d = Math.abs(it.x + w / 2 - H.fx); if (d < bd) { bd = d; best = it.idx; } }
    else if (!hovered && S.mxT != null && it.x + w > 0 && it.x < S.W) { const d = Math.abs(it.x + w / 2 - H.fx); if (d < bd) { bd = d; best = it.idx; } }
  }
  const f = hovered ? S.hover : best; if (f >= 0 && f !== S.focus) setFocus(f);
  const skew = clamp(-S.mv / 36, -9, 9), y = S.H / 2 - S.lineH / 2;
  for (const it of S.nodes) {
    const vis = it.x + it.sw > -60 && it.x < S.W + 60;
    if (!vis) { if (it.vis) { it.el.style.visibility = "hidden"; it.vis = false; } continue; }
    if (!it.vis) { it.el.style.visibility = ""; it.vis = true; }
    it.fo += ((it.idx === S.focus ? 1 : 0) - it.fo) * Math.min(1, dt * 10); it.fill.style.opacity = it.fo.toFixed(3);
    const br = it.idx === S.focus && !RM ? Math.sin(t * 1.7) * 0.014 : 0;
    if (br !== it.br) { it.el.style.setProperty("--br", br.toFixed(4)); it.br = br; }
    it.el.style.transform = `translate(${it.x.toFixed(1)}px,${y.toFixed(1)}px) skewX(${skew.toFixed(2)}deg) scale(${it.s.toFixed(4)})`;
  }
}
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.ready) {
    if (!S.poster) { if (S.mode === "v") frameV(dt, now / 1000); else frameH(dt, now / 1000, now); }
    tweenNum(dt); tweenPct(dt);
  }
  requestAnimationFrame(tick);
}

/* ---------- Eingabe ---------- */
let acc = 0, lastStep = 0, idleT = 0;
addEventListener("wheel", (e) => {
  if (S.search) return;
  e.preventDefault();
  if (S.busy || S.poster) return;
  const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX, now = performance.now();
  if (now - idleT > 250) acc = 0; idleT = now;
  acc += dy * (e.deltaMode === 1 ? 33 : 1);
  if (Math.abs(acc) >= 40 && now - lastStep > 190) { step(Math.sign(acc)); acc = 0; lastStep = now; }
}, { passive: false });
let ty = null;
addEventListener("touchstart", (e) => { if (!S.search && !e.target.closest("button, #bd, #pbd")) ty = e.touches[0].clientY; }, { passive: true });
addEventListener("touchmove", (e) => { if (ty != null && !S.poster) e.preventDefault(); }, { passive: false });
addEventListener("touchend", (e) => { if (ty == null) return; const dy = ty - e.changedTouches[0].clientY; ty = null; if (Math.abs(dy) > 36) step(Math.sign(dy)); }, { passive: true });

addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); S.search ? closeSearch() : openSearch(); return; }
  if (S.search) return searchKey(e);
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openSearch(); return; }
  if (S.busy) return;
  const k = e.key;
  if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) { e.preventDefault(); step(1); }
  else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) { e.preventDefault(); step(-1); }
  else if (k === "Home" && !S.poster) { S.ft = 0; S.mxT = S.hl ? S.hl.base[0] + S.hl.w[0] / 2 - S.hl.fx : null; }
  else if (k === "End" && !S.poster && S.mode === "v") S.ft = S.entries.length - 1;
  else if (k === "Enter" && !S.poster) { if (document.activeElement && document.activeElement.closest("#filters, .mr, #crumbs")) return; e.preventDefault(); choose(S.focus); }
  else if (k === "Backspace") { e.preventDefault(); goBack(); }
  else if ((k === "o" || k === "O") && !S.poster) { const o = S.panelOpening; if (o && !S.entries[S.focus].more) openOpening(o); }
  else if (/^[1-9]$/.test(k) && !S.poster) { const i = +k - 1; if (S.entries[i]) choose(i); }
});

$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || S.busy) return;
  b.blur(); S.filter = b.dataset.f; S.expanded = false; S.f = S.ft = S.fv = 0;
  if (S.poster) setState(S.path, null); else render();
});
$("#crumbs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { b.blur(); ascendTo(+b.dataset.d); } });
$("#back").addEventListener("click", (e) => { e.currentTarget.blur(); goBack(); });
$("#sbtn").addEventListener("click", openSearch);
$("#pname").addEventListener("click", (e) => { if (S.panelOpening) openOpening(S.panelOpening, e.currentTarget.getBoundingClientRect()); });
const replay = async (b, moves) => { if (!b) return; await b.setMoves([]); b.setMoves(moves); };
$("#bd").addEventListener("click", () => replay(S.board, S.path));
$("#pbd").addEventListener("click", () => replay(S.pboard, S.poster && S.poster.moves));
$(".pt-act").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "ptdeeper") { $("#app").style.setProperty("--d", "0ms"); setState(S.path, null); return; }
  if (b.dataset.act === "ansehen") replay(S.pboard, S.poster.moves);
  b.animate([{ transform: "scale(1)" }, { transform: "scale(.9) rotate(-2deg)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 460, easing: SPRING });
});

/* ---------- Suche (Vollbild-Typo) ---------- */
let sel = 0, results = [];
function openSearch() {
  if (S.busy) return;
  S.search = true; $("#search").hidden = false; $("#sq").value = ""; sel = 0; renderResults(); $("#sq").focus();
}
function closeSearch() { S.search = false; $("#search").hidden = true; $("#sq").blur(); }
function renderResults() {
  const q = $("#sq").value, ul = $("#sres");
  results = (q.trim() ? D.search(q) : [...D.OPENINGS].sort((a, b) => b.games - a.games)).slice(0, 6);
  const total = q.trim() ? D.search(q).length : D.OPENINGS.length;
  sel = clamp(sel, 0, Math.max(0, results.length - 1));
  ul.innerHTML = results.length ? results.map((o, i) => `<li data-i="${i}" style="--n:${i};--c:var(${CYC[i % 5]})"><span class="rn">${esc(o.name)}</span><span class="rm"><b>${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"}</b><span>${esc(D.pgn(o.moves))}</span></span></li>`).join("") : `<li><span class="none">Nichts gefunden.</span></li>`;
  $("#sfoot").textContent = q.trim() ? `${total} Treffer · ↑↓ wählen · Enter springt` : `Meistgespielt · ${total} Openings · tippe zum Filtern`;
  $$("li[data-i]", ul).forEach((li) => {
    li.addEventListener("pointerenter", () => { sel = +li.dataset.i; markSel(); });
    li.addEventListener("click", () => pickSearch(+li.dataset.i));
  });
  markSel();
}
function markSel() {
  const lis = $$("#sres li[data-i]"), box = $("#search"), maxW = box.clientWidth * 0.6, vh = innerHeight / 100;
  lis.forEach((li, i) => {
    li.classList.toggle("sel", i === sel);
    const rn = $(".rn", li), w = textW100(esc(results[i].name));
    const cap = i === sel ? 15.5 * vh : 8.2 * vh;
    rn.style.setProperty("--rfs", Math.max(22, Math.min(100 * maxW / w, cap)) + "px");
  });
}
function searchKey(e) {
  if (e.key === "Escape") { closeSearch(); }
  else if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); markSel(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); markSel(); }
  else if (e.key === "Enter") { e.preventDefault(); pickSearch(sel); }
}
async function pickSearch(i) {
  const o = results[i]; if (!o || S.busy) return;
  const li = $(`#sres li[data-i="${i}"]`); const rect = $(".rn", li).getBoundingClientRect();
  if (!RM) { $$("#sres li").forEach((l, k) => { if (l !== li) { l.style.setProperty("--n", Math.abs(k - i)); l.classList.add("cut"); } }); await sleep(420); }
  $("#search").style.visibility = "visible";
  morph(o.name, rect, () => { closeSearch(); setState(o.moves, o); });
}
$("#sq").addEventListener("input", () => { sel = 0; renderResults(); });
$("#sx").addEventListener("click", closeSearch);

/* ---------- Start ---------- */
function relayout() {
  wcache.clear();
  if (S.poster) { fitPoster(); return; }
  if (!S.entries.length) return;
  kickBoards(); const keepF = S.focus; layout(); S.focus = -1; setFocus(keepF < 0 ? 0 : keepF); S.num.cur = S.num.tgt; S.num.txt = "";
  const [t, u] = fmtParts(S.num.tgt); $("#pnum").textContent = t; $("#punit").textContent = u;
}
let rz = 0;
addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { relayout(); if (S.search) markSel(); }, 120); });
addEventListener("labtheme", () => { requestAnimationFrame(() => requestAnimationFrame(relayout)); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

buildPattern();
S.board = new Board($("#bd"), { step: 160 });
render();
requestAnimationFrame(tick);

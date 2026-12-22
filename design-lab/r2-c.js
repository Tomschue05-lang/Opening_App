/* R2-C Kontrollraum: Opening-Trainer als Kommandozeile im Tiling-Layout.
   Befehle mit Tab-Vervollständigung, Verlauf, Vorschlags-Palette; alles auch per Klick und Ziffern. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";
import { Chess } from "./lib/chess.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ROOT = D.buildTree(), O = D.OPENINGS, fmt = D.fmt;
const pc = (v) => Math.round(v * 100);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ================= Zustand ================= */
const FILTERS = { all: () => true, white: (o) => o.side === "white", black: (o) => o.side === "black", due: (o) => o.due > 0, new: (o) => o.mastery === 0 };
const FNAME = { all: "alle", white: "weiß", black: "schwarz", due: "fällig", new: "neu" };
const FALIAS = { alle: "all", all: "all", weiss: "white", "weiß": "white", white: "white", w: "white", schwarz: "black", black: "black", s: "black", b: "black", "fällig": "due", faellig: "due", due: "due", f: "due", neu: "new", new: "new", n: "new" };
const S = { path: [], prev: [], filter: "all", flip: false, view: "con", open: null, ctx: [], mode: null, hist: [], hi: -1, sort: { k: "games", d: -1 }, expanded: new Set(), hl: -1 };
const pass = (o) => FILTERS[S.filter](o);
const node = () => D.nodeAt(ROOT, S.path) || ROOT;
const pstr = (p = S.path) => "/" + p.join("/");
const agg = (n) => {
  const L = n.all.filter(pass);
  let games = 0, ms = 0, due = 0, top = null;
  for (const o of L) { games += o.games; ms += o.mastery; due += o.due; if (!top || o.games > top.games) top = o; }
  return { L, games, m: L.length ? ms / L.length : 0, due, count: L.length, top };
};
const kidsOf = (n) => n.kids.map((k) => ({ k, a: agg(k) })).filter((x) => x.a.count > 0).sort((a, b) => b.a.games - a.a.games);
const mcls = (m) => (m < 0.34 ? "m-lo" : m < 0.67 ? "m-mid" : "m-hi");
const bar = (v, c = "", w = 8) => `<i class="bar ${c}" style="--w:${w}ch"><b style="width:${Math.max(0, Math.min(1, v)) * 100}%"></b></i>`;
const wdl = (p, w = 11) => `<i class="bar wdl" style="--w:${w}ch"><b class="w" style="flex:${p.w}"></b><b class="d" style="flex:${p.d}"></b><b class="k" style="flex:${p.b}"></b></i>`;
const PIECE = { p: "Bauer", n: "Springer", b: "Läufer", r: "Turm", q: "Dame", k: "König" };

/* Zug in Schreibweise normalisieren (deutsche Figurenbuchstaben erlaubt) */
function normSan(s) {
  s = String(s).trim().replace(/[+#!?]/g, "").replace(/0/g, "O").replace(/o-o/gi, (m) => m.toUpperCase()).replace(/^([SLTD])(?=[a-h]|x)/, (c) => ({ S: "N", L: "B", T: "R", D: "Q" })[c]);
  return s;
}
const sameSan = (a, b) => normSan(a).toLowerCase() === normSan(b).toLowerCase();

/* ================= Gerüst: Rahmen ================= */
function mkph(host, title, meta = "", foot = false) {
  host.innerHTML = foot
    ? `<span class="gl">╚</span><span class="gl fill">${"═".repeat(300)}</span><span class="gl">╝</span>`
    : `<span class="gl">╔═[</span><b class="ti">${title}</b><span class="gl">]</span><span class="gl fill">${"═".repeat(300)}</span><span class="meta">${meta}</span><span class="gl">═╗</span>`;
}
mkph($("#lph"), "konsole", "opening-trainer · tty1"); mkph($("#bph"), "Brett"); mkph($("#iph"), "Linie");
["#lpf", "#bpf", "#ipf"].forEach((s) => mkph($(s), "", "", true));
const lTi = $("#lph .ti"), lMeta = $("#lph .meta"), bMeta = $("#bph .meta"), iMeta = $("#iph .meta");
$("#left").classList.add("act");

const board = new Board($("#board"), { step: 130 });
const out = $("#out"), input = $("#cmd"), pop = $("#pop");

/* Zeichenbreite messen für Boxen */
function cols() {
  const t = document.createElement("span"); t.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit"; t.textContent = "0".repeat(20); out.appendChild(t);
  const cw = t.getBoundingClientRect().width / 20; t.remove();
  return Math.max(34, Math.min(86, Math.floor((out.clientWidth - 40) / (cw || 8)) - 1));
}

/* ================= Ausgabe: Tippmaschine, Reihen, Blöcke ================= */
let skipFlag = false, busy = false; const queue = [];
const fast = () => skipFlag || queue.length > 0;
async function wait(ms) { const t = performance.now(); while (!fast() && performance.now() - t < ms) await sleep(Math.min(40, ms)); }
let scrollQ = false;
const toEnd = () => { if (scrollQ) return; scrollQ = true; requestAnimationFrame(() => { scrollQ = false; const v = S.view === "con" ? $("#v-con") : null; if (v) v.scrollTop = v.scrollHeight; }); };
let cur = null;
function newBlock() { $$(".blk", out).forEach((b) => b.classList.add("old")); cur = document.createElement("div"); cur.className = "blk"; out.appendChild(cur); return cur; }
function typeEl(el, cps = 300) {
  return new Promise((res) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; let n;
    while ((n = w.nextNode())) nodes.push([n, n.nodeValue]);
    const total = nodes.reduce((s, x) => s + x[1].length, 0);
    if (fast() || !total) return res();
    nodes.forEach((x) => (x[0].nodeValue = "")); el.classList.add("typing");
    const t0 = performance.now();
    const fin = () => { nodes.forEach((x) => (x[0].nodeValue = x[1])); el.classList.remove("typing"); toEnd(); res(); };
    const tick = (t) => {
      if (fast()) return fin();
      let k = Math.floor(((t - t0) / 1000) * cps); if (k >= total) return fin();
      for (const [nd, full] of nodes) { if (k >= full.length) { nd.nodeValue = full; k -= full.length; } else { nd.nodeValue = full.slice(0, Math.max(0, k)); k = 0; } }
      toEnd(); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
async function say(html, cls = "", type = true, cps) {
  const d = document.createElement("div"); d.className = "ln " + cls; d.innerHTML = html; cur.appendChild(d); toEnd();
  if (type) await typeEl(d, cps); return d;
}
async function reveal(parent, els, delay = 15) {
  for (const e of els) { e.classList.add("rin"); parent.appendChild(e); toEnd(); await wait(delay); }
}
const ln = (html, cls = "") => { const d = document.createElement("div"); d.className = "ln " + cls; d.innerHTML = html; return d; };
function glitch(el) { if (!el) return; el.classList.remove("glitch"); void el.offsetWidth; el.classList.add("glitch"); setTimeout(() => el.classList.remove("glitch"), 420); }
function failFx() { glitch($("#left .pb")); glitch($("#prompt")); }
async function err(msg, extra = "") { failFx(); await say(`<span class="er hl">✗ ${msg}</span>${extra ? ` <span class="dm">${extra}</span>` : ""}`, "", true, 420); }

/* Box mit Doppelrahmen: ╔═[ Titel ]══╗  Segmente: Text | {t,c} | {bar,w,c} | HTML-Objekt {h,len} */
function segLen(s) { return typeof s === "string" ? s.length : s.bar !== undefined ? s.w : s.len ?? s.t.length; }
function segHtml(s) {
  if (typeof s === "string") return esc(s);
  if (s.bar !== undefined) return bar(s.bar, s.c || "", s.w);
  if (s.h) return s.h;
  return `<span class="${s.c || ""}">${esc(s.t)}</span>`;
}
function box(title, rows, w) {
  w = Math.min(w || cols(), 78);
  const els = []; const inner = w - 2;
  const top = `╔═[ `, tl = top.length + title.length + 3;
  els.push(ln(`<span class="bx">╔═[ <span class="tt">${esc(title)}</span> ]${"═".repeat(Math.max(0, w - tl))}╗</span>`, "bxr"));
  for (const r of rows) {
    const segs = Array.isArray(r) ? r : [r];
    const len = segs.reduce((s, x) => s + segLen(x), 0);
    els.push(ln(`<span class="bx">║</span> <span class="in">${segs.map(segHtml).join("")}</span>${" ".repeat(Math.max(0, inner - 1 - len))}<span class="bx">║</span>`, "bxr"));
  }
  els.push(ln(`<span class="bx">╚${"═".repeat(w - 2)}╝</span>`, "bxr"));
  return els;
}
const chipHtml = (label, cmd, extra = "") => `<button class="chip" data-do="cmd" data-cmd="${esc(cmd)}" ${extra}>${esc(label)}</button>`;

/* ================= Befehls-Tabellen ================= */
function nameFor(k, a) {
  const here = k.here.filter(pass)[0];
  if (here) return esc(here.name) + (a.count > 1 ? ` <span class="fa">+${a.count - 1}</span>` : "");
  return a.top ? esc(a.top.name) + (a.count > 1 ? ` <span class="fa">+${a.count - 1}</span>` : "") : "";
}
function lsRows(n, ks) {
  const maxG = ks[0]?.a.games || 1, els = [];
  els.push(ln(`<span class="c-i">#</span><span class="c-m">zug</span><span class="c-g">partien</span><span class="c-w">w / r / s</span><span class="c-l">lernstand</span><span class="c-d">fäl.</span><span class="c-n">opening</span>`, "row hd"));
  ks.forEach(({ k, a }, i) => {
    const r = ln(`<span class="c-i">[${i + 1}]</span><span class="c-m">${D.moveLabel(k)}</span><span class="c-g"><u>${fmt(a.games)}</u>${bar(a.games / maxG, "", 7)}</span>` +
      `<span class="c-w">${wdl(k.pct, 10)}<u>${k.pct.w}%</u></span><span class="c-l">${bar(a.m, mcls(a.m), 6)}<u>${pc(a.m)}%</u></span><span class="c-d">${a.due ? `<em>●${a.due}</em>` : '<span class="fa">·</span>'}</span><span class="c-n">${nameFor(k, a)}</span>`, "row");
    r.dataset.do = "cd"; r.dataset.path = k.path.join("/"); r.dataset.i = i; r.dataset.node = n.id; r.tabIndex = 0; r.setAttribute("role", "button");
    els.push(r);
  });
  return els;
}
function openingRow(o, i, dim) {
  const r = ln(`<span class="c-i">[${i + 1}]</span><span class="c-n">${esc(o.name)}</span><span class="c-e">${o.eco}</span><span class="c-s dm">${o.side === "white" ? "Weiß" : "Schwarz"}</span><span class="c-n2">${esc(o.moves.slice(0, 6).join(" "))}${o.moves.length > 6 ? " …" : ""}</span>` +
    `<span class="c-l">${bar(o.mastery, mcls(o.mastery), 6)}<u>${pc(o.mastery)}%</u></span><span class="c-d">${o.due ? `<em>●${o.due}</em>` : '<span class="fa">·</span>'}</span>`, "row fd");
  r.dataset.do = "open"; r.dataset.name = o.name; r.tabIndex = 0; r.setAttribute("role", "button");
  return r;
}
function fdHead() { return ln(`<span class="c-i">#</span><span class="c-n">opening</span><span class="c-e">eco</span><span class="c-s">seite</span><span class="c-n2">zugfolge</span><span class="c-l">lernstand</span><span class="c-d">fäl.</span>`, "row fd hd"); }

function curOpening() {
  const p = S.path;
  if (S.open && S.open.moves.length === p.length && S.open.moves.every((s, i) => p[i] === s)) return S.open;
  let best = null;
  for (const o of O) if (o.moves.length <= p.length && o.moves.every((s, i) => p[i] === s) && (!best || o.moves.length > best.moves.length)) best = o;
  return best;
}
function targetOpening() {
  const c = curOpening(); if (c && pass(c)) return c;
  const a = agg(node());
  return a.L.slice().sort((x, y) => y.due - x.due || y.games - x.games)[0] || c || null;
}

/* ================= Befehle ================= */
const CMDS = [
  ["ls", "", "nächste Züge als Tabelle"], ["cd", "<zug|..|/>", "Zug spielen oder zurück"], ["find", "<text>", "alle Openings durchsuchen"],
  ["open", "<name>", "Zugfolge im Zeitraffer"], ["due", "", "fällige Wiederholungen"], ["stats", "", "Lernstand im Überblick"],
  ["top", "", "Openings wie htop, sortierbar"], ["tree", "", "Zugbaum, zwei Ebenen"], ["train", "[name]", "Linie selbst spielen"],
  ["review", "", "fällige Linien wiederholen"], ["view", "[name]", "Linie ansehen"], ["filter", "<alle|weiß|schwarz|fällig|neu>", "Auswahl einschränken"],
  ["flip", "", "Brett drehen"], ["theme", "[neon|paper|obsidian]", "Farbwelt wechseln"], ["pwd", "", "aktuelle Stellung"], ["help", "", "diese Übersicht"], ["clear", "", "Bildschirm leeren"],
];
const ALIAS = { l: "ls", ll: "ls", dir: "ls", grep: "find", search: "find", cls: "clear", "?": "help", back: "cd ..", up: "cd ..", ":q": "exit", htop: "top" };

function resolveOpening(q) {
  q = q.trim(); if (!q) return { list: [] };
  const lo = q.toLowerCase();
  const exact = O.find((o) => o.name.toLowerCase() === lo || o.id === lo);
  if (exact) return { one: exact };
  const list = D.search(q).filter(pass);
  const all = D.search(q);
  if (list.length === 1) return { one: list[0] };
  if (!list.length && all.length === 1) return { one: all[0] };
  return { list: list.length ? list : all };
}

function resolvePath(arg) {
  let p = [...S.path]; let n = node();
  const rest = String(arg).trim();
  if (!rest) return { path: [] };
  let toks = rest.split(/[\/\s]+/).filter(Boolean);
  if (/^[\/~]/.test(rest)) { p = []; n = ROOT; toks = toks.map((t) => t.replace(/^~/, "")).filter(Boolean); }
  for (const t of toks) {
    if (t === "." || t === "~") continue;
    if (t === "..") { if (!p.length) return { error: "bereits an der Wurzel" }; p.pop(); n = D.nodeAt(ROOT, p); continue; }
    if (t === "-") { p = [...S.prev]; n = D.nodeAt(ROOT, p); continue; }
    if (/^\d+$/.test(t)) { const ks = kidsOf(n); const k = ks[+t - 1]; if (!k) return { error: `Nr. ${t} gibt es hier nicht` }; p.push(k.k.san); n = k.k; continue; }
    let k = n.kids.find((c) => c.san === t) || n.kids.find((c) => sameSan(c.san, t));
    if (!k) { const pre = n.kids.filter((c) => c.san.toLowerCase().startsWith(normSan(t).toLowerCase())); if (pre.length === 1) k = pre[0]; }
    if (!k) return { error: `kein Zug „${esc(t)}“ in ${pstr(p)}`, hint: n.kids.slice(0, 8).map((c) => c.san).join("  ") };
    p.push(k.san); n = k;
  }
  return { path: p };
}

function setPath(p, { quick = false } = {}) {
  const same = p.length === S.path.length && p.every((s, i) => S.path[i] === s);
  if (same) return;
  S.prev = S.path; const back = p.length < S.path.length && p.every((s, i) => S.path[i] === s);
  S.path = p; if (!(S.open && S.open.moves.length === p.length && S.open.moves.every((s, i) => p[i] === s))) S.open = null;
  board.step = back ? 55 : quick ? 105 : 150; board.setMoves(p);
  sync(true);
}

async function cmdLs() {
  const n = node(), ks = kidsOf(n);
  S.ctx = ks.map((x) => ({ cmd: "cd " + x.k.san }));
  const o = curOpening();
  if (!ks.length) {
    await say(`<span class="wn">Ende der Theorie</span> <span class="dm">· ${pstr()} hat keine gepflegten Fortsetzungen${S.filter !== "all" ? " im Filter " + FNAME[S.filter] : ""}.</span>`);
    if (o) await showOpening(o);
    else await say(`<span class="dm">cd ..</span> geht zurück.`, "", false);
    return;
  }
  const tot = ks.reduce((s, x) => s + x.a.games, 0);
  await say(`<span class="ac">${pstr()}</span> <span class="dm">· ${ks.length} ${ks.length === 1 ? "Zug" : "Züge"} · ${fmt(tot)} Partien · Filter ${FNAME[S.filter]}</span>`);
  const wrap = document.createElement("div"); wrap.className = "tb"; cur.appendChild(wrap);
  await reveal(wrap, lsRows(n, ks), 17);
  await say(`<span class="fa">Zeile klicken, Ziffer drücken oder <span class="dm">cd &lt;zug&gt;</span> tippen · Hover zeigt den Pfeil</span>`, "", false);
}

async function showOpening(o) {
  const w = cols(), pg = D.pgn(o.moves);
  const rows = [
    [{ t: o.eco, c: "vi" }, `  ·  ${o.side === "white" ? "Weiß" : "Schwarz"}  ·  ${o.lines} Linien  ·  ${o.ply} Halbzüge`],
    [{ t: pg.length > w - 8 ? pg.slice(0, w - 9) + "…" : pg, c: "ac" }],
    ["lernstand ", { bar: o.mastery, w: 14, c: mcls(o.mastery) }, `  ${String(pc(o.mastery)).padStart(3)}%   fällig ${o.due ? "" : ""}`, o.due ? { t: "●" + o.due, c: "wn" } : { t: "keine", c: "dm" }],
    ["partien   ", { bar: Math.min(1, o.games / 120000), w: 14 }, `  ${fmt(o.games).padStart(4)}    `, { h: wdl({ w: o.white, d: o.draw, b: o.black }, 10), len: 10 }, `  ${o.white}/${o.draw}/${o.black}`],
  ];
  const wrap = document.createElement("div"); cur.appendChild(wrap);
  await reveal(wrap, box(o.name, rows, w), 40);
  await say(chipHtml("train", "train " + o.name) + chipHtml("review", "review") + chipHtml("view", "view " + o.name) + chipHtml("cd ..", "cd .."), "", false);
}

async function cmdCd(arg) {
  if (!arg.trim()) { S.prev = S.path; setPath([]); return cmdLs(); }
  const r = resolvePath(arg);
  if (r.error) return err("cd: " + r.error, r.hint);
  setPath(r.path);
  const n = node(), here = n.here.filter(pass)[0] || n.here[0];
  if (here && n.kids.length) await say(`<span class="ok">▶</span> <b>${esc(here.name)}</b> <span class="dm">· ${here.eco} · ${here.side === "white" ? "Weiß" : "Schwarz"} · Lernstand ${pc(here.mastery)}%</span>`, "", true, 380);
  return cmdLs();
}

async function listOpenings(list, head, { max = 12 } = {}) {
  S.ctx = list.slice(0, max).map((o) => ({ cmd: "open " + o.name }));
  await say(head);
  const wrap = document.createElement("div"); wrap.className = "tb"; cur.appendChild(wrap);
  await reveal(wrap, [fdHead(), ...list.slice(0, max).map((o, i) => openingRow(o, i))], 17);
  if (list.length > max) await say(`<span class="fa">… ${list.length - max} weitere, Suche verfeinern.</span>`, "", false);
}

async function cmdFind(arg) {
  if (!arg.trim()) return err("find: Suchbegriff fehlt", "z. B. find najdorf, find e4 c5, find B90");
  const all = D.search(arg), list = all.filter(pass);
  if (!list.length) { S.ctx = []; return err(`find: keine Treffer für „${esc(arg)}“`, all.length ? `(${all.length} außerhalb des Filters ${FNAME[S.filter]})` : ""); }
  await listOpenings(list, `<span class="ok">${list.length}</span> Treffer für <span class="ac">„${esc(arg)}“</span> <span class="dm">· Ziffer wählt, Zeile öffnet</span>`);
}

async function doOpen(o) {
  S.open = o; S.prev = S.path; S.path = [...o.moves]; board.step = 105; board.setMoves(o.moves); sync(true);
  await say(`<span class="ok">▶</span> öffne <b class="ac">${esc(o.name)}</b> <span class="dm">· Zeitraffer, ${o.moves.length} Halbzüge</span>`, "", true, 380);
  S.ctx = [{ cmd: "train " + o.name }, { cmd: "review" }, { cmd: "view " + o.name }];
  await showOpening(o);
}
async function cmdOpen(arg) {
  if (!arg.trim()) return err("open: Name fehlt", "z. B. open najdorf");
  const r = resolveOpening(arg);
  if (r.one) return doOpen(r.one);
  if (!r.list.length) { S.ctx = []; return err(`open: nichts gefunden für „${esc(arg)}“`); }
  await listOpenings(r.list, `<span class="wn">${r.list.length} Treffer</span> <span class="dm">· welches davon? Ziffer drücken oder klicken</span>`);
}

async function cmdDue() {
  const L = O.filter(pass).filter((o) => o.due > 0).sort((a, b) => b.due - a.due || b.games - a.games);
  const tot = L.reduce((s, o) => s + o.due, 0);
  if (!L.length) { S.ctx = []; return say(`<span class="ok">Nichts fällig.</span> <span class="dm">Alle Linien im grünen Bereich${S.filter !== "all" ? " (Filter " + FNAME[S.filter] + ")" : ""}.</span>`); }
  await listOpenings(L, `<span class="wn">●${tot}</span> Wiederholungen fällig in <b>${L.length}</b> Openings`, { max: 10 });
  await say(chipHtml("review", "review") + `<span class="dm">startet die Wiederholung der drei dringendsten</span>`, "", false);
}

async function cmdStats() {
  const L = O.filter(pass), w = cols();
  const avg = (a) => (a.length ? a.reduce((s, o) => s + o.mastery, 0) / a.length : 0);
  const wh = L.filter((o) => o.side === "white"), bl = L.filter((o) => o.side === "black");
  const buckets = [["neu", (o) => o.mastery === 0], ["< 25 %", (o) => o.mastery > 0 && o.mastery < 0.25], ["< 50 %", (o) => o.mastery >= 0.25 && o.mastery < 0.5], ["< 75 %", (o) => o.mastery >= 0.5 && o.mastery < 0.75], ["≥ 75 %", (o) => o.mastery >= 0.75]];
  const mx = Math.max(1, ...buckets.map((b) => L.filter(b[1]).length));
  const dueO = L.filter((o) => o.due > 0);
  const rows = [
    [{ t: String(L.length), c: "ac" }, ` Openings · Weiß ${wh.length} · Schwarz ${bl.length}`],
    ["partien     ", { t: fmt(L.reduce((s, o) => s + o.games, 0)), c: "ac" }],
    ["lernstand   ", { bar: avg(L), w: 18, c: mcls(avg(L)) }, `  ${String(pc(avg(L))).padStart(3)}%`],
    ["  weiß      ", { bar: avg(wh), w: 18, c: "cy" }, `  ${String(pc(avg(wh))).padStart(3)}%`],
    ["  schwarz   ", { bar: avg(bl), w: 18, c: "vi" }, `  ${String(pc(avg(bl))).padStart(3)}%`],
    ["fällig      ", { t: "●" + dueO.reduce((s, o) => s + o.due, 0), c: "wn" }, ` in ${dueO.length} Openings`],
    "",
    { t: "verteilung", c: "dm" },
    ...buckets.map(([l, f]) => { const c = L.filter(f).length; return [`  ${l.padEnd(8)}`, { bar: c / mx, w: 18, c: l === "neu" ? "" : "cy" }, `  ${String(c).padStart(3)}`]; }),
  ];
  const wrap = document.createElement("div"); cur.appendChild(wrap);
  await reveal(wrap, box("stats", rows, Math.min(w, 56)), 30);
}

async function cmdHelp() {
  const w = cols();
  const rows = CMDS.map(([c, a, d]) => [{ t: c.padEnd(7), c: "ac" }, { t: a.padEnd(24).slice(0, 24), c: "dm" }, d]);
  rows.push("", [{ t: "Tab", c: "ac" }, " vervollständigen · ", { t: "↑ ↓", c: "ac" }, " Verlauf/Vorschläge · ", { t: "Ziffer", c: "ac" }, " wählt"]);
  rows.push([{ t: "/", c: "ac" }, " oder ", { t: "⌘K", c: "ac" }, " Eingabe · ", { t: "F1 F2 F3", c: "ac" }, " Konsole, Top, Baum"]);
  const wrap = document.createElement("div"); cur.appendChild(wrap);
  await reveal(wrap, box("help", rows, Math.min(w, 70)), 22);
}

/* ---------- Üben / Wiederholen / Ansehen (Mock-Ablauf) ---------- */
function moveText(san, fen) {
  const ch = new Chess(fen), m = ch.move(san); if (!m) return san;
  if (m.flags.includes("k")) return "Rochade kurz"; if (m.flags.includes("q")) return "Rochade lang";
  return `${PIECE[m.piece]} ${m.captured ? "schlägt " + PIECE[m.captured] + " auf " : "nach "}${m.to}${m.promotion ? "=" + PIECE[m.promotion] : ""}${ch.inCheck() ? " · Schach" : ""}`;
}
function fenAt(moves, k) { const ch = new Chess(); for (let i = 0; i < k; i++) ch.move(moves[i]); return ch.fen(); }
const isUser = (o, i) => (o.side === "white") === (i % 2 === 0);

async function cmdView(arg) {
  const o = arg.trim() ? (resolveOpening(arg).one || resolveOpening(arg).list?.[0]) : targetOpening();
  if (!o) return err("view: kein Opening gewählt", "open <name> zuerst");
  S.open = o; S.prev = S.path; S.path = []; board.setMoves([]); sync(true);
  await say(`<span class="ac">view</span> <b>${esc(o.name)}</b> <span class="dm">· ${o.eco} · Zeitraffer</span>`);
  board.step = 600;
  for (let i = 0; i < o.moves.length; i++) {
    S.path = o.moves.slice(0, i + 1); board.setMoves(S.path); sync(false);
    const n = Math.floor(i / 2) + 1, tx = (i % 2 ? n + "…" : n + ".") + o.moves[i];
    await say(`<span class="${isUser(o, i) ? "ac" : "mg"}">${tx.padEnd(8)}</span> <span class="dm">${moveText(o.moves[i], fenAt(o.moves, i))}</span>`, "", true, 380);
    setProg((i + 1) / o.moves.length, `Ansehen · ${i + 1}/${o.moves.length}`, true);
    await wait(i === o.moves.length - 1 ? 0 : 520);
  }
  setProg(null); sync(true);
  await say(`<span class="ok">Ende der Linie.</span> `, "", false); await say(chipHtml("train", "train " + o.name) + chipHtml("cd ..", "cd .."), "", false);
}

async function startTrain(kind, o) {
  let list;
  if (kind === "review") {
    list = O.filter(pass).filter((x) => x.due > 0).sort((a, b) => b.due - a.due).slice(0, 3);
    if (!list.length) return say(`<span class="ok">Nichts fällig.</span> <span class="dm">review hat gerade nichts zu tun. Tipp: filter neu, dann train.</span>`);
  } else list = [o];
  S.mode = { kind, list, qi: 0, o: list[0], i: 0, tries: 0, bad: 0, user: 0, results: [] };
  await say(`<span class="ac">${kind === "review" ? "review" : "train"}</span> <span class="dm">· du spielst </span><b>${S.mode.o.side === "white" ? "Weiß" : "Schwarz"}</b> <span class="dm">· SAN eintippen (z. B. Nf3), <span class="ac">?</span> Tipp, <span class="ac">q</span> Abbruch</span>`);
  if (kind === "review") await say(`<span class="dm">${list.length} Linien: ${list.map((x) => esc(x.name)).join(" · ")}</span>`, "", false);
  await beginLine();
}
async function beginLine() {
  const m = S.mode, o = m.o; m.i = 0; m.tries = 0; m.bad = 0; m.user = 0;
  S.open = o; S.path = []; board.step = 120; board.setMoves([]); sync(true);
  await say(`<span class="vi">▸ ${esc(o.name)}</span> <span class="dm">${o.eco}</span>`);
  await advanceOpp();
}
async function advanceOpp() {
  const m = S.mode, o = m.o;
  while (m.i < o.moves.length && !isUser(o, m.i)) {
    await wait(300);
    S.path = o.moves.slice(0, m.i + 1); board.step = 120; board.setMoves(S.path); m.i++; sync(false);
    await say(`<span class="mg">Gegner ›</span> <b>${esc(o.moves[m.i - 1])}</b>`, "", true, 400);
  }
  if (m.i >= o.moves.length) return finishLine();
  setProg(trainFrac(), `${m.kind === "review" ? "Wiederholen" : "Üben"} · Zug ${m.user + 1}/${userMoves(o)}`, true);
  renderPrompt(); input.focus({ preventScroll: true });
}
const userMoves = (o) => o.moves.filter((_, i) => isUser(o, i)).length;
const trainFrac = () => { const m = S.mode; const per = m.user / userMoves(m.o); return (m.qi + per) / m.list.length; };

async function modeInput(text) {
  const m = S.mode, o = m.o, t = text.trim();
  if (!t) return;
  if (/^(q|quit|exit|:q)$/i.test(t)) { await say(`<span class="wn">Abgebrochen.</span> <span class="dm">Fortschritt nicht gewertet.</span>`, "", false); return endMode(); }
  const exp = o.moves[m.i];
  if (t === "?" || t === "hint") {
    const f = exp[0] === "O" ? "Rochade" : /^[a-h]/.test(exp) ? "Bauer" : PIECE[{ N: "n", B: "b", R: "r", Q: "q", K: "k" }[exp[0]]];
    m.tries = Math.max(m.tries, 1); return say(`<span class="wn">Tipp:</span> ${f} zieht.`, "", true, 380);
  }
  if (sameSan(t, exp)) {
    await say(`<span class="ok">✓ ${esc(exp)}</span> <span class="dm">${moveText(exp, fenAt(o.moves, m.i))}</span>`, "", true, 420);
    if (m.tries === 0) m.user++; else m.user++;
    S.path = o.moves.slice(0, m.i + 1); board.step = 120; board.setMoves(S.path); m.i++; m.tries = 0; sync(false);
    glitchOk(); return advanceOpp();
  }
  m.tries++;
  const legal = (() => { try { return !!new Chess(fenAt(o.moves, m.i)).move(normSan(t)); } catch { return false; } })();
  failFx();
  if (m.tries < 2) return say(`<span class="er hl">✗ ${esc(t)}</span> <span class="dm">${legal ? "legal, aber nicht der Repertoire-Zug" : "kein legaler Zug"} · nochmal (? = Tipp)</span>`, "", true, 420);
  m.bad++;
  const ch = new Chess(fenAt(o.moves, m.i)), mv = ch.move(exp);
  await say(`<span class="er hl">✗ ${esc(t)}</span> <span class="dm">gesucht war</span> <b class="ok">${esc(exp)}</b>`, "", true, 420);
  board.setArrows([{ from: mv.from, to: mv.to, color: "var(--a3)", w: 20 }]);
  await wait(700); m.user++;
  S.path = o.moves.slice(0, m.i + 1); board.setMoves(S.path); m.i++; m.tries = 0; sync(false);
  return advanceOpp();
}
function glitchOk() { const p = $("#prog"); p.classList.remove("done"); void p.offsetWidth; p.classList.add("done"); $("#left .pb").classList.remove("ok-pulse"); void $("#left .pb").offsetWidth; $("#left .pb").classList.add("ok-pulse"); }
async function finishLine() {
  const m = S.mode, o = m.o, good = m.bad === 0;
  o.mastery = Math.min(1, o.mastery + (good ? 0.1 : 0.04)); if (m.kind === "review" && o.due) o.due = Math.max(0, o.due - 1);
  m.results.push([o, m.bad]); m.qi++;
  setProg(m.qi / m.list.length, "Linie fertig", true); glitchOk();
  await say(`<span class="ok">✓ Linie geschafft</span> <span class="dm">· ${m.bad ? m.bad + " Fehler" : "fehlerfrei"} · Lernstand ${pc(o.mastery)}%</span>`, "", true, 420);
  sync(false);
  if (m.qi < m.list.length) { m.o = m.list[m.qi]; await wait(600); return beginLine(); }
  const wrap = document.createElement("div"); cur.appendChild(wrap);
  await reveal(wrap, box("session", m.results.map(([x, b]) => [{ t: b ? "▲" : "✓", c: b ? "wn" : "ok" }, " " + x.name.padEnd(28).slice(0, 28) + " ", { bar: x.mastery, w: 10, c: mcls(x.mastery) }, ` ${String(pc(x.mastery)).padStart(3)}%`]), Math.min(cols(), 56)), 40);
  endMode();
}
function endMode() { S.mode = null; setProg(null); sync(true); input.focus({ preventScroll: true }); }

/* ================= Ansichten ================= */
function setView(v) {
  if (S.view === v) { sync(false); return; }
  S.view = v;
  $$("#tabs .tab").forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  $("#v-con").hidden = v !== "con"; $("#v-top").hidden = v !== "top"; $("#v-tree").hidden = v !== "tree";
  lTi.textContent = { con: "konsole", top: "top", tree: "baum" }[v];
  lMeta.textContent = { con: "opening-trainer · tty1", top: "Openings nach Lernstand und Häufigkeit", tree: "Zugbaum ab " + pstr() }[v];
  glitch($("#left .pb")); glitch($("#left .ph"));
  if (v === "top") renderTop(); if (v === "tree") renderTree();
  if (v === "con") toEnd();
}
const SORTS = { name: (o) => o.name.toLowerCase(), eco: (o) => o.eco, side: (o) => o.side, ply: (o) => o.ply, games: (o) => o.games, mastery: (o) => o.mastery, due: (o) => o.due };
function renderTop() {
  const host = $("#v-top"), L = O.filter(pass), keep = host.scrollTop;
  const { k, d } = S.sort, f = SORTS[k];
  L.sort((a, b) => (f(a) > f(b) ? 1 : f(a) < f(b) ? -1 : 0) * d || b.games - a.games);
  const maxG = Math.max(1, ...O.map((o) => o.games)), cu = curOpening();
  const avg = (a) => (a.length ? a.reduce((s, o) => s + o.mastery, 0) / a.length : 0);
  const wh = O.filter((o) => o.side === "white"), bl = O.filter((o) => o.side === "black");
  const dueN = O.filter((o) => o.due > 0).length, neu = O.filter((o) => o.mastery === 0).length;
  const met = (l, v, c, t) => `<div class="meter"><span>${l}</span>${bar(v, "pipes " + c, 10)}<span>${t}</span></div>`;
  const th = (key, label) => `<button data-do="sort" data-k="${key}" ${S.sort.k === key ? `aria-sort="${S.sort.d > 0 ? "ascending" : "descending"}"` : ""}>${label}${S.sort.k === key ? `<span class="sa">${S.sort.d > 0 ? "▲" : "▼"}</span>` : ""}</button>`;
  host.innerHTML = `<div class="meters">${met("Lernstand", avg(O), mcls(avg(O)), pc(avg(O)) + "%")}${met("Weiß", avg(wh), "cy", pc(avg(wh)) + "%")}${met("Fällig", dueN / O.length, "m-mid", dueN + "/" + O.length)}${met("Schwarz", avg(bl), "vi", pc(avg(bl)) + "%")}${met("Neu", neu / O.length, "", neu + "/" + O.length)}${met("Partien", 1, "cy", fmt(O.reduce((s, o) => s + o.games, 0)))}</div>` +
    `<div class="tb top"><div class="row hd"><span>#</span>${`<span>${th("name", "opening")}</span>`}<span>${th("eco", "eco")}</span><span class="c-s">${th("side", "seite")}</span><span class="c-p">${th("ply", "hz")}</span><span class="c-g">${th("games", "partien")}</span><span class="c-l">${th("mastery", "lernstand")}</span><span class="c-d">${th("due", "fäl")}</span></div>` +
    L.map((o, i) => `<div class="row${cu && cu.id === o.id ? " cur" : ""}" data-do="open" data-name="${esc(o.name)}" tabindex="0" role="button"><span class="c-i">${i + 1}</span><span class="c-n">${esc(o.name)}</span><span class="c-e">${o.eco}</span><span class="c-s"><i class="${o.side === "black" ? "b" : ""}" title="${o.side}"></i></span><span class="c-p dm">${o.ply}</span><span class="c-g"><u>${fmt(o.games)}</u>${bar(o.games / maxG, "", 6)}</span><span class="c-l">${bar(o.mastery, mcls(o.mastery), 6)}<u>${pc(o.mastery)}%</u></span><span class="c-d">${o.due ? `<em>●${o.due}</em>` : '<span class="fa">·</span>'}</span></div>`).join("") + `</div>` +
    (L.length ? "" : `<div class="ln dm">Keine Openings im Filter ${FNAME[S.filter]}.</div>`);
  host.scrollTop = keep;
}
function renderTree() {
  const host = $("#v-tree"), n = node(), ks = kidsOf(n), keep = host.scrollTop;
  if (!S.expanded.size && !ks.length) { /* nichts */ }
  const row = (k, a, lvl, last, parentLast, idx) => {
    const g = lvl === 1 ? (last ? "└─" : "├─") : (parentLast ? "   " : "│  ") + (last ? "└─" : "├─");
    const has = kidsOf(k).length > 0, open = S.expanded.has(k.id);
    const caret = lvl === 1 ? (has ? `<button class="tg" data-do="tog" data-id="${esc(k.id)}" aria-expanded="${open}" aria-label="aufklappen">${open ? "▾" : "▸"}</button>` : `<span class="tg fa">·</span>`) : `<span class="tg"></span>`;
    return `<div class="row l${lvl}${lvl === 2 ? " sub" : ""}" data-do="cd" data-path="${esc(k.path.join("/"))}" tabindex="0" role="button"><span class="c-m"><span class="gl">${g}</span>${caret}${D.moveLabel(k)}</span><span class="c-g"><u>${fmt(a.games)}</u>${bar(a.games / (ks[0]?.a.games || 1), "", 6)}</span><span class="c-l">${bar(a.m, mcls(a.m), 5)}<u>${pc(a.m)}%</u></span><span class="c-d">${a.due ? `<em>●${a.due}</em>` : '<span class="fa">·</span>'}</span><span class="c-n">${nameFor(k, a)}</span></div>`;
  };
  let h = `<div class="tr-head ln">${S.path.length ? `<span class="ac">${pstr()}</span>` : `<span class="ac">/</span>`} <span class="dm">· ${ks.length} Züge, zwei Ebenen · ▸ klappt auf, Zug klicken springt dorthin</span></div><div class="tb tree">`;
  if (!ks.length) h += `<div class="ln dm">Keine weiteren Züge${S.filter !== "all" ? " im Filter " + FNAME[S.filter] : ""}. Mit „cd ..“ zurück.</div>`;
  ks.forEach(({ k, a }, i) => {
    const last = i === ks.length - 1; h += row(k, a, 1, last, false, i);
    if (S.expanded.has(k.id)) { const k2 = kidsOf(k).slice(0, 12); k2.forEach((c, j) => { h += row(c.k, c.a, 2, j === k2.length - 1 && kidsOf(k).length <= 12, last, j); }); if (kidsOf(k).length > 12) h += `<div class="ln fa sub">   ${last ? " " : "│"}  └─ … ${kidsOf(k).length - 12} weitere</div>`; }
  });
  host.innerHTML = h + "</div>"; host.scrollTop = keep;
  lMeta.textContent = "Zugbaum ab " + pstr();
}

/* ================= Brett: nummerierte Neon-Pfeile ================= */
let arTimer = 0;
const COL = ["--a1", "--a4", "--a3", "--a2", "--a6", "--a5", "--a1", "--a4"];
function sqXY(sq) { let f = sq.charCodeAt(0) - 97, r = 8 - +sq[1]; if (board.flip) { f = 7 - f; r = 7 - r; } return [f * 100 + 50, r * 100 + 50]; }
function drawArrows(hl = -1, fresh = true) {
  if (S.mode) { board.setArrows([]); return; }
  const ks = kidsOf(node()).slice(0, 8); if (!ks.length) { board.setArrows([]); return; }
  const maxG = ks[0].a.games || 1;
  board.setArrows(ks.map((x, i) => ({ from: x.k.from, to: x.k.to, color: `var(${COL[i]})`, w: 9 + 12 * Math.sqrt(x.a.games / maxG) + (hl === i ? 6 : 0), o: hl < 0 ? 0.88 : hl === i ? 1 : 0.16 })));
  board.ar.classList.toggle("fresh", fresh);
  const lab = ks.map((x, i) => {
    const [x1, y1] = sqXY(x.k.from), [x2, y2] = sqXY(x.k.to), t = 0.55, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t, r = hl === i ? 30 : 23;
    return `<g class="nm" style="opacity:${hl < 0 || hl === i ? 1 : 0.2};color:var(${COL[i]})"><circle cx="${cx}" cy="${cy}" r="${r}" stroke="var(${COL[i]})"/><text x="${cx}" y="${cy + 1}" fill="var(${COL[i]})">${i + 1}</text></g>`;
  }).join("");
  board.ar.insertAdjacentHTML("beforeend", lab);
}
function hlArrow(i) { if (i === S.hl) return; S.hl = i; drawArrows(i, false); }

/* ================= Prompt, Info, Status, Fortschritt ================= */
function ps1() {
  if (S.mode) return `<span class="q">Dein Zug?</span><span class="p-s">›</span>`;
  const p = S.path.length > 4 ? "…/" + S.path.slice(-4).join("/") : S.path.join("/");
  return `<span class="u">opening@trainer</span><span class="p-d">:</span><span class="w">~${p ? "/" + esc(p) : ""}</span><span class="p-s">$</span>`;
}
function renderPrompt() { $("#ps1").innerHTML = ps1(); renderMirror(); }
let progOverride = null;
function setProg(frac, label, train) { progOverride = frac === null ? null : { frac, label, train }; renderProg(); }
function renderProg() {
  const p = $("#prog"), a = agg(ROOT);
  if (progOverride) { $("#pl").textContent = progOverride.label; $("#pfill").style.width = pc(progOverride.frac) + "%"; $("#pr").textContent = pc(progOverride.frac) + "%"; p.classList.toggle("train", !!progOverride.train); return; }
  p.classList.remove("train"); $("#pl").textContent = `Lernstand · ${FNAME[S.filter]} · ${a.count} Openings`;
  $("#pfill").style.width = Math.max(1, pc(a.m)) + "%"; $("#pr").textContent = pc(a.m) + "%";
}
function pgnHtml() {
  const p = S.path; if (!p.length) return `<span class="dm">Grundstellung · noch kein Zug</span>`;
  return p.map((s, i) => (i % 2 === 0 ? `<span class="n">${i / 2 + 1}.</span>` : "") + `<button data-do="cd" data-path="${esc(p.slice(0, i + 1).join("/"))}" class="${i === p.length - 1 ? "cur" : ""}">${esc(s)}</button>`).join("");
}
function renderInfo() {
  const n = node(), a = agg(n), o = curOpening(), t = o || (a.top && n.kids.length ? a.top : null);
  const name = o ? esc(o.name) : S.path.length ? `<span class="dm">unbenannte Stellung</span>` : "Grundstellung";
  const sub = o ? `<b>${o.eco}</b> · ${o.side === "white" ? "Weiß" : "Schwarz"} · ${o.lines} Linien` : a.top ? `führt zu ${a.count} Openings, häufigstes: <b>${esc(a.top.name)}</b>` : `kein Opening im Filter ${FNAME[S.filter]}`;
  const m = o ? o.mastery : a.m, due = o ? o.due : a.due, games = o ? o.games : a.games, pct = n.pct;
  $("#info").innerHTML = `<div><div class="i-name">${name}</div><div class="i-sub">${sub}</div></div><div class="i-pgn">${pgnHtml()}</div>` +
    `<div class="i-grid"><span>lernstand</span>${bar(m, mcls(m), 10)}<span>${pc(m)}%</span><span>partien</span>${bar(Math.min(1, games / (o ? 120000 : Math.max(1, agg(ROOT).games / 3))), "", 10)}<span>${fmt(games)}</span><span>w / r / s</span>${wdl(o ? { w: o.white, d: o.draw, b: o.black } : pct, 10)}<span>${o ? o.white + "/" + o.draw + "/" + o.black : pct.w + "/" + pct.d + "/" + pct.b}</span><span>fällig</span><span class="${due ? "wn" : "dm"}">${due ? "●" + due + " Wiederholungen" : "nichts"}</span><span></span></div>` +
    `<div class="i-act"><button class="btn g" data-do="cmd" data-cmd="train${t ? " " + esc(t.name) : ""}">Üben</button><button class="btn" data-do="cmd" data-cmd="review">Wiederholen</button><button class="btn m" data-do="cmd" data-cmd="view${t ? " " + esc(t.name) : ""}">Ansehen</button><button class="btn d" data-do="cmd" data-cmd="cd ..">← zurück</button><button class="btn d" data-do="cmd" data-cmd="flip">drehen</button></div>`;
  iMeta.textContent = o ? o.eco : pstr();
}
function renderStatus() {
  const a = agg(ROOT), n = node(), p = S.path;
  $("#stat").innerHTML = `<div class="sg"><span class="k">${FNAME[S.filter]}</span></div><div class="sg">fällig <b class="${a.due ? "wn" : ""}">${a.due}</b></div><div class="sg">lernstand <b>${pc(a.m)}%</b>${bar(a.m, "pipes " + mcls(a.m), 8)}</div><div class="sg">partien <b>${fmt(a.games)}</b></div><div class="sg">ply <b>${p.length}</b></div><div class="sg">${esc(pstr())}</div><div class="pgn">${esc(D.pgn(p)) || "–"}</div>`;
  bMeta.textContent = p.length ? D.pgn(p).slice(-34) : "Grundstellung";
}
function sync(full) {
  renderPrompt(); renderInfo(); renderStatus(); renderProg();
  if (S.view === "tree") renderTree(); if (S.view === "top") renderTop();
  if (full !== false) { board.setArrows([]); clearTimeout(arTimer); arTimer = setTimeout(() => drawArrows(), S.mode ? 0 : 480); }
  else if (S.mode) board.setArrows([]);
  $$("#tabs .tab")[2].title = "Zugbaum ab " + pstr();
}

/* ================= Dispatcher ================= */
function submit(text, { typed = false } = {}) { if (busy) skipFlag = true; queue.push({ text, typed }); pump(); }
async function pump() {
  if (busy) return; busy = true;
  try {
    while (queue.length) { const it = queue.shift(); skipFlag = false; try { await runLine(it); } catch (e) { console.error(e); await say(`<span class="er">interner Fehler: ${esc(e.message)}</span>`, "", false); } }
  } finally { busy = false; skipFlag = false; }
}
async function runLine({ text, typed }) {
  const t = text.trim();
  newBlock();
  const echo = ln(`${ps1()} <span class="ct">${esc(t)}</span>`, "echo"); cur.appendChild(echo);
  if (typed) { const c = echo.querySelector(".ct"); const full = t; c.textContent = ""; let i = 0; while (i < full.length && !fast()) { c.textContent = full.slice(0, ++i); await sleep(14); } c.textContent = full; }
  if (t) { S.hist.push(t); S.hi = S.hist.length; }
  if (S.mode) return modeInput(t);
  if (!t) return;
  if (/^\d+$/.test(t)) { const c = S.ctx[+t - 1]; if (c) { cur.removeChild(echo); newBlock(); const e2 = ln(`${ps1()} <span class="ct">${esc(c.cmd)}</span>`, "echo"); cur.appendChild(e2); return runCmd(c.cmd); } return err(`Nr. ${t} gibt es nicht`, "mit ls oder find zuerst eine Liste öffnen"); }
  return runCmd(t);
}
async function runCmd(t) {
  let [c, ...r] = t.split(/\s+/); let arg = t.slice(c.length).trim(); c = c.toLowerCase();
  if (ALIAS[c]) { const a = ALIAS[c].split(" "); c = a[0]; if (a[1]) arg = a.slice(1).join(" ") + " " + arg; }
  if (c === ".." || c === "../") { c = "cd"; arg = ".."; }
  if (/^cd\//.test(t)) { c = "cd"; arg = t.slice(2); }
  switch (c) {
    case "ls": return cmdLs();
    case "cd": return cmdCd(arg);
    case "pwd": return say(`<span class="ac">${pstr()}</span> <span class="dm">· ${D.pgn(S.path) || "Grundstellung"} · ${S.path.length} Halbzüge</span>`);
    case "find": return cmdFind(arg);
    case "open": return cmdOpen(arg);
    case "due": return cmdDue();
    case "stats": return cmdStats();
    case "help": return cmdHelp();
    case "clear": out.innerHTML = ""; cur = null; return;
    case "exit": return say(`<span class="dm">Hier gibt es nichts zu beenden. Esc verlässt die Eingabe, ← → wechseln die Version.</span>`);
    case "flip": S.flip = !S.flip; remakeBoard(); return say(`<span class="dm">Brett gedreht: ${S.flip ? "Schwarz unten" : "Weiß unten"}.</span>`, "", false);
    case "top": setView("top"); return say(`<span class="ac">top</span> <span class="dm">· Spaltenköpfe sortieren, Zeile öffnet das Opening · F1 zurück zur Konsole</span>`, "", false);
    case "tree": setView("tree"); return say(`<span class="ac">tree</span> <span class="dm">· zwei Ebenen ab ${pstr()}, ▸ klappt auf · F1 zurück zur Konsole</span>`, "", false);
    case "theme": {
      const names = ["neon", "paper", "obsidian"], a = arg.toLowerCase();
      if (!a) return say(`<span class="dm">Theme: </span>${names.map((x) => chipHtml(x, "theme " + x)).join("")}`, "", false);
      if (!names.includes(a)) return err(`theme: unbekannt „${esc(arg)}“`, names.join(" | "));
      window.LabHUD?.setTheme(a); return say(`<span class="ok">Theme ${a}</span>`, "", false);
    }
    case "filter": {
      const a = FALIAS[arg.toLowerCase()];
      if (!arg) return say(`<span class="dm">Filter: </span><b>${FNAME[S.filter]}</b> ${Object.keys(FNAME).map((x) => chipHtml(FNAME[x], "filter " + x)).join("")}`, "", false);
      if (!a) return err(`filter: unbekannt „${esc(arg)}“`, "alle | weiß | schwarz | fällig | neu");
      S.filter = a; $$("#flt button").forEach((b) => b.classList.toggle("on", b.dataset.f === a)); sync(true);
      await say(`<span class="ok">Filter ${FNAME[a]}</span> <span class="dm">· ${agg(ROOT).count} Openings</span>`);
      return S.view === "con" ? cmdLs() : undefined;
    }
    case "train": case "review": case "view": {
      if (c === "view") return cmdView(arg);
      let o = null;
      if (c === "train") { if (arg) { const r = resolveOpening(arg); o = r.one || r.list?.[0]; if (!o) return err(`train: „${esc(arg)}“ nicht gefunden`); } else { o = targetOpening(); if (!o) return err("train: nichts zu üben", "Filter lockern"); if (!curOpening()) await say(`<span class="dm">Kein Opening gewählt, nehme</span> <b>${esc(o.name)}</b>`, "", false); } }
      return startTrain(c, o);
    }
    default: {
      const near = CMDS.filter(([n]) => n[0] === c[0] || n.includes(c.slice(0, 2))).slice(0, 4).map((x) => x[0]);
      return err(`${esc(c)}: Befehl nicht gefunden`, near.length ? "meintest du: " + near.join(", ") + "?" : "help zeigt alle Befehle");
    }
  }
}

function remakeBoard() {
  const host = $("#board"), moves = [...S.path]; host.className = ""; host.innerHTML = "";
  const b = new Board(host, { flip: S.flip, step: 130 }); Object.assign(board, b); // gleiche Referenz behalten
  board.step = 60; board.setMoves(moves); sync(true);
}

/* ================= Eingabe: Vorschläge, Tab, Verlauf ================= */
const P = { items: [], sel: -1, hist: false };
function suggest(val) {
  const m = val.match(/^(\S*)(\s+([\s\S]*))?$/); const c = (m[1] || "").toLowerCase(), has = !!m[2], rest = (m[3] || "");
  if (!val.trim()) return [];
  if (!has) {
    return CMDS.filter(([n]) => n.startsWith(c)).concat(CMDS.filter(([n]) => !n.startsWith(c) && n.includes(c))).slice(0, 8).map(([n, a, d]) => ({ label: n, desc: (a ? a + "  " : "") + d, fill: n + (a ? " " : ""), run: !a }));
  }
  const q = rest.trim().toLowerCase();
  if (c === "cd") {
    const n = node(), items = [];
    if (S.path.length) items.push({ label: "..", desc: "ein Zug zurück", fill: "cd ..", run: true }, { label: "/", desc: "zur Grundstellung", fill: "cd /", run: true });
    kidsOf(n).filter((x) => !q || x.k.san.toLowerCase().startsWith(q) || normSan(q) && x.k.san.toLowerCase().startsWith(normSan(q).toLowerCase())).slice(0, 8).forEach((x) => items.push({ label: x.k.san, desc: `${fmt(x.a.games)} Partien · ${(x.a.top && x.a.top.name) || ""}`, right: bar(x.a.m, mcls(x.a.m), 6), fill: "cd " + x.k.san, run: true }));
    return items.slice(0, 8);
  }
  if (["open", "find", "train", "view"].includes(c)) {
    const list = q ? D.search(rest).filter(pass) : O.filter(pass).sort((a, b) => b.due - a.due || b.games - a.games);
    return list.slice(0, 8).map((o) => ({ label: o.name, desc: `${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"} · ${o.moves.slice(0, 5).join(" ")}`, right: bar(o.mastery, mcls(o.mastery), 6), fill: `${c} ${o.name}`, run: c !== "find" }));
  }
  if (c === "filter") return Object.keys(FNAME).filter((k) => FNAME[k].startsWith(q) || k.startsWith(q)).map((k) => ({ label: FNAME[k], desc: `${O.filter(FILTERS[k]).length} Openings`, fill: "filter " + k, run: true }));
  if (c === "theme") return ["neon", "paper", "obsidian"].filter((k) => k.startsWith(q)).map((k) => ({ label: k, desc: "Farbwelt", fill: "theme " + k, run: true }));
  return [];
}
function renderMirror() {
  const v = input.value, it = P.items[0], ghost = v && P.sel < 0 && it && it.fill.toLowerCase().startsWith(v.toLowerCase()) && it.fill.length > v.length ? it.fill.slice(v.length) : "";
  $("#mirror").innerHTML = (v ? `<span>${esc(v)}</span>` : `<span class="ph0">${S.mode ? "SAN eintippen …" : "Befehl … (help)"}</span>`) + (ghost ? `<span class="g">${esc(ghost)}</span>` : "") + `<span class="cur"> </span>`;
}
function renderPop() {
  if (!P.items.length || P.hist || S.mode) { pop.hidden = true; return; }
  pop.hidden = false;
  pop.innerHTML = `<div class="pop-h"><span><b>Befehls-Palette</b> · ${P.items.length} Treffer</span><span>Tab ergänzen · ↑↓ wählen · ↵ ausführen · Esc zu</span></div>` +
    P.items.map((x, i) => `<div class="pi${i === P.sel ? " on" : ""}" data-i="${i}"><span class="pl">${esc(x.label)}</span><span class="pd">${esc(x.desc || "")}</span><span class="pr">${x.right || ""}</span></div>`).join("");
}
function refresh(fromTyping) {
  if (fromTyping) { P.hist = false; S.hi = S.hist.length; }
  P.items = suggest(input.value); P.sel = -1; renderPop(); renderMirror();
}
function setInput(v) { input.value = v; renderMirror(); }
function choose(i, run) { const x = P.items[i]; if (!x) return; setInput(x.fill); if (run && x.run) { const t = x.fill; input.value = ""; P.items = []; P.sel = -1; renderPop(); renderMirror(); submit(t, { typed: false }); } else refresh(true); }
function moveSel(d) { const n = P.items.length; P.sel = (P.sel + d + n + 1) % (n + 1) - 1; if (P.sel === n) P.sel = -1; renderPop(); renderMirror(); const el = pop.querySelector(".pi.on"); el?.scrollIntoView({ block: "nearest" }); }

input.addEventListener("input", () => refresh(true));
input.addEventListener("focus", () => { $("#left").classList.add("act"); refresh(false); });
input.addEventListener("blur", () => { setTimeout(() => { pop.hidden = true; }, 120); });
input.addEventListener("keydown", (e) => {
  if (busy) skipFlag = true;
  const open = !pop.hidden && P.items.length;
  if (e.key === "Enter") {
    e.preventDefault();
    if (open && P.sel >= 0) { choose(P.sel, true); return; }
    const t = input.value; input.value = ""; P.items = []; P.hist = false; renderPop(); renderMirror(); submit(t, { typed: false }); return;
  }
  if (e.key === "Tab") { e.preventDefault(); if (P.items.length) { const n = P.items.length; P.sel = e.shiftKey ? (P.sel <= 0 ? n - 1 : P.sel - 1) : (P.sel + 1) % n; const x = P.items[P.sel]; setInput(x.fill); renderPop(); const el = pop.querySelector(".pi.on"); el?.scrollIntoView({ block: "nearest" }); } return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    const d = e.key === "ArrowDown" ? 1 : -1;
    if (open && !P.hist) { e.preventDefault(); const n = P.items.length; P.sel = P.sel + d; if (P.sel >= n) P.sel = -1; if (P.sel < -1) P.sel = n - 1; renderPop(); renderMirror(); if (P.sel >= 0) pop.querySelector(".pi.on")?.scrollIntoView({ block: "nearest" }); return; }
    e.preventDefault(); if (!S.hist.length) return;
    S.hi = Math.max(0, Math.min(S.hist.length, S.hi + (d > 0 ? 1 : -1)));
    P.hist = true; P.items = []; setInput(S.hist[S.hi] || ""); renderPop(); return;
  }
  if (e.key === "Escape") { e.preventDefault(); if (open) { P.items = []; renderPop(); renderMirror(); } else input.blur(); return; }
  if (e.ctrlKey && e.key.toLowerCase() === "l") { e.preventDefault(); out.innerHTML = ""; cur = null; return; }
  if (e.ctrlKey && e.key.toLowerCase() === "c") { e.preventDefault(); input.value = ""; refresh(true); if (S.mode) { say(`<span class="wn">^C</span>`, "", false); endMode(); } return; }
  if (/^[1-9]$/.test(e.key) && !input.value && !S.mode && S.ctx.length) { e.preventDefault(); pick(+e.key); }
});
pop.addEventListener("mousedown", (e) => { const r = e.target.closest(".pi"); if (!r) return; e.preventDefault(); choose(+r.dataset.i, true); });

function pick(n) { const c = S.ctx[n - 1]; if (c) submit(c.cmd, { typed: true }); }

/* ================= Klicks, Hover, globale Tasten ================= */
function act(el) {
  const d = el.dataset;
  switch (d.do) {
    case "cd": { const p = d.path ? d.path.split("/") : []; const par = p.slice(0, -1); const same = par.length === S.path.length && par.every((s, i) => S.path[i] === s);
      const tok = p.length ? p[p.length - 1] : "/"; return submit(same && p.length ? "cd " + tok : "cd /" + p.join("/"), { typed: true }); }
    case "open": return submit("open " + d.name, { typed: true });
    case "cmd": return submit(d.cmd, { typed: true });
    case "view": return setView(d.v);
    case "flt": return submit("filter " + d.f, { typed: true });
    case "tog": { const id = d.id; S.expanded.has(id) ? S.expanded.delete(id) : S.expanded.add(id); return renderTree(); }
    case "sort": { const k = d.k; S.sort = S.sort.k === k ? { k, d: -S.sort.d } : { k, d: k === "name" || k === "eco" || k === "side" ? 1 : -1 }; return renderTop(); }
  }
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-do]"); if (t && !t.closest("#lab-hud")) { e.preventDefault(); act(t); if (t.closest("#left, #ri") && !["sort", "tog", "view"].includes(t.dataset.do)) input.focus({ preventScroll: true }); return; }
  if (e.target.closest("#left .pb") && !getSelection().toString() && !e.target.closest("#pop")) input.focus({ preventScroll: true });
});
document.addEventListener("keydown", (e) => {
  if (e.target.matches?.("[data-do].row") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act(e.target); return; }
});
const hover = (e) => { const r = e.target.closest?.(".row[data-i]"); const i = r && r.dataset.node === node().id && !S.mode ? +r.dataset.i : -1; if (i !== S.hl) { if (i >= 0 && i < 8) hlArrow(i); else hlArrow(-1); } };
out.addEventListener("mouseover", hover); out.addEventListener("mouseleave", () => hlArrow(-1)); out.addEventListener("focusin", hover);
window.addEventListener("keydown", (e) => {
  const mod = e.metaKey || e.ctrlKey;
  if ((mod && e.key.toLowerCase() === "k") || (e.key === "/" && e.target !== input && !mod)) { e.preventDefault(); input.focus(); return; }
  if (e.key === "F1" || e.key === "F2" || e.key === "F3") { e.preventDefault(); setView({ F1: "con", F2: "top", F3: "tree" }[e.key]); return; }
  if (e.target !== input && !mod && !e.altKey && /^[1-9]$/.test(e.key) && !S.mode && S.view === "con") { pick(+e.key); }
  if (e.target !== input && busy) skipFlag = true;
});
$("#quick").innerHTML = ["ls", "cd ..", "due", "top", "tree", "stats", "train", "review", "view", "filter", "help"].map((c) => `<button class="chip" data-do="cmd" data-cmd="${c}">${c}</button>`).join("");
$("#kh").textContent = "/ oder ⌘K tippt · Ziffern wählen";
window.addEventListener("labtheme", () => { sync(false); drawArrows(-1, false); });
window.addEventListener("resize", () => { renderMirror(); });
setInterval(() => { $("#clock").textContent = new Date().toTimeString().slice(0, 8); }, 1000); $("#clock").textContent = new Date().toTimeString().slice(0, 8);

/* ================= Start: Boot-Sequenz ================= */
(async function boot() {
  busy = true; newBlock();
  sync(true); renderTop();
  const a = agg(ROOT);
  await say(`<b class="ac">OPENING-TRAINER</b> <span class="dm">Kontrollraum 0.4 · tty1</span>`, "", true, 200);
  const l = await say(`lade Repertoire … <span class="bt"></span>`, "", false);
  const t = l.querySelector(".bt"); const t0 = performance.now();
  await new Promise((res) => { const f = (now) => { const k = Math.min(1, (now - t0) / (fast() ? 1 : 750)); t.innerHTML = bar(k, "cy", 22) + ` <span class="ok">${pc(k)}%</span>`; k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  await say(`<span class="ok">✓</span> ${O.length} Openings · ${fmt(a.games)} Partien · <span class="wn">●${a.due}</span> Wiederholungen fällig`, "", true, 380);
  await say(`<span class="dm">Tippe <span class="ac">help</span>, klicke eine Zeile oder wähle mit Ziffern. <span class="ac">/</span> fokussiert die Eingabe, <span class="ac">Esc</span> gibt ← → ans Lab zurück.</span>`, "", true, 380);
  busy = false; submit("ls", { typed: true });
})();

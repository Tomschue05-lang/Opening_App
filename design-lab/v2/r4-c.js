/* Runde 4, Alternative: Zugfluss. Liniendiagramm (Sankey) über die ersten sechs Halbzüge, eine Familie groß.
   Jedes Opening ist ein Band vom Start bis zu seinem Namen, Breite = Häufigkeit (Wurzelskala). Die Reihenfolge
   folgt dem Zugbaum, deshalb kreuzt sich nichts. Mobil statt Diagramm eine Liste je Familie. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

const PLIES = 6, MERGE = 24;   // Spalten im Diagramm; so viele Treffer passen noch gemeinsam hinein
const $ = (s) => document.querySelector(s);
const chart = $("#chart"), axis = $("#axis"), fams = $("#fams"), pick = $("#pick select");
const byId = new Map(D.OPENINGS.map((o) => [o.id, o]));
const famGames = new Map(D.FAMILIES.map((f) => [f.id, D.OPENINGS.reduce((s, o) => s + (o.fam === f.id ? o.games : 0), 0)]));
const TOTAL = [...famGames.values()].reduce((a, b) => a + b, 0), TOP = Math.max(...famGames.values());

let sel = U.recall(), hits = D.OPENINGS, fam = sel.fam, merged = false, ply = null;
let order = [], nodes = [], ribbons = new Map();

const canMerge = () => (bar.state.q || bar.state.filter !== "all") && hits.length <= MERGE;
const shown = () => merged ? hits : hits.filter((o) => o.fam === fam);

/* --- Baum der gezeigten Openings, in Zeilen --- */
function tree(list) {
  const root = { depth: 0, kids: new Map(), here: [], under: [], path: [] };
  for (const o of [...list].sort((a, b) => b.games - a.games)) {
    let n = root; n.under.push(o);
    for (const san of o.moves.slice(0, PLIES)) {
      if (!n.kids.has(san)) n.kids.set(san, { san, depth: n.depth + 1, kids: new Map(), here: [], under: [], path: [...n.path, san] });
      n = n.kids.get(san); n.under.push(o);
    }
    n.here.push(o);
  }
  const rows = [], all = [];
  (function walk(n) {   // erst die Openings, die hier enden (kurze vor langen), dann die Abzweigungen nach Häufigkeit
    all.push(n); n.first = rows.length;
    n.here.sort((a, b) => a.moves.length - b.moves.length || b.games - a.games).forEach((o) => rows.push(o));
    const games = (k) => k.under.reduce((s, o) => s + o.games, 0);
    [...n.kids.values()].sort((a, b) => games(b) - games(a)).forEach(walk);
    n.last = rows.length - 1;
  })(root);
  return { rows, all };
}

/* --- Zeichnen --- */
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const nameButton = (o, style, extra) => `<button type="button" class="name" data-id="${o.id}" tabindex="-1" aria-pressed="${o === sel}" title="${o.name}, ${o.eco}: ${D.pgn(o.moves)} (${D.short(o.games)} Partien)" style="${style}">${extra}${U.stateIcon(D.state(o))}<span class="due">${o.due ? `<span class="sr">fällig: </span>${o.due}` : ""}</span></button>`;

function drawChart() {
  const u = rem(), { rows, all } = tree(shown());
  order = rows; nodes = all; ribbons = new Map();
  const rowH = Math.max(1.625 * u, Math.min(2.75 * u, Math.floor((chart.clientHeight - u / 2) / rows.length * 2) / 2));
  chart.innerHTML = `<div class="canvas" style="height:${rows.length * rowH}px"></div>`;
  const canvas = chart.firstElementChild, W = canvas.clientWidth, H = rows.length * rowH;
  const nameW = Math.min(16.5 * u, Math.max(14.5 * u, W * .28)), end = W - nameW - u / 2, pad = u / 2;
  const col = (end - pad) / (PLIES + .9), x = (d) => d ? pad + (d - .5) * col : 0;
  const thick = (o) => Math.max(2, Math.sqrt(o.games / D.MAX_GAMES) * Math.min(18, rowH * .62));
  const w = new Map(rows.map((o) => [o, thick(o)])), rowY = (i) => (i + .5) * rowH;
  for (const n of all) {
    n.x = x(n.depth); n.y = (rowY(n.first) + rowY(n.last)) / 2;
    let top = n.y - rows.slice(n.first, n.last + 1).reduce((s, o) => s + w.get(o), 0) / 2;
    n.top = new Map(rows.slice(n.first, n.last + 1).map((o) => { const t = top; top += w.get(o); return [o, t]; }));
  }
  const f = (v) => Math.round(v * 10) / 10;
  const curve = (x1, y1, x2, y2) => { const m = f((x1 + x2) / 2); return y1 === y2 ? `L${f(x2)} ${f(y2)}` : `C${m} ${f(y1)} ${m} ${f(y2)} ${f(x2)} ${f(y2)}`; };
  const paths = rows.map((o, i) => {
    const route = all.filter((n) => n.top.has(o)), t = rowY(i) - w.get(o) / 2, last = route[route.length - 1];
    const pts = [...route.map((n) => [n.x, n.top.get(o)]), [last.x + col * .8, t], [W - nameW, t]];
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let k = 1; k < pts.length; k++) d += curve(...pts[k - 1], ...pts[k]);
    d += `V${f(pts.at(-1)[1] + w.get(o))}`;
    for (let k = pts.length - 2; k >= 0; k--) d += curve(pts[k + 1][0], pts[k + 1][1] + w.get(o), pts[k][0], pts[k][1] + w.get(o));
    return `<path class="rib ${o === sel ? "on" : ""}" data-id="${o.id}" d="${d}Z"/>`;
  });
  const lines = Array.from({ length: PLIES }, (_, k) => `<line class="grid" x1="${Math.round(x(k + 1)) + .5}" x2="${Math.round(x(k + 1)) + .5}" y1="0" y2="${Math.max(H, chart.clientHeight)}"/>`).join("");
  const moves = all.map((n, i) => n.depth ? `<button type="button" class="mv" data-n="${i}" tabindex="-1" style="left:${f(n.x)}px;top:${f(n.y)}px" aria-label="Stellung nach ${D.pgn(n.path)}">${D.de(n.san)}</button>` : "").join("");
  const more = rows.map((o, i) => o.moves.length > PLIES ? `<span class="more" data-id="${o.id}" style="left:${f(W - nameW - 4)}px;top:${rowY(i)}px">+${o.moves.length - PLIES} ${o.moves.length - PLIES > 1 ? "Züge" : "Zug"}</span>` : "").join("");
  const names = rows.map((o, i) => nameButton(o, `left:${f(W - nameW)}px;top:${i * rowH + 1}px;width:${f(nameW - u / 2)}px;height:${rowH - 2}px`, `<b>${o.name}</b>`)).join("");
  canvas.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">${lines}${paths.join("")}</svg>${moves}${more}${names}`;
  canvas.querySelectorAll(".rib").forEach((p) => ribbons.set(p.dataset.id, p));
  axis.innerHTML = Array.from({ length: PLIES }, (_, k) => `<span style="left:${f(x(k + 1))}px">${Math.floor(k / 2) + 1}${k % 2 ? "…" : "."}</span>`).join("");
}

function drawList() {
  order = shown().slice().sort((a, b) => (merged ? b.due - a.due : 0) || b.games - a.games);
  nodes = []; ribbons = new Map();
  chart.innerHTML = order.map((o) => nameButton(o, "", `<span class="t"><b>${o.name}</b><small>${D.pgn(o.moves)}</small></span><span class="meter neutral" style="--v:${D.freq(o)}" role="img" aria-label="Häufigkeit ${D.short(o.games)} Partien"><i></i></span>`)).join("");
}

function drawFams() {
  const list = D.FAMILIES.map((f) => ({ ...f, list: hits.filter((o) => o.fam === f.id) }));
  const all = canMerge() ? `<button type="button" data-f="*" aria-pressed="${merged}"><b>Alle Treffer</b><small>${hits.length}</small></button>` : "";
  fams.innerHTML = all + list.map((f) => {
    const due = f.list.filter((o) => o.due).length, share = Math.round(famGames.get(f.id) / TOTAL * 100);
    return `<button type="button" data-f="${f.id}" aria-pressed="${!merged && f.id === fam}" ${f.list.length ? "" : "disabled"} title="${f.name} (${f.key}): ${share} % der Partien">
      <b>${f.name}</b><span class="meter neutral" style="--v:${famGames.get(f.id) / TOP * 100}"><i></i></span><small><span><span class="n">Openings: </span>${f.list.length}</span>${due ? `<span class="due">${due} fällig</span>` : ""}</small></button>`;
  }).join("");
  pick.innerHTML = (canMerge() ? `<option value="*">Alle Treffer (${hits.length})</option>` : "") + list.map((f) => `<option value="${f.id}" ${f.list.length ? "" : "disabled"}>${f.name} (${f.list.length})</option>`).join("");
  pick.value = merged ? "*" : fam;
}

/** Auswahl markieren, ohne neu zu setzen. Der Weg im Diagramm ist akzentuiert, bis zur gezeigten Stellung. */
function mark() {
  chart.querySelectorAll(".name").forEach((b) => { const on = b.dataset.id === sel.id; b.setAttribute("aria-pressed", on); b.tabIndex = on ? 0 : -1; });
  if (!chart.querySelector('.name[tabindex="0"]')) { const b = chart.querySelector(".name"); if (b) b.tabIndex = 0; }
  ribbons.forEach((p, id) => p.classList.toggle("on", id === sel.id));
  chart.querySelectorAll(".mv").forEach((b) => { const n = nodes[+b.dataset.n]; const on = n.top.has(sel) && (ply === null || n.depth <= ply); b.classList.toggle("on", on); b.setAttribute("aria-current", on && n.depth === ply); });
}

function draw() {
  const had = chart.contains(document.activeElement), top = chart.scrollTop;
  drawFams();
  if (!shown().length) { order = []; chart.innerHTML = `<p class="empty">Kein Opening gefunden.</p>`; axis.innerHTML = ""; return; }
  U.wide() ? drawChart() : drawList();
  mark(); chart.scrollTop = top;
  if (had) focusSel();
}
const button = () => chart.querySelector(`.name[data-id="${sel.id}"]`);
const focusSel = () => { const b = button(); if (!b) return; b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); };

const detail = new U.Detail($(".detail"), { onTrained: () => { bar.refresh(); draw(); } });

function select(o, { open = false, at = null } = {}) {
  sel = o; ply = at;
  detail.set(o, { open }); if (at !== null) detail.goto(at);
  if (!merged && o.fam !== fam) { fam = o.fam; draw(); }
  else mark();
  button()?.scrollIntoView({ block: "nearest" });
}
function setFamily(id) {
  merged = id === "*"; if (!merged) fam = id;
  const list = shown();
  if (!list.includes(sel) && list.length) { sel = [...list].sort((a, b) => b.games - a.games)[0]; ply = null; detail.set(sel); }
  chart.scrollTop = 0; draw();
}

const bar = U.toolbar($(".bar"), {
  onChange: ({ q }) => {
    hits = D.apply(bar.state);
    if (hits.length) {
      if ((q && hits[0]) || !hits.includes(sel)) { sel = hits[0]; ply = null; detail.set(sel); }
      merged = canMerge(); fam = sel.fam;
    } else merged = false;
    chart.scrollTop = 0; draw(); button()?.scrollIntoView({ block: "nearest" });
  },
  onEnter: () => { if (!hits.length) return; select(bar.state.q && !hits.includes(sel) ? hits[0] : sel, { open: true }); if (U.wide()) focusSel(); },
  onArrow: (d) => step(d),
});

function step(d) {
  if (!order.length) return;
  const i = order.indexOf(sel);
  select(order[Math.max(0, Math.min(order.length - 1, i < 0 ? 0 : i + d))]);
}
function family(d) {
  const ids = D.FAMILIES.map((f) => f.id).filter((id) => hits.some((o) => o.fam === id));
  if (!ids.length) return;
  const i = merged ? (d > 0 ? -1 : 0) : ids.indexOf(fam);
  setFamily(ids[(i + d + ids.length) % ids.length]);
}
const train = () => U.openTraining([sel], { mode: "train", onDone: () => { detail.set(sel); bar.refresh(); draw(); } });

fams.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; setFamily(b.dataset.f); fams.querySelector(`[data-f="${b.dataset.f}"]`)?.focus({ preventScroll: true }); });
pick.addEventListener("change", () => setFamily(pick.value));
chart.addEventListener("click", (e) => {
  const mv = e.target.closest(".mv");
  if (mv) { const n = nodes[+mv.dataset.n]; return select([...n.under].sort((a, b) => b.games - a.games)[0], { open: true, at: n.depth }); }
  const t = e.target.closest(".name, .rib");
  if (t) { select(byId.get(t.dataset.id), { open: true }); if (t.matches(".name")) t.focus({ preventScroll: true }); }
});
// Name und Band gehören zusammen: beim Überfahren des Namens färbt sich das Band
const hover = (on) => (e) => { const t = e.target.closest(".name"); if (t) ribbons.get(t.dataset.id)?.classList.toggle("hov", on); };
chart.addEventListener("pointerover", hover(true)); chart.addEventListener("pointerout", hover(false));

addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.(".detail, #lab-hud, #lab-roast")) return;
  if (e.key === ",") family(-1);
  else if (e.key === ".") family(1);
  else if (e.target.closest?.(".bar")) return;
  else if (e.key === "ArrowDown" || e.key === "ArrowUp") { step(e.key === "ArrowDown" ? 1 : -1); focusSel(); }
  else if (e.key === "Home" || e.key === "End") { if (order.length) { select(order.at(e.key === "Home" ? 0 : -1)); focusSel(); } }
  else if (e.key === "Enter" && order.length && !e.target.closest?.("#fams, .mv")) train();
  else return;
  e.preventDefault();
});

detail.set(sel);
let size = "";
new ResizeObserver(() => { const s = `${chart.clientWidth}x${chart.clientHeight}`; if (s !== size) { size = s; draw(); } }).observe(chart);

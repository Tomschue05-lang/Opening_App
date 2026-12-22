/* Runde 4, Kern: Arbeitsplatz. Openings, Wiederholen und Insights teilen sich dasselbe Detailpanel,
   die Auswahl bleibt beim Wechsel erhalten. Mobil: Tabs oben, Detail als unteres Blatt. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";
const FREQ = [["Sehr häufig", 20000], ["Häufig", 3500], ["Mittel", 2000], ["Selten", 0]];
const GROUPS = {
  fam: { name: "Familie", of: (o) => o.family.name, order: D.FAMILIES.map((f) => f.name) },
  state: { name: "Lernstand", of: (o) => D.STATES[D.state(o)].name, order: ["Lernen", "Sicher", "Gemeistert", "Neu"] },
  side: { name: "Seite", of: (o) => o.side === "white" ? "Weiß" : "Schwarz", order: ["Weiß", "Schwarz"] },
  freq: { name: "Häufigkeit", of: (o) => FREQ.find((f) => o.games >= f[1])[0], order: FREQ.map((f) => f[0]) },
};
const grid = document.getElementById("grid");
let cell = null, view = "openings", sel = U.recall(), hits = D.OPENINGS, by = "fam", order = [];
const find = (s) => D.apply(s).filter((o) => !cell || (o.fam === cell[0] && (cell[1] === "due" ? o.due : D.state(o) === +cell[1])));
const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => { bar.refresh(); hits = find(bar.state); refresh(); } });
let bar; bar = U.toolbar(document.querySelector(".bar"), {
  extra: `<label class="sel"><span>Gruppe</span><select aria-label="Gruppieren nach">${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}">${g.name}</option>`).join("")}</select></label><button class="ico" id="keys" type="button" aria-label="Tastatur" title="Tastatur (?)">?</button><button class="btn" id="cell" type="button" hidden></button>`,
  onChange: (s) => { if (s.q || s.filter !== "all") cell = null; hits = find(s); if (s.q && hits[0]) select(hits[0]); draw(); }, onEnter: () => { if (hits.length) { select(sel && hits.includes(sel) ? sel : hits[0], true); focus(); } }, onArrow: move,
});
document.querySelector(".sel select").onchange = (e) => { by = e.target.value; draw(); };

/** Hauptlinie eines Openings: das kürzeste, dessen Name vorn übereinstimmt („Caro-Kann: Advance“ gehört zu „Caro-Kann Defense“). */
const stem = new Map(D.OPENINGS.map((o) => { const k = o.name.split(":")[0]; return [o, o.name.includes(":") ? D.OPENINGS.filter((x) => !x.name.includes(":") && x.name.startsWith(k) && x.fam === o.fam).sort((a, b) => a.ply - b.ply)[0] || o : o]; }));
const lineage = (list) => list.map((o) => [o, list.includes(stem.get(o)) ? stem.get(o) : o]).sort(([a, x], [b, y]) => y.games - x.games || (a === x ? -1 : b === y ? 1 : b.games - a.games)).map((x) => x[0]);
const isSub = (o, i, cells) => { if (stem.get(o) === o) return false; for (let k = i - 1; k >= 0 && (!cells[k] || cells[k].id || cells[k].more); k--) if (cells[k] === stem.get(o)) return true; return false; };
const groups = (list) => bar?.state.q ? (list.length ? [["Treffer", list]] : []) : GROUPS[by].order.map((name) => [name, lineage(list.filter((o) => GROUPS[by].of(o) === name))]).filter((g) => g[1].length);
/** Auf Spalten verteilen: Überschrift nie allein unten, geteilte Gruppen wiederholen ihre Überschrift. */
function pack(gs, rows) {
  const out = []; let r = 0;
  const put = (x) => { out.push(x); r = (r + 1) % rows; };
  for (const [name, list] of gs) {
    if (r && rows - r < 3) while (r) put(null);
    put({ name, list });
    for (const o of list) { if (!r) put({ name, more: true }); put(o); }
  }
  return out;
}
const mark = (n) => { const q = bar.state.q.trim(), i = q ? n.toLowerCase().indexOf(q.toLowerCase()) : -1; return i < 0 ? n : n.slice(0, i) + "<mark>" + n.slice(i, i + q.length) + "</mark>" + n.slice(i + q.length); };
const here = () => document.querySelector(view === "openings" ? '.tile[aria-pressed="true"]' : `#${view} tr[aria-selected="true"]`);
const focus = () => here()?.focus();
function move(d) { if (!order.length) return; const i = order.indexOf(sel); select(order[i < 0 ? 0 : Math.max(0, Math.min(order.length - 1, i + d))]); const t = here(); t.scrollIntoView({ block: "nearest" }); if (document.activeElement !== bar.input) t.focus(); }
function jump(d) { if (view !== "openings") return; const heads = groups(hits).map((g) => g[1][0]), at = order.indexOf(sel), i = heads.map((o) => order.indexOf(o)); const to = d > 0 ? i.find((x) => x > at) : i.filter((x) => x < at).pop(); if (to !== undefined) { select(order[to]); focus(); } }
function draw() {
  const chip = document.getElementById("cell"); chip.hidden = !cell; if (cell) chip.innerHTML = `${D.FAMILIES.find((f) => f.id === cell[0]).name}, ${cell[1] === "due" ? "Fällig" : D.STATES[cell[1]].name}${U.ICON.close}<span class="sr">aufheben</span>`;
  if (view !== "openings") return;
  const foc = document.activeElement?.dataset?.id, h = grid.clientHeight - 16, cols = Math.max(3, Math.min(6, Math.round(grid.clientWidth / 250))), px = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const all = GROUPS[by].order.map((n) => [n, D.OPENINGS.filter((o) => GROUPS[by].of(o) === n)]);
  let rows = 10; while (pack(all, rows).length > rows * cols) rows++;          // Raster richtet sich nach dem ganzen Bestand
  const rh = Math.max(1.375 * px, Math.min(2.25 * px, h / rows)); if (rh * rows < h) rows = Math.floor(h / rh);
  grid.style.setProperty("--rows", rows); grid.style.setProperty("--rh", rh + "px"); grid.style.setProperty("--cols", cols);
  const cells = U.wide() ? pack(groups(hits), rows) : groups(hits).flatMap(([name, list]) => [{ name, list }, ...list]);
  order = cells.filter((c) => c?.id);
  grid.innerHTML = cells.map((c, i) => !c ? "<span></span>" : c.id ? `<button type="button" class="tile ${isSub(c, i, cells) ? "sub" : ""}" data-id="${c.id}" aria-pressed="${c === sel}" title="${c.name}, ${c.eco}">${U.stateIcon(D.state(c))}<b>${mark(c.name)}</b><span class="due">${c.due || ""}</span></button>`
    : `<h2>${c.name}<span>${c.more ? "weiter" : c.list.length}</span></h2>`).join("") || `<p class="empty">Kein Opening gefunden.</p>`;
  if (foc) grid.querySelector(`[data-id="${foc}"]`)?.focus();
}
function select(o, open = false) { sel = o; detail.set(o, { open }); grid.querySelectorAll(".tile").forEach((t) => t.setAttribute("aria-pressed", t.dataset.id === o.id)); document.querySelectorAll("tr[data-id]").forEach((t) => t.setAttribute("aria-selected", t.dataset.id === o.id)); }
/* Wiederholen: Dringlichkeit = Tage seit der letzten Übung, geteilt durch das, was der Lernstand an Abstand erlaubt */
const urgency = (o) => o.last / (2 + o.mastery * 28), ago = (n) => n === null ? "nie" : n === 0 ? "heute" : n === 1 ? "gestern" : `vor ${n} Tagen`;
const dueList = () => D.OPENINGS.filter((o) => o.due).sort((a, b) => urgency(b) - urgency(a));
const row = (o, cells) => `<tr data-id="${o.id}" tabindex="${o === sel ? 0 : -1}" aria-selected="${o === sel}"><td>${U.stateIcon(D.state(o))}&ensp;<b>${o.name}</b></td>${cells}</tr>`;
function drawReview() {
  const l = order = dueList(), n = l.reduce((s, o) => s + o.due, 0);
  document.getElementById("review").innerHTML = l.length ? `<header><h2>Heute fällig</h2><p>${l.length} Openings, ${n} Linien</p><button class="btn pri" data-all type="button">Alle wiederholen</button></header><table><thead><tr><th>Opening</th><th class="hide-s">Lernstand</th><th class="hide-s">Zuletzt</th><th class="num">Fällig</th></tr></thead><tbody>${l.map((o) => row(o, `<td class="hide-s">${U.meter(o)}${D.pct(o)} %</td><td class="mute hide-s">${ago(o.last)}</td><td class="num due">${o.due}</td>`)).join("")}</tbody></table>` : `<header><h2>Heute fällig</h2></header><p class="mute">Alles wiederholt.</p>`;
}
/** Familie mal Lernstand; ein Klick auf eine Zelle filtert die Openings. */
const matrix = () => `<table id="matrix"><thead><tr><th>Familie</th>${D.STATES.map((s) => `<th>${U.stateIcon(s.id)}<span> ${s.name}</span></th>`).join("")}<th>Fällig</th></tr></thead><tbody>${D.FAMILIES.map((f) => { const l = D.OPENINGS.filter((o) => o.fam === f.id), due = l.filter((o) => o.due).length;
  return `<tr><td><b>${f.name}</b> <small class="mute">${f.key}</small></td>${D.STATES.map((s) => { const n = l.filter((o) => D.state(o) === s.id).length; return `<td>${n ? `<button class="c" type="button" data-cell="${f.id},${s.id}" style="--n:${n};--tone:var(--${s.id === 3 ? "gold" : "acc"})" aria-label="${f.name}, ${s.name}: ${n}">${n}</button>` : ""}</td>`; }).join("")}<td>${due ? `<button class="c due" type="button" data-cell="${f.id},due" style="--n:0;--tone:var(--bg)" aria-label="${f.name}, fällig: ${due}">${due}</button>` : ""}</td></tr>`; }).join("")}</tbody></table>`;
function drawInsights() {
  const O = D.OPENINGS, known = O.filter((o) => o.mastery), stale = known.filter((o) => D.state(o) >= 2).sort((a, b) => b.last - a.last).slice(0, 6), weak = known.sort((a, b) => a.mastery - b.mastery || b.games - a.games).slice(0, 6);
  order = [...weak, ...stale];
  document.getElementById("insights").innerHTML = `<section><header><h2>Lernstand</h2></header>${matrix()}</section>
    <div class="two"><section><header><h2>Noch wackelig</h2></header><table><tbody>${weak.map((o) => row(o, `<td class="num">${U.meter(o)}${D.pct(o)} %</td>`)).join("")}</tbody></table></section><section><header><h2>Lange nicht geübt</h2></header><table><tbody>${stale.map((o) => row(o, `<td class="num mute">${ago(o.last)}</td>`)).join("")}</tbody></table></section></div>`;
}
function refresh() {
  document.querySelectorAll("[data-v]").forEach((b) => { b.setAttribute("aria-selected", b.dataset.v === view); }); document.querySelector('[data-v="review"]').textContent = `Wiederholen ${dueList().length || ""}`;
  document.querySelector(".pane .bar").hidden = view !== "openings"; grid.hidden = view !== "openings"; document.querySelector(".pane").style.gridTemplateRows = view === "openings" ? "" : "minmax(0, 1fr)";
  for (const v of ["review", "insights"]) document.getElementById(v).hidden = v !== view;
  view === "openings" ? draw() : view === "review" ? drawReview() : drawInsights();
}
function go(v) { view = v; refresh(); }
document.querySelector(".tabs").onclick = (e) => { const b = e.target.closest("[data-v]"); if (b) go(b.dataset.v); };
document.querySelector(".pane").addEventListener("click", (e) => {
  const r = e.target.closest("tr[data-id]"), q = e.target.closest("[data-cell]");
  if (r) select(D.OPENINGS.find((o) => o.id === r.dataset.id), true);
  else if (q) { cell = q.dataset.cell.split(","); view = "openings"; bar.set({ filter: "all", q: "" }); refresh(); if (order[0]) select(order[0]); }
  else if (e.target.closest("#cell")) { cell = null; bar.set({}); }
  else if (e.target.closest("[data-all]")) U.openTraining(dueList(), { mode: "review", onDone: () => { detail.set(sel); bar.refresh(); refresh(); } });
});
addEventListener("keydown", (e) => { if (!U.training() && view !== "openings" && ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/")) go("openings"); }, true);
bar.input.addEventListener("focus", () => view !== "openings" && go("openings"));
grid.addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) select(D.OPENINGS.find((o) => o.id === t.dataset.id), true); });
const dlg = document.querySelector("dialog"); dlg.querySelector(".ck").textContent = U.isMac ? "⌘K" : "Strg K"; document.getElementById("keys").onclick = () => dlg.showModal();
addEventListener("keydown", (e) => {
  if (U.training() || dlg.open || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  const act = (m) => document.querySelector(`.d-act [data-m="${m}"]`).click(), tile = e.target === document.body || e.target.matches(".tile, tr"), k = e.key;
  const run = k === "ArrowDown" ? () => move(1) : k === "ArrowUp" ? () => move(-1) : k === "PageDown" ? () => jump(1) : k === "PageUp" ? () => jump(-1) : k === "Home" ? () => move(-999) : k === "End" ? () => move(999)
    : k === "Enter" && tile ? () => act("train") : k === "w" ? () => act("review") : k === "a" ? () => act("view") : k === "?" ? () => dlg.showModal() : k === "o" ? () => go("openings") : k === "i" ? () => go("insights") : D.FILTERS[+k - 1] && view === "openings" ? () => bar.set({ filter: D.FILTERS[+k - 1].id }) : null;
  if (run) { e.preventDefault(); run(); }
});
const place = () => { const s = document.querySelector(".search"); if (U.wide()) document.querySelector(".top").append(s); else document.querySelector(".pane .bar").append(s); };   // Desktop: Suche in der Kopfzeile, immer erreichbar
matchMedia("(min-width: 1024px)").addEventListener("change", place); place();
new ResizeObserver(draw).observe(grid); refresh(); select(sel);

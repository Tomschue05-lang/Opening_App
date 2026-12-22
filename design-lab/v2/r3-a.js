/* Runde 3, Kern: Raster mit Tastatur und Suche. Varianten stehen eingerückt unter ihrer Hauptlinie,
   die Suche zeigt eine einzige Trefferliste nach Relevanz, alles geht ohne Maus. */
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
let sel = U.recall(), hits = D.OPENINGS, by = "fam", order = [];
const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => { bar.refresh(); hits = D.apply(bar.state); draw(); } });
let bar; bar = U.toolbar(document.querySelector(".bar"), {
  extra: `<label class="sel"><span>Gruppe</span><select aria-label="Gruppieren nach">${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}">${g.name}</option>`).join("")}</select></label><button class="ico" id="keys" type="button" aria-label="Tastatur" title="Tastatur (?)">?</button>`,
  onChange: (s) => { hits = D.apply(s); if (s.q && hits[0]) select(hits[0]); draw(); }, onEnter: () => { if (hits.length) { select(sel && hits.includes(sel) ? sel : hits[0], true); focus(); } }, onArrow: move,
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
const focus = () => grid.querySelector('.tile[aria-pressed="true"]')?.focus();
function move(d) { if (!order.length) return; const i = order.indexOf(sel); select(order[i < 0 ? 0 : Math.max(0, Math.min(order.length - 1, i + d))]); const t = grid.querySelector('.tile[aria-pressed="true"]'); t.scrollIntoView({ block: "nearest" }); if (document.activeElement !== bar.input) t.focus(); }
function jump(d) { const heads = groups(hits).map((g) => g[1][0]), at = order.indexOf(sel), i = heads.map((o) => order.indexOf(o)); const to = d > 0 ? i.find((x) => x > at) : i.filter((x) => x < at).pop(); if (to !== undefined) { select(order[to]); focus(); } }
function draw() {
  const foc = document.activeElement?.dataset?.id, h = grid.clientHeight - 16, cols = Math.max(3, Math.min(6, Math.round(grid.clientWidth / 250))), px = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const all = GROUPS[by].order.map((n) => [n, D.OPENINGS.filter((o) => GROUPS[by].of(o) === n)]);
  let rows = 10; while (pack(all, rows).length > rows * cols) rows++;          // Raster richtet sich nach dem ganzen Bestand
  const rh = Math.max(1.375 * px, Math.min(2.25 * px, h / rows)); if (rh * rows < h) rows = Math.floor(h / rh);
  grid.style.setProperty("--rows", rows); grid.style.setProperty("--rh", rh + "px"); grid.style.setProperty("--cols", cols);
  const cells = U.wide() ? pack(groups(hits), rows) : groups(hits).flatMap(([name, list]) => [{ name, list }, ...list]);
  order = cells.filter((c) => c?.id);
  grid.innerHTML = cells.map((c, i) => !c ? "<span></span>" : c.id ? `<button type="button" class="tile ${isSub(c, i, cells) ? "sub" : ""}" data-id="${c.id}" aria-pressed="${c === sel}" title="${c.name}, ${c.eco}">${U.stateIcon(D.state(c))}<b>${mark(c.name)}</b><span class="meter neutral" style="--v:${D.freq(c)}"><i></i></span><span class="due">${c.due || ""}</span></button>`
    : `<h2>${c.name}<span>${c.more ? "weiter" : c.list.length}</span></h2>`).join("") || `<p class="empty">Kein Opening gefunden.</p>`;
  if (foc) grid.querySelector(`[data-id="${foc}"]`)?.focus();
}
function select(o, open = false) { sel = o; detail.set(o, { open }); grid.querySelectorAll(".tile").forEach((t) => t.setAttribute("aria-pressed", t.dataset.id === o.id)); }
grid.addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) select(D.OPENINGS.find((o) => o.id === t.dataset.id), true); });
const dlg = document.querySelector("dialog"); dlg.querySelector(".ck").textContent = U.isMac ? "⌘K" : "Strg K"; document.getElementById("keys").onclick = () => dlg.showModal();
addEventListener("keydown", (e) => {
  if (U.training() || dlg.open || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  const act = (m) => document.querySelector(`.d-act [data-m="${m}"]`).click(), tile = e.target === document.body || e.target.classList.contains("tile"), k = e.key;
  const run = k === "ArrowDown" ? () => move(1) : k === "ArrowUp" ? () => move(-1) : k === "PageDown" ? () => jump(1) : k === "PageUp" ? () => jump(-1) : k === "Home" ? () => move(-999) : k === "End" ? () => move(999)
    : k === "Enter" && tile ? () => act("train") : k === "w" ? () => act("review") : k === "a" ? () => act("view") : k === "?" ? () => dlg.showModal() : D.FILTERS[+k - 1] ? () => bar.set({ filter: D.FILTERS[+k - 1].id }) : null;
  if (run) { e.preventDefault(); run(); }
});
new ResizeObserver(draw).observe(grid); draw(); select(sel);

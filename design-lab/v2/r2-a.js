/* Runde 2, Kern: Raster mit Gruppierung. Einzeilige Einträge auf einem gemeinsamen Zeilenraster:
   Symbol = Lernstand, Balken = Häufigkeit, Zahl = fällig. Filtern entfernt, die Zeilenhöhe bleibt gleich. */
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
const bar = U.toolbar(document.querySelector(".bar"), {
  extra: `<label class="sel"><span>Gruppe</span><select aria-label="Gruppieren nach">${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}">${g.name}</option>`).join("")}</select></label>`,
  onChange: (s) => { hits = D.apply(s); if (s.q && hits[0]) select(hits[0]); draw(); }, onEnter: () => hits[0] && select(hits[0], true),
});
document.querySelector(".sel select").onchange = (e) => { by = e.target.value; draw(); };

const groups = (list) => GROUPS[by].order.map((name) => [name, list.filter((o) => GROUPS[by].of(o) === name).sort((a, b) => b.games - a.games)]).filter((g) => g[1].length);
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
function draw() {
  const foc = document.activeElement?.dataset?.id, h = grid.clientHeight - 16, cols = Math.max(3, Math.min(6, Math.round(grid.clientWidth / 250))), px = parseFloat(getComputedStyle(document.documentElement).fontSize);
  let rows = 10; while (pack(groups(D.OPENINGS), rows).length > rows * cols) rows++;          // Raster richtet sich nach dem ganzen Bestand
  const rh = Math.max(1.375 * px, Math.min(2.25 * px, h / rows)); if (rh * rows < h) rows = Math.floor(h / rh);
  grid.style.setProperty("--rows", rows); grid.style.setProperty("--rh", rh + "px"); grid.style.setProperty("--cols", cols);
  const cells = U.wide() ? pack(groups(hits), rows) : groups(hits).flatMap(([name, list]) => [{ name, list }, ...list]);
  order = cells.filter((c) => c?.id);
  grid.innerHTML = cells.map((c) => !c ? "<span></span>" : c.id ? `<button type="button" class="tile" data-id="${c.id}" aria-pressed="${c === sel}" title="${c.name}, ${c.eco}">${U.stateIcon(D.state(c))}<b>${c.name}</b><span class="meter neutral" style="--v:${D.freq(c)}"><i></i></span><span class="due">${c.due || ""}</span></button>`
    : `<h2>${c.name}<span>${c.more ? "weiter" : c.list.length}</span></h2>`).join("") || `<p class="empty">Kein Opening gefunden.</p>`;
  if (foc) grid.querySelector(`[data-id="${foc}"]`)?.focus();
}
function select(o, open = false) { sel = o; detail.set(o, { open }); grid.querySelectorAll(".tile").forEach((t) => t.setAttribute("aria-pressed", t.dataset.id === o.id)); }
grid.addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) select(D.OPENINGS.find((o) => o.id === t.dataset.id), true); });
new ResizeObserver(draw).observe(grid); draw(); select(sel);

/* Runde 1, Kern: Raster. Vier Spalten, sechs Familien, alle 73 Openings gleichzeitig. Filtern blendet ab, nichts springt. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";
const COLS = [["open"], ["sic", "semi"], ["queen", "ind"], ["flank"]];
const grid = document.getElementById("grid");
let sel = U.recall(), hits = D.OPENINGS;
const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => { bar.refresh(); draw(); } });
const bar = U.toolbar(document.querySelector(".bar"), { onChange: (s) => { hits = D.apply(s); if (s.q && hits[0]) select(hits[0]); draw(); }, onEnter: () => hits[0] && select(hits[0], true) });
function draw() {
  const on = new Set(hits);
  grid.innerHTML = COLS.map((c) => `<div class="col">${c.map((id) => {
    const f = D.FAMILIES.find((x) => x.id === id), list = D.OPENINGS.filter((o) => o.fam === id);
    return `<h2>${f.name}<span>${f.key}</span></h2>` + list.map((o) => `<button type="button" class="tile ${on.has(o) ? "" : "off"}" data-id="${o.id}" aria-pressed="${o === sel}" title="${o.name}, ${o.eco}"><b>${o.name}</b><span class="due">${o.due || ""}</span>${U.meter(o)}</button>`).join("");
  }).join("")}</div>`).join("");
}
function select(o, open = false) { sel = o; detail.set(o, { open }); grid.querySelectorAll(".tile").forEach((t) => t.setAttribute("aria-pressed", t.dataset.id === o.id)); }
grid.addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) select(D.OPENINGS.find((o) => o.id === t.dataset.id), true); });
draw(); select(sel);

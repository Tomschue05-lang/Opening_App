/* Runde 1, Alternative: Tabelle. Eine Zeile je Opening, jede Spalte sortierbar, Detail rechts. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

const own = (o) => o.side === "black" ? o.black : o.white;
const ago = (d) => d === null ? "" : d === 0 ? "heute" : d === 1 ? "gestern" : `vor ${d} Tagen`;
// key: Spalte, dir: Richtung beim ersten Klick (1 aufsteigend), val: Sortierwert
const COLS = [
  { key: "name", label: "Name", dir: 1, val: (o) => o.name, cell: (o, tab) => `<button type="button" tabindex="${tab}" title="${o.name}">${U.stateIcon(D.state(o))}<span>${o.name}</span></button>` },
  { key: "eco", label: "ECO", dir: 1, val: (o) => o.eco, cell: (o) => o.eco },
  { key: "side", label: "Seite", dir: 1, val: (o) => o.side === "white" ? 0 : 1, cell: (o) => U.sideDot(o) },
  { key: "moves", label: "Zugfolge", dir: 1, val: (o) => D.pgn(o.moves), cell: (o) => D.pgn(o.moves) },
  { key: "games", label: "Partien", dir: -1, val: (o) => o.games, cell: (o) => `<span class="cell"><span class="meter neutral" style="--v:${D.freq(o)}"><i></i></span><b>${D.short(o.games)}</b></span>` },
  { key: "wdb", label: "Ergebnis", dir: -1, val: own, title: "Sortiert nach Siegen deiner Seite", cell: (o) => U.wdb(o) },
  { key: "learn", label: "Lernstand", dir: -1, val: (o) => o.mastery, cell: (o) => `<span class="cell">${U.meter(o)}<b>${D.pct(o)} %</b></span>` },
  { key: "due", label: "Fällig", dir: -1, num: true, val: (o) => o.due, cell: (o) => `<span class="due">${o.due || ""}</span>` },
  // "absteigend" heißt: zuletzt Geübtes zuerst; nie Geübtes steht immer hinten
  { key: "last", label: "Zuletzt", dir: -1, val: (o) => o.last === null ? null : -o.last, title: "Zuletzt geübt", cell: (o) => ago(o.last) },
];

const list = document.getElementById("list");
list.innerHTML = `<table aria-label="Openings"><thead><tr>${COLS.map((c) => `<th scope="col" class="c-${c.key}${c.num ? " num" : ""}"><button type="button" data-k="${c.key}" ${c.title ? `title="${c.title}"` : ""}>${c.label}</button></th>`).join("")}</tr></thead><tbody></tbody></table><p class="none" role="status" hidden>Kein Opening gefunden.</p>`;
const body = list.querySelector("tbody");

let sel = U.recall(), hits = D.OPENINGS, rows = [], query = "";
let sort = { key: "due", dir: -1 }, sortedInSearch = false, arrowed = false;
const relevance = () => query && !sortedInSearch;

const detail = new U.Detail(document.querySelector(".detail"), { onTrained: trained });
const options = [["rel", "Relevanz"], ["due", "Fällig"], ...COLS.filter((c) => !["due", "moves"].includes(c.key)).map((c) => [c.key, c.key === "last" ? "Zuletzt geübt" : c.label])];
const bar = U.toolbar(document.querySelector(".bar"), {
  extra: `<span class="count mute" role="status"></span><select class="sort" aria-label="Sortierung">${options.map(([k, n]) => `<option value="${k}" ${k === "rel" ? "hidden disabled" : ""}>${n}</option>`).join("")}</select>`,
  onChange: (s) => {
    const q = s.q.trim(), changed = q !== query; query = q; if (!q) sortedInSearch = false;
    hits = D.apply(s); if (changed) arrowed = false;
    if (q && changed && hits[0]) select(hits[0]);
    draw();
  },
  // Enter wählt den besten Treffer, außer man ist mit den Pfeiltasten schon woanders hin
  onEnter: () => hits[0] && select(arrowed && hits.includes(sel) ? sel : hits[0], { open: true }),
  onArrow: (d) => { arrowed = true; move(d); },
});
const picker = document.querySelector(".sort"), count = document.querySelector(".count");
const mastery = new Map(D.OPENINGS.map((o) => [o, o.mastery]));

function ordered() {
  if (relevance()) return hits;
  const { val } = COLS.find((c) => c.key === sort.key);
  return [...hits].sort((a, b) => {
    const x = val(a), y = val(b);
    if (x === null || y === null) return (x === null) - (y === null) || a.name.localeCompare(b.name);
    return (typeof x === "string" ? x.localeCompare(y) : x - y) * sort.dir || a.name.localeCompare(b.name);
  });
}
function draw() {
  const had = body.contains(document.activeElement);
  rows = ordered();
  const tabbed = rows.includes(sel) ? sel : rows[0];
  body.innerHTML = rows.map((o) => `<tr data-id="${o.id}" ${o === sel ? 'aria-current="true"' : ""}>${COLS.map((c) => `<td class="c-${c.key}${c.num ? " num" : ""}">${c.cell(o, o === tabbed ? 0 : -1)}</td>`).join("")}</tr>`).join("");
  list.querySelectorAll("th").forEach((th, i) => {
    if (!relevance() && COLS[i].key === sort.key) th.setAttribute("aria-sort", sort.dir > 0 ? "ascending" : "descending"); else th.removeAttribute("aria-sort");
  });
  picker.value = relevance() ? "rel" : sort.key;
  list.querySelector(".none").hidden = rows.length > 0;
  count.textContent = rows.length < D.OPENINGS.length ? `${rows.length} Treffer` : "";
  reveal(had);
}
const rowOf = (o) => o && body.querySelector(`tr[data-id="${o.id}"]`);
function reveal(focus) {
  const tr = rowOf(sel) || (focus && body.firstElementChild);
  if (!tr) return;
  if (focus) tr.querySelector("button").focus({ preventScroll: true });
  tr.scrollIntoView({ block: "nearest" });
}
function select(o, { open = false, focus = false } = {}) {
  sel = o; detail.set(o, { open });
  const tr = rowOf(o);
  if (tr) {
    body.querySelectorAll("tr[aria-current]").forEach((r) => r.removeAttribute("aria-current"));
    body.querySelectorAll('button[tabindex="0"]').forEach((b) => (b.tabIndex = -1));
    tr.setAttribute("aria-current", "true"); tr.querySelector("button").tabIndex = 0;
  }
  reveal(focus);
}
function move(d, focus = false) {
  if (!rows.length) return;
  const i = rows.indexOf(sel);
  select(rows[i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + d))], { focus });
}
function sortBy(key, dir) {
  sort = { key, dir }; if (query) sortedInSearch = true;
  draw();
}
function trained(o) {
  if (o.mastery !== mastery.get(o)) { o.last = 0; mastery.set(o, o.mastery); }
  bar.refresh(); hits = D.apply(bar.state); draw();
}

list.addEventListener("click", (e) => {
  const head = e.target.closest("th button");
  if (head) {
    const c = COLS.find((x) => x.key === head.dataset.k);
    return sortBy(c.key, !relevance() && sort.key === c.key ? -sort.dir : c.dir);
  }
  const tr = e.target.closest("tbody tr");
  if (tr) select(D.OPENINGS.find((o) => String(o.id) === tr.dataset.id), { open: true, focus: true });
});
picker.addEventListener("change", () => sortBy(picker.value, COLS.find((c) => c.key === picker.value).dir));

addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  const inTable = body.contains(e.target), free = inTable || e.target === document.body;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1, true); }
  else if (e.key === "Home" || e.key === "End") { e.preventDefault(); move(e.key === "Home" ? -rows.length : rows.length, true); }
  else if (e.key === "Enter" && free) {
    e.preventDefault();
    // Nach dem Training kann die Zeile neu einsortiert sein: Fokus danach auf die neue Zeile
    U.openTraining([sel], { mode: "train", onDone: () => { detail.set(sel); trained(sel); setTimeout(() => reveal(true)); } });
  }
});

draw(); select(sel);

/* Runde 3, Alternative: Matrix. Familien mal Lernstand als Tabelle, darunter die Openings der gewählten Zellen. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

// Spalten: vier Lernstände, Gesamt ("*"), Fällig. Eine Zelle heißt "Familie|Spalte", "*" steht für alle Familien.
const COLS = [...D.STATES.map((s) => ({ id: String(s.id), name: s.name, icon: U.stateIcon(s.id), test: (o) => D.state(o) === s.id })),
  { id: "*", name: "Gesamt", short: "Σ", test: () => true }, { id: "due", name: "Fällig", test: (o) => o.due > 0 }];
const ROWS = [...D.FAMILIES, { id: "*", name: "Summe" }];
const inCell = (o, key) => { const [f, c] = key.split("|"); return (f === "*" || o.fam === f) && COLS.find((x) => x.id === c).test(o); };
const label = (key) => { const [f, c] = key.split("|"); return [f !== "*" && D.FAMILIES.find((x) => x.id === f).name, c !== "*" && COLS.find((x) => x.id === c).name].filter(Boolean).join(", "); };

const table = document.getElementById("matrix"), list = document.getElementById("list"), pick = document.querySelector(".pick");
const info = pick.querySelector("p"), clearBtn = pick.querySelector('[data-a="clear"]'), allBtn = pick.querySelector('[data-a="all"]');
const cellBtn = (key) => `<button type="button" data-key="${key}" aria-pressed="false"></button>`;
const tdClass = (c) => c.id === "3" ? ' class="gold"' : "";
table.innerHTML = `<colgroup><col class="c-fam">${COLS.map(() => "<col>").join("")}</colgroup>
  <thead><tr><th><span class="sr">Familie</span></th>${COLS.map((c) => c.id === "*"
    ? `<th scope="col" aria-label="Gesamt"><span class="long-h">Gesamt</span><span class="short-h" aria-hidden="true">Σ</span></th>`
    : `<th scope="col"><button type="button" data-key="*|${c.id}" aria-pressed="false" aria-label="${c.name}">${c.icon || ""}<span class="${c.icon ? "long-h" : ""}">${c.name}</span></button></th>`).join("")}</tr></thead>
  <tbody>${D.FAMILIES.map((f) => `<tr><th scope="row"><button type="button" data-key="${f.id}|*" aria-pressed="false" title="${f.name}, ${f.key}"><b>${f.name}</b><small>${f.key}</small></button></th>${COLS.map((c) => `<td${tdClass(c)}>${cellBtn(`${f.id}|${c.id}`)}</td>`).join("")}</tr>`).join("")}</tbody>
  <tfoot><tr><th scope="row">Summe</th>${COLS.map((c) => `<td>${cellBtn(`*|${c.id}`)}</td>`).join("")}</tr></tfoot>`;

let sel = U.recall(), hits = D.OPENINGS, rows = [], query = "", arrowed = false;
const picked = new Set();
const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => update() });
const bar = U.toolbar(document.querySelector(".bar"), {
  onChange: (s) => {
    const q = s.q.trim(), changed = q !== query; query = q;
    hits = D.apply(s);
    if (changed) { arrowed = false; if (q) { picked.clear(); if (hits[0]) select(hits[0]); } }
    draw();
  },
  onEnter: () => hits[0] && select(arrowed && rows.includes(sel) ? sel : hits[0], { open: true }),
  onArrow: (d) => { arrowed = true; move(d); },
});

function drawMatrix() {
  const count = (key) => hits.filter((o) => inCell(o, key)).length;
  const inner = D.FAMILIES.flatMap((f) => D.STATES.map((s) => count(`${f.id}|${s.id}`))), max = Math.max(1, ...inner);
  for (const b of table.querySelectorAll("button[data-key]")) {
    const key = b.dataset.key, [f, c] = key.split("|"), n = count(key), head = b.closest("thead, tbody th");
    b.setAttribute("aria-pressed", picked.has(key));
    if (head) { b.disabled = false; continue; }
    b.disabled = !n;
    b.innerHTML = !n ? "" : c === "due" ? `<span class="due">${n}</span>` : String(n);
    if (n) b.setAttribute("aria-label", `${label(key) || "Alle Openings"}: ${n}`); else b.removeAttribute("aria-label");
    if (f !== "*" && c !== "*" && c !== "due") {
      if (n) b.dataset.l = Math.ceil(n / max * 5); else delete b.dataset.l;
    }
  }
  markCurrent();
}
const markCurrent = () => table.querySelectorAll("tbody td button").forEach((b) => b.classList.toggle("cur", b.dataset.key === `${sel.fam}|${D.state(sel)}`));

function drawList() {
  const had = list.contains(document.activeElement);
  const shown = picked.size ? hits.filter((o) => [...picked].some((k) => inCell(o, k))) : hits;
  const groups = D.FAMILIES.map((f) => [f, shown.filter((o) => o.fam === f.id).sort((a, b) => a.name.localeCompare(b.name, "en"))]).filter((g) => g[1].length);
  rows = groups.flatMap((g) => g[1]);
  const tabbed = rows.includes(sel) ? sel : rows[0];
  list.innerHTML = rows.length ? `<div class="cols">${groups.map(([f, os]) => `<h3 id="h-${f.id}">${f.name}</h3><ul aria-labelledby="h-${f.id}">${os.map((o) =>
    `<li><button type="button" data-id="${o.id}" tabindex="${o === tabbed ? 0 : -1}" ${o === sel ? 'aria-current="true"' : ""} title="${o.name}">${U.stateIcon(D.state(o))}<span>${o.name}</span>${o.due ? `<span class="due" aria-label="${o.due} fällig">${o.due}</span>` : ""}</button></li>`).join("")}</ul>`).join("")}</div>`
    : `<p class="empty" role="status">Kein Opening gefunden.</p>`;
  const what = picked.size ? [...picked].map(label).join(" + ") : "Alle Openings";
  info.textContent = `${picked.size || rows.length === D.OPENINGS.length ? what : "Treffer"}: ${rows.length}`;
  info.title = info.textContent;
  const due = picked.size > 0 && [...picked].every((k) => k.endsWith("|due"));
  clearBtn.hidden = !picked.size; allBtn.hidden = !picked.size || !rows.length;
  allBtn.textContent = due ? "Alle wiederholen" : "Alle üben"; allBtn.dataset.mode = due ? "review" : "train";
  if (had) focusRow();
}
function draw() {
  // Zellen, die durch Filter oder Training leer geworden sind, fallen aus der Auswahl
  for (const k of picked) if (!hits.some((o) => inCell(o, k))) picked.delete(k);
  drawMatrix(); drawList(); reveal();
}
const rowOf = (o) => list.querySelector(`button[data-id="${o.id}"]`);
const reveal = () => { if (U.wide()) rowOf(sel)?.scrollIntoView({ block: "nearest" }); };   // mobil bliebe sonst die Matrix verborgen
function focusRow() { const b = rowOf(sel) || list.querySelector("button"); b?.focus({ preventScroll: true }); b?.scrollIntoView({ block: "nearest" }); }
function select(o, { open = false, focus = false } = {}) {
  sel = o; detail.set(o, { open }); markCurrent();
  const b = rowOf(o);
  if (b) {
    list.querySelectorAll("[aria-current]").forEach((x) => x.removeAttribute("aria-current"));
    list.querySelectorAll('button[tabindex="0"]').forEach((x) => (x.tabIndex = -1));
    b.setAttribute("aria-current", "true"); b.tabIndex = 0;
    if (focus) focusRow(); else reveal();
  }
}
function move(d) {
  if (!rows.length) return;
  const i = rows.indexOf(sel);
  select(rows[i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + d))], { focus: list.contains(document.activeElement) || document.activeElement === document.body });
}
function update() { bar.refresh(); hits = D.apply(bar.state); draw(); }
function train(os, mode) {
  U.openTraining(os, { mode, onDone: () => {
    detail.set(sel); update();
    // Der Auslöser kann verschwunden sein (Zelle leer, Zeile neu gezeichnet)
    setTimeout(() => { if (document.activeElement === document.body) focusRow(); });
  } });
}
function clear() {
  const lost = document.activeElement === clearBtn;
  picked.clear(); draw();
  if (lost) focusRow();
}

table.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-key]"); if (!b) return;
  const key = b.dataset.key, multi = e.ctrlKey || e.metaKey || e.shiftKey;
  if (key === "*|*") picked.clear();
  else if (multi) picked.has(key) ? picked.delete(key) : picked.add(key);
  else { const again = picked.size === 1 && picked.has(key); picked.clear(); if (!again) picked.add(key); }
  list.scrollTop = 0; draw();
});
clearBtn.addEventListener("click", clear);
allBtn.addEventListener("click", () => train(rows, allBtn.dataset.mode));
list.addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (b) select(D.OPENINGS.find((o) => String(o.id) === b.dataset.id), { open: true }); });

addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  const free = list.contains(e.target) || e.target === document.body;
  if (e.key === "0") { if (picked.size) { e.preventDefault(); clear(); } return; }
  if (!free) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1); }
  else if (e.key === "Home" || e.key === "End") { e.preventDefault(); move(e.key === "Home" ? -rows.length : rows.length); }
  else if (e.key === "Enter" && rows.length) {
    e.preventDefault();
    const id = e.target.closest?.("button[data-id]")?.dataset.id;
    if (id) select(D.OPENINGS.find((o) => String(o.id) === id));
    train([sel], "train");
  }
});

draw(); select(sel);

/* Runde 3, Alternative: Lernstand-Spalten. Vier Spalten von Neu bis Gemeistert, einzeilige Zeilen, Detail rechts.
   Kein Ziehen: Den Lernstand setzt nur das Training. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

const board = document.getElementById("board"), tabs = document.getElementById("tabs");
let sel = U.recall(), hits = D.OPENINGS, family = "", query = "", tab = D.state(sel), lists = [[], [], [], []];
const mastery = new Map(D.OPENINGS.map((o) => [o, o.mastery]));
const detail = new U.Detail(document.querySelector(".detail"), { onTrained: trained });

const bar = U.toolbar(document.querySelector(".bar"), {
  extra: `<label class="sel"><span>Familie</span><select class="fam" aria-label="Familie"><option value="">Alle Familien</option>${D.FAMILIES.map((f) => `<option value="${f.id}">${f.name}</option>`).join("")}</select></label>`,
  onChange: () => update(),
  // Enter in der Suche wählt nur; ein zweites Enter auf der Zeile startet das Training
  onEnter: () => { if (!hits.length) return; select(query && hits.includes(sel) ? sel : hits[0], { open: true }); if (U.wide()) focusRow(); },
  onArrow: (d) => move(d),
});
const picker = document.querySelector(".fam");
picker.addEventListener("change", () => update());

const matching = () => D.apply(bar.state).filter((o) => !family || o.fam === family);
function update() {
  const q = bar.state.q.trim(), changed = q !== query; query = q; family = picker.value;
  hits = matching();
  if (q && changed && hits[0]) { sel = hits[0]; detail.set(sel); }
  if (hits.includes(sel)) tab = D.state(sel); else if (hits.length && !hits.some((o) => D.state(o) === tab)) tab = D.state(hits[0]);
  draw(); reveal();
}

// Fälliges zuerst (länger nicht geübt oben), dann alphabetisch; bei Neu zählt, was am häufigsten vorkommt
const urgency = (a, b) => b.last - a.last || a.name.localeCompare(b.name);
function column(s) {
  const all = hits.filter((o) => D.state(o) === s);
  if (!s) return [[], all.sort((a, b) => b.games - a.games)];
  return [all.filter((o) => o.due).sort(urgency), all.filter((o) => !o.due).sort((a, b) => a.name.localeCompare(b.name))];
}
const row = (o, s, cut) => `<li class="${cut ? "cut" : ""}"><button type="button" class="row" data-id="${o.id}" tabindex="-1" title="${o.name}, ${o.eco}">${U.sideDot(o)}<b>${o.name}</b>${!s
  ? `<span class="meter neutral" style="--v:${D.freq(o)}" role="img" aria-label="${D.short(o.games)} Partien"><i></i></span>`
  : o.due ? `<span class="val due">${o.due}<span class="sr"> fällig</span></span>` : `<span class="val mute">${D.pct(o)} %</span>`}</button></li>`;

function draw() {
  const had = board.contains(document.activeElement), tops = [...board.querySelectorAll(".body")].map((e) => e.scrollTop);
  const parts = [0, 1, 2, 3].map(column);
  lists = parts.map(([due, rest]) => [...due, ...rest]);
  board.innerHTML = !hits.length ? `<p class="empty none" role="status">Kein Opening gefunden.</p>` : parts.map(([due, rest], s) => {
    const n = due.length + rest.length, act = s ? (due.length ? "Fällige wiederholen" : "") : (n ? "Nächstes lernen" : "");
    return `<section class="col ${s === tab ? "on" : ""}" data-s="${s}" aria-labelledby="h${s}"><header><h2 id="h${s}">${U.stateIcon(s)}${D.STATES[s].name}<span class="n">${n}</span>${due.length ? `<span class="due">${due.length} fällig</span>` : ""}</h2>
      <div class="act-row">${act ? `<button type="button" class="act" data-act="${s}" ${s ? "" : `title="${rest[0].name}"`}>${act}</button>` : ""}</div></header>
      <div class="body scroll">${n ? `<ul>${due.map((o) => row(o, s)).join("")}${rest.map((o, i) => row(o, s, !i && due.length)).join("")}</ul>` : '<p class="empty">Nichts hier.</p>'}</div></section>`;
  }).join("");
  tabs.innerHTML = [0, 1, 2, 3].map((s) => `<button type="button" data-t="${s}" aria-pressed="${s === tab}" aria-label="${D.STATES[s].name}, ${lists[s].length}">${U.stateIcon(s)}${lists[s].length}</button>`).join("");
  layout();
  board.querySelectorAll(".body").forEach((e, i) => (e.scrollTop = tops[i] || 0));
  mark();
  if (had) focusRow();
}
/* Zweispaltig wird, was sonst nicht in die Höhe passt (ab 1280 px). Gemessen am ganzen Bestand, damit beim Filtern nichts springt. */
function layout() {
  const cols = [...board.querySelectorAll(".col")];
  if (!U.wide() || !cols.length) { board.style.gridTemplateColumns = ""; return; }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), row = parseFloat(getComputedStyle(board.querySelector(".row") || document.documentElement).height);
  const fit = Math.floor((board.clientHeight - 4.5 * rem) / row);
  const two = [0, 1, 2, 3].map((s) => innerWidth >= 1280 && D.OPENINGS.filter((o) => D.state(o) === s).length > fit);
  cols.forEach((c, s) => c.classList.toggle("two", two[s]));
  board.style.gridTemplateColumns = two.map((t, s) => `minmax(0, ${t ? 2.05 : s ? 1 : 1.15}fr)`).join(" ");
}

const rowOf = (o) => o && board.querySelector(`.row[data-id="${o.id}"]`);
function mark() {
  board.querySelectorAll(".row").forEach((r) => { r.removeAttribute("aria-current"); r.tabIndex = -1; });
  const r = rowOf(sel);
  if (r) r.setAttribute("aria-current", "true");
  // Genau eine Zeile liegt in der Tab-Reihenfolge; am Telefon die der sichtbaren Spalte
  const t = r && (U.wide() || D.state(sel) === tab) ? r : board.querySelector(U.wide() ? ".row" : ".col.on .row");
  if (t) t.tabIndex = 0;
}
const reveal = () => rowOf(sel)?.scrollIntoView({ block: "nearest" });
const focusRow = () => { const r = rowOf(sel) || board.querySelector('.row[tabindex="0"]'); r?.focus({ preventScroll: true }); r?.scrollIntoView({ block: "nearest" }); };
function showTab(s) {
  tab = s;
  board.querySelectorAll(".col").forEach((c) => c.classList.toggle("on", +c.dataset.s === s));
  tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t === s));
  mark();
}
function select(o, { open = false, focus = false } = {}) {
  sel = o; detail.set(o, { open });
  showTab(D.state(o));
  if (focus) focusRow(); else reveal();
}
// Hoch/runter läuft durch alle Spalten hintereinander
function move(d, focus = false) {
  const flat = lists.flat(); if (!flat.length) return;
  const i = flat.indexOf(sel);
  select(flat[i < 0 ? 0 : Math.max(0, Math.min(flat.length - 1, i + d))], { focus });
}
// "," und "." : vorige / nächste nicht leere Spalte, gleiche Zeile
function jump(d) {
  const from = hits.includes(sel) ? D.state(sel) : tab, at = Math.max(0, lists[from].indexOf(sel));
  for (let s = from + d; s >= 0 && s < 4; s += d) if (lists[s].length) return select(lists[s][Math.min(at, lists[s].length - 1)], { focus: true });
}
function trained() {
  for (const o of D.OPENINGS) if (o.mastery !== mastery.get(o)) { o.last = 0; mastery.set(o, o.mastery); }
  bar.refresh();
  hits = matching();
  if (hits.includes(sel)) tab = D.state(sel);
  draw(); reveal();
}
/* Spaltenaktion: nächstes neues Opening lernen oder alles Fällige der Spalte der Reihe nach wiederholen */
function run(s) {
  const list = s ? lists[s].filter((o) => o.due) : lists[0].slice(0, 1);
  if (!list.length) return;
  if (!list.includes(sel)) select(list[0]);
  U.openTraining(list, { mode: s ? "review" : "train", onDone: () => { detail.set(sel); trained(); focusRow(); } });
}

board.addEventListener("click", (e) => {
  const a = e.target.closest("[data-act]"); if (a) return run(+a.dataset.act);
  const r = e.target.closest(".row"); if (r) select(D.OPENINGS.find((o) => o.id === r.dataset.id), { open: true });
});
tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) showTab(+b.dataset.t); });
addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  const inList = e.target === document.body || board.contains(e.target) && e.target.classList.contains("row");
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1, true); }
  else if (e.key === "," || e.key === ".") { e.preventDefault(); jump(e.key === "." ? 1 : -1); }
  else if ((e.key === "Home" || e.key === "End") && inList) { e.preventDefault(); const l = lists[D.state(sel)]; if (l.length) select(l[e.key === "Home" ? 0 : l.length - 1], { focus: true }); }
  else if (e.key === "Enter" && inList && hits.includes(sel)) {
    e.preventDefault(); const o = sel;
    U.openTraining([o], { mode: "train", onDone: () => { detail.set(o); trained(); focusRow(); } });
  }
});
addEventListener("resize", () => { layout(); mark(); });
draw(); detail.set(sel); reveal();
document.fonts.ready.then(() => { layout(); reveal(); });

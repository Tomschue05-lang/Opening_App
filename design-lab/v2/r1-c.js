/* Runde 1, Alternative: Repertoire-Baum. Züge von links nach rechts, Ketten ohne Abzweigung sind ein Knoten,
   offen ist der Pfad zur Auswahl. Die Minimap zeigt immer den ganzen Baum. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

/* --- verdichteter Baum --- */
const nodes = [], byOpening = new Map();
function pack(raw, parent) {
  const seg = [raw];
  if (parent) while (raw.kids.length === 1 && !raw.here.length) seg.push((raw = raw.kids[0]));
  const c = { seg, end: raw, parent, depth: parent ? parent.depth + 1 : 0, id: raw.id, games: seg[0].games };
  nodes.push(c);
  raw.here.forEach((o) => byOpening.set(o, c));
  c.kids = raw.kids.map((k) => pack(k, c));
  return c;
}
const root = pack(D.buildTree(), null);
const MAX = Math.max(...root.kids.map((c) => c.games));
const width = (c) => 1 + 9 * Math.sqrt(c.games / MAX);
const path = (c) => { const p = []; for (; c.parent; c = c.parent) p.unshift(c); return p; };
const own = (c) => c.end.here[0];

const tree = document.getElementById("tree"), map = document.getElementById("map");
let hits = D.OPENINGS, on = new Set(hits), sel, open, visible = [], lastQ = "", lastF = "all";

const kids = (c) => c.kids.filter((k) => k.end.all.some((o) => on.has(o)));
const opened = (c, set = open) => c === root || set.has(c.id);
const openSet = (c, self) => new Set([...path(c).slice(0, -1), ...(self && c.kids.length ? [c] : [])].map((n) => n.id));
// Zeilen: im Baum teilt sich ein Knoten die Zeile mit seinem ersten Kind, in der mobilen Liste hat jeder seine eigene.
const rows = (set, c = root) => {
  if (!opened(c, set) || !kids(c).length) return 1;
  return kids(c).reduce((s, k) => s + rows(set, k), c === root || U.wide() ? 0 : 1);
};
const best = (c) => c.end.all.filter((o) => on.has(o)).sort((a, b) => b.games - a.games)[0];
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);

/** Klappt Treffer auf, solange der Baum ohne Scrollen in die Höhe passt. */
function fill(list) {
  const cap = Math.floor((tree.clientHeight - rem()) / (U.wide() ? 1.5 * rem() : 2.8 * rem()));
  for (const o of list) {
    const set = new Set([...open, ...openSet(byOpening.get(o))]);
    if (rows(set) <= cap) open = set;
  }
}

function label(c) {
  const o = own(c), moves = c.seg.map((n) => D.de(n.san)), isOpen = opened(c) && kids(c).length;
  const short = moves.length > 3 ? `${moves[0]} ${moves[1]} +${moves.length - 2} Züge` : moves.join(" ");
  const below = c.end.all.filter((x) => on.has(x) && !c.end.here.includes(x));
  const due = o ? o.due : isOpen ? 0 : below.reduce((s, x) => s + x.due, 0);
  return `<span class="mv ${o ? "" : "solo"}">${short}</span>${o ? `<b class="${on.has(o) ? "" : "dim"}">${o.name}</b>${U.stateIcon(D.state(o))}` : ""}` +
    `${due ? `<span class="due" title="${due} fällig"><span class="sr">fällig: </span>${due}</span>` : ""}${!isOpen && below.length ? `<span class="n">${below.length} Opening${below.length > 1 ? "s" : ""}</span>` : ""}`;
}
function button(c) {
  const exp = kids(c).length ? `aria-expanded="${opened(c)}"` : "";
  const title = own(c) ? `${own(c).name}, ${D.pgn(c.end.path)}` : D.pgn(c.end.path);
  return `<button type="button" class="node" data-i="${nodes.indexOf(c)}" tabindex="${c === sel ? 0 : -1}" aria-current="${c === sel}" ${exp} title="${title}">${label(c)}</button>`;
}

function render({ reveal = false } = {}) {
  const hadFocus = tree.contains(document.activeElement), kind = document.activeElement?.className;
  const { scrollTop, scrollLeft } = tree;
  visible = [];
  let r = 0;
  const place = (c) => {
    if (c !== root) visible.push(c);
    const k = opened(c) ? kids(c) : [];
    c.row = r;
    if (k.length) k.forEach(place); else r++;
  };
  if (hits.length) place(root);
  if (!hits.length) tree.innerHTML = `<p class="empty">Kein Opening gefunden.</p>`;
  else if (U.wide()) drawTree(r); else drawList();
  tree.scrollTop = scrollTop; tree.scrollLeft = scrollLeft;
  drawMap();
  const el = tree.querySelector('[aria-current="true"]');
  if (!el) return;
  if (hadFocus) (kind === "tog" ? el.parentElement.querySelector(".tog") || el : el).focus({ preventScroll: true });
  if (reveal) keepVisible(el);
}

function drawTree(count) {
  const u = rem(), H = tree.clientHeight - u;
  const rowH = Math.max(1.5 * u, Math.min(2 * u, H / count));
  tree.innerHTML = `<div class="canvas"><svg></svg><span class="start">Start</span>${visible.map(button).join("")}</div>`;
  const canvas = tree.firstElementChild, start = canvas.querySelector(".start"), els = [...canvas.querySelectorAll(".node")];
  visible.forEach((c, i) => (c.w = els[i].offsetWidth));
  // Kinder beginnen rechts neben dem eigenen Elternknoten (jeder Ast hat eigene Zeilen, nichts kann sich decken): so bleibt der Baum schmal.
  const gap = 1.75 * u;
  root.w = start.offsetWidth; root.x = 0; root.row = 0;
  for (const c of visible) c.x = c.parent.x + c.parent.w + gap;
  const y = (c) => c.row * rowH + rowH / 2;
  start.style.cssText = `height:${rowH - 2}px;transform:translate(0,${1}px)`;
  visible.forEach((c, i) => { els[i].style.cssText = `height:${rowH - 2}px;transform:translate(${c.x}px,${c.row * rowH + 1}px)`; });
  const trail = new Set(path(sel));
  const lines = [...visible].sort((a, b) => trail.has(a) - trail.has(b) || b.games - a.games).map((c) => {
    const x1 = c.parent.x + c.parent.w, x2 = c.x, mid = x2 - gap / 2;
    return `<path class="${trail.has(c) ? "on" : ""}" stroke-width="${width(c).toFixed(1)}" stroke-linejoin="round" d="M${x1} ${y(c.parent)}H${mid}V${y(c)}H${x2}"/>`;
  }).join("");
  const w = Math.max(...visible.map((c) => c.x + c.w)), h = count * rowH;
  canvas.style.cssText = `width:${w}px;height:${h}px`;
  const svg = canvas.querySelector("svg");
  svg.setAttribute("width", w); svg.setAttribute("height", h); svg.innerHTML = lines;
}

function drawList() {
  tree.innerHTML = visible.map((c) => `<div class="row" style="--d:${c.depth - 1}">${kids(c).length
    ? `<button type="button" class="tog" data-i="${nodes.indexOf(c)}" aria-expanded="${opened(c)}" aria-label="${opened(c) ? "Zuklappen" : "Aufklappen"}: ${D.pgn(c.end.path)}">${opened(c) ? U.ICON.down : U.ICON.next}</button>`
    : `<span class="pad"></span>`}${button(c)}</div>`).join("");
}

/* --- Minimap: ganzer Baum, einmal gelegt --- */
let leaves = 0;
(function lay(c) { c.my = leaves; if (c.kids.length) c.kids.forEach(lay); else leaves++; })(root);
const DEPTH = Math.max(...nodes.map((c) => c.depth));
const MW = 180, MH = 120, mx = (c) => 6 + c.depth * ((MW - 12) / DEPTH), my = (c) => 5 + c.my * ((MH - 10) / (leaves - 1));
const elbow = (c) => `M${mx(c.parent)} ${my(c.parent)}H${mx(c) - 6}V${my(c)}H${mx(c)}`;
const mapBase = nodes.slice(1).map(elbow).join("");
function drawMap() {
  map.innerHTML = `<svg viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="none" aria-hidden="true"><path d="${mapBase}"/>${sel ? `<path class="on" d="${path(sel).map(elbow).join("")}"/><circle cx="${mx(sel)}" cy="${my(sel)}" r="3"/>` : ""}</svg>`;
}
map.addEventListener("click", (e) => {
  const b = map.firstElementChild.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * MW, py = (e.clientY - b.top) / b.height * MH;
  const dist = (o) => Math.hypot(mx(byOpening.get(o)) - px, my(byOpening.get(o)) - py);
  const o = [...hits].sort((a, b) => dist(a) - dist(b))[0];
  if (o) show(o, true);
});

/** Auswahl und eine Spalte links davon im Ausschnitt halten, ohne Animation. */
function keepVisible(el) {
  const a = tree.getBoundingClientRect(), b = el.getBoundingClientRect(), m = rem();
  if (b.top < a.top + m) tree.scrollTop -= a.top + m - b.top; else if (b.bottom > a.bottom - m) tree.scrollTop += b.bottom - a.bottom + m;
  if (!U.wide()) return;
  if (b.right > a.right - m) tree.scrollLeft += b.right - a.right + m;
  const c = el.getBoundingClientRect();
  if (c.left < a.left + m) tree.scrollLeft -= a.left + m - c.left;
}

const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => { bar.refresh(); render(); } });

/** Knoten auswählen. Ohne eigenes Opening: das häufigste darunter, Brett auf der Stellung des Knotens. */
function select(c, { sheet = false } = {}) {
  sel = c;
  const o = own(c) && on.has(own(c)) ? own(c) : best(c);
  detail.set(o, { open: sheet });
  if (o !== own(c)) detail.goto(c.end.ply);
}
/** Opening zeigen (Suche, Minimap, Start): Pfad dorthin aufklappen. */
function show(o, sheet = false) {
  const c = byOpening.get(o);
  open = openSet(c);
  select(c, { sheet });
  render({ reveal: true });
}

const bar = U.toolbar(document.querySelector(".bar"), {
  onChange: ({ filter, q }) => {
    const searched = q !== lastQ, filtered = filter !== lastF;
    lastQ = q; lastF = filter;
    hits = D.apply({ filter, q }); on = new Set(hits);
    if (!hits.length) return render();
    const keep = !(searched && q) && sel && on.has(own(sel));
    const c = keep ? sel : byOpening.get(hits[0]);
    if (searched || filtered) open = openSet(c);
    select(c);
    if (q || filter === "due") fill(filter === "due" && !q ? [...hits].sort((a, b) => b.due - a.due) : hits);
    render({ reveal: true });
  },
  onEnter: () => hits.length && show(q() && sel && own(sel) && on.has(own(sel)) ? own(sel) : hits[0], true),
  onArrow: (d) => { if (hits.length) show(hits[(hits.indexOf(own(sel)) + d + hits.length) % hits.length]); },
});
const q = () => bar.state.q;

tree.addEventListener("click", (e) => {
  const t = e.target.closest(".node, .tog");
  if (!t) return;
  const c = nodes[+t.dataset.i], shut = opened(c) && kids(c).length;
  if (t.classList.contains("tog")) { open = openSet(c, !shut); select(c); }
  else if (U.wide()) { open = openSet(c, !(shut && c === sel)); select(c, { sheet: !!own(c) }); }
  else if (own(c)) { select(c, { sheet: true }); }
  else { open = openSet(c, !shut); select(c); }
  render({ reveal: true });
  tree.querySelector(`.${t.classList[0]}[data-i="${t.dataset.i}"]`)?.focus({ preventScroll: true });
});

addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey || !visible.length || e.target.closest?.(".detail, .bar, #lab-hud, #lab-roast")) return;
  const i = visible.indexOf(sel);
  const go = (c) => { if (!c) return; select(c); render({ reveal: true }); tree.querySelector('[aria-current="true"]')?.focus({ preventScroll: true }); };
  if (e.key === "ArrowDown") go(visible[Math.min(visible.length - 1, i + 1)]);
  else if (e.key === "ArrowUp") go(visible[Math.max(0, i - 1)]);
  else if (e.key === "Home") go(visible[0]);
  else if (e.key === "End") go(visible[visible.length - 1]);
  else if (e.key === ",") go(sel.parent !== root ? sel.parent : null);
  else if (e.key === ".") { if (kids(sel).length) { open = openSet(sel, true); go(sel); } }
  else if (e.key === "Enter" && !e.target.classList.contains("tog")) {
    if (own(sel) && on.has(own(sel))) U.openTraining([own(sel)], { mode: "train", onDone: () => { detail.set(own(sel)); bar.refresh(); render(); } });
    else { open = openSet(sel, !opened(sel)); go(sel); }
  } else return;
  e.preventDefault();
});

const first = U.recall();
open = openSet(byOpening.get(first));
select(byOpening.get(first));
render({ reveal: true });
let size = "";
new ResizeObserver(() => { const s = `${tree.clientWidth}x${tree.clientHeight}`; if (s !== size) { size = s; render({ reveal: true }); } }).observe(tree);
document.fonts.ready.then(() => render({ reveal: true }));

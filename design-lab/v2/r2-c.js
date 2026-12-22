/* Runde 2: Treemap. Zwei Ebenen (Familie, Opening), Fläche = Partien (gestaucht), Farbe = Lernstand.
   Die Geometrie hängt nur von der Größe ab: Filtern und Suchen ordnen nichts um. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

const map = document.getElementById("map"), legend = document.getElementById("legend");
const MIN_W = 84, MIN_H = 28, HEAD = 20, FGAP = 3, GAP = 2;
let sel = U.recall(), hits = D.OPENINGS, stage = null, on = new Set(hits), order = [];

const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => { bar.refresh(); paint(); } });
const bar = U.toolbar(document.querySelector(".bar"), {
  onChange: (s) => { hits = D.apply(s); paint(); if (s.q) { const best = hits.find((o) => on.has(o)); if (best) select(best); } },
  onEnter: () => { const o = hits.find((x) => on.has(x)); if (o) { select(o, true); tiles.get(o).focus(); } },
  onArrow: (d) => move(d),
});

/* Aufbau einmal, danach werden die Knöpfe nur neu platziert: der Fokus bleibt. */
const fams = D.FAMILIES.map((f) => ({ f, list: D.OPENINGS.filter((o) => o.fam === f.id).sort((a, b) => b.games - a.games) })).filter((x) => x.list.length);
const tiles = new Map();
for (const x of fams) {
  x.el = document.createElement("section"); x.el.className = "fam"; x.el.setAttribute("aria-label", x.f.name);
  x.el.innerHTML = `<h2>${x.f.name}<span>${x.list.length}</span></h2>`;
  for (const o of x.list) {
    const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.dataset.id = o.id;
    b.innerHTML = `<span class="nm"></span><span class="meter neutral" style="--v:${D.freq(o)}" aria-hidden="true"><i></i></span><span class="due"></span>`;
    tiles.set(o, b); x.el.append(b);
  }
  map.append(x.el);
}
const empty = Object.assign(document.createElement("p"), { className: "empty", textContent: "Kein Opening gefunden.", hidden: true });
empty.setAttribute("role", "status"); map.append(empty);

/* Squarified Treemap. items absteigend nach .a (Fläche in px²). */
function squarify(items, x, y, w, h) {
  const out = []; let i = 0;
  while (i < items.length) {
    const side = Math.min(w, h); let sum = 0, j = i, worst = Infinity;
    for (; j < items.length; j++) {
      const s = sum + items[j].a, k = side * side / (s * s), r = Math.max(items[i].a * k, 1 / (items[j].a * k));
      if (r > worst) break;
      worst = r; sum = s;
    }
    const t = sum / side; let p = 0;
    for (; i < j; i++) {
      const l = items[i].a / t;
      out.push(w >= h ? { it: items[i], x, y: y + p, w: t, h: l } : { it: items[i], x: x + p, y, w: l, h: t }); p += l;
    }
    if (w >= h) { x += t; w -= t; } else { y += t; h -= t; }
  }
  return out;
}

/* Passt der Name in die Kachel? Schätzung mit den echten Schriftmaßen (höchstens zwei Zeilen). */
const cx = document.createElement("canvas").getContext("2d"), widths = new Map();
const measure = (s) => widths.get(s) ?? widths.set(s, cx.measureText(s).width).get(s);
function fits(name, w, lines) {
  let line = 0, used = 16;  // Lernstand-Symbol
  for (const word of name.split(/(?<=[ -])/)) {
    const m = measure(word);
    if (m > w) return false;
    if (used + measure(word.trimEnd()) > w) { line++; used = 0; }
    used += m;
  }
  return line < lines;
}
/* Zu kleine Kacheln wiegen am schwersten, dann nicht passende Namen. */
const penalty = (t) => (t.w < MIN_W || t.h < MIN_H ? 1000 + Math.max(0, MIN_W - t.w) + 3 * Math.max(0, MIN_H - t.h) : 0)
  + (fits(t.o.name, t.w - 11 - (t.o.due ? 14 : 0), t.h >= 38 ? 2 : 1) ? 0 : 10);

/* u mischt Richtung Gleichverteilung (Mindestfläche), k zieht die Kacheln in die Breite (je Familie eigen). */
function geometry(W, H, u, k) {
  const n = D.OPENINGS.length, total = D.OPENINGS.reduce((s, o) => s + o.games ** .35, 0);
  const share = (o) => (1 - u) * o.games ** .35 / total + u / n;
  const groups = fams.map((x) => ({ x, items: x.list.map((o) => ({ o, s: share(o) })), a: x.list.reduce((s, o) => s + share(o), 0) * (W / k) * H })).sort((a, b) => b.a - a.a);
  let score = u * 20;
  const out = squarify(groups, 0, 0, W / k, H).map((g) => {
    const f = { x: g.x * k + FGAP, y: g.y + FGAP, w: g.w * k - 2 * FGAP, h: g.h - 2 * FGAP, fam: g.it.x };
    const iw = f.w + GAP, ih = Math.max(1, f.h - HEAD + GAP), sum = g.it.items.reduce((s, i) => s + i.s, 0);
    let best;
    for (let z = .8; z <= 4; z += .2) {
      const tiles = squarify(g.it.items.map((i) => ({ o: i.o, a: i.s * (iw / z) * ih / sum })), 0, 0, iw / z, ih)
        .map((t) => ({ o: t.it.o, x: t.x * z, y: HEAD + t.y, w: t.w * z - GAP, h: t.h - GAP }));
      const p = tiles.reduce((s, t) => s + penalty(t), 0);
      if (!best || p < best.p) best = { p, tiles };
    }
    score += best.p; f.tiles = best.tiles; return f;
  });
  return { score, g: out };
}

function layout() {
  if (!U.wide()) {
    for (const x of fams) { x.el.removeAttribute("style"); for (const o of x.list) tiles.get(o).removeAttribute("style"); }
    order = fams.flatMap((x) => x.list); names(); return;
  }
  const W = map.clientWidth + 2 * FGAP, H = map.clientHeight + 2 * FGAP;
  if (W < 100 || H < 100) return;
  cx.font = `500 ${getComputedStyle(tiles.values().next().value.firstChild).fontSize} Inter`; widths.clear();
  let best;
  for (let u = 0; u <= 1.001; u += .1) for (let k = .8; k <= 4; k += .2) {
    const g = geometry(W, H, u, k);
    if (!best || g.score < best.score) best = g;
  }
  for (const f of best.g) {
    Object.assign(f.fam.el.style, { left: f.x - FGAP + "px", top: f.y - FGAP + "px", width: f.w + "px", height: f.h + "px" });
    for (const t of f.tiles) {
      const b = tiles.get(t.o);
      Object.assign(b.style, { left: t.x + "px", top: t.y + "px", width: t.w + "px", height: t.h + "px" });
      b.style.setProperty("--l", t.h >= 38 ? 2 : 1);
    }
  }
  const at = (a, b) => a.y - b.y || a.x - b.x;
  order = [...best.g].sort(at).flatMap((f) => [...f.tiles].sort(at).map((t) => t.o));
  names();
}

/* Voller Name; passt er nicht, der Familienteil gekürzt, zuletzt nur die Variante. */
const ABBR = { "Caro-Kann": "C-K", "King's Indian": "KI", Scandinavian: "Scand.", Sicilian: "Siz.", Hungarian: "Hung.", English: "Engl." };
function names() {
  for (const [o, b] of tiles) {
    const el = b.firstChild, set = (s) => { el.innerHTML = U.stateIcon(D.state(o)) + s; }, cut = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    set(o.name);
    const [head, tail] = o.name.split(": ");
    if (!U.wide() || !tail || !cut()) continue;
    if (ABBR[head]) set(`${ABBR[head]}: ${tail}`);
    if (cut()) set(tail);
  }
}

function paint() {
  const shown = new Set(hits.filter((o) => stage === null || D.state(o) === stage));
  on = shown;
  for (const [o, b] of tiles) {
    const s = D.state(o), off = !on.has(o), label = `${o.name}, ${o.eco}, ${D.STATES[s].name}, ${D.fmt(o.games)} Partien${o.due ? `, ${o.due} fällig` : ""}`;
    b.dataset.s = s; b.classList.toggle("off", off); b.disabled = off; b.title = label; b.setAttribute("aria-label", label);
    b.setAttribute("aria-pressed", o === sel); b.lastChild.textContent = o.due || "";
  }
  for (const x of fams) x.el.classList.toggle("none", !x.list.some((o) => on.has(o)));
  empty.hidden = on.size > 0;
  legend.innerHTML = D.STATES.map((s) => `<button type="button" data-stage="${s.id}" aria-pressed="${stage === s.id}"><span class="sw" data-s="${s.id}">${U.stateIcon(s.id)}</span>${s.name}<small>${hits.filter((o) => D.state(o) === s.id).length}</small></button>`).join("") + "<p>Fläche: Partien (gestaucht)</p>";
  names();
}

function select(o, open = false) {
  sel = o; detail.set(o, { open });
  for (const [x, b] of tiles) b.setAttribute("aria-pressed", x === o);
}
function move(d, to) {
  const list = order.filter((o) => on.has(o)); if (!list.length) return;
  const i = list.indexOf(sel), o = list[to ?? (i < 0 ? 0 : (i + d + list.length) % list.length)];
  select(o);
  if (document.activeElement !== bar.input) tiles.get(o).focus({ preventScroll: true });
  if (!U.wide()) tiles.get(o).scrollIntoView({ block: "nearest" });
}
const train = () => document.querySelector('[data-m="train"]').click();

map.addEventListener("click", (e) => { const b = e.target.closest(".tile"); if (b) select(D.OPENINGS.find((o) => o.id === b.dataset.id), true); });
legend.addEventListener("click", (e) => {
  const s = e.target.closest("[data-stage]")?.dataset.stage; if (s === undefined) return;
  stage = stage === +s ? null : +s; paint(); legend.querySelector(`[data-stage="${s}"]`).focus();
});
addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1); }
  else if (e.key === "Home" || e.key === "End") { e.preventDefault(); move(0, e.key === "Home" ? 0 : order.filter((o) => on.has(o)).length - 1); }
  else if (e.key === "Enter") {
    const b = e.target.closest?.(".tile");
    if (b) { e.preventDefault(); select(D.OPENINGS.find((o) => o.id === b.dataset.id)); train(); }
    else if (e.target === document.body) { e.preventDefault(); train(); }
  }
});

paint(); select(sel);
await document.fonts.load(`500 1rem Inter`);
new ResizeObserver(layout).observe(map);
layout();

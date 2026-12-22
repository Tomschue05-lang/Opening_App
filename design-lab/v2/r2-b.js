/* Runde 2, Alternative: Spalten. Familie, ihre Openings, dann ein Zug pro Spalte (Ketten ohne Abzweigung in einer Zeile). */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

const root = D.buildTree();
// Jede Familie beginnt an ihrem gemeinsamen Anfang; mindestens ein Zug jedes Openings bleibt als Spalte übrig.
const PRE = Object.fromEntries(D.FAMILIES.map((f) => {
  const l = D.OPENINGS.filter((o) => o.fam === f.id).map((o) => o.moves), min = Math.min(...l.map((m) => m.length));
  let n = 0; while (n < min - 1 && l.every((m) => m[n] === l[0][n])) n++;
  return [f.id, l[0].slice(0, n)];
}));
const nav = document.getElementById("nav");
let sel = U.recall(), fam = sel.fam, path = [], hits = D.OPENINGS, shown = new Set(hits), query = "";
let col = 1, mcol = 0; // col: Spalte mit Fokus, mcol: sichtbare Spalte auf dem Handy

const detail = new U.Detail(document.querySelector(".detail"), { onTrained: () => { bar.refresh(); refilter(bar.state); } });
const bar = U.toolbar(document.querySelector(".bar"), {
  onChange: refilter,
  onEnter: () => hits.length && choose(hits.includes(sel) ? sel : hits[0], true),
  onArrow: (d) => { const i = hits.indexOf(sel), o = hits[Math.max(0, Math.min(hits.length - 1, i + d))]; if (o) choose(o); },
});

/* --- Baum: nur sichtbare Openings, Ketten zusammengefasst --- */
const vis = (list) => list.filter((o) => shown.has(o) && o.fam === fam);
function rowsOf(node) {
  return node.kids.filter((k) => vis(k.all).length).map((k) => {
    const chain = [k];
    for (;;) {
      const next = k.kids.filter((c) => vis(c.all).length);
      if (next.length !== 1 || vis(k.here).length) return { id: k.id, node: k, chain, ops: vis(k.all), here: vis(k.here), more: next.length > 0 };
      chain.push((k = next[0]));
    }
  });
}
const preNode = () => D.nodeAt(root, PRE[fam]);
/** Zeilen der Zugspalten entlang des gewählten Wegs */
function columns() {
  const out = []; let node = preNode();
  for (let i = 0; ; i++) {
    const rows = rowsOf(node); if (!rows.length) break;
    out.push({ rows, parent: node });
    const r = rows.find((x) => x.id === path[i]); if (!r || !r.more) break;
    node = r.node;
  }
  return out;
}
/** Weg (Zeilen-IDs) bis zum Knoten, an dem das Opening endet */
function pathOf(o) {
  const out = []; let node = preNode();
  for (;;) {
    const r = rowsOf(node).find((x) => x.chain[0].san === o.moves[node.ply]); if (!r) return out;
    out.push(r.id); if (r.here.includes(o)) return out; node = r.node;
  }
}

/* --- Zeichnen --- */
const label = (chain) => chain.map((n, i) => !i || n.ply % 2 ? D.moveLabel(n.san, n.ply - 1) : D.de(n.san)).join(" ");
const sum = (l, k) => l.reduce((s, o) => s + o[k], 0);
const famList = () => D.OPENINGS.filter((o) => o.fam === fam);
const cur = (on) => on ? 'aria-current="true"' : "";

function famCol() {
  return `<section class="col fam" aria-label="Familie"><h2>Familie</h2><ul class="scroll">${D.FAMILIES.map((f) => {
    const l = hits.filter((o) => o.fam === f.id), due = sum(l, "due");
    return `<li><button type="button" class="row" data-fam="${f.id}" ${cur(f.id === fam)} ${l.length ? "" : "disabled"}><b class="nm">${f.name}</b><span class="n">${l.length}</span><small class="nm">${f.key}</small><span class="due" title="fällig">${due || ""}</span></button></li>`;
  }).join("")}</ul></section>`;
}
function opsCol() {
  const l = vis(famList()), list = query ? hits.filter((o) => o.fam === fam) : [...l].sort((a, b) => a.name.localeCompare(b.name));
  return `<section class="col ops" aria-label="Openings der Familie"><h2>${list.length} Opening${list.length === 1 ? "" : "s"}</h2><ul class="scroll">${list.map((o) =>
    `<li><button type="button" class="row" data-op="${o.id}" ${cur(o === sel)} title="${o.name}, ${o.eco}">${U.stateIcon(D.state(o))}${U.sideDot(o)}<span class="nm">${o.name}</span><span class="due">${o.due || ""}</span></button></li>`).join("") || `<li class="none" role="status">Kein Opening gefunden.</li>`}</ul></section>`;
}
function moveCol({ rows, parent }, i) {
  const max = Math.max(...rows.map((r) => sum(r.ops, "games")));
  const head = parent.ply === 0 ? "1. Zug" : "nach " + (i ? D.moveLabel(parent.san, parent.ply - 1) : D.pgn(parent.path));
  return `<section class="col" aria-label="Züge ${head}"><h2>${head}</h2><ul class="scroll">${rows.map((r) => {
    const o = r.here[0], due = sum(r.ops, "due"), games = sum(r.ops, "games");
    const name = o ? r.here.map((x) => x.name).join(", ") : `${r.ops.length} Opening${r.ops.length > 1 ? "s" : ""}`;
    return `<li><button type="button" class="row mv ${r.chain.length > 2 ? "long" : ""}" data-mv="${r.id}" data-i="${i}" ${cur(path[i] === r.id)} title="${label(r.chain)}${o ? ", " + name : ""}: ${D.fmt(games)} Partien${due ? ", " + due + " fällig" : ""}">
      <b>${label(r.chain)}</b><span class="nm ${o ? "" : "mute"}">${name}</span><span class="tail"><span class="meter neutral" style="--v:${Math.sqrt(games / max) * 100}"><i></i></span><span class="due">${due || ""}</span><span class="go">${r.more ? U.ICON.next : ""}</span></span></button></li>`;
  }).join("")}</ul></section>`;
}

const colEls = () => [...nav.querySelectorAll(".col")];
/** Scrollt nur den Behälter, nie die Seite */
function keep(el, box, x = false) {
  const e = el.getBoundingClientRect(), b = box.getBoundingClientRect(), [lo, hi, p] = x ? ["left", "right", "scrollLeft"] : ["top", "bottom", "scrollTop"];
  if (e[lo] < b[lo]) box[p] += e[lo] - b[lo]; else if (e[hi] > b[hi]) box[p] += e[hi] - b[hi];
}
function draw({ focus = nav.contains(document.activeElement) } = {}) {
  const tops = new Map(colEls().map((c) => [c.getAttribute("aria-label"), c.querySelector("ul").scrollTop]));
  const left = nav.querySelector("#moves")?.scrollLeft || 0;
  const moves = columns();
  col = Math.min(col, moves.length + 1); mcol = Math.min(mcol, moves.length + 1);
  const at = mcol > 1 ? moves[mcol - 2].parent : null, here = at && at.ply > PRE[fam].length ? vis(at.here)[0] : null;
  const famName = D.FAMILIES.find((f) => f.id === fam).name;
  nav.innerHTML = `<div class="top" ${mcol ? "" : "hidden"}><button type="button" class="btn" data-back>${U.ICON.back}Zurück</button><span>${mcol === 1 ? famName : at ? D.pgn(at.path) || famName : ""}</span>${mcol === 1 && vis(famList()).length ? `<button type="button" class="btn walk" data-walk>Zug für Zug</button>` : ""}</div>
    ${here ? `<div class="here"><button type="button" class="btn" data-show="${here.id}">${here.name} ansehen</button></div>` : ""}
    ${famCol()}${opsCol()}<div id="moves">${moves.map(moveCol).join("")}</div>`;
  colEls().forEach((c, i) => {
    c.classList.toggle("act", i === mcol); c.classList.toggle("on", i === col);
    const ul = c.querySelector("ul"), b = c.querySelector('.row[aria-current="true"]:not(:disabled)'), stop = b || c.querySelector(".row:not(:disabled)");
    ul.scrollTop = tops.get(c.getAttribute("aria-label")) || 0;
    c.querySelectorAll(".row").forEach((r) => (r.tabIndex = r === stop ? 0 : -1));
    if (b) keep(b, ul);
  });
  const box = nav.querySelector("#moves"), last = box.lastElementChild;
  box.scrollLeft = left;
  if (U.wide()) { if (last) keep(last, box, true); if (col > 1 && colEls()[col]) keep(colEls()[col], box, true); }
  if (focus) focusCol(col);
}
function focusCol(i) {
  const c = colEls()[i]; if (!c) return;
  col = i; colEls().forEach((x, k) => x.classList.toggle("on", k === i));
  const b = c.querySelector('.row[tabindex="0"]'); if (!b) return;
  b.focus({ preventScroll: true }); keep(b, c.querySelector("ul"));
  if (i > 1 && U.wide()) keep(c, nav.querySelector("#moves"), true);
}

/* --- Auswahl --- */
function setSel(o, open = false) { sel = o; detail.set(o, { open }); }
function choose(o, open = false) { fam = o.fam; path = pathOf(o); col = 1; mcol = 1; setSel(o, open); draw(); }
function pickFam(id) {
  fam = id; const inFam = shown.has(sel) && sel.fam === id;
  path = inFam ? pathOf(sel) : []; col = 0;
}
/** Zeile einer Zugspalte wählen: Weg setzen, und wenn hier ein Opening endet, es zeigen */
function pickMove(i, id, open) {
  const r = columns()[i]?.rows.find((x) => x.id === id); if (!r) return;
  path = [...path.slice(0, i), id]; col = i + 2;
  if (r.here[0]) setSel(r.here[0], open && (U.wide() || !r.more));
  return r;
}
function refilter(s) {
  const q = s.q.trim(), changed = q !== query; query = q;
  hits = D.apply(s); shown = new Set(hits);
  if (q && changed && hits[0]) { fam = hits[0].fam; path = pathOf(hits[0]); setSel(hits[0]); col = 1; mcol = 1; }
  else {
    if (!hits.some((o) => o.fam === fam)) fam = shown.has(sel) ? sel.fam : hits[0]?.fam || fam;
    path = shown.has(sel) && sel.fam === fam ? pathOf(sel) : [];
  }
  draw();
}
const train = (o) => U.openTraining([o], { mode: "train", onDone: () => { detail.set(o); bar.refresh(); hits = D.apply(bar.state); shown = new Set(hits); draw({ focus: false }); setTimeout(() => focusCol(col)); } });

nav.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-back")) { mcol--; col = mcol; return draw({ focus: false }); }
  if (b.hasAttribute("data-walk")) { mcol = 2; col = 2; path = []; return draw({ focus: false }); }
  if (b.dataset.show) return setSel(D.OPENINGS.find((o) => o.id === b.dataset.show), true);
  if (b.dataset.fam) { pickFam(b.dataset.fam); mcol = 1; }
  else if (b.dataset.op) choose(D.OPENINGS.find((o) => o.id === b.dataset.op), true);
  else { const r = pickMove(+b.dataset.i, b.dataset.mv, true); if (r?.more) mcol = +b.dataset.i + 3; }
  draw({ focus: true });
});
// Tab-Wechsel zwischen Spalten: die markierte Spalte folgt dem Fokus
nav.addEventListener("focusin", (e) => { const c = e.target.closest(".col"); if (c) { col = colEls().indexOf(c); colEls().forEach((x) => x.classList.toggle("on", x === c)); } });

/** Auswahl folgt dem Fokus, wie im Finder */
function step(to) {
  const list = [...colEls()[col].querySelectorAll(".row:not(:disabled)")];
  const i = list.findIndex((b) => b.getAttribute("aria-current") === "true");
  const b = list[Math.max(0, Math.min(list.length - 1, i < 0 ? 0 : to(i, list.length)))]; if (!b) return;
  if (b.dataset.fam) pickFam(b.dataset.fam);
  else if (b.dataset.op) { setSel(D.OPENINGS.find((o) => o.id === b.dataset.op)); path = pathOf(sel); }
  else pickMove(+b.dataset.i, b.dataset.mv, false);
  draw({ focus: true });
}
/** Eine Spalte tiefer: auf den gemerkten Weg, sonst auf die erste Zeile */
function into() {
  const c = colEls()[col + 1]; if (!c) return;
  col++; if (c.querySelector('.row[aria-current="true"]')) focusCol(col); else step(() => 0);
}

addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !U.wide()) return;
  const inNav = nav.contains(e.target); if (!inNav && e.target !== document.body) return;
  const k = e.key;
  if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (!inNav) return focusCol(col); step((i) => i + (k === "ArrowDown" ? 1 : -1)); }
  else if (k === "Home" || k === "End") { e.preventDefault(); step((i, n) => (k === "Home" ? 0 : n - 1)); }
  else if (k === ".") { e.preventDefault(); into(); }
  else if (k === ",") { e.preventDefault(); if (col) focusCol(col - 1); }
  else if (k === "Enter") {
    e.preventDefault(); const b = e.target.closest?.(".row");
    if (!b) return train(sel);
    if (b.dataset.fam) return into();
    if (b.dataset.op) return train(sel);
    const i = +b.dataset.i, r = pickMove(i, b.dataset.mv, false); if (!r) return;
    draw({ focus: true }); if (r.more) into(); else if (r.here[0]) train(r.here[0]);
  }
});

path = pathOf(sel); setSel(sel); draw({ focus: false });

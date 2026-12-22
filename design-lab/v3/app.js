/* Repertoire-Baum. Ein Zustand (Halt im Baum, Ansicht, Training) ergibt eine Anordnung, motion.js bringt alles dorthin.
   Jedes Brett behält sein Element: Die kleine Karte wächst zum großen Brett, das große schrumpft zur Spur links. */
import * as D from "./data.js";
import { Board } from "./board.js";
import { items, move, leave, wake, onDraw, calm } from "./motion.js";

const $ = (s) => document.querySelector(s), html = document.documentElement;
const stage = $("#stage"), world = $("#world"), cv = $("#cv"), cx = cv.getContext("2d");
const HEAD = $("#head"), BELOW = $("#below"), SAY = $("#say"), CTL = $("#ctl"), q = $("#q"), res = $("#res");
const tree = D.buildTree(), START = tree;
const icon = (p) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${p}"/></svg>`;
const stIcon = (o) => { const s = D.state(o); return `<svg class="st" data-s="${s}" viewBox="0 0 14 14" role="img" aria-label="${D.STATES[s].name}"><circle cx="7" cy="7" r="5.75"/>${s === 1 ? '<path class="f" d="M7 3a4 4 0 0 1 0 8z"/>' : s > 1 ? '<circle class="f" cx="7" cy="7" r="3.6"/>' : ""}</svg>`; };
const plural = (n) => n === 1 ? "1 Opening" : `${n} Openings`;
/** Ein einzelner Satz steht ohne Punkt */
const idea = (o) => o.idea.indexOf(". ") < 0 ? o.idea.replace(/\.$/, "") : o.idea;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Zustand ---------- */
const S = { node: START, filter: "all", act: 0, line: false, ply: 0, T: null };
let cards = [], geo = {}, W = 0, H = 0, wide = true, flight = 0, edgeStyle = "curve", C = {};
const test = () => D.FILTERS.find((f) => f.id === S.filter).test;
const all = (n) => n.all.filter(test()), here = (n) => n.here.filter(test())[0];
const kids = (n) => n.kids.filter((k) => k.all.some(test()));
/** Nächster Halt: weiter bis zu einer Verzweigung oder einem Opening */
const stopOf = (n) => { while (!here(n)) { const k = kids(n); if (k.length !== 1) break; n = k[0]; } return n; };
/** Halte von der Grundstellung bis n */
const stopsTo = (n) => { const out = [START]; let c = START; for (const m of n.path) { c = c.kids.find((k) => k.san === m); if (c === n || here(c) || kids(c).length > 1) out.push(c); } return out; };
const mainKey = () => "b" + S.node.id;
const opening = () => here(S.node);
const isLine = () => !!opening() && (S.line || !kids(S.node).length);

/* ---------- Bretter ---------- */
const boards = new Map();
function board(key, moves) {
  let b = boards.get(key);
  if (b?.el.isConnected) return b;
  const el = document.createElement("div"), host = document.createElement("div"); el.className = "brd"; el.append(host); $("#boards").append(el);
  b = { el, key, bd: new Board(host, { onTry: (f, t, san) => tried(b, f, t, san) }) }; b.bd.setMoves(moves, { animate: false }); boards.set(key, b); return b;
}
function role(b, r, s) { b.el.className = "brd " + r; b.el.style.setProperty("--s", s); b.el.style.zIndex = r === "main" ? 5 : r === "trail" ? 2 : 3; b.bd.locked = r !== "main"; if (r !== "main") b.bd.setArrows(); }

/* ---------- Anordnung ---------- */
/** Bretter immer durch 8 teilbar, sonst franst das Muster aus */
const by8 = (v) => Math.floor(v / 8) * 8;
function measure() {
  W = stage.clientWidth; H = stage.clientHeight; wide = innerWidth >= 1000;
  if (S.T) {
    const top = wide ? 64 : 56, bot = wide ? 148 : 184, s = by8(Math.min(H - top - bot, W - 24, 680));
    geo = { x: (W - s) / 2, y: top, s }; return;
  }
  const depth = stopsTo(S.node).length - 1;
  if (wide) {
    const big = W >= 1240, tw = big ? 72 : 56, tg = big ? 28 : 20, n = Math.min(depth, big ? 2 : 1);
    const s = by8(clamp(Math.min(H - 312, W * .36), 264, 624)), x = 24 + n * (tw + tg) + (n ? 0 : big ? 48 : 0);
    const y = Math.round(Math.max(92, (H - s - 212 + 92) / 2));
    geo = { x, y, s, tw, tg, n, gap: big ? 120 : 72 };
  } else {
    const tw = 44, s = by8(Math.min(W - 24 - (depth ? tw + 12 : 0), H * .5, 460)), n = Math.min(depth, Math.floor(s / 56));
    geo = { x: depth ? 24 + tw : (W - s) / 2, y: 100, s, tw, tg: 12, n, gap: 0 };
  }
}
function names(rows, avail) {
  // Zeilen verteilen: reihum eine Zeile mehr, solange Platz ist
  const h = (r) => Math.max(r.h, r.show * 24), sum = () => rows.reduce((t, r) => t + h(r) + 8, -8);
  for (let on = true; on;) { on = false; for (const r of [...rows].sort((a, b) => b.list.length - a.list.length)) if (r.show < r.list.length) { r.show++; if (sum() > avail) r.show--; else on = true; } }
  rows.forEach((r) => { r.H = h(r); });
}
function layout({ snap = false, first = false } = {}) {
  measure(); const T = S.T, seen = new Set(), g = geo, bs = g.s / 400, cur = items.get(mainKey())?.cur;
  const origin = cur ? { x: cur.x + cur.s * 400, y: cur.y + cur.s * 200 } : { x: g.x + g.s, y: g.y + g.s / 2 };
  const place = (key, to, o = {}) => { seen.add(key); return move(key, to, { snap, ...o }); };
  world.style.height = "";
  // großes Brett
  const M = board(mainKey(), S.node.path); role(M, "main", bs); place(M.key, { x: g.x, y: g.y, s: bs }, { el: M.el, w: 8.5, from: first ? { o: 0, s: bs * .96 } : {} });
  if (T) trainLayout(place, M);
  else {
    // Spur
    const st = stopsTo(S.node), back = st.slice(0, -1).reverse();
    back.forEach((n, i) => {
      const key = "b" + n.id, k = g.tw / 400, vis = i < g.n; if (!vis && !boards.get(key)?.el.isConnected) return;
      const to = wide ? { x: g.x - (i + 1) * (g.tw + g.tg), y: g.y + g.s / 2 - g.tw / 2, s: k } : { x: 12, y: g.y + i * (g.tw + g.tg), s: k };
      const b = board(key, n.path); role(b, "trail", k); b.el.onclick = () => go(n); b.node = n; if (!vis) { leave(key, { ...to, x: wide ? -g.tw : 12 }); return; } place(key, to, { el: b.el, w: 8.5, from: { o: 0, x: to.x - 24 } });
    });
    HEAD.style.width = BELOW.style.width = (wide ? g.s : W - 24) + "px"; HEAD.style.height = (g.y - 16) + "px";
    const tx = wide ? g.x : 12; place("head", { x: tx, y: 0 }, { el: HEAD, w: 10 }); place("below", { x: tx, y: g.y + g.s + 12 }, { el: BELOW, w: 10 });
    const x0 = wide ? g.x + g.s + g.gap : 12, y0 = wide ? 16 : g.y + g.s + 12 + BELOW.offsetHeight + 24;
    if (isLine()) lineLayout(place, x0, y0, origin); else cardLayout(place, x0, y0, origin);
  }
  for (const [k, it] of items) if (!seen.has(k) && !it.out && it.el) {
    if (it.el === HEAD || it.el === BELOW) { it.to.o = 0; it.el.inert = true; wake(); continue; }
    const c = it.cur, ply = T && k[0] === "f" ? +k.split(":")[1] : null;
    if (ply !== null) { const p = trackAt(ply - 1); leave(k, { x: p.x - 4, y: p.y - 4, s: .02 }, 11); }
    else leave(k, k[0] === "b" ? { s: c.s * .7, x: c.x + c.s * 60, y: c.y + c.s * 60 } : { x: c.x - 16 }, 18);
  }
  for (const e of [HEAD, BELOW]) if (!T) e.inert = false;
  if (!wide && !T) world.style.height = Math.max(H, geo.end || 0) + "px";
  size(); arrows();
}
function cardLayout(place, x0, y0, origin) {
  const low = wide && cards.length * 88 > H - 32, h = low ? 64 : 80, k = low ? 48 : 56;
  const rows = cards.map((c) => { const o = here(c.stop); return { c, h, list: wide ? all(c.stop).filter((x) => x !== o) : [], show: 0 }; }); names(rows, H - 32);
  const cmax = W >= 1240 ? 256 : 224, any = rows.some((r) => r.list.length), nw = clamp(W - x0 - 24 - cmax - 40, 150, 280), cw = wide ? (any ? Math.min(cmax, W - x0 - 64 - nw) : Math.min(360, W - x0 - 24)) : W - 24 - 24, cx0 = wide ? x0 : 36;
  const tot = rows.reduce((t, r) => t + r.H + 8, -8); let y = wide ? Math.max(16, geo.y + geo.s / 2 - tot / 2) : y0; if (wide) y = Math.min(y, H - 16 - tot);
  rows.forEach((r, i) => {
    const { c } = r, cy = y + r.H / 2, el = c.el, d = 60 + Math.min(i, 6) * 40, from = { x: origin.x - 40, y: wide ? origin.y - h / 2 : cy - h / 2 + 24, s: .6, o: 0 };
    el.style.width = cw + "px"; el.style.height = h + "px"; el.classList.toggle("low", low);
    c.h = h; c.w = cw; place(c.key, { x: cx0, y: cy - h / 2 }, { el, from, delay: d, w: 9.5 });
    const key = "b" + c.stop.id, b = board(key, c.stop.path), s = k / 400; role(b, "mini", s);
    place(key, { x: cx0 + 12, y: cy - k / 2, s }, { el: b.el, from: { x: from.x + 8, y: from.y + 8, s: s * .6, o: 0 }, delay: d, w: 9.5 });
    const more = r.list.length - r.show, list = r.list.slice(0, more ? r.show - 1 : r.show); let ny = cy - r.show * 12;
    c.names = [];
    const put = (nk, make) => { let it = items.get(nk); const e = it?.el || make(); e.style.width = nw + "px"; e.style.height = "24px"; e.dataset.c = c.key; c.names.push(nk); place(nk, { x: cx0 + cw + 40, y: ny }, { el: e, from: { x: cx0 + cw - 8, o: 0 }, delay: d + 140, w: 9.5 }); ny += 24; };
    if (r.show) { for (const o of list) put("n" + o.id, () => nameEl(o)); if (more) put("m" + c.stop.id, () => moreEl(c, more + 1)); }
    y += r.H + 8;
  });
  geo.end = y + 24;
}
function lineLayout(place, x0, y0, origin) {
  const o = opening(), base = o.moves.length, n = o.line.length - base, aw = (wide ? W - x0 : W - 12) - 24 + (wide ? 0 : 12), gap = wide ? 28 : 12, cap = 28;
  const cols = wide ? (aw > 420 ? 3 : 2) : 3, rows = Math.ceil(n / cols), sz = by8(Math.min((aw - gap * (cols - 1)) / cols, wide ? (H - 32) / rows - cap - 16 : 999, 200)), rh = sz + cap + 16;
  const Y = wide ? clamp(geo.y + geo.s / 2 - sz / 2, 16, Math.max(16, H - 16 - rows * rh)) : y0;
  geo.line = { base, n, pts: [] };
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols, x = x0 + c * (sz + gap), y = Y + r * rh, ply = base + i + 1, key = `f${o.id}:${ply}`, k = sz / 400;
    let it = items.get(key), b; b = board(key, o.line.slice(0, ply)); role(b, "fut", k); b.el.onclick = () => step(ply);
    const d = 60 + Math.min(i, 6) * 40;
    place(key, { x, y, s: k }, { el: b.el, from: { x: origin.x - 40, y: origin.y - 30, s: k * .3, o: 0 }, delay: d, w: 10 });
    const ck = `l${o.id}:${ply}`; it = items.get(ck);
    const e = it?.el || D.el(`<div class="cap">${D.moveLabel(o.line[ply - 1], ply - 1)}</div>`); if (!it) $("#names").append(e); e.style.width = sz + "px";
    place(ck, { x, y: y + sz + 2 }, { el: e, from: { o: 0, x: origin.x }, delay: d, w: 10 }); geo.line.pts.push(key);
  }
  geo.end = Y + rows * rh + 24; move("#line", { x: S.ply - base }, { w: 9, from: { x: 0 } }); marks();
}

/* ---------- Karten ---------- */
function nameEl(o) { const e = D.el(`<button type="button" class="nam" tabindex="-1">${stIcon(o)}<span>${o.name}</span>${o.due ? `<i class="due" style="font-style:normal">${o.due} fällig</i>` : ""}</button>`); e.onclick = () => fly(o); $("#names").append(e); return e; }
function moreEl(c, n) { const e = D.el(`<button type="button" class="nam next" tabindex="-1"><i class="st"></i><span>${n} weitere</span></button>`); e.onclick = () => go(c.stop); $("#names").append(e); return e; }
function makeCards() {
  const n = S.node, tot = kids(n).reduce((s, k) => s + all(k).reduce((a, o) => a + o.games, 0), 0) || 1;
  cards = isLine() ? [] : kids(n).map((k) => {
    const stop = stopOf(k), key = "c" + stop.id + "|" + S.filter, o = here(stop), list = all(stop), games = list.reduce((a, x) => a + x.games, 0), due = list.reduce((a, x) => a + x.due, 0);
    const label = D.moveLabel(k.san, k.ply - 1).match(/^(\d+[.…])(.*)$/), rest = stop.path.slice(k.ply).map(D.de).join(" ");
    let it = items.get(key);
    const el = it?.el || document.createElement("button"); el.type = "button"; el.className = "card";
    el.innerHTML = `<span class="mv"><small>${label[1]}</small>${label[2]}${rest ? `<small>${rest}</small>` : ""}</span><span class="nm">${o ? o.name : plural(list.length)}</span><span class="mt">${o && list.length > 1 ? `${list.length - 1} weitere` : D.short(games) + " Partien"}${due ? `<span class="due">${due} fällig</span>` : ""}</span>`;
    el.onclick = () => go(stop); if (!it) $("#cards").append(el);
    return { key, el, stop, from: k.from, to: k.to, san: k.san, share: games / tot };
  });
  S.act = 0;
}
function setAct(i) { if (!cards.length) return; S.act = (i + cards.length) % cards.length; arrows(); }
function arrows() {
  cards.forEach((c, i) => { const on = i === S.act; c.el.classList.toggle("act", on); move("#h" + c.key, { x: on ? 1 : 0 }, { w: 14, from: { x: 0 } }); });
  if (S.T) return; const b = boards.get(mainKey()).bd;
  if (isLine()) { const m = nextMove(); b.setArrows(m ? [m] : []); } else b.setArrows(cards.map((c, i) => ({ from: c.from, to: c.to, o: i === S.act ? .95 : .26, k: i === S.act })).sort((a, z) => a.o - z.o));
}
const probe = new D.Chess();
const nextMove = () => { const o = opening(); if (!o || S.ply >= o.line.length) return null; probe.reset(); for (const m of o.line.slice(0, S.ply)) probe.move(m); const m = probe.move(o.line[S.ply]); return { from: m.from, to: m.to }; };

/* ---------- Texte ---------- */
function bars(o, n) {
  const m = o ? o.mastery : all(n).reduce((s, x) => s + x.mastery, 0) / (all(n).length || 1), p = Math.round(m * 100), w = o ? [o.white, o.draw, o.black] : [n.pct.w, n.pct.d, n.pct.b], t = w[0] + w[1] + w[2];
  return `<div class="nums in"><div><p>Lernstand<b>${p} %</b></p><div class="bar ${m >= .7 ? "g" : ""}" style="--v:${p}"><i></i></div></div><div><p><span class="lg">Weiß / Remis / Schwarz</span><span class="sm">Ergebnisse</span><b>${w[0]} / ${w[1]} / ${w[2]}</b></p><div class="bar wdb" role="img" aria-label="Weiß ${w[0]} Prozent, Remis ${w[1]}, Schwarz ${w[2]}">${w.map((v) => `<i style="--v:${v / t * 100}"></i>`).join("")}</div></div></div>`;
}
function texts() {
  const n = S.node, o = opening(), st = stopsTo(n), par = st.at(-2), list = all(n), due = list.filter((x) => x.due), sib = par ? kids(par).map(stopOf) : [];
  const above = st.slice(0, -1).reverse().map(here).find(Boolean);
  const h = o ? o.name : n === START ? "Erster Zug" : n.path.slice(Math.max(par.ply, n.ply - 2)).map((m, i, a) => { const j = n.ply - a.length + i; return i && j % 2 ? D.de(m) : D.moveLabel(m, j); }).join(" ");
  const sub = o ? `${o.side === "black" ? "Schwarz" : "Weiß"}, ${o.eco}, ${o.family.name}` : n === START ? plural(list.length) : `${above ? above.name : list.every((x) => x.fam === list[0].fam) ? list[0].family.name : "Mehrere Familien"}, ${plural(list.length)}`;
  HEAD.innerHTML = `<h1 class="in" tabindex="-1">${h}</h1><p class="in"><span>${sub}</span>${sib.length > 1 ? `<span class="sib"><button class="ico" type="button" data-sib="-1" aria-label="Voriger Zweig">${icon("m5 12 5-5 5 5")}</button><button class="ico" type="button" data-sib="1" aria-label="Nächster Zweig">${icon("m5 8 5 5 5-5")}</button></span>` : ""}</p>`;
  const cont = o && kids(n).length;
  BELOW.innerHTML = `${n === START ? "" : `<div class="path" role="group" aria-label="Zugfolge">${st.slice(1).map((s, i) => `<button type="button" data-to="${i + 1}" ${s === n ? 'aria-current="true"' : ""}>${s.path.slice(st[i].ply).map((m, j) => (st[i].ply + j) % 2 ? (j ? D.de(m) : D.moveLabel(m, st[i].ply + j)) : D.moveLabel(m, st[i].ply + j)).join(" ")}</button>`).join("")}</div>`}
    <p class="idea in">${o ? idea(o) : n === START ? "Zug anklicken oder auf dem Brett spielen" : ""}</p>${bars(o, n)}
    <div class="acts in">${o ? `<button class="btn pri" type="button" data-a="train">Üben</button>` : ""}${due.length ? `<button class="btn ${o ? "" : "pri"}" type="button" data-a="due">${due.length} fällige<span> wiederholen</span></button>` : ""}${cont ? `<button class="btn" type="button" data-a="line">${S.line ? "Zweige zeigen" : "Linie ansehen"}</button>` : ""}</div>`;
  BELOW.st = st; document.title = `${h}, Repertoire-Baum`;
}

/* ---------- Gehen ---------- */
function go(n, { keep = false, push = true } = {}) {
  if (!keep) flight++; if (S.T || n === S.node) return;
  const down = n.ply > S.node.ply && n.path.slice(0, S.node.ply).join() === S.node.path.join(), from = S.node, held = document.activeElement;
  const old = boards.get(mainKey())?.bd; if (old) { old.token++; old.setMoves(from.path); }
  // der dicke Ast wird zur dünnen Spur
  if (down && wide) { const c = cards.find((x) => x.stop === n); items.delete("#tw"); move("#tw", { x: 3 }, { w: 7, from: { x: c ? Math.max(3, c.share * 52) : 3 } }); }
  S.node = n; S.line = false; S.ply = n.ply; const b = board("b" + n.id, down && !calm.matches ? from.path : n.path);
  if (down && !calm.matches) { b.bd.setMoves(from.path, { animate: false }); const tok = b.bd.token; setTimeout(() => { if (tok === b.bd.token && S.node === n) b.bd.playTo(n.path, 130).then(arrows); }, 90); } else b.bd.setMoves(n.path);
  if (!items.has("b" + n.id)) { const m = items.get("b" + from.id).cur; move("b" + n.id, { ...m }, { el: b.el, from: { o: 0 } }); }
  makeCards(); texts(); layout();
  if (push) history.pushState(null, "", "#" + n.path.join(",")); stage.scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });
  if (held && !held.isConnected || held?.inert || held?.closest?.("[inert]")) HEAD.querySelector("h1").focus({ preventScroll: true });
}
const up = () => { const p = stopsTo(S.node).at(-2); if (p) go(p); };
/** Zu einem Opening fliegen: erst zum gemeinsamen Halt, dann Halt für Halt hinab */
async function fly(o) {
  if (!test()(o)) { S.filter = "all"; filters(); }
  const goal = D.nodeAt(START, o.moves), id = ++flight, way = stopsTo(goal); let i = way.findLastIndex((n) => S.node.path.slice(0, n.ply).join() === n.path.join());
  if (calm.matches) return go(goal);
  if (way[i] !== S.node) { go(way[i], { keep: true, push: i === way.length - 1 }); await pause(260); }
  while (++i < way.length) { if (id !== flight) return; go(way[i], { keep: true, push: i === way.length - 1 }); if (i < way.length - 1) await pause(300); }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function step(ply) {
  const o = opening(); if (!o || !isLine()) return; S.ply = clamp(ply, o.moves.length, o.line.length);
  boards.get(mainKey()).bd.playTo(o.line.slice(0, S.ply), 150).then(() => { if (!S.T) arrows(); }); boards.get(mainKey()).bd.setArrows(); move("#line", { x: S.ply - o.moves.length }, { w: 8 }); marks();
}
function marks() { const o = opening(); for (const [k, it] of items) if (k[0] === "l") it.el.classList.toggle("on", k === `l${o.id}:${S.ply}`); }
function tried(b, from, to, san) {
  if (S.T) return answer(san, from, to);
  if (isLine()) { if (san === opening().line[S.ply]) return step(S.ply + 1); } else { const c = cards.find((x) => x.san === san); if (c) return go(c.stop); }
  b.bd.setMoves(b.bd.moves); b.bd.mark([from, to], "bad"); arrows(); const p = BELOW.querySelector(".idea"); p.textContent = `${D.de(san)} ist hier nicht im Repertoire`; p.classList.add("note");
}

/* ---------- Üben ---------- */
const mine = (i) => (i % 2 ? "black" : "white") === S.T.o.side;
function train(list) {
  flight++; S.T = { list, k: -1, seen: S.node }; q.blur(); $("#top").inert = true; SAY.hidden = CTL.hidden = false; stage.scrollTo({ top: 0 }); nextUp();
}
function nextUp(again) {
  const T = S.T, b = boards.get(mainKey()).bd; if (!again) T.k++; Object.assign(T, { o: T.list[T.k], i: 0, wrong: 0, fails: 0, done: false, id: (T.id || 0) + 1 });
  b.token++; b.setArrows(); b.setFlip(T.o.side === "black", false, true); b.setMoves([]); layout(); move("#track", { x: 0 }, { w: 9 }); move("#wave", { x: 0 }, { snap: true });
  SAY.dataset.o = T.o.name; say(T.o.name); ctl(); const id = T.id; setTimeout(() => { if (S.T === T && id === T.id) turn(); }, calm.matches ? 0 : 620);
}
const say = (t, c = "") => { SAY.className = c; SAY.innerHTML = `<span class="in">${t}</span>`; };
function hint() { const T = S.T, m = target(); boards.get(mainKey()).bd.setArrows([{ from: m.from, to: m.to }]); }
const target = () => { probe.reset(); for (const m of S.T.o.line.slice(0, S.T.i)) probe.move(m); return probe.move(S.T.o.line[S.T.i]); };
function turn() {
  const T = S.T, b = boards.get(mainKey()).bd; if (!T) return; b.locked = true; if (T.i >= T.o.line.length) return finish();
  if (mine(T.i)) { b.locked = false; T.wrong = 0; if (!T.o.mastery) hint(); if (T.i < 2) say(T.o.mastery ? "Du bist am Zug" : "Folge dem Pfeil"); return; }
  const id = T.id, i = T.i; setTimeout(() => { if (S.T === T && T.id === id && T.i === i) advance(); }, calm.matches ? 60 : T.i ? 380 : 120);
}
function advance() { const T = S.T, b = boards.get(mainKey()).bd; T.i++; b.setArrows(); b.setMoves(T.o.line.slice(0, T.i)); move("#track", { x: T.i }, { w: 10 }); plies(); if (T.i === T.o.moves.length) say(idea(T.o)); turn(); }
function answer(san, from, to) {
  const T = S.T, b = boards.get(mainKey()).bd; if (T.done || !mine(T.i)) return;
  if (san.replace(/[+#]/g, "") === T.o.line[T.i].replace(/[+#]/g, "")) { if (SAY.className === "bad") say("Genau", "good"); return advance(); }
  T.wrong++; T.fails++; b.setMoves(b.moves); if (from) b.mark([from, to], "bad"); say(T.wrong > 1 ? "Der Pfeil zeigt den Zug" : `${D.de(san)} steht nicht im Repertoire`, "bad"); if (T.wrong > 1 || !T.o.mastery) hint();
}
function finish() {
  const T = S.T; T.done = true; const o = T.o; o.mastery = clamp(o.mastery + (T.fails ? .06 : .16), .1, 1); o.due = 0;
  say(T.fails ? `Geschafft mit ${T.fails === 1 ? "einem Fehler" : T.fails + " Fehlern"}` : "Fehlerfrei", "good"); move("#wave", { x: 1 }, { w: 3.2 }); ctl();
}
function ctl() {
  const T = S.T, more = T.k < T.list.length - 1;
  CTL.innerHTML = T.done ? `<button class="btn pri" type="button" data-t="${more ? "next" : "end"}">${more ? "Weiter mit " + T.list[T.k + 1].name : "Zurück zum Baum"}</button><button class="btn" type="button" data-t="again">Noch einmal</button>${more ? `<button class="btn" type="button" data-t="end">Beenden</button>` : ""}`
    : `<label><span class="sr">Zug eingeben</span><input id="mv" type="text" autocomplete="off" spellcheck="false" placeholder="${wide ? "Zug, etwa Sf3" : "Zug"}"></label><button class="btn" type="button" data-t="hint">Tipp</button><button class="btn" type="button" data-t="end">Beenden</button>${T.list.length > 1 ? `<span class="grow">${T.k + 1} von ${T.list.length}</span>` : ""}`;
  if (T.done) CTL.querySelector("button").focus({ preventScroll: true }); else if (wide) CTL.querySelector("input").focus({ preventScroll: true });
}
function end() {
  const T = S.T; S.T = null; $("#top").inert = false; SAY.hidden = CTL.hidden = true; const b = boards.get(mainKey()).bd; b.token++; b.setArrows(); b.setFlip(false, false, true); b.setMoves(S.node.path); S.ply = S.node.ply;
  for (const o of T.list) { const it = items.get("n" + o.id); if (it) { it.el.remove(); items.delete("n" + o.id); } }
  filters(); makeCards(); texts(); layout(); HEAD.querySelector("h1").focus({ preventScroll: true });
}
const trackAt = (i) => { const n = S.T.o.line.length, sp = clamp((W - 80) / n, 56, 72), fit = sp * n <= W - 40, p = items.get("#track")?.cur.x || 0; return { x: fit ? W / 2 + (i + .5 - n / 2) * sp : W / 2 + (i + 1 - p) * sp, y: geo.y + geo.s + 32 }; };
function trainLayout(place) {
  SAY.style.width = geo.s + "px"; SAY.style.height = geo.y - 8 + "px"; place("say", { x: geo.x, y: 0 }, { el: SAY, w: 10 }); CTL.style.width = geo.s + "px"; place("ctl", { x: geo.x, y: geo.y + geo.s + 84 }, { el: CTL, w: 10 });
  const o = S.T.o; o.line.forEach((m, i) => { const key = `p${o.id}:${i}`; let it = items.get(key); const e = it?.el || D.el(`<div class="ply">${mine(i) ? "" : D.moveLabel(m, i)}</div>`); if (!it) $("#plies").append(e); const p = trackAt(i); place(key, { x: p.x, y: p.y + 12, o: 1 }, { el: e, from: { o: 0, y: p.y + 24 }, delay: 120 + Math.min(i, 8) * 30, w: 11 }); }); plies();
}
/** Eigene Züge stehen erst da, wenn sie gespielt sind */
function plies() { const T = S.T, o = T.o; o.line.forEach((m, i) => { const it = items.get(`p${o.id}:${i}`); if (!it) return; it.el.textContent = i < T.i || !mine(i) && i < T.i ? D.moveLabel(m, i) : ""; it.el.classList.toggle("done", i < T.i); }); }

/* ---------- Zeichnen: Äste ---------- */
function size() { const d = Math.min(devicePixelRatio || 1, 2), h = Math.max(H, world.offsetHeight); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(W * d); cv.height = Math.round(h * d); cv.style.width = W + "px"; cv.style.height = h + "px"; } cx.setTransform(d, 0, 0, d, 0, 0); wake(); }
function colors() { const s = getComputedStyle(html); for (const k of ["bg", "line", "line2", "acc", "soft", "band", "gold", "mute"]) C[k] = s.getPropertyValue("--" + k).trim(); C.glow = +s.getPropertyValue("--glow"); edgeStyle = { standard: "curve", modern: "round", neon: "cut" }[html.dataset.theme]; wake(); }
/** Ast von a nach b. Standard schwingt, Modern biegt rund ab, Neon knickt wie eine Leiterbahn. Gibt die Länge zurück. */
function trace(x0, y0, x1, y1, xm) {
  cx.beginPath(); cx.moveTo(x0, y0); const dy = y1 - y0, a = Math.abs(dy), sg = Math.sign(dy);
  if (edgeStyle === "curve" || a < 1) { const m = (x0 + x1) / 2; cx.bezierCurveTo(m, y0, m, y1, x1, y1); return Math.hypot(x1 - x0, dy) * 1.12; }
  const r = Math.min(edgeStyle === "round" ? 14 : 18, a / 2, Math.abs(xm - x0), Math.abs(x1 - xm));
  if (edgeStyle === "round") { cx.arcTo(xm, y0, xm, y1, r); cx.arcTo(xm, y1, x1, y1, r); } else { cx.lineTo(xm - r, y0); cx.lineTo(xm, y0 + sg * r); cx.lineTo(xm, y1 - sg * r); cx.lineTo(xm + r, y1); }
  cx.lineTo(x1, y1); return Math.abs(x1 - x0) + a;
}
function ink(color, w, alpha, part = 1, len = 0, glow = false) {
  if (alpha < .01 || part <= .001) return; cx.setLineDash(part < 1 ? [len * part, len * 2] : []); cx.strokeStyle = color;
  if (glow && C.glow) { cx.globalAlpha = alpha * .14; cx.lineWidth = w + 10; cx.stroke(); cx.globalAlpha = alpha * .2; cx.lineWidth = w + 4; cx.stroke(); }
  cx.globalAlpha = alpha; cx.lineWidth = w; cx.stroke();
}
const mid = (k) => { const it = items.get(k); return it && it.cur; };
onDraw((now) => {
  cx.clearRect(0, 0, W, cv.height); cx.lineCap = "butt"; cx.lineJoin = "round";
  const m = mid(mainKey()); if (!m) return false; const mr = m.x + m.s * 400, my = m.y + m.s * 200;
  if (S.T) { drawTrack(); cx.globalAlpha = 1; return false; }
  // Spur
  let px = null; for (const n of stopsTo(S.node)) { const c = mid("b" + n.id); if (!c) continue; const s = c.s * 400; if (px) { if (wide) trace(px.x + px.s, px.y + px.s / 2, c.x, c.y + s / 2, (px.x + px.s + c.x) / 2); else if (n === S.node) continue; else { cx.beginPath(); cx.moveTo(px.x + px.s / 2, px.y); cx.lineTo(px.x + px.s / 2, px.y - 12); } ink(C.acc, n === S.node ? mid("#tw")?.x || 3 : 3, Math.min(px.o, c.o), 1, 0, true); } px = { x: c.x, y: c.y, s, o: c.o }; }
  // Äste zu den Karten
  if (cards.length && wide) {
    const ws = cards.map((c) => Math.max(2, c.share * 52)), tot = ws.reduce((a, b) => a + b + 2, -2); let y = my - tot / 2;
    const e = cards.map((c, i) => { const p = mid(c.key), a = { c, p, w: ws[i], y0: y + ws[i] / 2, y1: p ? p.y + c.h * p.s / 2 : 0 }; y += ws[i] + 2; return a; }).filter((a) => a.p), x1 = Math.max(mr + 20, mid(cards[0].key)?.x || 0);
    const ups = e.filter((a) => a.y1 < a.y0), dn = e.filter((a) => a.y1 >= a.y0), pack = (l) => { const t = l.reduce((s, a) => s + a.w + 2, 0); let x = (mr + x1) / 2 - t / 2; for (const a of l) { a.xm = x + a.w / 2; x += a.w + 2; } }; pack(ups); pack([...dn].reverse());
    e.sort((a, b) => (mid("#h" + a.c.key)?.x || 0) - (mid("#h" + b.c.key)?.x || 0));
    for (const a of e) {
      const h = clamp(mid("#h" + a.c.key)?.x || 0, 0, 1), len = trace(mr, a.y0, a.p.x, a.y1, a.xm); const w = a.w * (.25 + .75 * a.p.o); ink(C.soft, w, a.p.o * .75); ink(C.acc, w, a.p.o, h, len, true);
      const nx = a.p.x + a.c.w * a.p.s; for (const k of a.c.names || []) { const n = mid(k); if (!n) continue; const l = trace(nx, a.y1, n.x, n.y + 12, (nx + n.x) / 2); ink(C.line2, 1, n.o * .7); ink(C.acc, 1.5, n.o, clamp(h * 2 - 1, 0, 1), l); }
    }
  } else if (cards.length) {
    const top = m.y + m.s * 400; const f = mid(cards[0].key), y0 = f ? items.get(cards[0].key).to.y - 16 : top;
    [...cards].reverse().forEach((c) => { const p = mid(c.key); if (!p) return; const y1 = p.y + c.h * p.s / 2, h = mid("#h" + c.key)?.x || 0; cx.beginPath(); cx.moveTo(18, y0); cx.lineTo(18, y1 - 10); cx.quadraticCurveTo(18, y1, 28, y1); cx.lineTo(p.x, y1); ink(C.soft, 2, p.o); ink(C.acc, 2, p.o * h); });
  } else if (geo.line && isLine()) {
    const at = mid("#line")?.x || 0; let a = { x: mr, y: my, s: 0, o: 1 };
    geo.line.pts.forEach((k, i) => { const c = mid(k); if (!c) return; const s = c.s * 400, cy = c.y + s / 2, X = a.x + a.s; let len;
      if (!i) { if (!wide) { a = { x: c.x, y: c.y, s, o: c.o }; return; } len = trace(mr, my, c.x, cy, (mr + c.x) / 2); } else { const same = Math.abs(items.get(k).to.y - items.get(geo.line.pts[i - 1]).to.y) < 4; cx.beginPath(); if (same) { const r = c.x > a.x; cx.moveTo(r ? a.x + a.s : a.x, a.y + a.s / 2); cx.lineTo(r ? c.x : c.x + s, cy); } else { const e = wide ? 14 : 6, g = c.y - 9; cx.moveTo(X, a.y + a.s / 2); for (const [x, y, u, v] of [[X + e, a.y + a.s / 2, X + e, g], [X + e, g, c.x - e, g], [c.x - e, g, c.x - e, cy], [c.x - e, cy, c.x, cy]]) cx.arcTo(x, y, u, v, Math.min(6, e)); cx.lineTo(c.x, cy); } len = same ? Math.abs(c.x - a.x) : X - c.x + a.s + 80; }
      ink(C.soft, 3, c.o * .75); ink(C.acc, 3, c.o, clamp(at - i, 0, 1), len, true); a = { x: c.x, y: c.y, s, o: c.o }; });
  }
  cx.globalAlpha = 1; cx.setLineDash([]); return false;
});
function drawTrack() {
  const T = S.T, n = T.o.line.length, p = mid("#track")?.x || 0, w = mid("#wave")?.x || 0, a = trackAt(0), z = trackAt(n - 1), y = a.y, sp = n > 1 ? (z.x - a.x) / (n - 1) : 0;
  T.o.line.forEach((m, i) => { const it = items.get(`p${T.o.id}:${i}`); if (it && !it.out) { const x = trackAt(i).x; if (Math.abs(it.to.x - x) > .5) { it.to.x = x; it.cur.x = x; it.v.x = 0; it.el.style.transform = `translate(${x}px,${it.cur.y}px)`; } } });
  const seg = (x0, x1, c, lw, al, g) => { if (x1 <= x0) return; cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y); ink(c, lw, al, 1, 0, g); };
  seg(a.x - sp, z.x, C.band, 3, 1); seg(a.x - sp, a.x + (p - 1) * sp, C.acc, 3, 1, true); if (w > 0) seg(a.x - sp, a.x - sp + (z.x - a.x + sp) * w, C.gold, 3, 1);
  for (let i = 0; i < n; i++) { const x = trackAt(i).x, d = clamp(p - i, 0, 1), g = w * n > i, r = 4 + d * 2 + (i === T.i && !T.done ? 2 : 0); if (x < -20 || x > W + 20) continue; cx.globalAlpha = 1; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = d > .5 ? (g ? C.gold : C.acc) : C.bg; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = g ? C.gold : d > .5 || i === T.i ? C.acc : C.line2; cx.setLineDash([]); cx.stroke(); }
}

/* ---------- Kopfzeile: Filter, Suche, Design ---------- */
function filters() { $("#filters").innerHTML = D.FILTERS.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${f.id === S.filter}">${f.name}<small>${D.OPENINGS.filter(f.test).length}</small></button>`).join(""); }
$("#filters").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const f = b.dataset.f, has = D.OPENINGS.some(D.FILTERS.find((x) => x.id === f).test); if (!has) return; S.filter = f; filters(); let n = S.node; while (n !== START && !n.all.some(test())) n = n.parent; if (n !== START && !here(n) && kids(n).length < 2) n = stopOf(n); if (n !== S.node) go(n); else { S.line = false; makeCards(); texts(); layout(); } $(`[data-f="${f}"]`).focus({ preventScroll: true }); };
let hits = [], hi = 0;
function results() {
  const v = q.value.trim(); hits = v ? D.search(v).slice(0, 7) : []; hi = 0; res.hidden = !v; q.setAttribute("aria-expanded", !!v);
  res.innerHTML = hits.length ? hits.map((o, i) => `<button type="button" role="option" id="h${i}" tabindex="-1" aria-selected="${!i}">${stIcon(o)}<span>${o.name}</span><small>${o.eco}</small></button>`).join("") : `<p>Kein Opening gefunden</p>`; q.setAttribute("aria-activedescendant", hits.length ? "h0" : "");
}
const closeFind = () => { q.value = ""; results(); q.blur(); };
q.oninput = results; q.onblur = () => setTimeout(() => { if (document.activeElement !== q) res.hidden = true; }, 120); q.onfocus = () => { if (q.value) results(); };
q.onkeydown = (e) => { if (e.key === "Enter" && hits[hi]) { const o = hits[hi]; closeFind(); fly(o); } else if (/Arrow(Up|Down)/.test(e.key) && hits.length) { e.preventDefault(); hi = (hi + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; [...res.children].forEach((b, i) => b.setAttribute("aria-selected", i === hi)); q.setAttribute("aria-activedescendant", "h" + hi); } else if (e.key === "Escape") closeFind(); else return; e.stopPropagation(); };
res.onpointerdown = (e) => { e.preventDefault(); }; res.onclick = (e) => { const b = e.target.closest("button"); if (b) { const o = hits[+b.id.slice(1)]; closeFind(); fly(o); } };
function theme(t, ev) {
  const set = () => { html.dataset.theme = t; try { localStorage.setItem("v3-theme", t); } catch {} $("#themes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t)); colors(); if (S.T || items.size) layout({ snap: true }); };
  if (!ev || !document.startViewTransition || calm.matches || t === html.dataset.theme) return set();
  const r = ev.currentTarget.getBoundingClientRect(); html.style.setProperty("--vx", r.x + r.width / 2 + "px"); html.style.setProperty("--vy", r.y + r.height / 2 + "px"); document.startViewTransition(() => { set(); return new Promise((f) => setTimeout(f, 30)); });
}
$("#themes").querySelectorAll("button").forEach((b) => { b.onclick = (e) => theme(b.dataset.t, e); });
$("#home").onclick = () => go(START);

/* ---------- Eingaben ---------- */
HEAD.onclick = (e) => { const b = e.target.closest("[data-sib]"); if (!b) return; sibling(+b.dataset.sib); HEAD.querySelector(`[data-sib="${b.dataset.sib}"]`)?.focus(); };
function sibling(d) { const p = stopsTo(S.node).at(-2); if (!p) return; const l = kids(p).map(stopOf), i = l.indexOf(S.node); if (l.length > 1) go(l[(i + d + l.length) % l.length]); }
BELOW.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.to) return go(BELOW.st[+b.dataset.to]); const a = b.dataset.a;
  if (a === "train") train([opening()]); if (a === "due") train(all(S.node).filter((o) => o.due)); if (a === "line") { S.line = !S.line; S.ply = S.node.ply; const m = boards.get(mainKey()).bd; m.token++; m.setMoves(S.node.path); makeCards(); texts(); layout(); BELOW.querySelector('[data-a="line"]').focus(); } };
CTL.onclick = (e) => { const t = e.target.closest("[data-t]")?.dataset.t; if (t === "end") end(); if (t === "again") nextUp(true); if (t === "next") nextUp(); if (t === "hint" && mine(S.T.i) && !S.T.done) { S.T.fails++; hint(); say("Der Pfeil zeigt den Zug"); CTL.querySelector("input").focus({ preventScroll: true }); } };
const EN = { K: "K", D: "Q", T: "R", L: "B", S: "N" };
CTL.addEventListener("keydown", (e) => { if (e.target.id !== "mv" || e.key !== "Enter") return; e.stopPropagation(); const T = S.T, v = e.target.value.trim(); if (!v || !mine(T.i)) return; probe.reset(); for (const m of T.o.line.slice(0, T.i)) probe.move(m);
  const c = (s) => s.replace(/[+#x:=]/g, "").replaceAll("0", "O").replace(/^o-o(-o)?$/i, (x) => x.toUpperCase()), m = probe.moves({ verbose: true }).find((x) => c(D.de(x.san)) === c(v)) || probe.moves({ verbose: true }).find((x) => c(x.san) === c(v) || c(x.san) === c(v.replace(/^[KDTLS]/, (k) => EN[k])));
  if (m) { e.target.value = ""; answer(m.san, m.from, m.to); } else say("Diesen Zug gibt es hier nicht", "bad"); });
stage.addEventListener("pointermove", (e) => { if (!(e.movementX || e.movementY) || S.T) return; const el = e.target.closest?.(".card, .nam"); if (!el) return; const i = cards.findIndex((c) => c.el === el || c.key === el.dataset.c); if (i >= 0 && i !== S.act) setAct(i); });
$("#cards").addEventListener("focusin", (e) => { const i = cards.findIndex((c) => c.el === e.target); if (i >= 0) setAct(i); });
addEventListener("keydown", (e) => {
  if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && e.target.tagName !== "INPUT")) { e.preventDefault(); if (!S.T) { q.focus(); q.select(); } return; }
  if (S.T) { if (e.key === "Escape") end(); return; }
  if (e.target.tagName === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return; const line = isLine(), k = e.key, onBtn = e.target.closest?.("button");
  if (k === "ArrowDown" || k === "ArrowUp") { const d = k === "ArrowDown" ? 1 : -1; if (cards.length) { setAct(S.act + d); if (onBtn?.classList.contains("card")) cards[S.act].el.focus(); } else sibling(d); }
  else if (k === "ArrowRight" || (k === "Enter" && !onBtn)) { if (line) step(S.ply + 1); else if (cards[S.act]) go(cards[S.act].stop); }
  else if (k === "ArrowLeft" || k === "Backspace") { if (line && S.ply > S.node.ply && k === "ArrowLeft") step(S.ply - 1); else up(); }
  else if (k === "Escape" || k === "Home") go(START); else if (/^[1-9]$/.test(k) && cards[k - 1]) go(cards[k - 1].stop); else return; e.preventDefault();
});
const fromHash = () => { const p = decodeURIComponent(location.hash.slice(1)).split(",").filter(Boolean); let n = D.nodeAt(START, p) || START; if (!n.all.some(test())) n = START; return n === START ? n : stopOf(n); };
addEventListener("popstate", () => { if (S.T) end(); go(fromHash(), { push: false }); });
let rz = 0; addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => layout({ snap: true })); });
$("#kq").textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Strg K";
S.node = fromHash(); S.ply = S.node.ply; theme(html.dataset.theme); filters(); makeCards(); texts(); layout({ first: true }); document.fonts.ready.then(() => layout());

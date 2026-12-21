/* R2-B Sammelalbum: Openings als Sammelkarten. Fächer unten, Tisch mit Stapel in der Mitte, Wurfphysik per Pointer-Events + Federn. */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = $("#stage"), layer = $("#cards"), probe = $("#probe"), ring = $("#ring"), fz = $("#fanzone");
const HR = 1.5; // Kartenhöhe / Breite

/* ---------- Daten ---------- */
const root = D.buildTree();
const OPEN = [...D.OPENINGS].sort((a, b) => a.eco.localeCompare(b.eco) || a.name.localeCompare(b.name));
const NODES = new Map(); (function w(n) { NODES.set(n.id, n); n.kids.forEach(w); })(root);
const gs = [...NODES.values()].filter((n) => n.ply).map((n) => n.games).sort((a, b) => a - b);
const qv = (p) => gs[Math.floor((gs.length - 1) * p)];
const TH = [qv(.45), qv(.78), qv(.93)];
const rarity = (n) => (!n.ply ? 0 : n.games >= TH[2] ? 3 : n.games >= TH[1] ? 2 : n.games >= TH[0] ? 1 : 0);
const RN = ["Gewöhnlich", "Selten", "Episch", "Legendär"];
const topOp = (n) => n.all.reduce((a, o) => (!a || o.games > a.games ? o : a), null);
const label = (n) => (n.ply ? D.moveLabel(n) : "Start");
const chain = (n) => { const a = []; while (n) { a.unshift(n); n = n.parent; } return a; };
const PASS = { all: () => true, white: (o) => o.side === "white", black: (o) => o.side === "black", due: (o) => o.due > 0, neu: (o) => o.mastery < 0.02 };
const stars = (m) => { const f = Math.round(m * 5); return "★".repeat(f) + "<u>" + "★".repeat(5 - f) + "</u>"; };

/* ---------- Federn ---------- */
class Sp {
  constructor(v, k = 190, c = 19, eps = .1) { this.v = v; this.t = v; this.p = 0; this.k = k; this.c = c; this.eps = eps; this.k0 = k; this.c0 = c; }
  step(dt) {
    if (reduce) { this.v = this.t; this.p = 0; return; }
    for (let i = 0; i < 2; i++) { const h = dt / 2; this.p += (this.k * (this.t - this.v) - this.c * this.p) * h; this.v += this.p * h; }
    if (Math.abs(this.t - this.v) < this.eps && Math.abs(this.p) < this.eps * 6) { this.v = this.t; this.p = 0; }
  }
  get rest() { return this.v === this.t && this.p === 0; }
  stiff(k, c) { this.k = k; this.c = c; } relax() { this.k = this.k0; this.c = this.c0; }
}

/* ---------- Karten-DOM ---------- */
function mring(m, px = 36) {
  const C = 2 * Math.PI * 14;
  return `<svg class="mring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" fill="var(--panel)" opacity=".9"/><circle cx="18" cy="18" r="14" fill="none" stroke="var(--faint)" stroke-width="3"/>` +
    `<circle cx="18" cy="18" r="14" fill="none" stroke="var(--a3)" stroke-width="3" stroke-dasharray="${(C * m).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)" stroke-linecap="butt"/><text x="18" y="22" text-anchor="middle">${Math.round(m * 100)}</text></svg>`;
}
function frontHTML(n) {
  const t = topOp(n) || { name: "Grundstellung", eco: "···", games: 0 };
  const rn = rarity(n);
  const arrows = n.kids.slice(0, n.ply ? 2 : 3).map((k, i) => ({ from: k.from, to: k.to, color: ["var(--a1)", "var(--a2)", "var(--a4)"][i], w: 22, o: .85 }));
  const svg = D.boardSVG(n.fen, { coords: false, last: n.ply ? [n.from, n.to] : null, arrows });
  const name = n.here.length ? n.here[0].name : n.ply ? t.name : "Grundstellung";
  const more = n.all.length > 1 ? ` <em>+${n.all.length - (n.here.length ? 1 : 1)}</em>` : "";
  const eco = n.here.length ? n.here[0].eco : n.ply ? t.eco : "···";
  return `<div class="face"><div class="sliver">${label(n)}</div>` +
    `<div class="top"><span class="eco">${eco}</span><span class="pips" title="${RN[rn]}">${"◆".repeat(rn + 1)}<u>${"◆".repeat(3 - rn)}</u></span></div>` +
    `<div class="art">${svg}${n.ply ? mring(n.mastery) : ""}</div>` +
    `<div class="ttl">${label(n)}</div><div class="sub">${name}${n.ply ? more : ""}</div>` +
    `<div class="foot"><span class="stars">${stars(n.mastery)}</span><span class="gm">${n.ply ? D.fmt(n.games) : n.all.length + " Op."}</span><span class="wdb"><i class="w" style="width:${n.pct.w}%"></i><i class="d" style="width:${n.pct.d}%"></i><i class="b" style="width:${n.pct.b}%"></i></span></div>` +
    (n.due && n.ply ? `<div class="stamp">FÄLLIG ${n.due}</div>` : "") + `<div class="foil"></div><div class="glare"></div></div>`;
}
const cards = new Set();
class Card {
  constructor(node, o = {}) {
    this.node = node; this.mode = o.mode || "deal"; this.zb = 0; this.hov = false; this.big = !!o.big; this.dead = false;
    const r = D.rnd(node.id || "root"); this.j = { x: r() * 2 - 1, y: r() * 2 - 1, r: r() * 2 - 1 };
    const el = (this.el = document.createElement("div"));
    el.className = "card r" + rarity(node) + (this.big ? " big" : "");
    el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", `${label(node)} · ${node.here.length ? node.here[0].name : (topOp(node) || {}).name || "Start"}`);
    el.innerHTML = `<div class="tilt"><div class="flipper">${frontHTML(node)}<div class="back">${this.big ? "" : '<b class="bm">♞</b>'}</div></div></div>`;
    this.tiltEl = el.firstChild; this.flipEl = this.tiltEl.firstChild;
    this.x = new Sp(o.x ?? 0); this.y = new Sp(o.y ?? 0); this.r = new Sp(o.r ?? 0, 170, 16, .0008); this.sc = new Sp(o.sc ?? 1, 220, 17, .001);
    this.fl = new Sp(o.fl ?? 0, 130, 17, .2); this.tx = new Sp(0, 200, 15, .1); this.ty = new Sp(0, 200, 15, .1);
    this.lift = new Sp(0, 240, 22, .003); this.op = new Sp(o.op ?? 1, 120, 20, .003); this.go = new Sp(0, 160, 20, .003);
    this.all = [this.x, this.y, this.r, this.sc, this.fl, this.tx, this.ty, this.lift, this.op, this.go];
    this.gx = 50; this.gy = 50; this.key = "";
    layer.appendChild(el); cards.add(this); this.write();
    el.addEventListener("click", () => onCardClick(this));
    el.addEventListener("pointerenter", () => { if (this.mode === "stack") { this.hov = true; setInfo(this.node); } });
    el.addEventListener("pointerleave", () => { this.hov = false; setInfo(null); });
    el.addEventListener("focus", () => { if (this.mode === "hand") { S.hover = S.hand.indexOf(this); setInfo(this.node); } });
    el.addEventListener("blur", () => { if (this.mode === "hand" && S.hover === S.hand.indexOf(this)) { S.hover = -1; setInfo(null); } });
    el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !this.big) { e.preventDefault(); onCardClick(this, true); } });
  }
  step(dt) { for (const s of this.all) if (!s.rest) s.step(dt); this.write(); }
  write() {
    const q = (v, d = 10) => Math.round(v * d) / d;
    const key = [q(this.x.v), q(this.y.v), q(this.r.v, 1000), q(this.sc.v, 1000), q(this.fl.v), q(this.tx.v), q(this.ty.v), q(this.lift.v, 100), q(this.op.v, 100), q(this.go.v, 100), q(this.gx), q(this.gy)].join(",");
    if (key === this.key) return; this.key = key;
    const e = this.el, s = e.style;
    s.transform = `perspective(1100px) translate3d(${this.x.v.toFixed(1)}px,${this.y.v.toFixed(1)}px,0) rotate(${this.r.v.toFixed(4)}rad) scale(${this.sc.v.toFixed(4)})`;
    this.tiltEl.style.transform = `rotateX(${this.tx.v.toFixed(1)}deg) rotateY(${this.ty.v.toFixed(1)}deg)`;
    this.flipEl.style.transform = `rotateY(${this.fl.v.toFixed(1)}deg)`;
    s.setProperty("--lift", Math.max(0, this.lift.v).toFixed(2)); s.setProperty("--go", Math.max(0, this.go.v).toFixed(2));
    s.setProperty("--gx", this.gx.toFixed(0) + "%"); s.setProperty("--gy", this.gy.toFixed(0) + "%"); s.setProperty("--gxn", (this.gx / 100).toFixed(2));
    s.opacity = clamp(this.op.v, 0, 1).toFixed(2);
    s.visibility = this.op.v < 0.01 ? "hidden" : "";
  }
  snapTo(o) { for (const k in o) { this[k].v = this[k].t = o[k]; this[k].p = 0; } }
  stk(on) { this.el.classList.toggle("stk", on); this.el.tabIndex = 0; }
}
const kill = (c) => { if (c.dead) return; c.dead = true; cards.delete(c); c.el.remove(); };

/* ---------- Zustand ---------- */
const S = { stack: [], hand: [], hover: -1, lock: false, drag: null, filter: "all", mode: "normal", later: new Map(), ov: null, rot: null, items: [] };
const rotSp = new Sp(0, 140, 18, .004);
const cur = () => S.stack[S.stack.length - 1].node;
let W = 0, H = 0, CW = 150, CH = 225, VIS = 7, R = 500, STEP = .1, SPACE = 100, PIVOTY = 0, SS = .8, SX = 0, SY = 0, DECK = { x: 0, y: 0 }, LATER = { x: 0, y: 0 }, HDR = 80;

function measure() {
  W = stage.clientWidth; H = stage.clientHeight; CW = probe.offsetWidth || 150; CH = CW * HR; HDR = $("#hdr").offsetHeight;
  VIS = W < 560 ? 3 : W < 900 ? 5 : 7;
  SPACE = CW * (VIS > 5 ? .6 : .68); R = CW * (VIS > 5 ? 4.2 : 3.2); STEP = SPACE / R;
  PIVOTY = H - CH * .45 + R;
  const top = HDR + 112, bot = H - CH * .9;
  SS = clamp((bot - top - 30) / CH, .5, .86); SX = W / 2; SY = (top + bot) / 2 + 8;
  DECK = { x: Math.max(CW * .42, W * .095), y: SY }; LATER = { x: W - DECK.x, y: SY };
  for (const [id, p] of [["deck", DECK], ["later", LATER]]) { const e = $("#" + id); e.style.left = p.x + "px"; e.style.top = p.y + "px"; }
  fz.style.height = CH * 1.34 + "px";
  $("#cap").style.top = Math.max(HDR + 4, SY - CH * SS / 2 - 104) + "px";
  $("#fanmsg").style.top = H - CH * .72 + "px";
}

/* ---------- Layout je Frame ---------- */
const visCount = () => Math.min(S.hand.length, VIS);
const maxRot = () => Math.max(0, S.hand.length - visCount());
let ringKey = "";
function layout() {
  const n = S.hand.length, M = visCount();
  for (let i = 0; i < n; i++) {
    const c = S.hand[i]; if (c.mode !== "hand") continue;
    const s = i - rotSp.v - (M - 1) / 2, hov = S.hover === i && !S.drag;
    let th = s * STEP;
    if (S.hover >= 0 && !S.drag && !hov) { const d = i - S.hover; th += Math.sign(d) * STEP * .62 / Math.pow(Math.abs(d), .7); }
    const R2 = hov ? R + CH * .34 : R, tb = hov ? s * STEP : th;
    c.x.t = SX + R2 * Math.sin(tb); c.y.t = PIVOTY - R2 * Math.cos(tb);
    c.r.t = hov ? th * .3 : th; c.sc.t = hov ? 1.2 : 1; c.fl.t = 0; c.lift.t = hov ? 1 : 0;
    const ext = Math.abs(s) - ((M - 1) / 2 + .1); c.op.t = ext > .5 ? 0 : ext > 0 ? .4 : 1;
    c.el.style.zIndex = hov ? 300 : 20 + i; c.el.dataset.slot = i;
    if (!hov) { c.tx.t = 0; c.ty.t = 0; c.go.t = 0; }
  }
  const sn = S.stack.length; if (!sn) return;
  const sp = Math.min(CW * SS * .3, (W * .62 - CW * SS) / Math.max(1, sn - 1));
  S.stack.forEach((c, i) => {
    if (c.mode !== "stack") return;
    const top = i === sn - 1, mid = i - (sn - 1) / 2;
    c.x.t = SX + mid * sp + c.j.x * CW * .018; c.y.t = SY + c.j.y * CH * .02 + (c.hov ? -CH * .05 : 0) + (top ? -CH * .015 : 0);
    c.r.t = c.j.r * .06 + mid * .012; c.sc.t = SS * (top ? 1 : .95) * (c.hov ? 1.06 : 1); c.fl.t = 0; c.lift.t = c.hov ? .6 : 0; c.op.t = S.ov && S.ov.card === c && top ? 0 : 1;
    c.el.style.zIndex = c.hov ? 120 : 20 + i + c.zb; c.el.classList.toggle("under", !top); if (!c.hov) { c.tx.t = 0; c.ty.t = 0; }
  });
  const rw = (sn - 1) * sp + CW * SS * 1.0 + CW * .55, rh = CH * SS * 1.18;
  const k = [rw | 0, rh | 0, SX | 0, SY | 0].join();
  if (k !== ringKey) { ringKey = k; ring.style.width = rw + "px"; ring.style.height = rh + "px"; ring.style.transform = `translate(${SX - rw / 2}px,${SY - rh / 2}px)`; }
}
let last = performance.now();
function frame(t) {
  const dt = Math.min(.034, (t - last) / 1000); last = t;
  if (!rotSp.rest) rotSp.step(dt);
  layout();
  for (const c of cards) c.step(dt);
  requestAnimationFrame(frame);
}

/* ---------- Karten verwalten ---------- */
function spawnAtDeck(node, o = {}) { return new Card(node, { x: DECK.x, y: DECK.y, sc: .5, fl: 180, r: (Math.random() - .5) * .5, ...o }); }
function dismiss(list, delay = 0) {
  list.forEach((c, i) => {
    c.mode = "leave"; c.stk(false); c.el.classList.remove("dealt"); c.el.style.zIndex = 15; c.el.tabIndex = -1;
    setTimeout(() => { c.x.t = DECK.x; c.y.t = DECK.y; c.sc.t = .5; c.fl.t = 180; c.r.t = (Math.random() - .5) * .5; c.lift.t = 0; c.go.t = 0; c.tx.t = 0; c.ty.t = 0; }, delay + i * 38);
    setTimeout(() => { c.op.t = 0; }, delay + 420 + i * 38);
    setTimeout(() => kill(c), delay + 800 + i * 38);
  });
}
function computeItems(node) {
  if (S.mode === "later") return [...S.later.values()];
  return node.kids.filter((k) => k.all.some(PASS[S.filter])).filter((k) => !S.later.has(k.id));
}
function dealHand(items, delay = 0) {
  S.items = items; S.hand = []; S.hover = -1; rotSp.v = rotSp.t = 0; rotSp.p = 0;
  items.forEach((n, i) => {
    const c = spawnAtDeck(n, { mode: "deal" }); S.hand.push(c); c.el.style.zIndex = 20 + i;
    setTimeout(() => { if (c.dead || c.mode !== "deal") return; c.mode = "hand"; c.el.classList.add("dealt"); }, delay + i * 80);
  });
  updateUI();
}
function pushNode(node, card) {
  S.stack.push(card); card.mode = "stack"; card.zb = 400; card.stk(true); card.el.classList.remove("dealt");
  setTimeout(() => { card.zb = 0; }, 560); setTimeout(() => thud(card), 310);
  updateUI();
}
function thud(card) {
  ring.classList.remove("pulse"); void ring.offsetWidth; ring.classList.add("pulse");
  S.stack.forEach((c, i) => { if (c === card || c.mode !== "stack") return; const d = S.stack.length - 1 - i; c.y.p += -260 / (d + 1); c.r.p += (c.j.r - .5) * .5 / (d + 1); });
}
function afterDeal(node, d = 520) {
  setTimeout(() => {
    dealHand(computeItems(node)); S.lock = false; updateUI();
    if (S.mode === "normal" && node.here.length && !node.kids.length) setTimeout(() => openFlip(node), 700);
  }, d);
}
function choose(card, vx = 0, vy = -700) {
  if (S.lock || S.ov || card.mode !== "hand") return;
  if (S.mode === "later") { S.later.delete(card.node.id); S.mode = "normal"; syncChips(); const t = card.node; dismiss(S.hand); S.hand = []; goTo(t); return; }
  S.lock = true; S.hover = -1;
  const others = S.hand.filter((c) => c !== card); S.hand = []; dismiss(others, 40);
  card.x.p = clamp(vx, -1700, 1700) * .6; card.y.p = clamp(vy, -2200, 600) * .6; card.r.p = clamp(vx / 3200, -.5, .5);
  pushNode(card.node, card); afterDeal(card.node);
}
function popTo(len) {
  if (S.lock || S.ov || len >= S.stack.length || len < 1) return;
  S.lock = true; S.hover = -1; dismiss(S.hand); S.hand = [];
  const gone = S.stack.splice(len); dismiss(gone.reverse(), 60); updateUI(); afterDeal(cur(), 560);
}
async function goTo(target, op) {
  if (S.lock || S.ov) return; S.lock = true; S.mode = "normal"; syncChips(); S.hover = -1;
  const tp = chain(target); let k = 0; while (k < S.stack.length && k < tp.length && S.stack[k].node === tp[k]) k++;
  dismiss(S.hand); S.hand = []; updateUI();
  if (k < S.stack.length) { const gone = S.stack.splice(k); dismiss(gone.reverse(), 40); updateUI(); await wait(520); }
  for (let i = k; i < tp.length; i++) { pushNode(tp[i], spawnAtDeck(tp[i], { mode: "stack" })); await wait(i < tp.length - 1 ? 330 : 560); }
  dealHand(computeItems(target)); S.lock = false; updateUI();
  if (op) setTimeout(() => openFlip(target, target.here.indexOf(op)), 650);
}
function onCardClick(c, key) {
  if (c.mode === "stack" && !S.ov) {
    const i = S.stack.indexOf(c);
    if (i === S.stack.length - 1) { if (c.node.here.length) openFlip(c.node); } else popTo(i + 1);
  } else if (c.mode === "hand" && key) choose(c);
}
function laterCard(c, v, dir) {
  if (S.lock) { c.mode = "hand"; return; }
  S.hand = S.hand.filter((x) => x !== c); S.hover = -1; c.mode = "fly"; c.stk(false); c.el.style.zIndex = 300;
  const back = S.mode === "later";
  if (back) S.later.delete(c.node.id); else S.later.set(c.node.id, c.node);
  c.x.p = clamp(v.x, -2000, 2000) * .7; c.x.t = c.x.v + dir * CW * 1.1; c.r.t = dir * .5;
  const to = back ? DECK : LATER;
  setTimeout(() => { c.x.t = to.x; c.y.t = to.y; c.sc.t = .5; c.fl.t = 180; c.r.t = (Math.random() - .5) * .3; c.lift.t = 0; c.go.t = 0; c.tx.t = 0; c.ty.t = 0; }, reduce ? 0 : 230);
  setTimeout(() => { const l = $("#later"); l.classList.remove("catch"); void l.offsetWidth; l.classList.add("catch"); c.op.t = 0; }, 720);
  setTimeout(() => kill(c), 1000);
  rotSp.t = clamp(Math.round(rotSp.t), 0, maxRot()); updateUI();
}

/* ---------- Mischen (Filterwechsel) ---------- */
function shuffleTo(then) {
  S.lock = true; S.hover = -1; const old = S.hand; S.hand = [];
  old.forEach((c, i) => { c.mode = "shuf"; c.stk(false); c.el.style.zIndex = 60 + i; c.fl.t = 180; c.lift.t = 0; c.go.t = 0; c.tx.t = 0; c.ty.t = 0; c.sc.t = .95; });
  const pos = (ph) => old.forEach((c, i) => { const sg = (i + ph) % 2 ? 1 : -1; c.x.t = SX + sg * CW * (ph === 2 ? .04 : ph === 1 ? .55 : .3); c.y.t = H - CH * .5 + (Math.random() - .5) * 14; c.r.t = sg * (ph === 2 ? .03 : .22) + (Math.random() - .5) * .08; });
  pos(0);
  const T = reduce ? [0, 0, 0, 0] : [300, 600, 900, 1250];
  setTimeout(() => pos(1), T[0]); setTimeout(() => pos(2), T[1]);
  setTimeout(() => pos(3), T[2]);
  setTimeout(() => { dismiss(old); }, T[2] + 120);
  setTimeout(() => { then(); S.lock = false; updateUI(); }, T[3]);
  updateUI();
}
function setFilter(f) {
  if (S.lock || S.ov) return;
  if (f === "later") { if (!S.later.size && S.mode !== "later") return; S.mode = S.mode === "later" ? "normal" : "later"; }
  else { if (f === S.filter && S.mode === "normal") return; S.filter = f; S.mode = "normal"; }
  syncChips(); shuffleTo(() => dealHand(computeItems(cur())));
}

/* ---------- UI-Texte ---------- */
function setInfo(node) {
  const n = node || cur(), t = topOp(n);
  const name = n.here.length ? n.here[0].name : t ? t.name : "";
  $("#cb-info").innerHTML = n.ply
    ? `${node ? "<b>Vorschau</b> " : ""}<b>${label(n)}</b> · ${name}${n.all.length > 1 ? ` +${n.all.length - 1}` : ""} · <span class="w">Weiß ${n.pct.w}% · Remis ${n.pct.d}% · Schwarz ${n.pct.b}%</span> · ${D.fmt(n.games)} Partien${n.due ? ` · <span style="color:var(--a5)">${n.due} fällig</span>` : ""}`
    : `${NODES.size - 1} Züge · ${OPEN.length} Openings · wirf eine Karte auf den Tisch`;
}
function syncChips() {
  document.querySelectorAll("#filters button").forEach((b) => b.classList.toggle("on", S.mode === "later" ? b.dataset.f === "later" : b.dataset.f === S.filter));
  $("#chip-later").hidden = !S.later.size && S.mode !== "later";
}
function updateUI() {
  const node = S.stack.length ? cur() : root;
  $("#pgn").textContent = S.stack.length > 1 ? D.pgn(S.stack.slice(1).map((c) => c.node.san)) : "wirf die erste Karte";
  const M = visCount(), r = Math.round(rotSp.t), more = S.hand.length - M;
  $("#deck-n").textContent = S.hand.length; $("#later-n").textContent = S.later.size; $("#later").classList.toggle("empty", !S.later.size); $("#later").classList.toggle("on", S.mode === "later");
  const mr = $("#moreR"), ml = $("#moreL"); mr.hidden = !(more > 0 && r < more); ml.hidden = !(r > 0); mr.textContent = `+${more - r} weitere ›`; ml.textContent = `‹ +${r}`;
  const hx = (M - 1) / 2 * SPACE + CW * .78; mr.style.left = Math.min(W - 54, SX + hx) + "px"; ml.style.left = Math.max(54, SX - hx) + "px"; mr.style.top = ml.style.top = H - CH * .98 + "px";
  const msg = $("#fanmsg");
  if (!S.hand.length && !S.lock) msg.innerHTML = S.mode === "later" ? "<b>Ablage leer</b>Wische eine Karte zur Seite, um sie später anzusehen." : node.here.length && !node.kids.length ? "<b>Ende der Linie</b>Karte umdrehen (F) oder zurück (⌫)." : "<b>Kein Treffer</b>Kein Zug passt zum Filter.";
  else msg.innerHTML = "";
  $("#bk").disabled = S.stack.length < 2; $("#fl").disabled = !node.here.length;
  setInfo(null);
  const cnt = (f) => OPEN.filter(PASS[f]).length;
  document.querySelectorAll("#filters button[data-f]").forEach((b) => { const f = b.dataset.f, i = b.querySelector("i"); i.textContent = f === "later" ? S.later.size : cnt(f); });
}

/* ---------- Zeiger: Hover, Ziehen, Werfen ---------- */
function pickAt(p) {
  const n = S.hand.length; if (!n || S.ov) return -1;
  const M = visCount(), lim = S.hover >= 0 ? H - CH * 1.28 : H - CH * .86;
  if (p.y < lim) return -1;
  let best = -1, bd = 1e9; const bx = (i) => SX + R * Math.sin((i - rotSp.v - (M - 1) / 2) * STEP);
  for (let i = 0; i < n; i++) { if (S.hand[i].mode !== "hand") continue; const s = i - rotSp.v - (M - 1) / 2; if (Math.abs(s) > (M - 1) / 2 + .45) continue; const d = Math.abs(p.x - bx(i)); if (d < bd) { bd = d; best = i; } }
  if (bd > SPACE * .85) return -1;
  if (S.hover >= 0 && S.hover < n && best !== S.hover && S.hand[S.hover].mode === "hand" && Math.abs(p.x - bx(S.hover)) < bd + SPACE * .16) return S.hover;
  return best;
}
function setHover(i) {
  if (i === S.hover) return;
  const o = S.hand[S.hover]; if (o) { o.tx.t = 0; o.ty.t = 0; o.go.t = 0; }
  S.hover = i; fz.classList.toggle("over", i >= 0); setInfo(i >= 0 ? S.hand[i].node : null);
}
function tilt(c, p) {
  const rx = clamp((p.x - c.x.v) / (CW * .55), -1, 1), ry = clamp((p.y - c.y.v) / (CH * .55), -1, 1);
  c.ty.t = rx * 16; c.tx.t = -ry * 13; c.gx = (rx + 1) * 50; c.gy = (ry + 1) * 50; c.go.t = 1;
}
const vel = (sm) => { if (sm.length < 2) return { x: 0, y: 0 }; const a = sm[0], b = sm[sm.length - 1], dt = Math.max(16, b.t - a.t) / 1000; return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt }; };
const zones = (up, side) => { ring.classList.toggle("hot", up); $("#zl").classList.toggle("show", side !== null); $("#zr").classList.toggle("show", side !== null); $("#zl").classList.toggle("hot", side === -1); $("#zr").classList.toggle("hot", side === 1); };
let snapT = 0;

fz.addEventListener("pointermove", (e) => {
  const p = { x: e.clientX, y: e.clientY }, d = S.drag;
  if (d) {
    d.sm.push({ x: p.x, y: p.y, t: performance.now() }); while (d.sm.length > 1 && performance.now() - d.sm[0].t > 90) d.sm.shift();
    if (d.rail) { rotSp.t = clamp(d.r0 - (p.x - d.sx) / SPACE, -.3, maxRot() + .3); updateUI(); return; }
    const c = d.card;
    if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) > 7) {
      d.moved = true; c.mode = "drag"; c.el.style.zIndex = 400; fz.classList.add("grab"); S.hover = -1;
      c.x.stiff(560, 42); c.y.stiff(560, 42); c.lift.t = 1.3; c.sc.t = 1.14; c.fl.t = 0; c.go.t = .6;
    }
    if (d.moved) {
      const v = vel(d.sm);
      c.x.t = p.x - d.ox; c.y.t = p.y - d.oy; c.r.t = clamp(v.x / 2600, -.4, .4); c.ty.t = clamp(v.x / 90, -20, 20); c.tx.t = clamp(-v.y / 90, -20, 20);
      const up = c.y.t < H - CH * 1.5, side = !up && Math.abs(p.x - d.sx) > CW * .85 ? Math.sign(p.x - d.sx) : 0;
      zones(up, side); d.up = up; d.side = side;
    }
    return;
  }
  setHover(pickAt(p)); const c = S.hand[S.hover]; if (c) tilt(c, p);
});
fz.addEventListener("pointerleave", () => { if (!S.drag && !document.activeElement.classList.contains("card")) setHover(-1); });
fz.addEventListener("pointerdown", (e) => {
  if (S.ov || e.button > 0) return;
  const p = { x: e.clientX, y: e.clientY }; setHover(pickAt(p));
  fz.setPointerCapture(e.pointerId);
  if (S.hover >= 0) { const c = S.hand[S.hover]; S.drag = { card: c, sx: p.x, sy: p.y, ox: p.x - c.x.v, oy: p.y - c.y.v, sm: [{ x: p.x, y: p.y, t: performance.now() }], moved: false }; }
  else if (S.hand.length > VIS) { S.drag = { rail: true, sx: p.x, r0: rotSp.t, sm: [], moved: true }; fz.classList.add("grab"); }
});
function endDrag(e, cancel) {
  const d = S.drag; if (!d) return; S.drag = null; fz.classList.remove("grab"); zones(false, null);
  if (d.rail) { rotSp.t = clamp(Math.round(rotSp.t - vel(d.sm).x / SPACE * .12), 0, maxRot()); updateUI(); return; }
  const c = d.card; c.x.relax(); c.y.relax();
  if (!d.moved) { if (!cancel) choose(c, 0, -900); return; }
  const p = { x: e.clientX, y: e.clientY }, v = vel(d.sm); c.mode = "hand";
  const up = c.y.t < H - CH * 1.5 || (v.y < -650 && Math.abs(v.x) < Math.abs(v.y) * 1.5);
  const side = !up && (Math.abs(p.x - d.sx) > CW * .85 || (Math.abs(v.x) > 900 && Math.abs(v.x) > Math.abs(v.y)));
  if (cancel) { setHover(-1); return; }
  if (up) { c.x.p = v.x; c.y.p = v.y; choose(c, v.x, v.y); }
  else if (side) laterCard(c, v, Math.sign(Math.abs(v.x) > 200 ? v.x : p.x - d.sx) || 1);
  else { c.x.p = v.x * .5; c.y.p = v.y * .5; setHover(-1); }
}
fz.addEventListener("pointerup", (e) => endDrag(e, false));
fz.addEventListener("pointercancel", (e) => endDrag(e, true));
fz.addEventListener("wheel", (e) => {
  if (S.hand.length <= VIS) return; e.preventDefault();
  rotSp.t = clamp(rotSp.t + (e.deltaY + e.deltaX) * .006, 0, maxRot()); updateUI();
  clearTimeout(snapT); snapT = setTimeout(() => { rotSp.t = Math.round(rotSp.t); updateUI(); }, 150);
}, { passive: false });
$("#moreR").onclick = () => { rotSp.t = clamp(Math.round(rotSp.t) + 1, 0, maxRot()); updateUI(); };
$("#moreL").onclick = () => { rotSp.t = clamp(Math.round(rotSp.t) - 1, 0, maxRot()); updateUI(); };
$("#later").onclick = () => setFilter("later");
$("#filters").onclick = (e) => { const b = e.target.closest("button[data-f]"); if (b) setFilter(b.dataset.f); };
$("#bk").onclick = () => popTo(S.stack.length - 1);
$("#fl").onclick = () => { const n = cur(); if (n.here.length) openFlip(n); };

/* ---------- Umdrehen (Opening erreicht) ---------- */
const flipEl = $("#flip");
function backHTML(o) {
  const draw = o.draw, st = stars(o.mastery);
  return `<div class="bk-h"><div><div class="bk-eco">${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"} · ${o.ply} Halbzüge</div><h2>${o.name}</h2></div>${mring(o.mastery)}</div>` +
    `<div class="bk-board"><div class="bk-b"></div></div>` +
    `<div class="bk-wdb"><div class="bar"><i class="w" style="width:${o.white}%"></i><i class="d" style="width:${o.draw}%"></i><i class="b" style="width:${o.black}%"></i></div><div class="lg"><span>Weiß <b>${o.white}%</b></span><span>Remis <b>${o.draw}%</b></span><span>Schwarz <b>${o.black}%</b></span></div></div>` +
    `<div class="bk-stats"><div><b>${D.fmt(o.games)}</b><span>Partien</span></div><div><b class="stb">${st}</b><span>Lernstand</span></div><div><b class="${o.due ? "dueb" : ""}">${o.due}</b><span>fällig</span></div><div><b>${o.lines}</b><span>Linien</span></div></div>` +
    `<div class="bk-btns"><button class="pri" data-a="Üben">Üben</button><button data-a="Wiederholen">Wiederholen</button><button data-a="Ansehen">Ansehen</button></div>`;
}
let boardInst = null;
function fillBack(big, o, node) {
  const back = big.el.querySelector(".back"); back.innerHTML = backHTML(o);
  back.querySelectorAll(".bk-btns button").forEach((b) => b.addEventListener("click", () => { const t = b.textContent; b.textContent = "✓"; b.classList.add("ok"); setTimeout(() => { b.textContent = t; b.classList.remove("ok"); }, 700); }));
  const slot = back.querySelector(".bk-board"), host = back.querySelector(".bk-b");
  const sz = Math.floor(Math.min(slot.clientWidth, slot.clientHeight)); host.style.width = host.style.height = Math.max(80, sz) + "px";
  boardInst = new Board(host, { coords: false, step: 150 }); boardInst.setMoves(o.moves).then?.(() => {});
  setTimeout(() => { if (boardInst) boardInst.setArrows(node.kids.slice(0, 2).map((k, i) => ({ from: k.from, to: k.to, color: i ? "var(--a2)" : "var(--a1)", w: 18 }))); }, 150 * o.moves.length + 400);
}
function openFlip(node, idx = 0) {
  if (S.ov || !node.here.length) return; idx = Math.max(0, idx); const o = node.here[idx];
  const topC = S.stack[S.stack.length - 1]; if (!topC || topC.node !== node) return;
  const bw = Math.floor(Math.min(430, W * .88, (H * .9) / HR));
  flipEl.hidden = false; $("#flip-bg").style.animation = "none"; void $("#flip-bg").offsetWidth; $("#flip-bg").style.animation = "";
  const big = new Card(node, { big: true, x: topC.x.v, y: topC.y.v, sc: topC.sc.v * CW / bw, r: topC.r.v, mode: "big" });
  big.el.style.setProperty("--cw", bw + "px"); layer.removeChild(big.el); $("#flip-layer").appendChild(big.el); big.el.style.zIndex = 5;
  S.ov = { type: "flip", card: topC, big, node, idx, bw };
  big.x.t = W / 2; big.y.t = H / 2; big.sc.t = 1; big.r.t = 0; big.lift.t = 1.2; big.r.stiff(120, 16);
  setTimeout(() => { big.fl.t = 180; }, reduce ? 0 : 380);
  setTimeout(() => { if (S.ov && S.ov.big === big) fillBack(big, o, node); }, reduce ? 10 : 700);
  const tabs = $("#flip-tabs"); tabs.innerHTML = ""; tabs.style.top = H / 2 + bw * HR / 2 + 12 + "px";
  if (node.here.length > 1) node.here.forEach((x, i) => { const b = document.createElement("button"); b.textContent = x.name; b.className = i === idx ? "on" : ""; b.onclick = () => { tabs.querySelectorAll("button").forEach((y, j) => y.classList.toggle("on", j === i)); S.ov.idx = i; fillBack(big, x, node); }; tabs.appendChild(b); });
  $("#flip-x").focus({ preventScroll: true });
}
function closeFlip() {
  const ov = S.ov; if (!ov || ov.type !== "flip") return; const { big, card } = ov;
  big.fl.t = 0; boardInst = null;
  setTimeout(() => { big.x.t = card.x.v; big.y.t = card.y.v; big.sc.t = card.sc.v * CW / ov.bw; big.lift.t = 0; big.r.t = card.r.v; }, reduce ? 0 : 320);
  setTimeout(() => { S.ov = null; card.op.t = 1; big.op.t = 0; }, reduce ? 10 : 720);
  setTimeout(() => { kill(big); }, reduce ? 20 : 1000);
  setTimeout(() => { flipEl.hidden = true; }, reduce ? 20 : 700);
  S.ov.closing = true; flipEl.style.pointerEvents = "none"; setTimeout(() => (flipEl.style.pointerEvents = ""), 760);
}
$("#flip-x").onclick = closeFlip;
$("#flip-bg").onclick = closeFlip;
flipEl.addEventListener("pointermove", (e) => { const o = S.ov; if (!o || o.type !== "flip" || o.closing) return; tilt(o.big, { x: e.clientX, y: e.clientY }); });

/* ---------- Suche ---------- */
const sov = $("#search"), sin = $("#sin"), sres = $("#sres"); let sl = [], sidx = 0;
function renderRes() {
  const q = sin.value; sl = (q.trim() ? D.search(q) : [...D.OPENINGS].sort((a, b) => b.games - a.games)).slice(0, 8); sidx = clamp(sidx, 0, Math.max(0, sl.length - 1));
  sres.innerHTML = sl.map((o, i) => `<li role="option" class="${i === sidx ? "on" : ""}" data-i="${i}"><b>${o.name}</b><small>${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"}</small><small>${D.fmt(o.games)}</small></li>`).join("") || `<li><small>Keine Karte gefunden</small></li>`;
}
function openSearch() { if (S.ov || S.lock) return; sov.hidden = false; sin.value = ""; sidx = 0; renderRes(); sin.focus(); }
function closeSearch() { sov.hidden = true; document.activeElement?.blur?.(); }
function pickRes(i) { const o = sl[i]; if (!o) return; closeSearch(); goTo(D.nodeAt(root, o.moves), o); }
sin.addEventListener("input", () => { sidx = 0; renderRes(); });
sin.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sidx = Math.min(sl.length - 1, sidx + 1); renderRes(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sidx = Math.max(0, sidx - 1); renderRes(); }
  else if (e.key === "Enter") { e.preventDefault(); pickRes(sidx); }
  else if (e.key === "Escape") closeSearch();
});
sres.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) pickRes(+li.dataset.i); });
sres.addEventListener("pointermove", (e) => { const li = e.target.closest("li[data-i]"); if (li && +li.dataset.i !== sidx) { sidx = +li.dataset.i; sres.querySelectorAll("li").forEach((x, i) => x.classList.toggle("on", i === sidx)); } });
$("#search-bg").onclick = closeSearch; $("#sbtn").onclick = openSearch;

window.addEventListener("keydown", (e) => {
  const tg = e.target && e.target.tagName; if (tg === "INPUT" || tg === "TEXTAREA") return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openSearch(); return; }
  if (S.ov) { if (e.key === "f" || e.key === "F" || e.key === "Backspace") { e.preventDefault(); closeFlip(); } return; }
  if (e.key === "Backspace") { e.preventDefault(); popTo(S.stack.length - 1); }
  else if (e.key === "f" || e.key === "F") { const n = cur(); if (n.here.length) openFlip(n); }
  else if (e.key === "[") $("#moreL").click(); else if (e.key === "]") $("#moreR").click();
  else if (/^[1-7]$/.test(e.key)) { const i = Math.round(rotSp.t) + +e.key - 1, c = S.hand[i]; if (c && +e.key <= visCount()) choose(c, 0, -900); }
});

/* ---------- Album-Leiste ---------- */
function buildStrip() {
  const strip = $("#strip");
  strip.innerHTML = OPEN.map((o, i) => `<button class="pip c${o.mastery >= .5 ? 2 : o.mastery > 0 ? 1 : 0}${o.due ? " due" : ""}" data-i="${i}" tabindex="-1" title="${o.name} · ${Math.round(o.mastery * 100)}%${o.due ? " · " + o.due + " fällig" : ""}" aria-label="${o.name}"></button>`).join("");
  strip.onclick = (e) => { const b = e.target.closest(".pip"); if (!b) return; const o = OPEN[+b.dataset.i]; goTo(D.nodeAt(root, o.moves), o); };
  $("#pc").textContent = OPEN.filter((o) => o.mastery >= .5).length; $("#pt").textContent = OPEN.length;
}

/* ---------- Start ---------- */
buildStrip(); measure();
window.addEventListener("resize", () => { measure(); updateUI(); });
window.addEventListener("labtheme", () => { measure(); });
document.fonts?.ready.then(() => { measure(); updateUI(); });
{
  const rc = spawnAtDeck(root, { mode: "stack" }); S.stack.push(rc); rc.stk(true); rc.zb = 0;
  syncChips(); updateUI();
  setTimeout(() => { dealHand(computeItems(root)); }, reduce ? 0 : 650);
}
requestAnimationFrame(frame);
window.__s = S; // Testhilfe

/* R1-C · Hologramm-Brett: das Schachbrett IST die Navigation.
   Folgezüge wachsen als Energie-Pfeile aus den Figuren, Heatmap auf den Zielfeldern, Zug spielen = Figur gleitet. */
import * as D from "./shared/data.js";
import { Chess } from "./lib/chess.js";

const $ = (s, r = document) => r.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const svgEl = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const GL = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const FILES = "abcdefgh";

/* ---------------- Zustand ---------------- */
const root = D.buildTree();
let path = [], cur = 0, chain = [root], node = root;
let filter = "all", cmode = "win", flip = false;
let hov = null, pin = null, flying = false, token = 0;
let bs = 800, pieces = [], arrows = new Map(), uid = 0;
const cam = { tilt: { x: 44, v: 0 }, rz: { x: 0, v: 0 }, zoom: { x: 1, v: 0 }, tilt0: 44, par: 1, boost: 0, mx: 0, my: 0 };

const fo = (o) => filter === "all" || (filter === "white" && o.side === "white") || (filter === "black" && o.side === "black") || (filter === "due" && o.due > 0) || (filter === "new" && o.mastery < 0.02);
const foK = (f, o) => f === "all" || (f === "white" && o.side === "white") || (f === "black" && o.side === "black") || (f === "due" && o.due > 0) || (f === "new" && o.mastery < 0.02);
const visKid = (k) => k.all.some(fo);

/* ---------------- Brett aufbauen ---------------- */
const board = $("#board"), camEl = $("#cam");
board.innerHTML = `
  <div class="slab s3"></div><div class="slab s2"></div><div class="slab s1"></div>
  <div class="floor"></div>
  <div class="sqs"></div><div class="coords"></div>
  <svg id="arrows" viewBox="0 0 800 800" xmlns="${NS}"><defs></defs><g id="agrp"></g></svg>
  <div class="scanl"><i class="sweep"></i></div>
  <div class="fx"></div><div class="pcs"></div>`;
const sqsEl = $(".sqs", board), coordsEl = $(".coords", board), fxEl = $(".fx", board), pcsEl = $(".pcs", board);
const defs = $("defs", board), agrp = $("#agrp");
const sqEls = {};
for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
  const name = FILES[f] + (8 - r), e = document.createElement("div");
  e.className = "sq " + ((f + r) % 2 ? "d" : "l");
  e.dataset.sq = name;
  e.style.setProperty("--ang", ((D.hash(name) % 360)));
  e.style.setProperty("--vn", (D.hash(name + "v") % 100) / 100);
  e.innerHTML = '<i class="due"></i>';
  sqsEl.appendChild(e); sqEls[name] = e;
}
const cl = [];
for (let i = 0; i < 8; i++) { const a = document.createElement("span"), b = document.createElement("span"); a.className = "cl cf"; b.className = "cl cr"; coordsEl.append(a, b); cl.push([a, b]); }

const xy = (sq) => { const f = sq.charCodeAt(0) - 97, r = 8 - +sq[1]; return flip ? [7 - f, 7 - r] : [f, r]; };
const cxy = (sq) => { const [x, y] = xy(sq); return [x * 100 + 50, y * 100 + 50]; };
function layoutSquares() {
  for (const n in sqEls) { const [x, y] = xy(n); sqEls[n].style.left = x * 12.5 + "%"; sqEls[n].style.top = y * 12.5 + "%"; }
  for (let i = 0; i < 8; i++) {
    const fi = flip ? 7 - i : i, ri = flip ? i : 7 - i; // Datei links→rechts, Reihe oben→unten
    cl[i][0].textContent = FILES[fi]; cl[i][0].style.left = i * 12.5 + 6.25 + "%";
    cl[i][1].textContent = flip ? i + 1 : 8 - i; cl[i][1].style.top = i * 12.5 + 6.25 + "%"; void ri;
  }
}

/* ---------------- Layout & Kamera ---------------- */
function readTheme() {
  cam.tilt0 = parseFloat(D.css("--tilt")) || 0; cam.par = parseFloat(D.css("--cam-par")); if (isNaN(cam.par)) cam.par = 1;
  layout(); wake();
}
function layout() {
  const W = innerWidth, H = innerHeight, mobile = W < 760;
  const railW = mobile ? 0 : W < 1200 ? 140 : 168, sideW = mobile ? 0 : W < 1200 ? 262 : 300;
  const topH = 58, botH = mobile ? Math.round(H * 0.36) + 96 : 138;
  const cw = W - railW - sideW - 24, ch = H - topH - botH;
  const t = cam.tilt0 * Math.PI / 180, PF = 2.8;
  const wf = 1.09 / (1 - 0.5 * Math.sin(t) / PF), hf = Math.cos(t) * 1.09 + 0.15;
  bs = Math.max(240, Math.min(cw / wf, ch / hf));
  const cx = railW + 12 + cw / 2, cy = topH + ch / 2 + bs * 0.03;
  board.style.setProperty("--bs", bs + "px");
  board.style.width = board.style.height = bs + "px";
  board.style.left = cx - bs / 2 + "px"; board.style.top = cy - bs / 2 + "px";
  camEl.style.perspective = bs * PF + "px";
  camEl.style.perspectiveOrigin = `${cx}px ${cy - bs * 0.1}px`;
  document.documentElement.style.setProperty("--bs", bs + "px");
  placeHolo();
}
function applyCam() {
  const t = cam.tilt.x, z = cam.rz.x;
  board.style.transform = `rotateX(${t.toFixed(3)}deg) rotateZ(${z.toFixed(3)}deg) scale(${cam.zoom.x.toFixed(4)})`;
  board.style.setProperty("--ti", t.toFixed(3)); board.style.setProperty("--ri", z.toFixed(3));
}

/* ---------------- Animationsschleife (Federn) ---------------- */
let raf = 0, last = 0;
const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
function spring(o, target, K, C, dt) {
  const a = (target - o.x) * K - o.v * C; o.v += a * dt; o.x += o.v * dt;
  if (Math.abs(o.v) < 0.003 && Math.abs(target - o.x) < 0.0015) { o.x = target; o.v = 0; return false; }
  return true;
}
function tick(ts) {
  const dt = last ? Math.min(0.033, (ts - last) / 1000) : 0.016; last = ts;
  let moving = false;
  const tT = cam.tilt0 + cam.boost * 18 - cam.my * 2.2 * cam.par;
  const zT = cam.mx * 3 * cam.par - cam.boost * 5, sT = 1 + cam.boost * 0.06;
  moving = spring(cam.tilt, tT, 80, 12, dt) | spring(cam.rz, zT, 80, 12, dt) | spring(cam.zoom, sT, 80, 12, dt) | moving;
  applyCam();
  const now = performance.now();
  for (const a of arrows.values()) {
    const live = a.want && now >= a.t0;
    const wT = a.wBase * (a.hot ? 1.45 : 1) + (a.hot ? 6 : 0);
    const oT = !a.want ? 0 : hov ? (a.hot ? 1 : 0.28) : pin ? (a.c.from === pin ? 0.95 : 0.2) : a.oBase;
    const s1 = spring(a.g, live ? 1 : 0, 150, 13, dt), s2 = spring(a.w, wT, 220, 18, dt), s3 = spring(a.o, oT, 120, 16, dt);
    if (s1 || s2 || s3 || !a.drawn || (!a.want && a.g.x > 0.001) || (a.want && now < a.t0)) { drawArrow(a); a.drawn = true; moving = true; }
    if (!a.want && a.g.x < 0.01) { a.remove(); arrows.delete(a.c.id); }
  }
  if (hov) placeHolo();
  raf = moving ? requestAnimationFrame(tick) : 0;
}

/* ---------------- Figuren ---------------- */
const dist = (a, b) => { const [x1, y1] = xy(a), [x2, y2] = xy(b); return Math.hypot(x1 - x2, y1 - y2); };
function place(o) { const [x, y] = xy(o.sq); o.el.style.transform = `translate3d(${x * 100}%,${y * 100}%,0)`; o.el.dataset.sq = o.sq; }
function spawn(w, i = 0, intro = false) {
  const el = document.createElement("div");
  el.className = "pc " + (w.color === "w" ? "pw" : "pb");
  el.innerHTML = `<div class="sh"></div><div class="bb"><div class="lift"><span class="g">${GL[w.type]}&#xFE0E;</span></div></div>`;
  const o = { el, type: w.type, color: w.color, sq: w.sq };
  el.style.transition = "none"; place(o); pcsEl.appendChild(el); void el.offsetWidth; el.style.transition = "";
  if (!RM) el.querySelector(".lift").animate([{ opacity: 0, transform: "translateY(-90%) scale(.5)" }, { opacity: 1, transform: "none" }],
    { duration: intro ? 800 : 420, delay: intro ? i * 22 : 0, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" });
  return o;
}
function vanish(o) {
  o.el.classList.add("gone"); o.el.style.pointerEvents = "none";
  const l = o.el.querySelector(".lift");
  if (RM) { o.el.remove(); return; }
  const an = l.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-40%) scale(.2)" }], { duration: 380, easing: "ease-in", fill: "forwards" });
  an.onfinish = () => o.el.remove();
}
function sync(fen, opts = {}) {
  const ch = new Chess(fen), want = [];
  ch.board().forEach((row, r) => row.forEach((p, f) => p && want.push({ sq: FILES[f] + (8 - r), type: p.type, color: p.color })));
  const old = pieces.slice(), keep = [], left = [];
  for (const w of want) {
    const i = old.findIndex((o) => o.sq === w.sq && o.type === w.type && o.color === w.color);
    if (i >= 0) keep.push(old.splice(i, 1)[0]); else left.push(w);
  }
  const pairs = [];
  for (const o of old) for (const w of left) if (o.type === w.type && o.color === w.color) pairs.push([dist(o.sq, w.sq), o, w]);
  pairs.sort((a, b) => a[0] - b[0]);
  const uo = new Set(), uw = new Set();
  for (const [, o, w] of pairs) {
    if (uo.has(o) || uw.has(w)) continue;
    uo.add(o); uw.add(w); o.sq = w.sq; place(o); keep.push(o); hop(o);
  }
  left.forEach((w, i) => { if (!uw.has(w)) keep.push(spawn(w, i, opts.intro)); });
  for (const o of old) if (!uo.has(o)) vanish(o);
  pieces = keep;
}
function hop(o) {
  if (RM) return;
  o.el.querySelector(".lift").animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-26%) scale(1.18)", offset: 0.42 }, { transform: "translateY(0) scale(1)" }],
    { duration: 520, easing: "cubic-bezier(.3,1.3,.5,1)" });
}
function burst(a, b, col, n = 18) {
  if (RM) return;
  const [x1, y1] = cxy(a), [x2, y2] = cxy(b);
  for (let i = 0; i < n; i++) {
    const t = Math.random(), e = document.createElement("i");
    e.className = "sp"; e.style.setProperty("--c", col);
    e.style.left = (x1 + (x2 - x1) * t) / 8 + "%"; e.style.top = (y1 + (y2 - y1) * t) / 8 + "%";
    fxEl.appendChild(e);
    const dx = (Math.random() - 0.5) * 70, dy = (Math.random() - 0.5) * 70, s = 0.5 + Math.random() * 1.1;
    e.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(${dx}%,${dy}%) scale(${s * 0.1})`, opacity: 0 }],
      { duration: 480 + Math.random() * 520, delay: t * 260, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" }).onfinish = () => e.remove();
  }
  const r = document.createElement("i"); r.className = "rip"; r.style.setProperty("--c", col);
  r.style.left = x2 / 8 + "%"; r.style.top = y2 / 8 + "%"; fxEl.appendChild(r);
  r.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0.95 }, { transform: "translate(-50%,-50%) scale(2.4)", opacity: 0 }], { duration: 760, delay: 180, easing: "ease-out", fill: "backwards" }).onfinish = () => r.remove();
}

/* ---------------- Farben ---------------- */
function winColor(c) {
  const mover = c.ply % 2 ? 1 : -1, sc = (c.pct.w - c.pct.b) * mover, t = clamp(0.5 + sc / 9, 0, 1);
  return t < 0.5 ? `color-mix(in srgb, var(--a3) ${(t * 200).toFixed(0)}%, var(--a5))` : `color-mix(in srgb, var(--a4) ${((t - 0.5) * 200).toFixed(0)}%, var(--a3))`;
}
function learnColor(c) { return c.mastery < 0.02 ? "var(--a6)" : `color-mix(in srgb, var(--a4) ${(c.mastery * 100).toFixed(0)}%, var(--a1))`; }
const colorOf = (c) => (cmode === "win" ? winColor(c) : learnColor(c));

/* ---------------- Pfeile ---------------- */
function mkArrow(c) {
  const id = "gr" + ++uid;
  const g = svgEl("g", { class: "ar" }), grad = svgEl("linearGradient", { id, gradientUnits: "userSpaceOnUse" });
  grad.innerHTML = '<stop offset="0" class="s0"/><stop offset="1" class="s1"/>';
  defs.appendChild(grad);
  const ring = svgEl("circle", { class: "ring" }), body = svgEl("path", { class: "body", fill: `url(#${id})` });
  const flow = svgEl("path", { class: "flow" }), lab = svgEl("g", { class: "lab" }), hit = svgEl("path", { class: "hit", "data-id": c.id });
  lab.innerHTML = "<rect/><text/>";
  g.append(ring, body, flow, lab, hit); agrp.appendChild(g);
  const a = { c, g: { x: 0, v: 0 }, w: { x: 4, v: 0 }, o: { x: 0, v: 0 }, el: g, grad, ring, body, flow, lab, hit, want: false, hot: false, t0: 0, wBase: 20, oBase: 0.8, drawn: false, rank: 0 };
  a.remove = () => { g.remove(); grad.remove(); };
  return a;
}
function drawArrow(a) {
  const [x1, y1] = cxy(a.c.from), [x2, y2] = cxy(a.c.to);
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const g = Math.max(0, a.g.x), len = Math.max(0, (L - 14) * g), w = Math.max(2, a.w.x);
  const hl = Math.min(len * 0.55, w * 0.9 + 24), hw = w * 0.72 + 15;
  const ex = x1 + ux * len, ey = y1 + uy * len, bx = ex - ux * hl, by = ey - uy * hl, ws = w * 0.3;
  const f = (n) => n.toFixed(1);
  a.body.setAttribute("d", `M${f(x1 + nx * ws)} ${f(y1 + ny * ws)}L${f(bx + nx * w / 2)} ${f(by + ny * w / 2)}L${f(bx + nx * hw)} ${f(by + ny * hw)}L${f(ex)} ${f(ey)}L${f(bx - nx * hw)} ${f(by - ny * hw)}L${f(bx - nx * w / 2)} ${f(by - ny * w / 2)}L${f(x1 - nx * ws)} ${f(y1 - ny * ws)}Z`);
  a.hit.setAttribute("d", `M${f(x1)} ${f(y1)}L${f(ex)} ${f(ey)}`); a.hit.style.strokeWidth = Math.max(w + 20, 54);
  a.hit.style.pointerEvents = a.want && g > 0.5 ? "stroke" : "none";
  a.flow.setAttribute("d", `M${f(x1 + ux * 26)} ${f(y1 + uy * 26)}L${f(bx)} ${f(by)}`); a.flow.style.strokeWidth = Math.max(3, w * 0.2);
  a.flow.style.opacity = a.flowOn ? Math.min(1, g) : 0;
  a.grad.setAttribute("x1", f(x1)); a.grad.setAttribute("y1", f(y1)); a.grad.setAttribute("x2", f(ex)); a.grad.setAttribute("y2", f(ey));
  a.ring.setAttribute("cx", f(x1)); a.ring.setAttribute("cy", f(y1)); a.ring.setAttribute("r", f(34 + w * 0.12)); a.ring.style.opacity = clamp(a.o.x, 0, 1) * clamp(g * 2, 0, 0.8);
  a.el.style.opacity = clamp(a.o.x, 0, 1);
  const showLab = a.want && (a.rank < 8 || a.hot);
  const lw = 22 + a.c.san.length * 16;
  const lx = clamp(x2 + 26, 14, 786 - lw), ly = clamp(y2 - 46, 14, 752);
  a.lab.style.display = showLab && g > 0.7 ? "" : "none";
  const rc = a.lab.firstChild, tx = a.lab.lastChild;
  rc.setAttribute("x", f(lx)); rc.setAttribute("y", f(ly)); rc.setAttribute("width", lw); rc.setAttribute("height", 34);
  tx.setAttribute("x", f(lx + lw / 2)); tx.setAttribute("y", f(ly + 24)); tx.textContent = a.c.san;
}

/* ---------------- Kandidaten, Heatmap ---------------- */
let legalCount = 0;
function refresh() {
  const kids = node.kids, total = kids.reduce((s, k) => s + k.games, 0) || 1;
  const ids = new Set(kids.map((k) => k.id)), now = performance.now();
  for (const a of arrows.values()) if (!ids.has(a.c.id)) a.want = false;
  let vi = 0;
  const maxG = Math.max(1, ...kids.map((k) => k.games));
  kids.forEach((k) => {
    const vis = !flying && visKid(k);
    let a = arrows.get(k.id);
    if (!a) { if (!vis) return; a = mkArrow(k); arrows.set(k.id, a); }
    const share = k.games / total, was = a.want;
    a.want = vis; a.c = k; a.hit.dataset.id = k.id;
    if (vis) { a.rank = vi; if (!was) a.t0 = now + 60 + vi * 55; vi++; }
    a.wBase = 10 + 52 * Math.sqrt(clamp(k.games / maxG, 0, 1)) * 0.9;
    a.oBase = 0.45 + 0.55 * Math.sqrt(clamp(k.games / maxG, 0, 1));
    a.flowOn = vis && a.rank < 6;
    const col = colorOf(k); a.el.style.color = col; a.grad.style.color = col;
    a.col = col; a.share = share;
  });
  // Heatmap
  const sums = {}, dues = {}, srcs = new Set();
  for (const a of arrows.values()) if (a.want) { sums[a.c.to] = (sums[a.c.to] || 0) + a.c.games; if (a.c.due) dues[a.c.to] = (dues[a.c.to] || 0) + a.c.due; srcs.add(a.c.from); }
  const mx = Math.max(1, ...Object.values(sums));
  const ch = new Chess(node.fen), legal = ch.moves({ verbose: true });
  const legalTo = new Set(legal.map((m) => m.to));
  legalCount = legal.length;
  for (const n in sqEls) {
    const e = sqEls[n], s = sums[n];
    e.classList.toggle("cand", !!s); e.classList.toggle("legal", !s && node.ply === 0 && legalTo.has(n));
    e.style.setProperty("--hp", s ? Math.round(18 + 62 * Math.sqrt(s / mx)) + "%" : "0%");
    e.classList.toggle("hasdue", !!dues[n]);
  }
  for (const p of pieces) p.el.classList.toggle("src", srcs.has(p.sq));
  const inRep = new Set(kids.map((k) => k.from + k.to));
  void inRep;
  renderCandlist();
  wake();
}
function renderCandlist() {
  const el = $("#candlist"); el.innerHTML = "";
  [...arrows.values()].filter((a) => a.want).sort((a, b) => b.c.games - a.c.games).forEach((a) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = `${D.moveLabel(a.c)} · ${D.fmt(a.c.games)} Partien`;
    b.onfocus = () => setHover(a.c); b.onblur = () => setHover(null); b.onclick = () => playKid(a.c);
    el.appendChild(b);
  });
}
const visCands = () => [...arrows.values()].filter((a) => a.want && a.g.x > 0.4 && (!pin || a.c.from === pin)).map((a) => a.c);
const bestTo = (sq) => visCands().filter((c) => c.to === sq).sort((a, b) => b.games - a.games)[0] || null;
const bestFrom = (sq) => visCands().filter((c) => c.from === sq).sort((a, b) => b.games - a.games)[0] || null;

/* ---------------- Hover & Hologramm-Kachel ---------------- */
const holo = $("#holo"); let ghost = null;
function setHover(c) {
  if (hov === c) return;
  hov = c;
  for (const a of arrows.values()) a.hot = !!c && a.c === c;
  for (const n in sqEls) sqEls[n].classList.toggle("hov", !!c && n === c.to);
  if (ghost) { ghost.remove(); ghost = null; }
  if (c) {
    const p = pieces.find((q) => q.sq === c.from);
    if (p) {
      ghost = document.createElement("div"); ghost.className = "pc ghost " + (p.color === "w" ? "pw" : "pb");
      ghost.innerHTML = `<div class="bb"><div class="lift"><span class="g">${GL[p.type]}&#xFE0E;</span></div></div>`;
      const [x, y] = xy(c.to); ghost.style.transform = `translate3d(${x * 100}%,${y * 100}%,0)`; pcsEl.appendChild(ghost);
    }
    renderHolo(c);
  } else holo.classList.remove("on");
  wake();
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function wdb(p) { return `<div class="wdb"><i class="w" style="flex:${p.w}"></i><i class="d" style="flex:${p.d}"></i><i class="b" style="flex:${p.b}"></i></div><div class="wdn"><span>W ${p.w}</span><span>R ${p.d}</span><span>S ${p.b}</span></div>`; }
function renderHolo(c) {
  const total = node.kids.reduce((s, k) => s + k.games, 0) || 1;
  const top = [...c.all].sort((a, b) => b.games - a.games), shown = top.slice(0, 3);
  holo.innerHTML = `<div class="hd"><b>${esc(D.moveLabel(c))}</b><span>${D.fmt(c.games)} Partien · ${Math.round(c.games / total * 100)}%</span></div>` + wdb(c.pct) +
    `<div class="ops"><em>Dahinter · ${c.all.length}</em>${shown.map((o) => `<div><span>${esc(o.name)}</span><small>${o.eco}</small></div>`).join("")}${top.length > 3 ? `<div class="more">+ ${top.length - 3} weitere</div>` : ""}</div>` +
    `<div class="ft"><span>Lernstand ${Math.round(c.mastery * 100)}%</span>${c.due ? `<span class="dd">${c.due} fällig</span>` : "<span>nichts fällig</span>"}<span class="go">Klick: spielen</span></div>`;
  holo.classList.remove("on"); void holo.offsetWidth; holo.classList.add("on"); placeHolo();
}
function placeHolo() {
  if (!hov || !holo.classList.contains("on")) return;
  const r = sqEls[hov.to].getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const hw = holo.offsetWidth || 300, hh = holo.offsetHeight || 190;
  let x = r.left + r.width / 2 + 26, y = r.top - hh - 6;
  if (x + hw > W - 12) x = r.left + r.width / 2 - hw - 26;
  if (y < 64) y = Math.min(H - hh - 14, r.top + r.height + 8);
  holo.style.transform = `translate(${clamp(x, 8, W - hw - 8).toFixed(0)}px,${y.toFixed(0)}px)`;
  holo.style.setProperty("--cx", (r.left + r.width / 2 - clamp(x, 8, W - hw - 8)).toFixed(0) + "px");
}

/* ---------------- Interaktion auf dem Brett ---------------- */
function targetOf(e) {
  const t = e.target.closest?.(".hit,.g,.sq"); if (!t) return null;
  if (t.classList.contains("hit")) return arrows.get(t.dataset.id)?.c || null;
  if (t.classList.contains("g")) { const pc = t.closest(".pc"); return pc && pc.classList.contains("src") ? bestFrom(pc.dataset.sq) : null; }
  return bestTo(t.dataset.sq);
}
board.addEventListener("pointerover", (e) => { if (flying) return; setHover(targetOf(e)); });
board.addEventListener("pointerleave", () => setHover(null));
board.addEventListener("click", (e) => {
  if (flying) return;
  const t = e.target.closest(".hit,.g,.sq"); if (!t) return;
  if (t.classList.contains("hit")) { const c = arrows.get(t.dataset.id)?.c; if (c) playKid(c); return; }
  if (t.classList.contains("g")) {
    const pc = t.closest(".pc"); if (!pc || !pc.classList.contains("src")) return;
    const cs = visCands().filter((c) => c.from === pc.dataset.sq);
    if (cs.length === 1) playKid(cs[0]); else { pin = pin === pc.dataset.sq ? null : pc.dataset.sq; wake(); toast(pin ? "Figur fixiert: wähle ein Ziel" : "Fixierung gelöst"); }
    return;
  }
  const c = bestTo(t.dataset.sq);
  if (c) { playKid(c); return; }
  if (pin) { pin = null; wake(); return; }
  offTheory(t.dataset.sq);
});
function offTheory(sq) {
  const ch = new Chess(node.fen), ms = ch.moves({ verbose: true }).filter((m) => m.to === sq);
  const e = sqEls[sq]; e.classList.remove("bad"); void e.offsetWidth; e.classList.add("bad");
  setTimeout(() => e.classList.remove("bad"), 700);
  if (!RM) board.animate([{ translate: "0 0" }, { translate: "-6px 0" }, { translate: "5px 0" }, { translate: "-3px 0" }, { translate: "0 0" }], { duration: 320 });
  toast(ms.length ? `Außerhalb der Theorie: ${ms[0].san} ist nicht im Repertoire` : "Außerhalb der Theorie: kein Zug auf dieses Feld", "bad");
}

/* ---------------- Zug spielen / Navigation ---------------- */
function rebuildChain() { chain = [root]; for (const s of path) chain.push(chain[chain.length - 1].kids.find((k) => k.san === s)); }
function setCur(i, o = {}) {
  cur = clamp(i, 0, path.length); node = chain[cur]; pin = null;
  setHover(null);
  sync(node.fen, o);
  if (o.trail) { burst(o.trail[0], o.trail[1], o.col || "var(--a1)"); if (!RM) cam.tilt.v -= 30; }
  refresh(); renderAll();
}
function playKid(c) {
  if (!node.kids.includes(c)) return;
  if (path[cur] !== c.san) { path = path.slice(0, cur).concat(c.san); rebuildChain(); }
  setCur(cur + 1, { trail: [c.from, c.to], col: colorOf(c) });
}
function back() { if (flying) { cancelFlight(); return; } if (cur > 0) setCur(cur - 1); else toast("Ausgangsstellung erreicht"); }
async function flyTo(sans, o = {}) {
  const my = ++token; closeSearch();
  let k = 0; if (!o.replay) while (k < sans.length && k < cur && path[k] === sans[k]) k++;
  flying = true; cam.boost = 1; setHover(null); refresh(); wake();
  document.documentElement.style.setProperty("--glide", ".26s");
  if (k < cur || o.replay) { await sleep(260); if (my !== token) return; setCur(k); await sleep(300); }
  for (let i = k; i < sans.length; i++) {
    if (my !== token) return;
    const kid = node.kids.find((x) => x.san === sans[i]); if (!kid) break;
    await sleep(i === k ? 160 : 290); if (my !== token) return;
    if (path[cur] !== kid.san) { path = path.slice(0, cur).concat(kid.san); rebuildChain(); }
    setCur(cur + 1, { trail: [kid.from, kid.to], col: colorOf(kid) });
  }
  await sleep(420); if (my !== token) return;
  endFlight();
}
function endFlight() { flying = false; cam.boost = 0; document.documentElement.style.removeProperty("--glide"); refresh(); wake(); }
function cancelFlight() { token++; endFlight(); }
document.addEventListener("pointerdown", () => { if (flying) cancelFlight(); }, true);

/* ---------------- Oberfläche rechts/links/oben ---------------- */
function ring(m, big) {
  const R = 13, C = 2 * Math.PI * R, col = m < 0.02 ? "var(--faint)" : `color-mix(in srgb, var(--a4) ${(m * 100).toFixed(0)}%, var(--a1))`;
  return `<svg class="rg${big ? " big" : ""}" viewBox="0 0 34 34"><circle cx="17" cy="17" r="${R}" class="bg"/><circle cx="17" cy="17" r="${R}" class="fg" style="stroke:${col}" stroke-dasharray="${(C * m).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 17 17)"/><text x="17" y="20.5">${m < 0.02 ? "neu" : Math.round(m * 100)}</text></svg>`;
}
function opRow(o) {
  return `<button class="op" type="button" data-o="${o.id}">${ring(o.mastery)}<span class="nm">${esc(o.name)}</span><span class="eco">${o.eco}${o.side === "white" ? " · W" : " · S"}</span>${o.due ? `<span class="dueb" title="${o.due} fällig">${o.due}</span>` : ""}<span class="gb"><i style="width:${Math.max(4, Math.min(100, Math.sqrt(o.games / 90000) * 100)).toFixed(0)}%"></i></span></button>`;
}
function renderSide() {
  const reached = chain.slice(0, cur + 1).flatMap((n) => n.here).reverse();
  const p = reached[0], rest = reached.slice(1);
  let h;
  if (p) {
    const nodeP = chain[p.ply];
    h = `<div class="cur"><div class="meta">${p.eco} · ${p.side === "white" ? "Weiß" : "Schwarz"} · ${p.lines} Linien</div><h2>${esc(p.name)}</h2>
      <div class="kp">${ring(p.mastery, true)}<div><b>${D.fmt(p.games)}</b> Partien<br><span class="${p.due ? "dd" : "dim"}">${p.due ? p.due + " fällig" : "nichts fällig"}</span></div></div>${wdb({ w: p.white, d: p.draw, b: p.black })}
      <div class="acts"><button class="btn pri" data-a="train" type="button">Üben</button><button class="btn" data-a="rep" type="button">Wiederholen${p.due ? `<em>${p.due}</em>` : ""}</button><button class="btn" data-a="view" type="button">Ansehen</button></div></div>`;
    void nodeP;
    if (rest.length) h += `<div class="sub">Auf dem Weg erreicht</div>` + rest.map(opRow).join("");
  } else if (cur === 0) {
    h = `<div class="cur none"><div class="meta">Ausgangsstellung</div><h2>${D.OPENINGS.length} Openings</h2><p>Wähle einen leuchtenden Pfeil. Das Brett führt dich in die Eröffnung.</p></div>`;
  } else {
    const dmin = Math.min(...node.all.map((o) => o.ply)) - node.ply;
    h = `<div class="cur none"><div class="meta">Unterwegs</div><h2>${esc(D.pgn(path.slice(0, cur)))}</h2><p>${node.all.length ? `Nächstes Opening in ${dmin} Zug${dmin === 1 ? "" : "en"}.` : "Außerhalb der Theorie."}</p></div>`;
  }
  $("#sideTop").innerHTML = h;
  const here = new Set(reached.map((o) => o.id));
  const list = node.all.filter((o) => !here.has(o.id) && fo(o)).sort((a, b) => b.games - a.games);
  $("#sideList").innerHTML = `<div class="sub">Dahinter · ${list.length} Opening${list.length === 1 ? "" : "s"}</div>` +
    (list.length ? list.slice(0, 70).map(opRow).join("") : `<div class="empty">${node.kids.length ? "Nichts im Filter." : "Ende der Theorie."}</div>`);
  $("#sideList").scrollTop = 0;
}
function renderTop() {
  const total = node.kids.reduce((s, k) => s + k.games, 0);
  const turn = new Chess(node.fen).turn() === "w" ? "Weiß" : "Schwarz";
  const inRep = new Set(node.kids.map((k) => k.uci)).size;
  $("#stat").innerHTML = `<span class="turn"><i class="dot ${turn === "Weiß" ? "w" : "b"}"></i>${turn} am Zug</span>` +
    `<span class="mono">${node.games ? D.fmt(node.games) + " Partien" : "–"}</span>` +
    `<span class="mono"><b>${inRep}</b> von ${legalCount} Zügen im Repertoire</span>` + (node.ply ? "" : "");
}
function renderTimeline() {
  const li = [`<li><button type="button" data-i="0" class="${cur === 0 ? "on" : ""}"><span class="mk"></span><b>Start</b></button></li>`];
  path.forEach((s, i) => {
    const n = chain[i + 1], mv = i % 2 ? `${Math.ceil((i + 1) / 2)}…` : `${i / 2 + 1}.`;
    const name = n.here[0]?.name, share = n.parent.kids.reduce((a, k) => a + k.games, 0) || 1;
    li.push(`<li><button type="button" data-i="${i + 1}" class="${i + 1 === cur ? "on" : ""}${i + 1 > cur ? " fut" : ""}"><span class="mk ${i % 2 ? "b" : "w"}"></span><span class="n">${mv}</span><b>${esc(s)}</b><span class="sh" style="width:${Math.round(n.games / share * 100)}%"></span>${name ? `<small>${esc(name)}</small>` : ""}</button></li>`);
  });
  const tl = $("#tl"); tl.innerHTML = li.join("");
  tl.querySelector("button.on")?.scrollIntoView({ block: "nearest" });
}
function renderBar() {
  document.querySelectorAll("#bar [data-f]").forEach((b) => {
    const f = b.dataset.f; b.classList.toggle("on", f === filter);
    let em = b.querySelector("em"); if (!em) { em = document.createElement("em"); b.insertBefore(em, b.querySelector("kbd")); }
    em.textContent = node.all.filter((o) => foK(f, o)).length;
  });
  document.querySelectorAll("#bar [data-c]").forEach((b) => b.classList.toggle("on", b.dataset.c === cmode));
  $("#legend").innerHTML = (cmode === "win"
    ? `<i class="sw win"></i><span>rot → grün: Gewinnquote des Ziehenden</span>`
    : `<i class="sw learn"></i><span>violett = neu, grün = gelernt</span>`) + `<span class="wd">Breite = Partien</span><span class="dd"><i class="rd"></i>fällig</span>`;
}
const renderAll = () => { renderTop(); renderTimeline(); renderSide(); renderBar(); };

/* ---------------- Toast ---------------- */
let tt = 0;
function toast(msg, kind = "") {
  const t = $("#toast"); t.textContent = msg; t.className = "on " + kind;
  clearTimeout(tt); tt = setTimeout(() => (t.className = ""), 2400);
}

/* ---------------- Suche ---------------- */
const sw = $("#search"), qi = $("#q"), resEl = $("#res"); let results = [], sel = 0;
function openSearch() { sw.hidden = false; qi.value = ""; renderRes(); setTimeout(() => qi.focus(), 20); }
function closeSearch() { sw.hidden = true; }
function renderRes() {
  const q = qi.value.trim();
  results = q ? D.search(q).slice(0, 9) : [...D.OPENINGS].sort((a, b) => b.games - a.games).slice(0, 8);
  sel = clamp(sel, 0, Math.max(0, results.length - 1));
  resEl.innerHTML = (q ? "" : '<li class="lbl">Beliebt</li>') + (results.length ? results.map((o, i) =>
    `<li><button type="button" class="r${i === sel ? " on" : ""}" data-i="${i}">${ring(o.mastery)}<span class="nm">${esc(o.name)}</span><span class="eco">${o.eco}</span><span class="pg">${esc(D.pgn(o.moves))}</span></button></li>`).join("") : '<li class="lbl">Kein Treffer</li>');
}
qi.addEventListener("input", () => { sel = 0; renderRes(); });
qi.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { sel = Math.min(results.length - 1, sel + 1); renderRes(); e.preventDefault(); }
  else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); renderRes(); e.preventDefault(); }
  else if (e.key === "Enter" && results[sel]) { flyTo(results[sel].moves); }
  else if (e.key === "Escape") { closeSearch(); e.stopPropagation(); }
});
resEl.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) flyTo(results[+b.dataset.i].moves); });
sw.addEventListener("pointerdown", (e) => { if (e.target === sw) closeSearch(); });
$("#searchBtn").onclick = openSearch;

/* ---------------- Verdrahtung ---------------- */
$("#tl").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b && !flying) setCur(+b.dataset.i); });
$("#brand").onclick = () => { if (flying) cancelFlight(); path = []; rebuildChain(); setCur(0); };
$("#brand").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#brand").click(); });
$("#side").addEventListener("click", (e) => {
  const op = e.target.closest(".op"); if (op) { flyTo(D.OPENINGS.find((o) => o.id === op.dataset.o).moves); return; }
  const b = e.target.closest("[data-a]"); if (!b) return;
  const p = chain.slice(0, cur + 1).flatMap((n) => n.here).pop(); if (!p) return;
  if (b.dataset.a === "view") flyTo(p.moves, { replay: true });
  else toast((b.dataset.a === "train" ? "Üben: " : "Wiederholen: ") + p.name + " (Prototyp)");
});
function setFilter(f) {
  filter = f; setFlip(f === "black");
  if (pin) pin = null; refresh(); renderBar(); renderSide();
  const n = visCands().length; if (!n && node.kids.length) toast("Keine Fortsetzung passt zum Filter");
}
function setFlip(b) { if (flip === b) return; flip = b; layoutSquares(); pieces.forEach(place); for (const a of arrows.values()) a.drawn = false; wake(); }
document.querySelectorAll("#bar [data-f]").forEach((b) => (b.onclick = () => setFilter(b.dataset.f)));
document.querySelectorAll("#bar [data-c]").forEach((b) => (b.onclick = () => { cmode = b.dataset.c; refresh(); renderBar(); }));
window.addEventListener("pointermove", (e) => { cam.mx = e.clientX / innerWidth - 0.5; cam.my = e.clientY / innerHeight - 0.5; if (cam.par) wake(); }, { passive: true });
window.addEventListener("resize", () => { layout(); wake(); });
window.addEventListener("labtheme", () => { setTimeout(readTheme, 30); refresh(); });
window.addEventListener("keydown", (e) => {
  const tg = e.target && e.target.tagName;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); sw.hidden ? openSearch() : closeSearch(); return; }
  if (tg === "INPUT" || tg === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openSearch(); }
  else if (e.key === "Backspace") { e.preventDefault(); back(); }
  else if ("12345".includes(e.key) && e.key.length === 1) setFilter(["all", "white", "black", "due", "new"][+e.key - 1]);
});

/* ---------------- Start ---------------- */
layoutSquares();
readTheme();
cam.tilt.x = cam.tilt0 + (RM ? 0 : 26); cam.zoom.x = RM ? 1 : 0.92; applyCam();
setCur(0, { intro: true });
const params = new URLSearchParams(location.search);
if (params.get("play")) { // Testhilfe: ?play=Italian
  const o = D.search(params.get("play"))[0]; if (o) setTimeout(() => flyTo(o.moves), 600);
}
if (params.get("hover")) setTimeout(() => { const c = visCands()[+params.get("hover") - 1 || 0]; if (c) setHover(c); }, 1500);
if (params.get("search")) setTimeout(() => { openSearch(); qi.value = params.get("search"); renderRes(); }, 600);

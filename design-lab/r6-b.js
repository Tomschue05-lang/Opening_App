/* R6-B Sequenzer: Openings entdecken wie ein Step-Sequenzer (TR-808 / Push). */
import * as D from "./shared/data.js";
import { Board } from "./shared/board.js";

const $ = (s, r = document) => r.querySelector(s);
const root = D.buildTree();
const ROWS = 8, STEPS = 16;
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------- Familien (Mixer-Spuren) ---------- */
const FAMS = [
  { name: "Offene Spiele", short: "OFFEN" }, { name: "Sizilianisch", short: "SIZIL" }, { name: "Halboffen", short: "HALB" },
  { name: "Damenbauer", short: "DAME" }, { name: "Indisch", short: "INDI" }, { name: "Flanke", short: "FLNK" },
];
function famOf(o) {
  const [a, b] = o.moves;
  if (a === "e4") return b === "e5" ? 0 : b === "c5" ? 1 : 2;
  if (a === "d4") return b === "Nf6" || b === "f5" ? 4 : 3;
  return 5;
}
FAMS.forEach((f, i) => { f.ops = D.OPENINGS.filter((o) => famOf(o) === i); f.m = f.ops.reduce((s, o) => s + o.mastery, 0) / f.ops.length; });
const fcache = new Map();
function nodeFam(n) {
  if (fcache.has(n)) return fcache.get(n);
  const g = [0, 0, 0, 0, 0, 0]; n.all.forEach((o) => (g[famOf(o)] += o.games));
  let b = 0; g.forEach((v, i) => { if (v > g[b]) b = i; });
  fcache.set(n, b); return b;
}

/* ---------- Zustand ---------- */
const S = {
  line: [], cursor: 1, row: 0, depth: 16, bpm: 110, vol: 0.7, sound: true, loop: true, filter: "all",
  mute: new Set(), solo: new Set(), gain: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8], bank: 0, hist: [], view: 1,
};
const FILTERS = [["all", "Alle"], ["white", "Weiß"], ["black", "Schwarz"], ["due", "Fällig"], ["new", "Neu"]];
const famOK = (f) => (S.solo.size ? S.solo.has(f) : !S.mute.has(f));
const filtOK = (o) => S.filter === "all" || (S.filter === "white" && o.side === "white") || (S.filter === "black" && o.side === "black") || (S.filter === "due" && o.due > 0) || (S.filter === "new" && o.mastery === 0);
const okOpening = (o) => famOK(famOf(o)) && filtOK(o);
const okNode = (n) => n.all.some(okOpening);
const BANKLIST = D.OPENINGS.slice().sort((a, b) => b.games - a.games);
const byName = (n) => D.OPENINGS.find((o) => o.name === n);
const famVar = (f) => `var(--f${f})`;

function nodesOf(o) { let n = root; return o.moves.map((s) => (n = n.kids.find((k) => k.san === s))); }
function lineOpening() {
  for (let i = S.line.length - 1; i >= 0; i--) { const n = S.line[i]; if (n.here.length) return n.here.slice().sort((a, b) => b.games - a.games)[0]; }
  return null;
}
const parentOf = (i) => (i === 1 ? root : S.line[i - 2]);
function columnOptions(i) {
  const par = parentOf(i); if (!par) return null;
  const arr = par.kids.slice(0, ROWS), ch = S.line[i - 1];
  if (ch && !arr.includes(ch)) arr[ROWS - 1] = ch;
  return arr;
}
const plyLabel = (i) => (i % 2 ? Math.ceil(i / 2) + "." : Math.ceil(i / 2) + "…");

/* ---------- Audio ---------- */
let ac = null, mg = null, noiseBuf = null;
function ensureAudio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      mg = ac.createGain(); mg.gain.value = S.vol * 0.6;
      const comp = ac.createDynamicsCompressor(); mg.connect(comp); comp.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.12, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch { ac = null; }
  }
  if (ac && ac.state === "suspended") ac.resume();
}
const PENT = [0, 2, 4, 7, 9], VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 4 };
const pieceOf = (san) => (san[0] === "O" ? "K" : "NBRQK".includes(san[0]) ? san[0] : "P");
const pitchIdx = (to) => to.charCodeAt(0) - 97 + (+to[1] - 1);
const freqOf = (to) => { const i = pitchIdx(to); return 130.81 * Math.pow(2, (12 * Math.floor(i / 5) + PENT[i % 5]) / 12); };
const durOf = (san) => 0.09 + 0.045 * VAL[pieceOf(san)];
function env(g, t, peak, len) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); }
function tone(f, t, len, type, peak) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; env(g, t, peak, len); o.connect(g).connect(mg); o.start(t); o.stop(t + len + 0.05); }
function kick(t, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.14); env(g, t, 0.55 * v, 0.2); o.connect(g).connect(mg); o.start(t); o.stop(t + 0.25); }
function hat(t, v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = 7500; env(g, t, 0.16 * v, 0.06); s.connect(f).connect(g).connect(mg); s.start(t); }
function sound(n, vel = 0.8, fg = 1) {
  if (!ac || !S.sound) return;
  const t = ac.currentTime + 0.005, len = durOf(n.san);
  tone(freqOf(n.to), t, len, n.ply % 2 ? "triangle" : "sine", 0.22 * vel * fg);
  if (n.san.includes("x")) kick(t, vel * fg);
  if (/[+#]/.test(n.san)) hat(t + 0.02, vel * fg);
}
function dissonance() {
  if (!ac || !S.sound) return; const t = ac.currentTime + 0.02;
  [311.1, 329.6, 466.2].forEach((f) => tone(f, t, 0.55, "sine", 0.07));
}

/* ---------- LCD ---------- */
let msg = "", msgUntil = 0, hoverTxt = "";
const lcdMsg = (t, ms = 2000) => { msg = t; msgUntil = performance.now() + ms; renderMsg(); setTimeout(renderMsg, ms + 30); };
function renderMsg() {
  const el = $("#lcd-msg");
  if (hoverTxt) { el.textContent = hoverTxt; return; }
  if (performance.now() < msgUntil) { el.textContent = msg; return; }
  const k = P.on || P.pos > 0 ? S.view : S.cursor, n = S.line[k - 1];
  el.textContent = n ? `${plyLabel(k)}${n.san.toUpperCase()}  ${D.pgn(S.line.slice(0, k).map((x) => x.san))}` : "LEERE SPUR · PAD DRÜCKEN";
}
function renderLcd() {
  const o = lineOpening(), leaf = S.line[S.line.length - 1];
  const f = leaf ? nodeFam(leaf) : 0;
  $("#lcd-name").textContent = o ? o.name : leaf ? FAMS[f].name + " · frei" : "—";
  $("#lcd-eco").textContent = o ? o.eco : "---";
  $("#lcd-bpm").textContent = S.bpm;
  const m = o ? o.mastery : leaf ? leaf.mastery : 0;
  $("#lcd-m").textContent = Math.round(m * 100);
  $("#lcd-g").textContent = D.fmt(o ? o.games : leaf ? leaf.games : 0);
  $("#lcd-s").textContent = S.view; $("#lcd-n").textContent = Math.min(S.line.length || 1, S.depth);
  const due = o ? o.due : leaf ? leaf.due : 0;
  const d = $("#lcd-due"); d.hidden = !due; d.textContent = due ? `FÄLLIG ×${due}` : "FÄLLIG";
  $("#lcd-meter").querySelectorAll("i").forEach((e, i) => e.classList.toggle("on", i < Math.round(m * 28)));
  renderMsg();
}

/* ---------- Regler (Knob, Fader) ---------- */
const arc = (r, a0, a1) => {
  const p = (a) => [32 + r * Math.sin((a * Math.PI) / 180), 32 - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
function mkKnob(host, { label, min, max, val, step = 1, fmt = (v) => v, on }) {
  host.innerHTML = `<svg viewBox="0 0 64 64"><defs><linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cf86"/><stop offset="1" stop-color="#7a6228"/></linearGradient></defs>
    <path class="kt" d="${arc(26, -135, 135)}"/><path class="ka"/><g class="kc"><circle class="kb" cx="32" cy="32" r="19"/><line class="kl" x1="32" y1="17" x2="32" y2="26"/></g></svg><span class="kn">${label}</span><output></output>`;
  host.tabIndex = 0; host.setAttribute("role", "slider"); host.setAttribute("aria-label", label); host.setAttribute("aria-valuemin", min); host.setAttribute("aria-valuemax", max);
  let raw = val;
  const set = (v, fire = true) => {
    raw = Math.min(max, Math.max(min, v)); const q = Math.round(raw / step) * step, a = -135 + (270 * (q - min)) / (max - min);
    $(".kc", host).setAttribute("transform", `rotate(${a} 32 32)`); $(".ka", host).setAttribute("d", a > -134 ? arc(26, -135, a) : "");
    $("output", host).textContent = fmt(q); host.setAttribute("aria-valuenow", q); if (fire) on(q);
  };
  host.addEventListener("pointerdown", (e) => {
    e.preventDefault(); host.focus(); host.setPointerCapture(e.pointerId); const y0 = e.clientY, v0 = raw;
    const mv = (m) => set(v0 + ((y0 - m.clientY) / 150) * (max - min));
    const up = () => { host.removeEventListener("pointermove", mv); host.removeEventListener("pointerup", up); };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerup", up);
  });
  host.addEventListener("wheel", (e) => { e.preventDefault(); set(raw + (e.deltaY < 0 ? 1 : -1) * step * Math.max(1, (max - min) / 60)); }, { passive: false });
  host.addEventListener("keydown", (e) => {
    const k = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
    if (k) { e.preventDefault(); e.stopPropagation(); set(raw + k); } else if (e.key === "Home") { e.stopPropagation(); set(min); } else if (e.key === "End") { e.stopPropagation(); set(max); }
  });
  set(val, false); return { set };
}
function mkFader(host, { val, on, label }) {
  host.innerHTML = `<span class="fcap"></span>`; host.tabIndex = 0; host.setAttribute("role", "slider"); host.setAttribute("aria-label", label);
  host.setAttribute("aria-valuemin", 0); host.setAttribute("aria-valuemax", 100);
  const set = (v) => { v = Math.min(1, Math.max(0, v)); host.style.setProperty("--v", v); host.setAttribute("aria-valuenow", Math.round(v * 100)); on(v); };
  const at = (e) => { const r = host.getBoundingClientRect(); return 1 - (e.clientY - r.top - 8) / (r.height - 16); };
  host.addEventListener("pointerdown", (e) => { e.preventDefault(); host.focus(); host.setPointerCapture(e.pointerId); set(at(e));
    const mv = (m) => set(at(m)); const up = () => { host.removeEventListener("pointermove", mv); host.removeEventListener("pointerup", up); };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerup", up); });
  host.addEventListener("keydown", (e) => { const k = { ArrowUp: 0.05, ArrowDown: -0.05 }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); set(+host.style.getPropertyValue("--v") + k); } });
  host.style.setProperty("--v", val);
}

/* ---------- Sequenzer-Raster ---------- */
const grid = $("#grid");
function renderGrid(from = 99) {
  const cols = []; for (let i = 1; i <= STEPS; i++) cols.push(columnOptions(i));
  let h = `<span class="corner"></span>`;
  for (let i = 1; i <= STEPS; i++) {
    const g1 = Math.floor((i - 1) / 4) % 2 === 0, par = parentOf(i), over = par && par.kids.length > ROWS ? par.kids.length - ROWS : 0;
    h += `<button class="sh${g1 ? " g1" : ""}${i === S.cursor && !P.on ? " now" : ""}${i > S.depth ? " off" : ""}" data-i="${i}" aria-label="Schritt ${i}"><span>${i}</span><em>${plyLabel(i)}</em><i class="led"></i>${over && i - 1 <= S.line.length ? `<span class="more" title="${over} weitere Optionen rechts im Panel">+${over}</span>` : ""}</button>`;
  }
  for (let r = 0; r < ROWS; r++) {
    h += `<button class="rl${r === S.row ? " cur" : ""}" data-r="${r}" aria-label="Spur ${r + 1}">T${r + 1}</button>`;
    for (let i = 1; i <= STEPS; i++) {
      const opts = cols[i - 1];
      if (!opts || i - 1 > S.line.length) { h += `<span class="void"></span>`; continue; }
      const n = opts[r]; if (!n) { h += `<span class="slot0"></span>`; continue; }
      const par = parentOf(i), mx = par.kids[0].games, on = S.line[i - 1] === n, f = nodeFam(n);
      const fresh = i >= from, delay = REDUCED ? 0 : (i - from) * 48 + r * 5;
      h += `<button class="cell${on ? " on" : ""}${okNode(n) ? "" : " dis"}${i > S.depth ? " off" : ""}${i === S.cursor && r === S.row ? " curs" : ""}${fresh && on ? " fresh" : ""}" data-i="${i}" data-r="${r}"` +
        ` style="--c:${famVar(f)};--lum:${(0.25 + 0.75 * Math.sqrt(n.games / mx)).toFixed(2)};--m:${Math.round(n.mastery * 100)};${fresh && on ? `animation-delay:${delay}ms` : ""}"` +
        ` aria-label="Schritt ${i}, ${plyLabel(i)}${esc(n.san)}, ${FAMS[f].name}, Lernstand ${Math.round(n.mastery * 100)} Prozent${n.due ? ", fällig" : ""}" aria-pressed="${on}">` +
        `<span class="pad"><b>${esc(n.san)}</b></span>${n.due ? `<i class="due"></i>` : ""}</button>`;
    }
  }
  grid.innerHTML = h;
}
function renderPgn() {
  $("#pgn").innerHTML = S.line.map((n, i) => `<button class="pc${i + 1 === S.view ? " now" : ""}${i + 1 > S.depth ? " off" : ""}" data-i="${i + 1}" style="--c:${famVar(nodeFam(n))}">${i % 2 ? "" : i / 2 + 1 + "."}${esc(n.san)}</button>`).join("") || `<span class="dim">leer</span>`;
  const leaf = S.line[S.line.length - 1] || root, p = leaf.pct;
  $("#wdl .w").style.width = p.w + "%"; $("#wdl .d").style.width = p.d + "%"; $("#wdl .b").style.width = p.b + "%";
  $("#wdl-w").textContent = "Weiß " + p.w + "%"; $("#wdl-d").textContent = "Remis " + p.d + "%"; $("#wdl-b").textContent = "Schwarz " + p.b + "%";
}
function renderOpts() {
  const i = S.cursor, par = parentOf(i); $("#o-step").textContent = `Schritt ${i} (${plyLabel(i)})`;
  if (!par || i - 1 > S.line.length) { $("#optl").innerHTML = `<span class="dim">Keine Optionen.</span>`; return; }
  const mx = par.kids[0] ? par.kids[0].games : 1, tot = par.kids.reduce((s, k) => s + k.games, 0) || 1;
  $("#optl").innerHTML = par.kids.map((n, r) => `<button class="opt${S.line[i - 1] === n ? " sel" : ""}${okNode(n) ? "" : " dis"}${r === S.row ? " cur" : ""}" data-r="${r}" style="--c:${famVar(nodeFam(n))}">` +
    `<span class="t">T${r + 1}</span><span class="s">${plyLabel(i)}${esc(n.san)}</span><span class="ob"><i style="width:${Math.round((n.games / mx) * 100)}%"></i></span><span class="p">${Math.round((n.games / tot) * 100)}%</span><i class="dd${n.due ? "" : " no"}"></i></button>`).join("");
  const sel = $(".opt.sel", $("#optl")); if (sel) sel.scrollIntoView({ block: "nearest" });
}
function renderBank() {
  const slots = BANKLIST.slice(S.bank * 16, S.bank * 16 + 16), cur = lineOpening();
  $("#bank-info").textContent = `${"ABCDE"[S.bank]} · ${S.bank * 16 + 1}–${Math.min(73, S.bank * 16 + 16)} von ${BANKLIST.length}`;
  const PADBELEG = "1234QWEUASDFZXCV";
  const mx = BANKLIST[0].games;
  $("#bpads").innerHTML = Array.from({ length: 16 }, (_, k) => {
    const o = slots[k]; if (!o) return `<span class="empty"></span>`;
    const f = famOf(o);
    return `<button class="cell bp${cur && cur.id === o.id ? " on" : ""}${okOpening(o) ? "" : " dis"}" data-s="${S.bank * 16 + k}" style="--c:${famVar(f)};--lum:${(0.3 + 0.7 * Math.pow(o.games / mx, 0.35)).toFixed(2)};--m:${Math.round(o.mastery * 100)}" aria-label="${esc(o.name)}, ${o.eco}, Taste ${PADBELEG[k]}">` +
      `<span class="pad"><small class="kb">${PADBELEG[k]}</small><b>${esc(o.name)}</b><small class="eco">${o.eco}</small></span>${o.due ? `<i class="due"></i>` : ""}</button>`;
  }).join("");
  $("#banks").innerHTML = [0, 1, 2, 3, 4].map((b) => `<button role="tab" aria-selected="${b === S.bank}" data-b="${b}" title="Bank ${"ABCDE"[b]}">${"ABCDE"[b]}${BANKLIST.slice(b * 16, b * 16 + 16).some((o) => o.due) ? "<i></i>" : ""}</button>`).join("");
}
function renderMixer() {
  $("#chs").querySelectorAll(".ch").forEach((c, f) => {
    c.classList.toggle("dimmed", !famOK(f)); $(".m", c).classList.toggle("on", S.mute.has(f)); $(".s", c).classList.toggle("on", S.solo.has(f));
  });
}
function vuSet(f, n, hot = false) { $("#chs").querySelectorAll(".ch")[f].querySelectorAll(".vu i").forEach((e, i) => { e.classList.toggle("on", i < n); e.classList.toggle("hot", hot && i >= n - 3 && i < n); }); }
function buildMixer() {
  $("#chs").innerHTML = FAMS.map((f, i) => `<div class="ch" style="--c:${famVar(i)}" title="${f.name} · ${f.ops.length} Openings"><div class="fv"><div class="vu">${"<i></i>".repeat(14)}</div><div class="fader" data-f="${i}"></div></div>` +
    `<div class="ms"><button class="m" data-f="${i}" aria-label="Mute ${f.name}">M</button><button class="s" data-f="${i}" aria-label="Solo ${f.name}">S</button></div><b class="nm">${f.short}</b><span class="pc">${Math.round(f.m * 100)}%</span></div>`).join("");
  $("#chs").querySelectorAll(".fader").forEach((el) => { const f = +el.dataset.f; mkFader(el, { val: S.gain[f], label: "Pegel " + FAMS[f].name, on: (v) => (S.gain[f] = v) }); });
  FAMS.forEach((f, i) => vuSet(i, Math.round(f.m * 14)));
}
function renderArr() {
  const cur = lineOpening();
  $("#arr-ruler").innerHTML = `<span>◂ ÄLTER</span><span>NEUER ▸</span>`;
  $("#clips").innerHTML = S.hist.length ? S.hist.map((o) => {
    const ns = nodesOf(o), f = famOf(o);
    return `<button class="clip${cur && cur.id === o.id ? " act" : ""}" data-id="${o.id}" style="--c:${famVar(f)};flex-grow:${o.ply}" aria-label="Clip ${esc(o.name)}"><b>${esc(o.name)}</b>` +
      `<span class="roll">${ns.map((n, i) => `<i class="${i % 2 ? "k" : ""}" style="height:${Math.round(((pitchIdx(n.to) + 1) / 15) * 100)}%"></i>`).join("")}</span><small>${o.eco} · ${o.ply} Schritte</small></button>`;
  }).join("") : `<span class="none">Noch keine Linien. Pad drücken oder Sample laden.</span>`;
}
function histPush(o) { if (!o) return; S.hist = S.hist.filter((x) => x.id !== o.id); S.hist.push(o); if (S.hist.length > 8) S.hist.shift(); }
function renderFilter() {
  const i = FILTERS.findIndex((x) => x[0] === S.filter);
  $("#sw5").style.setProperty("--i", i);
  $("#sw5").querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-checked", k === i));
  $("#f-count").textContent = `${D.OPENINGS.filter(okOpening).length}/${D.OPENINGS.length}`;
}

/* ---------- Brett ---------- */
const board = new Board($("#board"), { step: 150 });
function syncBoard(k) {
  S.view = k; $("#b-step").textContent = `Schritt ${k}`;
  board.setMoves(S.line.slice(0, k).map((n) => n.san), { animate: !P.on });
  const par = k === 0 ? root : S.line[k - 1], next = S.line[k];
  const arrows = (par ? par.kids : []).slice(0, 4).filter(okNode).map((n) => ({ from: n.from, to: n.to, color: famVar(nodeFam(n)), w: n === next ? 17 : 9, o: n === next ? 0.92 : 0.5 }));
  board.setArrows(arrows);
}

/* ---------- Zustandswechsel ---------- */
function autofill() {
  while (S.line.length < Math.min(STEPS, S.depth)) {
    const par = S.line.length ? S.line[S.line.length - 1] : root, k = par.kids.find(okNode);
    if (!k) break; S.line.push(k);
  }
}
function syncAll(from = 99) {
  renderGrid(from); renderPgn(); renderOpts(); renderBank(); renderArr(); renderLcd(); renderMixer(); renderFilter();
}
function selectPad(i, r, vel = 0.8) {
  const opts = columnOptions(i); if (!opts || i - 1 > S.line.length) return;
  const n = opts[r]; if (!n) return;
  if (!okNode(n)) { lcdMsg(`GESPERRT · ${FAMS[nodeFam(n)].name.toUpperCase()} / FILTER`, 1500); return; }
  stopPlay(true);
  S.line = S.line.slice(0, i - 1).concat([n]); if (i > S.depth) { S.depth = i; knobs.depth.set(i, false); }
  autofill(); S.cursor = i; S.row = r;
  sound(n, vel, S.gain[nodeFam(n)] / 0.8); histPush(lineOpening());
  syncAll(i); syncBoard(i);
}
function loadOpening(o, { play = false, vel = 0.85, push = true } = {}) {
  stopPlay(true); S.line = nodesOf(o); if (S.line.length > S.depth) { S.depth = S.line.length; knobs.depth.set(S.depth, false); }
  S.cursor = S.line.length; S.row = Math.max(0, (columnOptions(S.cursor) || []).indexOf(S.line[S.cursor - 1]));
  if (push) histPush(o);
  syncAll(1); syncBoard(S.cursor);
  if (play) startPlay(0, vel);
}
function setCursor(i) {
  i = Math.max(1, Math.min(Math.min(STEPS, S.line.length + 1), i)); S.cursor = i;
  const opts = columnOptions(i) || []; if (S.row >= opts.length) S.row = Math.max(0, opts.length - 1);
  if (P.on) return;
  P.pos = 0; P.last = -1; $("#ph").hidden = true;
  renderGrid(); renderOpts(); syncBoard(Math.min(i, S.line.length)); renderLcd();
}

/* ---------- Playhead ---------- */
const P = { on: false, pos: 0, last: -1, vel: 0.85, raf: 0, lt: 0, lit: -1 };
const stepMs = () => 60000 / S.bpm / 2;
const lineLen = () => Math.max(1, Math.min(S.line.length, S.depth));
function setPlayUI() { $("#b-play").classList.toggle("on", P.on); $("#b-play").setAttribute("aria-label", P.on ? "Pause (Leertaste)" : "Play (Leertaste)"); }
function startPlay(from = null, vel = null) {
  if (!S.line.length) { lcdMsg("KEINE LINIE ZUM SPIELEN"); return; }
  ensureAudio();
  if (from !== null) { P.pos = from; P.last = from - 1; } else if (P.pos >= lineLen()) { P.pos = 0; P.last = -1; }
  if (vel) P.vel = vel; P.on = true; P.lt = performance.now(); $("#ph").hidden = false; setPlayUI();
  grid.querySelectorAll(".sh.now").forEach((e) => e.classList.remove("now"));
  cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(tick);
}
function pausePlay() { P.on = false; setPlayUI(); cancelAnimationFrame(P.raf); }
function stopPlay(reset) {
  const was = P.on || P.pos > 0; P.on = false; cancelAnimationFrame(P.raf); setPlayUI();
  if (reset) { P.pos = 0; P.last = -1; $("#ph").hidden = true; litStep(-1); if (was) { grid.querySelectorAll(".sh").forEach((e) => e.classList.remove("lit")); } }
}
function litStep(k) { if (k === P.lit) return; P.lit = k; grid.querySelectorAll(".sh").forEach((e, i) => e.classList.toggle("lit", i === k)); }
function hitStep(k) {
  const n = S.line[k]; if (!n) return; const f = nodeFam(n);
  if (famOK(f)) sound(n, P.vel, S.gain[f] / 0.8);
  const c = grid.querySelector(`.cell.on[data-i="${k + 1}"]`); if (c) { c.classList.remove("pl"); void c.offsetWidth; c.classList.add("pl"); }
  const base = Math.round(FAMS[f].m * 14); vuSet(f, Math.min(14, base + 4), true); setTimeout(() => vuSet(f, base), 150);
  litStep(k); syncBoard(k + 1); renderLcd();
  const sc = $("#seq-scroll"); if (sc.scrollWidth > sc.clientWidth + 4) { const x = ((k + 1) / STEPS) * $("#gw").clientWidth; if (x < sc.scrollLeft + 90 || x > sc.scrollLeft + sc.clientWidth - 90) sc.scrollTo({ left: x - sc.clientWidth / 2, behavior: "smooth" }); }
}
function tick(now) {
  if (!P.on) return;
  P.pos += (now - P.lt) / stepMs(); P.lt = now;
  const L = lineLen();
  while (P.last < Math.floor(P.pos) && P.last < L - 1) { P.last++; hitStep(P.last); }
  if (P.pos >= L) {
    const o = lineOpening(); if (o && o.due) { dissonance(); lcdMsg(`FÄLLIG ×${o.due} · JETZT WIEDERHOLEN`, 2600); }
    if (S.loop) { P.pos = P.pos % L; P.last = -1; } else { P.pos = L; pausePlay(); P.pos = 0; P.last = -1; litStep(-1); $("#ph").hidden = true; setCursor(S.cursor); return; }
  }
  $("#gw").style.setProperty("--pos", Math.min(P.pos, L).toFixed(3));
  P.raf = requestAnimationFrame(tick);
}
const togglePlay = () => { ensureAudio(); P.on ? pausePlay() : startPlay(); };

/* ---------- Suche ---------- */
let sres = [], ssel = 0;
function openSearch() { $("#search").hidden = false; const i = $("#s-in"); i.value = ""; renderSearch(); i.focus(); }
function closeSearch() { $("#search").hidden = true; }
function renderSearch() {
  const q = $("#s-in").value; sres = (q.trim() ? D.search(q) : D.OPENINGS.filter((o) => o.due).sort((a, b) => b.due - a.due)).slice(0, 8); ssel = Math.min(ssel, Math.max(0, sres.length - 1));
  $("#s-res").innerHTML = sres.map((o, i) => `<button class="res${i === ssel ? " sel" : ""}" data-i="${i}" style="--c:${famVar(famOf(o))}" role="option"><div><b>${esc(o.name)}</b><small>${esc(D.pgn(o.moves))}</small></div><span>${o.eco} · ${o.side === "white" ? "Weiß" : "Schwarz"}</span><span>${o.due ? "fällig ×" + o.due : Math.round(o.mastery * 100) + "%"}</span></button>`).join("") || `<span class="dim">Kein Treffer.</span>`;
}
function pickSearch(i) { const o = sres[i]; if (!o) return; closeSearch(); ensureAudio(); loadOpening(o, { play: true }); lcdMsg("SAMPLE GELADEN · " + o.name.toUpperCase()); }

/* ---------- Ereignisse ---------- */
const knobs = {};
knobs.bpm = mkKnob($('[data-k="bpm"]'), { label: "TEMPO", min: 40, max: 240, val: S.bpm, on: (v) => { S.bpm = v; $("#lcd-bpm").textContent = v; } });
knobs.depth = mkKnob($('[data-k="depth"]'), { label: "TIEFE", min: 2, max: 16, val: S.depth, on: (v) => { S.depth = v; renderGrid(); renderPgn(); renderLcd(); } });
knobs.vol = mkKnob($('[data-k="vol"]'), { label: "LAUT", min: 0, max: 100, val: Math.round(S.vol * 100), on: (v) => { S.vol = v / 100; if (mg) mg.gain.setTargetAtTime(S.vol * 0.6, ac.currentTime, 0.02); } });
buildMixer();
$("#sw5").insertAdjacentHTML("beforeend", FILTERS.map(([k, l]) => `<button role="radio" aria-checked="false" data-f="${k}">${l}</button>`).join(""));

grid.addEventListener("click", (e) => {
  ensureAudio();
  const c = e.target.closest(".cell"), h = e.target.closest(".sh"), rl = e.target.closest(".rl");
  if (c) selectPad(+c.dataset.i, +c.dataset.r);
  else if (h) setCursor(+h.dataset.i);
  else if (rl) { S.row = +rl.dataset.r; renderGrid(); renderOpts(); }
});
grid.addEventListener("pointerover", (e) => {
  const c = e.target.closest(".cell"); if (!c) return;
  const i = +c.dataset.i, n = columnOptions(i)[+c.dataset.r], par = parentOf(i), tot = par.kids.reduce((s, k) => s + k.games, 0);
  hoverTxt = `${plyLabel(i)}${n.san.toUpperCase()}  ${Math.round((n.games / tot) * 100)}% · ${D.fmt(n.games)} PARTIEN · LERN ${Math.round(n.mastery * 100)}%${n.due ? " · FÄLLIG ×" + n.due : ""} · ${FAMS[nodeFam(n)].short}`; renderMsg();
});
grid.addEventListener("pointerout", (e) => { if (e.target.closest(".cell")) { hoverTxt = ""; renderMsg(); } });
$("#pgn").addEventListener("click", (e) => { const b = e.target.closest(".pc"); if (b) { setCursor(Math.min(+b.dataset.i + 1, STEPS)); syncBoard(+b.dataset.i); renderLcd(); } });
$("#optl").addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (b) { ensureAudio(); selectPad(S.cursor, +b.dataset.r); } });
$("#chs").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const f = +b.dataset.f, set = b.classList.contains("m") ? S.mute : S.solo;
  set.has(f) ? set.delete(f) : set.add(f); syncAll();
});
$("#banks").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { S.bank = +b.dataset.b; renderBank(); } });
function pressBank(btn, vel) {
  const o = BANKLIST[+btn.dataset.s]; if (!o) return; ensureAudio();
  if (!okOpening(o)) { lcdMsg("GESPERRT · FILTER / MUTE", 1400); return; }
  lcdMsg(`PAD ${btn.querySelector(".kb").textContent} · ANSCHLAG ${Math.round(vel * 127)}`, 1500);
  loadOpening(o, { play: true, vel });
}
$("#bpads").addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".cell"); if (!b || e.button) return; const r = b.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
  const vel = Math.min(1, Math.max(0.3, 1.05 - y * 0.8)); const rip = document.createElement("i"); rip.className = "rip";
  const sz = 30 + vel * 80; rip.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${sz}px;height:${sz}px`; b.appendChild(rip); setTimeout(() => rip.remove(), 600);
  e.preventDefault(); pressBank(b, vel);
});
$("#bpads").addEventListener("click", (e) => { if (e.detail === 0) { const b = e.target.closest(".cell"); if (b) pressBank(b, 0.8); } });
$("#clips").addEventListener("click", (e) => { const b = e.target.closest(".clip"); if (b) { ensureAudio(); loadOpening(D.OPENINGS.find((o) => o.id === b.dataset.id), { play: true, push: false }); } });
$("#sw5").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { S.filter = b.dataset.f; syncAll(); lcdMsg("FILTER · " + b.textContent.toUpperCase()); } });
$("#b-play").addEventListener("click", togglePlay);
$("#b-stop").addEventListener("click", () => { stopPlay(true); setCursor(S.cursor); });
$("#b-loop").addEventListener("click", () => { S.loop = !S.loop; $("#b-loop").classList.toggle("on", S.loop); $("#b-loop").setAttribute("aria-pressed", S.loop); });
$("#b-snd").addEventListener("click", () => { ensureAudio(); S.sound = !S.sound; $("#b-snd").classList.toggle("on", S.sound); $("#b-snd").setAttribute("aria-pressed", S.sound); lcdMsg(S.sound ? "TON AN" : "TON AUS", 1200); });
document.querySelectorAll(".act").forEach((b) => b.addEventListener("click", () => { const o = lineOpening(); lcdMsg(`${b.dataset.a.toUpperCase()}: ${o ? o.name.toUpperCase() : "FREIE LINIE"} · PROTOTYP`, 2200); }));
$("#s-in").addEventListener("input", () => { ssel = 0; renderSearch(); });
$("#s-res").addEventListener("click", (e) => { const b = e.target.closest(".res"); if (b) pickSearch(+b.dataset.i); });
$("#search").addEventListener("pointerdown", (e) => { if (e.target.id === "search") closeSearch(); });
$("#s-in").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); ssel = Math.min(sres.length - 1, ssel + 1); renderSearch(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); ssel = Math.max(0, ssel - 1); renderSearch(); }
  else if (e.key === "Enter") { e.preventDefault(); pickSearch(ssel); }
  else if (e.key === "Escape") closeSearch();
  e.stopPropagation();
});

const PADTASTEN = "1234qweuasdfzxcv";
window.addEventListener("pointerdown", ensureAudio, { once: true, capture: true });
window.addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tg = e.target; if (tg && (tg.tagName === "INPUT" || tg.isContentEditable)) return;
  if (!$("#search").hidden) { if (e.key === "Escape") closeSearch(); return; }
  const k = e.key.toLowerCase(); ensureAudio();
  if (e.key === " ") { e.preventDefault(); togglePlay(); }
  else if (e.key === "/") { e.preventDefault(); openSearch(); }
  else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault(); const n = (columnOptions(S.cursor) || []).length || 1; S.row = (S.row + (e.key === "ArrowDown" ? 1 : -1) + n) % n; renderGrid(); renderOpts();
    const o = (columnOptions(S.cursor) || [])[S.row]; if (o) { hoverTxt = ""; lcdMsg(`SPUR ${S.row + 1} · ${plyLabel(S.cursor)}${o.san.toUpperCase()}`, 1200); }
  } else if (e.key === "," || e.key === ".") { e.preventDefault(); setCursor(S.cursor + (e.key === "." ? 1 : -1)); }
  else if (e.key === "Enter" && (tg === document.body || tg === document.documentElement)) { e.preventDefault(); selectPad(S.cursor, S.row); }
  else if (k === "g") { const i = FILTERS.findIndex((x) => x[0] === S.filter); S.filter = FILTERS[(i + 1) % 5][0]; syncAll(); lcdMsg("FILTER · " + FILTERS[(i + 1) % 5][1].toUpperCase()); }
  else if (k === "b") { S.bank = (S.bank + 1) % 5; renderBank(); lcdMsg("BANK " + "ABCDE"[S.bank], 1000); }
  else if (k === "l") $("#b-loop").click();
  else if (k === "m") $("#b-snd").click();
  else if (PADTASTEN.includes(k) && k.length === 1) { const b = $(`#bpads .cell:nth-child(${PADTASTEN.indexOf(k) + 1})`); if (b && b.dataset.s) pressBank(b, 0.8); }
});
window.addEventListener("keyup", (e) => { if (e.key === " " && e.target.tagName === "BUTTON") e.preventDefault(); });

/* ---------- Start ---------- */
S.hist = ["Ruy Lopez", "French: Winawer", "King's Indian: Classical", "Caro-Kann: Classical"].map(byName);
loadOpening(byName("Sicilian: Najdorf"), { play: false, push: true });
window.__seq = { S, P, loadOpening, startPlay, selectPad };

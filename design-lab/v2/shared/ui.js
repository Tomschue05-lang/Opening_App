/* Gemeinsame Bausteine: Symbole, Werkzeugleiste (Filter + Suche), Detailpanel, Training. */
import * as D from "./data.js";
import { Board } from "./board.js";
export { Board };
const svg = (p, c = "") => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${c}">${p}</svg>`;
export const ICON = {
  search: svg('<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8"/>'), close: svg('<path d="m5 5 10 10M15 5 5 15"/>'),
  back: svg('<path d="M12 4 6 10l6 6"/>'), next: svg('<path d="m8 4 6 6-6 6"/>'), up: svg('<path d="m5 12 5-5 5 5"/>'), down: svg('<path d="m5 8 5 5 5-5"/>'),
};
/** Lernstand als Kreis: leer, halb, voll, voll in Gold. Form trägt die Bedeutung, nicht nur die Farbe. */
export const stateIcon = (s) => `<svg class="st" data-s="${s}" viewBox="0 0 14 14" role="img" aria-label="${D.STATES[s].name}"><circle cx="7" cy="7" r="5.75" fill="none" stroke="currentColor" stroke-width="1.5"/>${s === 1 ? '<path d="M7 3a4 4 0 0 1 0 8z" fill="currentColor"/>' : s > 1 ? '<circle cx="7" cy="7" r="3.6" fill="currentColor"/>' : ""}</svg>`;
export const sideDot = (o) => `<span class="side ${o.side === "black" ? "b" : ""}" role="img" aria-label="${o.side === "black" ? "Schwarz" : "Weiß"}"></span>`;
export const meter = (o) => `<span class="meter ${D.state(o) === 3 ? "gold" : ""}" style="--v:${D.pct(o)}"><i></i></span>`;
export const wdb = (o) => `<span class="wdb" role="img" aria-label="Weiß ${o.white} %, Remis ${o.draw} %, Schwarz ${o.black} %"><i style="--v:${o.white}"></i><i style="--v:${o.draw}"></i><i style="--v:${o.black}"></i></span>`;
export const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
export const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
export const training = () => !!document.querySelector(".tr");
export const wide = () => matchMedia("(min-width: 1024px)").matches;
/** Zuletzt gewähltes Opening, damit beim Blättern zwischen den Versionen dieselbe Auswahl bleibt */
export const remember = (o) => { try { sessionStorage.setItem("v2-sel", o.name); } catch {} };
export const recall = () => { let n; try { n = sessionStorage.getItem("v2-sel"); } catch {} return D.OPENINGS.find((o) => o.name === n) || D.OPENINGS.find((o) => o.name === "Caro-Kann Defense"); };

/** Werkzeugleiste. host = <header class="bar">. onChange({filter, q}) bei jeder Änderung, onEnter() bei Enter in der Suche. ⌘K und / setzen den Fokus. */
export function toolbar(host, { title = "Openings", extra = "", onChange, onEnter = () => {}, onArrow = () => {} }) {
  const st = { filter: "all", q: "" };
  host.innerHTML = `<h1>${title}</h1><div class="seg" role="group" aria-label="Filter">${D.FILTERS.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${f.id === "all"}">${f.name}<small></small></button>`).join("")}</div>${extra}<span class="grow"></span>
    <label class="search">${ICON.search}<span class="sr">Opening suchen</span><input type="search" placeholder="Name, ECO oder Züge" autocomplete="off" spellcheck="false"><kbd>${isMac ? "⌘K" : "Strg K"}</kbd></label>`;
  const inp = host.querySelector("input");
  const paint = () => host.querySelectorAll("[data-f]").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.f === st.filter); b.querySelector("small").textContent = D.OPENINGS.filter(D.FILTERS.find((f) => f.id === b.dataset.f).test).length; });
  host.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) { st.filter = b.dataset.f; paint(); onChange(st); } });
  inp.addEventListener("input", () => { st.q = inp.value; onChange(st); });
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); onArrow(e.key === "ArrowDown" ? 1 : -1); } });
  addEventListener("keydown", (e) => { if (training()) return; if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing(e))) { e.preventDefault(); inp.focus(); inp.select(); } });
  addEventListener("labescape", () => { if (training()) return; if (st.q) { inp.value = st.q = ""; onChange(st); } inp.blur(); });
  paint();
  return { state: st, input: inp, refresh: paint, set(p) { Object.assign(st, p); inp.value = st.q; paint(); onChange(st); } };
}

/** Detailpanel. host = <aside class="detail">. set(o) zeigt ein Opening, onTrained() nach dem Training (Zahlen neu zeichnen).
    Unter 1024 px ist es ein unteres Blatt: set(o, {open:true}) öffnet es. */
export class Detail {
  constructor(host, { onTrained = () => {}, onClose = () => {} } = {}) {
    this.host = host; this.onTrained = onTrained; host.setAttribute("aria-label", "Ausgewähltes Opening");
    host.innerHTML = `<div class="d-body scroll"><div class="d-head"><div><h2></h2><p></p></div><button class="ico d-close" type="button" aria-label="Schließen">${ICON.close}</button></div>
      <div class="d-board"></div><div class="d-moves" role="group" aria-label="Zugfolge"></div><p class="d-idea"></p><dl class="d-stats"></dl></div>
      <div class="d-act"><button class="btn pri" data-m="train" type="button">Üben</button><button class="btn" data-m="review" type="button">Wiederholen</button><button class="btn" data-m="view" type="button">Ansehen</button></div>`;
    const q = (s) => host.querySelector(s);
    this.board = new Board(q(".d-board"));
    this.close = () => { host.classList.remove("open"); onClose(); };
    q(".d-close").onclick = this.close; addEventListener("labescape", () => { if (!training()) host.classList.remove("open"); });
    q(".d-moves").onclick = (e) => { const b = e.target.closest("button"); if (b) this.goto(+b.dataset.i + 1); };
    q(".d-act").onclick = (e) => { const b = e.target.closest("button"); if (b && this.o) openTraining([this.o], { mode: b.dataset.m, onDone: () => { this.set(this.o); this.onTrained(this.o); } }); };
  }
  set(o, { open = false } = {}) {
    this.o = o; remember(o); const q = (s) => this.host.querySelector(s), s = D.state(o);
    q("h2").textContent = o.name; q(".d-head p").innerHTML = `${sideDot(o)} ${o.side === "black" ? "Schwarz" : "Weiß"}, ${o.eco}, ${o.family.name}`;
    q(".d-moves").innerHTML = o.line.map((m, i) => `<button type="button" data-i="${i}" class="${i < o.moves.length ? "" : "cont"}">${i % 2 ? "" : i / 2 + 1 + "."}${D.de(m)}</button>`).join("");
    q(".d-idea").textContent = o.idea;
    q(".d-stats").innerHTML = `<dt>Lernstand</dt><dd>${meter(o)}</dd><dd>${stateIcon(s)} ${D.STATES[s].name}${s && s < 3 ? `, ${D.pct(o)} %` : ""}</dd>
      <dt>Ergebnisse</dt><dd>${wdb(o)}</dd><dd>${o.white} / ${o.draw} / ${o.black} %</dd><dt>Partien</dt><dd><span class="meter neutral" style="--v:${D.freq(o)}"><i></i></span></dd><dd>${D.fmt(o.games)}</dd>
      <dt>Fällig</dt><dd></dd><dd class="${o.due ? "due" : ""}">${o.due ? o.due + " von " + Math.max(o.lines, o.due) + " Linien" : "nichts"}</dd>`;
    const r = q('[data-m="review"]'); r.disabled = !o.due; r.title = o.due ? "" : "Nichts fällig";
    this.board.setFlip(o.side === "black"); this.goto(o.moves.length); if (open) this.host.classList.add("open");
  }
  goto(ply) {
    this.board.setMoves(this.o.line.slice(0, ply)); this.board.setArrows(D.arrowsFor(this.o, ply));
    this.host.querySelectorAll(".d-moves button").forEach((b, i) => b.setAttribute("aria-current", i === ply - 1));
  }
}

/** Training über der Seite. list = Openings (mehrere = Warteschlange), mode: train | review | view. */
export function openTraining(list, { mode = "train", onDone = () => {} } = {}) {
  const back = document.activeElement, app = document.querySelector(".app"), el = document.createElement("section");
  el.className = "tr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.tabIndex = -1;
  el.innerHTML = `<header class="bar"><button class="btn" data-a="close" type="button">${ICON.back}Zurück</button><h1></h1><span class="tr-q mute"></span></header><div class="tr-prog" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <div class="tr-main"><ol class="tr-list scroll" aria-label="Züge"></ol><div class="tr-mid"><p class="tr-say" role="status"></p><div class="tr-board"></div></div><div class="tr-side"></div></div>`;
  document.body.append(el); app.inert = true; el.focus();
  const $ = (s) => el.querySelector(s); let k = 0, o, i, fails, wrong, hints, mine, busy, t;
  const board = new Board($(".tr-board"), { onTry: mode === "view" ? null : tryMove });
  const my = (n) => (n % 2 ? "black" : "white") === o.side;
  const say = (txt, c = "") => { const p = $(".tr-say"); p.textContent = txt; p.className = "tr-say " + c; };
  function close() { clearTimeout(t); removeEventListener("labescape", close); removeEventListener("keydown", key); app.inert = false; el.remove(); onDone(); back?.focus?.({ preventScroll: true }); }
  function key(e) { if (mode !== "view" || typing(e)) return; if (e.key === "ArrowDown" || (e.key === " " && e.target.tagName !== "BUTTON")) { e.preventDefault(); step(1); } else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); } }
  addEventListener("labescape", close); addEventListener("keydown", key);
  function start() {
    o = list[k]; i = 0; fails = 0; wrong = 0; hints = 0; mine = o.line.filter((_, n) => my(n)).length;
    $("h1").textContent = o.name; $(".tr-q").textContent = list.length > 1 ? `${k + 1} von ${list.length}` : ""; el.setAttribute("aria-label", o.name);
    $(".tr-side").innerHTML = mode === "view" ? `<p class="mute">${o.eco}, ${o.family.name}</p><p>${o.idea}</p><div class="tr-act"><button class="btn" data-a="prev" type="button">${ICON.up}Zug zurück</button><button class="btn pri" data-a="next" type="button">${ICON.down}Nächster Zug</button><button class="btn" data-a="train" type="button">Üben</button></div>`
      : `<p class="mute">${o.eco}, du spielst ${o.side === "black" ? "Schwarz" : "Weiß"}</p>${mode === "review" ? "" : `<p>${o.idea}</p>`}<form class="tr-in"><label for="tr-san">Zug eingeben</label><input id="tr-san" autocomplete="off" spellcheck="false" placeholder="z. B. ${o.side === "black" ? "Sf6" : "Sf3"}"></form><div class="tr-act"><button class="btn" data-a="hint" type="button">Tipp</button></div>`;
    $(".tr-in")?.addEventListener("submit", (e) => { e.preventDefault(); const v = $("#tr-san").value.trim(); if (!v || busy) return; const m = board.t.ch.moves({ verbose: true }).find((x) => [x.san, D.de(x.san)].some((s) => s.replace(/[+#x]/g, "").toLowerCase() === v.replace(/[+#x:]/g, "").replace(/O/g, "0").toLowerCase())); $("#tr-san").value = ""; m ? tryMove(m.from, m.to, m.san) : say("Diesen Zug gibt es hier nicht.", "bad"); });
    board.setFlip(o.side === "black"); board.setMoves([], { animate: false }); board.setArrows([]); draw(); next();
  }
  function draw() {
    const show = mode === "view"; let h = "";
    for (let n = 0; n < o.line.length; n += 2) h += `<li><span class="mute">${n / 2 + 1}.</span>${[n, n + 1].map((x) => x >= o.line.length ? "<span></span>" : `<span class="${x === i ? "now" : x < i ? "" : "todo"}">${x < i || show ? D.de(o.line[x]) : x === i && my(x) ? "?" : "·"}</span>`).join("")}</li>`;
    const L = $(".tr-list"); L.innerHTML = h; L.querySelector(".now")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    const v = Math.round(i / o.line.length * 100); $(".tr-prog").style.setProperty("--v", v); $(".tr-prog").setAttribute("aria-valuenow", v);
  }
  function next() {
    if (mode === "view") { board.setArrows(D.arrowsFor(o, i).slice(-1)); say(i >= o.line.length ? "Ende der Linie." : `${D.moveLabel(o.line[i], i)} ist der nächste Zug.`); return; }
    if (i >= o.line.length) return finish();
    busy = board.locked = !my(i); fails = 0; $('[data-a="hint"]').disabled = busy;
    if (busy) { if (!i) say("Weiß beginnt."); t = setTimeout(() => { board.setMoves(o.line.slice(0, ++i)); draw(); next(); }, 450); }
    else say(i > 1 ? `${D.moveLabel(o.line[i - 1], i - 1)} gespielt. Du bist dran.` : "Du bist dran.");
  }
  function step(d) { i = Math.max(0, Math.min(o.line.length, i + d)); board.setMoves(o.line.slice(0, i)); draw(); next(); }
  function arrow() { const m = board.t.ch.moves({ verbose: true }).find((x) => x.san === o.line[i]); return m; }
  function tryMove(from, to, san) {
    if (busy) return;
    if (san === o.line[i]) { board.setArrows([]); board.setMoves(o.line.slice(0, ++i)); say("Richtig.", "good"); draw(); busy = board.locked = true; t = setTimeout(next, 350); return; }
    fails++; if (fails === 1) wrong++; board.mark([from, to], "bad"); say("Das ist nicht der Repertoire-Zug.", "bad");
    if (fails >= 2) { const m = arrow(); board.setArrows([{ from: m.from, to: m.to }]); say("Das ist nicht der Repertoire-Zug. Der Pfeil zeigt ihn.", "bad"); }
  }
  function hint() { const m = arrow(); if (!board.hinted || board.hinted !== i + 1) { board.hinted = i + 1; if (!fails) { hints++; } board.mark([m.from], "hint"); say("Mit dieser Figur."); } else { board.setArrows([{ from: m.from, to: m.to }]); say("Der Pfeil zeigt den Zug."); } }
  function finish() {
    const right = Math.max(0, mine - wrong - hints), acc = right / mine; board.locked = busy = true; say("Linie geschafft.", "good");
    o.mastery = Math.min(1, o.mastery + .06 + .12 * acc); if (acc >= .6) o.due = mode === "review" ? 0 : Math.max(0, o.due - 1);
    const more = k + 1 < list.length;
    $(".tr-side").innerHTML = `<p class="tr-res"><b>${right} von ${mine}</b> Zügen ohne Hilfe</p><dl class="d-stats"><dt>Lernstand</dt><dd>${meter(o)}</dd><dd>${D.pct(o)} %</dd></dl><div class="tr-act">${more ? '<button class="btn pri" data-a="more" type="button">Nächste Linie</button>' : ""}<button class="btn" data-a="again" type="button">Nochmal</button><button class="btn ${more ? "" : "pri"}" data-a="close" type="button">Zurück</button></div>`;
    $(".tr-side .pri").focus();
  }
  el.addEventListener("click", (e) => { const a = e.target.closest("[data-a]")?.dataset.a; if (!a) return;
    ({ close, hint, prev: () => step(-1), next: () => step(1), again: start, more: () => { k++; start(); }, train: () => { close(); openTraining(list, { mode: "train", onDone }); } })[a](); });
  start();
}
const css = document.createElement("style");
css.textContent = `.tr{position:fixed;inset:0 0 var(--hud-h);z-index:60;background:var(--bg);display:grid;grid-template-rows:auto auto minmax(0,1fr);outline:0;animation:tr-in var(--m-panel) ease-out}
@keyframes tr-in{from{opacity:0}}
.tr .bar{border:0}.tr .bar h1{font-size:var(--t-l)}.tr-prog{height:.25rem;background:var(--track)}.tr-prog i{display:block;height:100%;width:calc(var(--v,0)*1%);background:var(--acc);transition:width var(--m-bar) ease-out}
.tr-main{display:grid;grid-template-columns:minmax(11rem,1fr) auto minmax(14rem,1fr);gap:var(--s5);padding:var(--s4) var(--s5);min-height:0}
.tr-mid{width:min(calc(100dvh - var(--hud-h) - 9rem),calc(100vw - 32rem))}
.tr-say{min-height:2.75rem;display:flex;align-items:center;padding:0 var(--s4);margin-bottom:var(--s2);background:var(--panel);border-radius:var(--r);font-size:var(--t-b);font-weight:550}.tr-say.bad{color:var(--bad)}.tr-say.good{color:var(--good)}
.tr-list{justify-self:end;width:min(100%,13rem);padding-top:3.25rem}.tr-list li{display:grid;grid-template-columns:2rem 1fr 1fr;gap:var(--s1);line-height:1.875rem}.tr-list span{padding:0 .375rem;border-radius:.25rem}.tr-list .now{background:var(--acc-bg);font-weight:600}.tr-list .todo{color:var(--mute)}
.tr-side{max-width:18rem;padding-top:3.25rem;display:flex;flex-direction:column;gap:var(--s4)}.tr-act{display:flex;flex-direction:column;gap:var(--s2);align-items:stretch}
.tr-in label{display:block;color:var(--mute);margin-bottom:var(--s1)}.tr-in input{width:100%;height:var(--ctl);border:1px solid var(--line2);border-radius:var(--r-s);background:var(--bg);padding:0 var(--s3)}.tr-res b{font:650 var(--t-xl)/1.2 var(--font-head);display:block}
@media(max-width:1023px){.tr .bar{flex-wrap:nowrap}.tr .bar h1{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr-main{display:flex;flex-direction:column;gap:var(--s2);padding:var(--s2) var(--s3);overflow:auto}.tr-mid{width:min(100%,calc(100dvh - 21rem));margin:0 auto;order:-1}.tr-list{justify-self:auto;width:100%;display:flex;padding:0;flex:none;scrollbar-width:none}.tr-list li{display:flex;white-space:nowrap}.tr-side{max-width:none;padding:0;gap:var(--s3)}.tr-act{flex-direction:row}.tr-act .btn{flex:1;padding:0 var(--s2)}.tr-in{display:none}}`;
document.head.append(css);

/* Runde 4, Alternative: Suche zuerst. Ein großes Feld, darunter eine Liste: leer die Startliste,
   beim Tippen Treffer und Befehle. Wörter wie „schwarz fällig“ und Zugfolgen schränken ein. */
import * as D from "./shared/data.js";
import * as U from "./shared/ui.js";

const $ = (s) => document.querySelector(s);
const res = $("#res"), near = $("#near"), none = $(".res .empty"), chips = $(".chips"), top = $(".top"), scroller = $(".res");
let sel = U.recall(), items = [], active = -1;

const detail = new U.Detail($(".detail"), { onTrained: trained });
const bar = U.toolbar($(".bar"), { onChange: () => draw(true) });
const input = bar.input, search = input.closest(".search");
top.prepend(search);
input.placeholder = U.wide() ? "Name, ECO, Züge oder „schwarz fällig“" : "Name, Züge, „schwarz fällig“";
input.setAttribute("role", "combobox"); input.setAttribute("aria-controls", "res"); input.setAttribute("aria-expanded", "true");

/* --- Anfrage lesen: Einschränkungswörter, Züge, Rest als Text --- */
const low = (s) => s.toLowerCase().replace(/['’]/g, "").replaceAll("ß", "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nameWords = D.OPENINGS.flatMap((o) => low(o.name).split(/[^a-z0-9]+/));
const RULES = [
  { keys: ["weiss"], name: "Weiß", test: (o) => o.side === "white" },
  { keys: ["schwarz"], name: "Schwarz", test: (o) => o.side === "black" },
  { keys: ["fallig", "faellig"], name: "Fällig", test: (o) => o.due > 0 },
  ...D.STATES.map((s) => ({ keys: [low(s.name)], name: s.name, test: (o) => D.state(o) === s.id })),
  ...D.FAMILIES.map((f) => ({ keys: [low(f.name), low(f.name).split(" ")[0]], name: f.name, test: (o) => o.fam === f.id })),
];
// Ganzes Wort, oder Anfang ab 3 Zeichen, solange kein Opening-Name so beginnt („indi“ bleibt Text)
const ruleFor = (w) => RULES.find((r) => r.keys.includes(w)) || (w.length >= 3 && !nameWords.some((n) => n.startsWith(w)) ? RULES.find((r) => r.keys.some((k) => k.startsWith(w))) : undefined);
const bare = (m) => m.toLowerCase().replace(/[x+#:=]/g, "").replaceAll("o", "0");
const isMove = (w) => /^([kdtlsqrbn]?[a-h]?[1-8]?x?[a-h][1-8](=?[dtlsqrbn])?|[0o]-[0o](-[0o])?)[+#]?$/i.test(w);
const sans = new Map(D.OPENINGS.map((o) => [o, o.moves.map((m) => [bare(m), bare(D.de(m))])]));
const hasMoves = (o, moves) => moves.every((m, i) => sans.get(o)[i]?.some((s) => i === moves.length - 1 && m.length < 2 ? s.startsWith(m) : s === m));

function parse(q) {
  const rules = [], moves = [], text = [];
  for (const raw of q.trim().split(/\s+/).filter(Boolean)) {
    const w = raw.replace(/^\d+(\.+|…)/, "");
    if (!w) continue;                                   // nackte Zugnummer
    const r = ruleFor(low(w));
    if (r) rules.push({ rule: r, raw });
    else if (isMove(w) || (moves.length && !text.length && w.length === 1)) moves.push(bare(w));
    else text.push(w);
  }
  return { rules, moves, text: text.join(" ") };
}
const byGames = (a, b) => b.games - a.games;
const byDue = (a, b) => b.due - a.due || byGames(a, b);
function find({ rules, moves, text }, pool) {
  const list = pool.filter((o) => rules.every((r) => r.rule.test(o)) && (!moves.length || hasMoves(o, moves)));
  if (text) return D.search(text, list);
  return list.sort(rules.some((r) => r.rule.name === "Fällig") || bar.state.filter === "due" ? byDue : byGames);
}
/* Tippfehler: Abstand zu jedem Wortanfang im Namen */
function lev(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}
function similar(text, pool) {
  const t = low(text); if (t.length < 3) return [];
  const max = t.length < 4 ? 1 : 2;
  return pool.map((o) => {
    const n = low(o.name), starts = [0, ...[...n.matchAll(/[ :-]+/g)].map((m) => m.index + m[0].length)];
    return [Math.min(...starts.flatMap((s) => [-1, 0, 1].map((d) => lev(t, n.slice(s, s + t.length + d))))), o];
  }).filter((x) => x[0] <= max).sort((a, b) => a[0] - b[0] || byGames(a[1], b[1])).slice(0, 3).map((x) => x[1]);
}

/* --- Zeichnen --- */
const ago = (d) => d === 0 ? "heute" : d === 1 ? "gestern" : `vor ${d} Tagen`;
function mark(name, text) {
  const i = text ? name.toLowerCase().indexOf(text.toLowerCase()) : -1;
  return i < 0 ? name : `${name.slice(0, i)}<mark>${name.slice(i, i + text.length)}</mark>${name.slice(i + text.length)}`;
}
function opt(item, cls, html, title = "") {
  const i = items.push(item) - 1;
  return `<div class="row ${cls}" role="option" id="it-${i}" data-i="${i}" tabindex="-1" aria-selected="false"${title ? ` title="${title}"` : ""}>${html}</div>`;
}
const opening = (o, tail = "", text = "") => opt({ o }, "", `${U.stateIcon(D.state(o))}<span class="n">${mark(o.name, text)}</span>${tail}`, `${o.name}, ${D.pgn(o.moves)}`);
const group = (label, inner, cls = "") => `<div role="group" aria-label="${label}" class="${cls}"><h2 aria-hidden="true">${label}</h2>${inner}</div>`;

function startView(pool) {
  const due = pool.filter((o) => o.due).sort(byDue);
  const recent = pool.filter((o) => o.last !== null).sort((a, b) => a.last - b.last || byGames(a, b)).slice(0, 5);
  const fresh = pool.filter((o) => !D.state(o)).sort(byGames).slice(0, 5);
  let h = "";
  if (due.length) h += group("Fällig", due.slice(0, 8).map((o) => opening(o, `<span class="due">${o.due}</span>`)).join("") + (due.length > 8 ? opt({ q: "fällig" }, "more", `alle ${due.length}`) : ""));
  if (recent.length) h += group("Zuletzt geübt", recent.map((o) => opening(o, `<span class="x">${ago(o.last)}</span>`)).join(""));
  if (fresh.length) h += group("Als Nächstes lernen", fresh.map((o) => opening(o, `<span class="x">${D.short(o.games)} Partien</span>`)).join(""));
  const all = [...pool].sort((a, b) => a.name.localeCompare(b.name)).map((o) => opening(o)).join("");
  return `<div class="start" role="presentation">${h}</div>` + (pool.length ? `<div role="group" aria-label="Alle Openings" class="all"><h2 aria-hidden="true">Alle Openings, ${pool.length}</h2><div class="cols" role="presentation">${all}</div></div>` : "");
}

function commands(hits) {
  const cmds = [], due = hits.filter((o) => o.due).sort(byDue), total = D.OPENINGS.filter((o) => o.due).length;
  const fresh = hits.filter((o) => !D.state(o)).sort(byGames)[0];
  if (due.length) cmds.push({ label: due.length === total ? `Alle ${total} fälligen wiederholen` : due.length === 1 ? "1 fälliges wiederholen" : `${due.length} fällige wiederholen`, list: due, mode: "review" });
  if (hits.length > 1 && hits.length <= 30) cmds.push({ label: `Diese ${hits.length} üben`, list: [...hits], mode: "train" });
  if (fresh) cmds.push({ label: `Nächstes neues lernen: ${fresh.name}`, list: [fresh], mode: "train" });
  return cmds;
}

function draw(typed = false) {
  const hadFocus = res.contains(document.activeElement) || near.contains(document.activeElement);
  const q = bar.state.q.trim(), pool = D.OPENINGS.filter(D.FILTERS.find((f) => f.id === bar.state.filter).test);
  const query = parse(q), prev = items[active];
  items = []; near.innerHTML = "";
  let hits = [];
  if (!q) res.innerHTML = startView(pool);
  else {
    hits = find(query, pool);
    const rows = hits.map((o) => opening(o, `<span class="x">${D.pgn(o.moves)}</span><span class="due">${o.due ? o.due + " fällig" : ""}</span>`, query.text)).join("");
    const cmds = commands(hits).map((c) => opt(c, "cmd", c.label)).join("");
    res.innerHTML = (hits.length ? `<div role="group" aria-label="Treffer" class="hits"><h2 aria-hidden="true">${hits.length === 1 ? "1 Treffer" : hits.length + " Treffer"}</h2>${rows}</div>` : "") + (cmds ? `<div role="group" aria-label="Befehle" class="cmds">${cmds}</div>` : "");
    if (!hits.length) {
      const list = similar(query.text, pool);
      if (list.length) near.innerHTML = `<div role="group" aria-label="Ähnlich" class="hits"><h2 aria-hidden="true">Ähnlich</h2>${list.map((o) => opening(o, `<span class="x">${D.pgn(o.moves)}</span>`)).join("")}</div>`;
    }
  }
  none.hidden = q ? hits.length > 0 : pool.length > 0;
  res.hidden = !res.innerHTML;
  chips.hidden = !query.rules.length;
  chips.innerHTML = query.rules.map((r) => `<button type="button" data-raw="${r.raw}" aria-label="${r.rule.name} entfernen">${r.rule.name}${U.ICON.close}</button>`).join("");

  // Neue Anfrage: erster Treffer. Sonst (Training, Umbruch) bleibt das gewählte Opening gewählt.
  let i = typed || !prev?.o ? -1 : items.findIndex((it) => it.o === prev.o);
  if (i < 0 && q && hits.length) i = 0;
  setActive(i);
  if (typed) scroller.scrollTop = 0;
  if (hadFocus) (row(active) || input).focus({ preventScroll: true });
}

const row = (i) => document.getElementById("it-" + i);
function setActive(i, open = false) {
  active = i;
  const o = items[i]?.o;
  if (o && (o !== detail.o || open)) { sel = o; detail.set(o, { open }); }
  scroller.querySelectorAll(".row").forEach((r) => {
    const n = +r.dataset.i, on = n === i;
    r.setAttribute("aria-selected", on); r.tabIndex = on ? 0 : -1;
    r.classList.toggle("cur", !on && items[n].o === sel);
  });
  if (i < 0) { input.removeAttribute("aria-activedescendant"); const first = row(0); if (first) first.tabIndex = 0; }
  else { input.setAttribute("aria-activedescendant", "it-" + i); row(i).scrollIntoView({ block: "nearest" }); }
}
function move(to, focus) {
  if (!items.length) return;
  if (focus && to < 0) return input.focus();
  setActive(Math.max(0, Math.min(items.length - 1, to)));
  if (focus) row(active).focus({ preventScroll: true });
}

/* --- Handeln --- */
function train(list, mode) {
  U.openTraining(list, { mode, onDone: () => { detail.set(sel); trained(); setTimeout(() => (row(active) || input).focus({ preventScroll: true })); } });
}
const mastery = new Map(D.OPENINGS.map((o) => [o, o.mastery]));
function trained() {
  for (const o of D.OPENINGS) if (o.mastery !== mastery.get(o)) { o.last = 0; mastery.set(o, o.mastery); }
  bar.refresh(); draw();
}
/** Eintrag auslösen. now = sofort üben (⌘Enter, Enter auf der Zeile, Doppelklick) */
function run(i, now = false) {
  const it = items[i]; if (!it) return;
  if (it.q) { bar.set({ q: it.q }); if (U.wide()) input.focus(); return; }
  if (it.list) return train(it.list, it.mode);
  setActive(i, true); row(i).focus({ preventScroll: true });
  if (now) train([it.o], "train");
}
res.parentElement.addEventListener("click", (e) => { const r = e.target.closest(".row"); if (r) run(+r.dataset.i); });
res.parentElement.addEventListener("dblclick", (e) => { const r = e.target.closest(".row"); if (r && items[+r.dataset.i].o) run(+r.dataset.i, true); });
chips.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const words = bar.state.q.trim().split(/\s+/); words.splice(words.indexOf(b.dataset.raw), 1);
  bar.set({ q: words.join(" ") }); input.focus();
});

// Fängt die Tasten im Suchfeld vor der Werkzeugleiste ab (Capture auf dem Elternelement)
top.addEventListener("keydown", (e) => {
  if (e.target !== input || e.isComposing) return;
  const plain = !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && plain && !input.value) {
    // Leeres Feld: ← → gehören dem HUD (blättern)
    e.preventDefault(); e.stopPropagation(); input.blur();
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, bubbles: true }));
  } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault(); e.stopPropagation(); move(active + (e.key === "ArrowDown" ? 1 : -1));
  } else if (e.key === "Enter") {
    e.preventDefault(); e.stopPropagation();
    const i = active < 0 ? 0 : active, now = e.metaKey || e.ctrlKey;
    if (now && items[i]?.list) return run(i);
    run(i, now);
  }
}, true);

addEventListener("keydown", (e) => {
  if (U.training() || U.typing(e) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  const inList = scroller.contains(e.target), free = inList || e.target === document.body;
  if (!free) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(active + (e.key === "ArrowDown" ? 1 : -1), true); }
  else if (e.key === "Home" || e.key === "End") { e.preventDefault(); move(e.key === "Home" ? 0 : items.length - 1, true); }
  else if (e.key === "Enter") {
    e.preventDefault();
    const it = items[active];
    if (it?.o) train([it.o], "train"); else if (it) run(active); else train([sel], "train");
  }
});

detail.set(sel);
draw();
if (U.wide()) input.focus();

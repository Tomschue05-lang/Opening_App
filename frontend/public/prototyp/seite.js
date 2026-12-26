// Prototyp der ganzen App im Look „Linie“. Liest echte Daten über die API, schreibt nie.
// Regel für jede Seite: Das Brett steht in der Mitte still, links steht, wo du bist, rechts, wohin es geht. Die Linie verbindet beides.
import { Chess } from './chess.js';
import { Board, reduced } from './brett.js';
import { M, N, de, nr, opts } from './training.js';
import { Lernen } from './lernen.js';
import { linie, strich, tief } from './designs.js';
import { actions, evalBar, h, plans, sheet } from './teile.js';
import { lade, worte, zuegeAus } from './laden.js';
import { lerne } from './lektion.js';
import { START, lektion } from './lektionen.js';

const stage = document.getElementById('stage'), cache = new Map();
const hol = (p) => { if (!cache.has(p)) cache.set(p, fetch('/api/' + p).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).catch((e) => { cache.delete(p); throw e; })); return cache.get(p); };
const zahl = (n) => n.toLocaleString('de-DE');
const proz = (x) => (x == null ? 'keine' : `${Math.round(x * 100)} %`);
const mehr = (n, eins, viele) => `${zahl(n)} ${n === 1 ? eins : viele}`;
const text = (tag, t, cls = '') => { const e = document.createElement(tag); e.textContent = t; if (cls) e.className = cls; return e; };
const knopf = (t, tun, cls = '') => { const b = text(typeof tun === 'string' ? 'a' : 'button', t, 'btn ' + cls); if (typeof tun === 'string') b.href = tun; else b.onclick = tun; return b; };
const seite = (o) => (o.side === 'w' ? 'Weiß' : 'Schwarz');
const stein = (s) => h(`<i class="stein ${s}" role="img" aria-label="${s === 'w' ? 'Weiß' : 'Schwarz'}"></i>`);
const zugfolge = (sans) => sans.map((s, i) => (i % 2 ? '' : `${(i >> 1) + 1}.`) + de(s)).join(' ');
const spiel = (sans) => { const c = new Chess(); let m = null; for (const s of sans) m = c.move(s); return { c, m }; };
const wahl = new Set();
// Farbe und Repertoire bleiben im Browser, unter einem eigenen Schlüssel getrennt vom Lernstand der App.
const KEY = 'prototyp-linie', gemerkt = (() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } })();
const filter = { side: gemerkt.side === 'b' ? 'b' : 'w' };
let rep = new Set();
const merken = () => { try { localStorage.setItem(KEY, JSON.stringify({ side: filter.side, rep: [...rep] })); } catch { /* ohne Speicher gilt die Wahl bis zum Neuladen */ } };
let store = { variations: {}, activity: {} };
const kann = (oid, vid) => (store.variations[`${oid}/${vid}`]?.stars ?? 0) === 3;
const stand = (o) => o.titles.filter((t) => kann(o.id, t.id)).length;
/** Halbzug, mit dem Variation k beginnt: Die erste Variation läuft ganz, jede weitere überspringt, was eine frühere schon gezeigt hat. */
const abHalbzug = (o, k) => {
  const v = o.variations[k].moves, gleich = (w) => { let n = 0; while (v[n] && w[n]?.san === v[n].san) n++; return n; };
  return Math.max(0, Math.min(v.length - 6, Math.max(0, ...o.variations.slice(0, k).map((x) => gleich(x.moves))))); // mindestens drei eigene Züge bleiben
};

/* ---------- Gerüst: links, Brett, rechts und der Faden dazwischen ---------- */
function geruest({ zug, legal } = {}) {
  const el = h('<section class="v linie ort"><div class="tools"></div><div class="bw"></div><div class="col"></div><svg class="faden" aria-hidden="true"><path/></svg></section>');
  const [tools, bw, col, faden] = el.children, be = document.createElement('div');
  bw.append(be);
  const b = new Board(be, { grab() {}, tryMove: (a, z) => { const m = b.chess.moves({ square: a, verbose: true }).find((x) => x.to === z); if (m && zug) zug(m); else b.home(b.at.get(a), a); } });
  b.pfeil = strich;
  b.legal = (sq) => (legal && !legal() ? [] : zug && b.chess ? b.chess.moves({ square: sq, verbose: true }).map((m) => m.to) : []);
  const ziel = h('<div class="key no"></div>');
  b.pcs.before(ziel);
  let an = null;
  const zieh = () => {
    const p = faden.firstChild;
    if (!an || !an.zeile.isConnected || innerWidth <= 860) { faden.classList.add('no'); return; }
    const o = el.getBoundingClientRect(), f = be.getBoundingClientRect(), z = an.zeile.getBoundingClientRect(), box = an.zeile.closest('.roll')?.getBoundingClientRect(), [x, y] = b.xy(an.sq), s = f.width / 8;
    const zy = z.bottom - 1, sicht = !box || (zy <= box.bottom + 1 && z.top >= box.top - 1), x0 = f.left + (x + 1) * s, y0 = f.top + (y + 0.5) * s, xg = f.right + 14;
    p.style.d = `path("M ${x0 - o.left} ${y0 - o.top} L ${xg - o.left} ${y0 - o.top} L ${xg - o.left} ${zy - o.top} L ${z.right - o.left} ${zy - o.top}")`;
    faden.classList.toggle('no', !sicht);
  };
  const ro = new ResizeObserver(zieh);
  ro.observe(be);
  return {
    el, tools, col, b, zieh,
    /** Stellung zeigen; last = letzter Zug, pfeile = [Farbe, von, nach, blass]. */
    zeig(c, m, pfeile = []) {
      if (b.chess) b.wandle(c); else b.set(c);
      b.mark('last', m ? [m.from, m.to] : []);
      b.arrows(pfeile);
    },
    /** Verbindet ein Feld mit einer Zeile rechts. */
    faden(sq, zeile) {
      an = sq && zeile ? { sq, zeile } : null;
      ziel.classList.toggle('no', !sq);
      if (sq) ziel.style.transform = b.tf(sq);
      col.querySelectorAll('.an').forEach((x) => x.classList.remove('an'));
      zeile?.classList.add('an');
      zieh();
    },
    weg: () => ro.disconnect(),
  };
}
/** Liste rechts; Pfeiltasten wählen, Enter öffnet. */
function reihen(g, daten, { bau, zeig, los, raus }) {
  const roll = h('<div class="roll"></div>');
  const zeilen = daten.map((d, i) => {
    const e = h('<button class="reihe"></button>');
    e.append(...bau(d, i));
    e.onpointerenter = () => waehl(i);
    e.onfocus = () => waehl(i);
    e.onclick = () => los(d);
    return e;
  });
  roll.append(...zeilen);
  let i = -1;
  const waehl = (k) => { if (k === i || !zeilen[k]) return; i = k; zeig(daten[k], zeilen[k]); };
  roll.addEventListener('scroll', g.zieh, { passive: true });
  if (raus) roll.onpointerleave = () => { i = -1; raus(); };
  return { roll, zeilen, waehl, taste(k) { const n = { ArrowDown: i + 1, ArrowUp: i - 1 }[k]; if (n === undefined || !zeilen[n]) return false; zeilen[n].focus({ preventScroll: true }); zeilen[n].scrollIntoView({ block: 'nearest' }); return true; }, los: () => i >= 0 && los(daten[i]) };
}
const farbwahl = (jetzt = filter.side, tun = (k) => { filter.side = k; merken(); if (location.hash === '#/z/') route(); else location.hash = '#/z/'; }) => {
  const el = h('<div class="farbe" role="group" aria-label="Deine Farbe"></div>');
  for (const [k, t] of [['w', 'Weiß'], ['b', 'Schwarz']]) { const b = h(`<button aria-pressed="${jetzt === k}"><img src="pieces/${k}K.svg" alt=""><span>${t}</span></button>`); b.onclick = () => { for (const x of el.children) x.setAttribute('aria-pressed', x === b); tun(k); }; el.append(b); }
  return el;
};
const reiter = (aktiv, liste) => { const el = h('<nav class="wahl" aria-label="Ansicht"></nav>'); for (const [t, u] of liste) { const a = text('a', t); a.href = u; if (u === aktiv) a.setAttribute('aria-current', 'page'); el.append(a); } return el; };
const kopf = (titel, unter, ...rest) => { const e = h('<div class="wo"></div>'); e.append(text('h1', titel), text('p', unter), ...rest); return e; };
const unten = (...k) => { const e = h('<div class="acts"></div>'); e.append(...k.filter(Boolean)); return e; };

const mitZahl = (t, n) => { const b = text('b', t); b.append(text('small', n)); return b; };

/* ---------- Start: ein Opening wählen und losspielen ---------- */
const SATZ = { 'caro-kann': 'Greif seine Mitte an und steh sicher', italian: 'Läufer und Springer schnell heraus', london: 'Immer derselbe Aufbau', scandinavian: 'Sofort in die Mitte schlagen', 'vienna-game': 'Ruhig aufbauen, später angreifen', french: 'Feste Bauern, dann Gegenangriff', scotch: 'Die Mitte früh öffnen', 'ruy-lopez': 'Druck von Anfang an' };
const gelernt = () => { try { return JSON.parse(localStorage.getItem('linie-lernen')) ?? {}; } catch { return {}; } };
async function anfang() {
  const { openings } = await hol('openings'), da = START.map((id) => openings.find((o) => o.id === id)).filter(Boolean), stand = gelernt(), g = geruest();
  g.el.classList.add('start');
  let jetzt = da[0];
  const los = knopf('Losspielen', () => (location.hash = '#/l/' + jetzt.id), 'pri');
  const liste = reihen(g, da, {
    bau: (o) => [stein(o.side), mitZahl(o.name, SATZ[o.id]), text('span', stand[o.id]?.length ? 'Begonnen' : '')],
    zeig: (o, e) => { jetzt = o; const { c, m } = spiel(o.line.map((x) => x.san)); g.b.flip = o.side === 'b'; g.b.drawCoords(); g.b.set(c); g.zeig(c, m); g.faden(m.to, e); los.textContent = `${o.name.replace(/ (Defense|Game|System)$/, '')} ${stand[o.id]?.length ? 'weiterlernen' : 'lernen'}`; },
    los: (o) => (location.hash = '#/l/' + o.id),
  });
  g.tools.append(kopf('Womit willst du spielen?', 'Du ziehst sofort. Zu jedem neuen Zug siehst du, welche Figur wohin geht.'), unten(los, knopf('Alle Openings', '#/z/')));
  g.col.append(liste.roll);
  const zuletzt = da.findIndex((o) => stand[o.id]?.length);
  return { ...g, da: () => liste.waehl(Math.max(0, zuletzt)), taste: (k) => liste.taste(k) };
}
async function lernen(oid, vid) {
  const o = await hol('openings/' + oid), fertig = vid ? [] : (gelernt()[oid] ?? []), lek = lektion(o, vid);
  filter.side = o.side;
  const start = lek.kapitel.findIndex((_, i) => !fertig.includes(i));
  return lerne(o, lek, { zurueck: vid ? '#/o/' + oid : '#/', fertig, start: start < 0 ? lek.kapitel.length : start, merke: (l) => { if (vid) return; try { localStorage.setItem('linie-lernen', JSON.stringify({ ...gelernt(), [oid]: l })); } catch { /* ohne Speicher beginnt man beim nächsten Mal vorn */ } } });
}

/* ---------- Openings: der Baum ---------- */
async function baum(weg) {
  const { openings, names } = await hol('openings'), alle = openings.filter((o) => o.side === filter.side && o.line.length), ich = filter.side === 'b' ? 1 : 0;
  let pfad = weg, liste, daten = [];
  const mit = (l, p) => l.filter((o) => p.every((s, i) => o.line[i]?.san === s));
  const unter = (p) => mit(alle, p), mein = alle.filter((o) => rep.has(o.id));
  const aeste = (p, os = unter(p)) => { const m = new Map(); for (const o of os) { const s = o.line[p.length]?.san; if (s) (m.get(s) ?? m.set(s, []).get(s)).push(o); } return [...m].map(([san, os]) => ({ san, os })).sort((a, b) => b.os.length - a.os.length); };
  const name = (p, os) => names[p.join(' ')] ?? (os.length === 1 ? os[0].name : '');
  const g = geruest({ zug: (m) => { if (unter([...pfad, m.san]).length) return geh(m.san); g.b.home(g.b.at.get(m.from), m.from); hinweis.textContent = `Zu ${de(m.san)} gibt es noch kein Opening`; } });
  g.b.flip = !!ich;
  g.b.drawCoords();
  const hinweis = text('p', '', 'hinweis');
  hinweis.setAttribute('role', 'status');
  /** Zug spielen. Hat der Gegner nur eine Antwort, zieht er selbst. Ist das Opening erreicht, öffnet sich seine Seite. */
  const geh = (san) => {
    let p = [...pfad, san];
    for (;;) {
      const os = unter(p), hier = os.filter((o) => o.line.length === p.length), n = aeste(p);
      if (hier.length === 1 && (!n.length || rep.has(hier[0].id))) return void (location.hash = '#/o/' + hier[0].id);
      if (hier.length || n.length !== 1 || p.length % 2 === ich) break;
      p = [...p, n[0].san];
    }
    location.hash = '#/z/' + p.join(',');
  };
  /** Links nur dein Repertoire, ein Klick öffnet das Opening. Rechts stehen immer alle Züge. */
  const kurzliste = () => {
    const el = h('<div class="mein"><div><h2>Dein Repertoire</h2><button>Ändern</button></div></div>');
    el.querySelector('button').onclick = repAuf;
    el.append(...mein.map((o) => { const b = h('<button class="reihe"></button>'); b.append(text('b', o.name), text('span', `${stand(o)} von ${o.variation_count} sicher`)); b.onclick = () => { location.hash = '#/o/' + o.id; }; return b; }), ...(mein.length ? [] : [text('p', 'Noch kein Opening gewählt', 'hinweis')]));
    return el;
  };
  function mal() {
    const { c, m } = spiel(pfad), os = unter(pfad), hier = os.filter((o) => o.line.length === pfad.length), zuege = c.moves({ verbose: true });
    const krumen = h('<p class="krumen"></p>');
    [['Start', []], ...pfad.map((s, i) => [`${nr(i)}${de(s)}`, pfad.slice(0, i + 1)])].forEach(([t, p]) => { const a = text('a', t); a.href = p.length ? '#/z/' + p.join(',') : '#/z/'; krumen.append(a); });
    const links = h('<div></div>');
    links.append(...(pfad.length ? [krumen] : []), kopf((pfad.length && name(pfad, os)) || 'Openings', `${mehr(os.length, 'Opening', 'Openings')}, ${mehr(os.reduce((n, o) => n + o.variation_count, 0), 'Variation', 'Variationen')}`), farbwahl(), kurzliste(), hinweis);
    hinweis.textContent = '';
    g.tools.replaceChildren(links, unten(knopf(pfad.length ? 'Diesen Zweig üben' : 'Repertoire üben', () => { wahl.clear(); (pfad.length ? os : mein).forEach((o) => wahl.add(o.id)); location.hash = '#/start/ueben'; }, 'pri'), pfad.length ? knopf('Zug zurück', zurueck) : null));
    daten = [...hier.map((o) => ({ o })), ...aeste(pfad).map((a) => ({ ...a, z: zuege.find((x) => x.san === a.san) }))];
    liste = reihen(g, daten, {
      bau: (d) => d.o
        ? [stein(d.o.side), mitZahl(d.o.name, mehr(d.o.variation_count, 'Variation', 'Variationen'))]
        : [text('strong', `${nr(pfad.length)} ${de(d.san)}`), d.os.length === 1 ? mitZahl(d.os[0].name, mehr(d.os[0].variation_count, 'Variation', 'Variationen')) : mitZahl(name([...pfad, d.san], d.os), mehr(d.os.length, 'Opening', 'Openings'))],
      zeig: (d, e) => { g.zeig(c, m, d.z ? [[d.z.color === 'w' ? 'G' : 'R', d.z.from, d.z.to]] : []); g.faden(d.z?.to ?? m?.to, e); },
      los: (d) => (d.o ? void (location.hash = '#/o/' + d.o.id) : geh(d.san)),
    });
    g.col.replaceChildren(liste.roll);
    g.zeig(c, m);
    requestAnimationFrame(() => liste.waehl(0));
  }
  // Figur oder Zielfeld unter der Maus wählt die Zeile rechts; ziehen darf man trotzdem alles.
  g.b.el.addEventListener('pointermove', (e) => {
    if (e.buttons) return;
    const sq = g.b.feld(e), von = daten.findIndex((d) => d.z?.from === sq), i = von < 0 ? daten.findIndex((d) => d.z?.to === sq) : von;
    if (i >= 0) { liste.waehl(i); liste.zeilen[i].scrollIntoView({ block: 'nearest' }); }
  });
  const zurueck = () => { location.hash = pfad.length > 1 ? '#/z/' + pfad.slice(0, -1).join(',') : '#/z/'; };
  mal();
  return { ...g, side: filter.side, weiter(p) { pfad = p; mal(); }, taste(k) { if (liste.taste(k)) return true; if (k === 'ArrowRight') return liste.los(), true; if ((k === 'ArrowLeft' || k === 'Escape') && pfad.length) return zurueck(), true; } };
}

/* ---------- Opening: Variationen ---------- */
async function opening(id) {
  const o = await hol('openings/' + id), start = o.line.map((x) => x.san), gelb = o.variations;
  filter.side = o.side;
  let weg = [], q = '';
  const g = geruest({ zug: (m) => { const w = [...weg, m.san], t = gelb.filter((v) => passt(v, w)); if (t.length) { weg = w; mal(); } else { g.b.home(g.b.at.get(m.from), m.from); merk.textContent = `${de(m.san)} kommt in keiner Variation vor`; } } });
  if (o.side === 'b') g.b.flip = true;
  g.b.drawCoords();
  const merk = text('p', '', 'hinweis'), passt = (v, w) => [...start, ...w].every((s, i) => v.moves[i]?.san === s);
  merk.setAttribute('role', 'status');
  let liste;
  const starten = (v) => (location.hash = `#/t/${id}/${v.id}`);
  const box = pille(h('<label><input type="search" placeholder="Variation suchen" aria-label="Variation suchen"></label>')), feld = box.querySelector('input');
  feld.oninput = () => { q = feld.value.toLowerCase(); mal(); };
  const offen = gelb.find((v) => !kann(id, v.id)), naechste = offen ?? gelb[0];
  const kann3 = gelb.filter((v) => kann(id, v.id)).length;
  g.tools.append(h('<div></div>'), unten(knopf('Lernen', `#/l/${id}`, 'pri'), knopf('Nächste Variation', () => starten(naechste)), knopf('Gemischt', () => starten(gelb[Math.floor(Math.random() * gelb.length)])), knopf('Puzzles', () => { wahl.clear(); wahl.add(id); location.hash = '#/start/puzzle'; }), o.guide.length ? knopf('Konzepte und Pläne', `#/k/${id}`) : null, knopf('Gegen Maia', `#/maia/${id}`)));
  const krumen = h('<p class="krumen"></p>');
  [['Start', []], ...start.map((s, i) => [`${nr(i)}${de(s)}`, start.slice(0, i + 1)])].forEach(([t, p]) => { const a = text('a', t); a.href = p.length ? '#/z/' + p.join(',') : '#/z/'; krumen.append(a); });
  g.tools.firstChild.append(krumen, kopf(o.name, `Du spielst ${seite(o)}. ${kann3} von ${mehr(gelb.length, 'Variation', 'Variationen')} sicher.`), merk);
  function mal() {
    const da = gelb.filter((v) => passt(v, weg) && (!q || `${v.title} ${v.intro} ${v.book_name} ${zugfolge(v.moves.map((m) => m.san))}`.toLowerCase().includes(q)));
    const { c, m } = spiel([...start, ...weg]);
    const ruhe = () => { g.zeig(c, m); g.faden(null); merk.textContent = weg.length ? `Nach ${zugfolge([...start, ...weg])}` : o.description.replace(/^[^:]*: /, '').replace(/^./, (x) => x.toUpperCase()); };
    ruhe();
    liste = reihen(g, da, {
      bau: (v) => [h(`<i class="kann${kann(id, v.id) ? ' ja' : ''}" role="img" aria-label="${kann(id, v.id) ? 'sicher' : 'noch offen'}"></i>`), text('b', v.title), text('span', v === offen ? 'Als Nächstes' : `${Math.ceil((v.moves.length - abHalbzug(o, gelb.indexOf(v))) / 2)} Züge`)],
      zeig: (v, e) => { const z = spiel(v.moves.map((x) => x.san)); g.zeig(z.c, z.m); g.faden(z.m.to, e); merk.textContent = v.intro; },
      los: starten,
      raus: ruhe, // sonst bliebe die Endstellung stehen und Züge auf dem Brett gingen ins Leere
    });
    let grp = null;
    liste.zeilen.forEach((e, i) => { const n = o.groups.find((x) => x.id === da[i].group)?.name; if (n && n !== grp) { grp = n; liste.roll.append(text('h2', n)); } liste.roll.append(e); });
    if (!da.length) liste.roll.append(text('p', 'Nichts gefunden', 'hinweis'));
    g.col.replaceChildren(...(gelb.length > 12 ? [box] : []), liste.roll);
    if (document.activeElement !== feld && q) feld.focus();
  }
  mal();
  return { ...g, taste(k) { if (liste.taste(k)) return true; if ((k === 'ArrowLeft' || k === 'Escape') && weg.length) { weg = weg.slice(0, -1); mal(); return true; } if (k === 'ArrowLeft' || k === 'Escape') { location.hash = start.length > 1 ? '#/z/' + start.slice(0, -1).join(',') : '#/z/'; return true; } } };
}

/* ---------- Training ---------- */
async function training(oid, vid, watch = false) {
  const o = await hol('openings/' + oid), k = o.variations.findIndex((v) => v.id === vid), v = o.variations[k];
  filter.side = o.side;
  const ab = abHalbzug(o, k);
  lade(v, ab);
  const be = document.createElement('div'), g = new Lernen(be, ab, watch);
  const weiter = () => (location.hash = `#/t/${oid}/${o.variations[(k + 1) % o.variations.length].id}`);
  const p = { g, board: g.board, ev: evalBar(), plans: plans(g), acts: actions(g, weiter, (an) => zeige(training(oid, vid, an))) };
  const ui = linie(p), render = ui.render;
  ui.render = (x) => { render(x); p.acts.render(); p.plans.render(); p.ev.render(x); };
  const wo = h('<p class="krumen"></p>'), a = text('a', o.name);
  a.href = '#/o/' + oid;
  wo.append(a, text('span', v.title));
  ui.el.querySelector('.tools').firstChild.before(wo);
  const el = h('<div class="buehne"></div>');
  el.append(ui.el, sheet(g, { onEnd: weiter, rerender: () => g.paint() }));
  return {
    el,
    da() { g.start(ui); window.proto = g; },
    neu: () => g.paint(),
    weg: () => g.destroy(),
    taste(t) {
      const s = { ArrowRight: g.cur + 1, ArrowLeft: g.cur - 1, ArrowUp: 0, ArrowDown: g.watch && g.cur >= N ? M : N, Home: 0, End: N }[t];
      if (s !== undefined) return g.go(s), true;
      const f = { h: () => g.hint(), z: () => g.reveal(), Escape: () => (location.hash = '#/o/' + oid) }[t];
      if (f) return f(), true;
    },
  };
}

/* ---------- Train: Openings wählen, dann üben oder Puzzles ---------- */
async function auswahl(art) {
  const { openings } = await hol('openings'), da = openings.filter((o) => rep.has(o.id));
  for (const id of [...wahl]) if (!rep.has(id)) wahl.delete(id);
  if (!wahl.size) rep.forEach((id) => wahl.add(id));
  const el = h('<section class="blatt"><div class="leiste"></div><div class="spalten"></div><div class="fuss"></div></section>'), [leiste, spalten, fuss] = el.children;
  const puzzle = art === 'puzzle', info = text('p', '');
  leiste.append(text('h1', puzzle ? 'Puzzles' : 'Perfektionieren'), text('p', puzzle ? 'Finde in einer Stellung aus deinem Repertoire den richtigen Zug' : 'Übe gemischt, bis jede Linie ohne Fehler sitzt'), h('<span class="luft"></span>'), reiter(puzzle ? '#/ueben/puzzle' : '#/ueben', [['Perfektionieren', '#/ueben'], ['Puzzles', '#/ueben/puzzle']]));
  const los = knopf(puzzle ? 'Puzzles starten' : 'Üben starten', () => (location.hash = '#/start/' + (puzzle ? 'puzzle' : 'ueben')), 'pri');
  const neu = () => { const l = openings.filter((o) => wahl.has(o.id)); info.textContent = l.length ? `${mehr(l.length, 'Opening', 'Openings')}, ${mehr(l.reduce((n, o) => n + o.variation_count, 0), 'Variation', 'Variationen')}` : 'Wähl mindestens ein Opening'; los.disabled = !l.length; kaesten.forEach((k, i) => k.setAttribute('aria-pressed', wahl.has(da[i].id))); };
  const kaesten = da.map((o) => { const b = h('<button class="eintrag"></button>'); b.append(stein(o.side), text('b', o.name), text('span', zahl(o.variation_count)), h('<i class="stand" style="--s:1"></i>')); b.onclick = () => { wahl.has(o.id) ? wahl.delete(o.id) : wahl.add(o.id); neu(); }; return b; });
  spalten.append(...kaesten);
  fuss.append(info, h('<span class="luft"></span>'), knopf('Repertoire einstellen', repAuf), los);
  neu();
  return { el };
}
async function zufall() {
  const { openings } = await hol('openings'), l = openings.filter((o) => (wahl.size ? wahl : rep).has(o.id)), o = await hol('openings/' + l[Math.floor(Math.random() * l.length)].id);
  return [o, o.variations[Math.floor(Math.random() * o.variations.length)]];
}

/* ---------- Puzzle ---------- */
async function puzzle() {
  let o, v, i, c, soll, fertig, gut = 0, von = 0, erster, zeile = 0;
  const g = geruest({ zug: (m) => versuch(m), legal: () => !fertig });
  const frage = h('<div class="say ask" role="status"><strong></strong><span></span></div>'), mark = h('<div class="mark"><i></i></div>'), info = h('<div></div>'), acts = unten();
  mark.append(frage);
  g.col.append(mark);
  g.tools.append(info, acts);
  const sag = (a, b, frag = true) => { frage.children[0].textContent = a; frage.children[1].textContent = b; frage.classList.toggle('ask', frag); g.b.el.classList.toggle('asking', frag); tief(mark, frage, zeile); };
  const malInfo = () => info.replaceChildren(kopf('Puzzles', von ? `${gut} von ${von} beim ersten Versuch` : 'Ein Zug aus deinem Repertoire'), ...(fertig ? [text('p', `${o.name}, ${v.title}`, 'hinweis')] : []));
  async function neu() {
    [o, v] = await zufall();
    const ich = o.side === 'b' ? 'b' : 'w', moegl = v.moves.map((m, k) => k).filter((k) => v.moves[k].color === ich && k >= Math.max(o.line.length, 4));
    i = moegl[Math.floor(Math.random() * moegl.length)] ?? v.moves.length - (v.moves.at(-1).color === ich ? 1 : 2);
    const s = spiel(v.moves.slice(0, i).map((m) => m.san));
    c = s.c; soll = v.moves[i].san; fertig = false; erster = true;
    g.b.flip = ich === 'b';
    g.b.drawCoords();
    g.b.set(c);
    g.zeig(c, s.m, v.moves[i - 1].arrows.filter(([a]) => c.get(a)).slice(0, 2).map(([a, z]) => [c.get(a).color === 'w' ? 'G' : 'R', a, z]));
    zeile = g.b.xy(s.m.to)[1];
    mark.style.setProperty('--y', zeile);
    frage.dataset.k = `Nach ${nr(i - 1)} ${de(s.m.san)}`;
    sag('Was spielst du?', 'Zieh auf dem Brett.');
    acts.replaceChildren(knopf('Tipp', () => { erster = false; sag('Was spielst du?', v.moves[i].hint || 'Schau, was der letzte Zug des Gegners will.'); }), knopf('Lösung', () => { erster = false; loes(); }));
    malInfo();
  }
  function loes() {
    const m = c.moves({ verbose: true }).find((x) => x.san === soll), n = new Chess(c.fen());
    n.move(soll);
    fertig = true; von++; gut += erster;
    g.zeig(n, m, v.moves[i].arrows.filter(([a, z]) => n.get(a) && a + z !== m.from + m.to).map(([a, z]) => [n.get(a).color === 'w' ? 'G' : 'R', a, z]));
    delete frage.dataset.k;
    sag(`${nr(i)} ${de(soll)}`, v.moves[i].comment, false);
    acts.replaceChildren(knopf('Nächstes Puzzle', neu, 'pri'), knopf('Linie üben', `#/t/${o.id}/${v.id}`));
    acts.firstChild.focus();
    malInfo();
  }
  function versuch(m) {
    if (m.san === soll) return loes();
    const pc = g.b.at.get(m.from), auch = v.moves[i].alternatives.find((a) => a.san === m.san && a.verdict === 'ok');
    g.b.slide(pc, [{ transform: g.b.tf(m.to), offset: 0.4 }, g.b.tf(m.from)], { duration: 300, easing: 'ease-out' });
    if (auch) return sag(`${de(m.san)} geht auch`, auch.comment + ' Gesucht ist ein anderer Zug.');
    erster = false;
    g.b.mark('bad', [m.to]);
    sag(`${de(m.san)} ist es nicht`, v.moves[i].hint || 'Schau, was der letzte Zug des Gegners will.');
  }
  await neu();
  return { ...g, da: () => tief(mark, frage, zeile) };
}

/* ---------- Konzepte: Das Brett zeigt, wovon der Absatz spricht ---------- */
/** „- Nach 1.e4 …: **6...Se5?** Antwort: **7.Da4+ Ld7 8.Dxb4** (…, Häufigkeit etwa 76 %). Warum.“ als spielbare Falle, sonst null. */
function falle(zeile) {
  const t = zeile.match(/^- Nach (.+?): \*\*(.+?)\*\* Antwort: \*\*(.+?)\*\* \((.*?)\)\.? ?(.*)$/);
  if (!t) return null;
  const c = new Chess(), vor = zuegeAus(t[1]);
  let m = null;
  try {
    for (const s of vor) m = c.move(s);
    const bilder = [{ c: new Chess(c.fen()), m }];
    for (const s of [...zuegeAus(t[2]), ...zuegeAus(t[3])]) { const z = c.move(s); bilder.at(-1).z = z; bilder.push({ c: new Chess(c.fen()), m: z }); }
    const f = bilder[0].z, NAME = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' }, letzte = bilder.at(-1).m, beute = bilder.slice(2).filter((b) => b.m.color !== f.color && b.m.captured && b.m.captured !== 'p').at(-1)?.m.captured;
    // Sätze, die selbst Zugfolgen aufzählen, sagt das Brett besser.
    const satz = t[5].split(/(?<=[^\s.]{2}[.!])\s+(?=[A-ZÄÖÜ])/).filter((x) => x && !/\d\.\S|[KDTLS]?x[a-h]\d|\.\.\./.test(x)).map(worte)[0];
    return {
      bilder, titel: /[kq]/.test(f.flags) ? 'Rochade' : `${NAME[f.piece]} ${f.captured ? 'schlägt' : 'nach'} ${f.to}`,
      warum: satz ?? (c.isCheckmate() ? 'Du setzt matt.' : beute ? `Du gewinnst ${{ n: 'einen Springer', b: 'einen Läufer', r: 'einen Turm', q: 'die Dame' }[beute]}.` : 'Danach stehst du klar besser.'),
      oft: t[4].match(/(\d+) %/)?.[1], matt: letzte.san.endsWith('#'),
    };
  } catch { return null; }
}
const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };
/** Was der Zug m angreift: König, wertvollere oder ungedeckte Figuren, höchstens zwei. */
const ziele = (c, m) => c.board().flat().filter((x) => x && x.color !== m.color && c.attackers(x.square, m.color).includes(m.to) && (WERT[x.type] > WERT[c.get(m.to).type] || !c.attackers(x.square, x.color).length)).sort((a, b) => WERT[b.type] - WERT[a.type]).slice(0, 2).map((x) => x.square);
async function konzepte(id) {
  const o = await hol('openings/' + id), teile = [], start = spiel(o.line.map((x) => x.san));
  for (const b of o.guide) {
    if (b.type !== 'text') { if (teile.length && !teile.at(-1).brett) teile.at(-1).brett = b; else teile.push({ md: '', brett: b }); continue; }
    for (const md of b.md.split(/^(?=## )/m).filter((x) => x.trim())) {
      if (!/^## Fallen/.test(md)) { teile.push({ md }); continue; }
      const alle = md.split('\n').filter((z) => z.startsWith('- ')), gut = alle.map(falle).filter(Boolean), rest = alle.filter((z) => !falle(z));
      if (gut.length) teile.push({ md: '## Fallen zum Bestrafen', falle: gut[0] }, ...gut.slice(1).map((f) => ({ md: '', falle: f })));
      if (rest.length) teile.push({ md: (gut.length ? '' : '## Fallen zum Bestrafen\n') + rest.join('\n') });
    }
  }
  const g = geruest(), roll = h('<div class="roll lesen" tabindex="0"></div>');
  g.ich = o.side === 'b' ? 'b' : 'w';
  if (o.side === 'b') { g.b.flip = true; g.b.drawCoords(); }
  const absatz = (md) => md.split(/\n+/).filter(Boolean).map((z) => { const t = z.match(/^(#+|>|-|\*)\s+(.*)/), e = text(!t ? 'p' : t[1][0] === '#' ? (t[1].length > 2 ? 'h3' : 'h2') : t[1] === '>' ? 'blockquote' : 'p', worte((t ? t[2] : z).replace(/[*_`]/g, '')).replace(/^(?![a-h][1-8])./, (x) => x.toUpperCase())); if (t && /[-*]/.test(t[1])) e.className = 'punkt'; return e; });
  let jetzt = null, uhr = 0, schritt = 0;
  const stuecke = teile.map((t) => {
    const e = h('<section></section>');
    e.append(...absatz(t.md));
    if (t.falle) {
      const f = t.falle, l = h('<div class="schritte"></div>');
      l.append(...f.bilder.map((_, k) => { const b = h(`<button aria-label="Stellung ${k + 1} von ${f.bilder.length}"></button>`); b.onclick = (ev) => { ev.stopPropagation(); zeig(t, e, k); }; return b; }));
      e.className = 'falle';
      e.append(text('h3', f.titel), text('p', f.warum), ...(f.oft ? [text('p', `${f.oft} von 100 spielen das`, 'unter')] : []), l);
    } else if (t.brett) e.append(text('p', worte(t.brett.caption), 'unter'));
    e.onclick = () => zeig(t, e, 0);
    roll.append(e);
    return e;
  });
  /** Falle: Der Pfeil kündigt den nächsten Zug an, dann wird er gespielt. ab = Schritt, den man selbst gewählt hat. */
  const spielFalle = (t, e, k, allein) => {
    clearTimeout(uhr);
    schritt = k;
    const { bilder } = t.falle, b = bilder[k];
    // Nach deinem Zug zeigen die Pfeile, was er angreift, sonst den nächsten Zug.
    const trifft = b.m?.color === g.ich && k ? ziele(b.c, b.m) : [];
    g.zeig(b.c, b.m, trifft.length ? trifft.map((s) => [b.m.color === 'w' ? 'G' : 'R', b.m.to, s]) : b.z ? [[b.z.color === 'w' ? 'G' : 'R', b.z.from, b.z.to]] : []);
    g.b.mark('bad', k === 1 ? [b.m.to] : []);
    g.faden((b.z ?? b.m).to, e);
    e.querySelectorAll('.schritte button').forEach((x, i) => { x.classList.toggle('da', i <= k); x.toggleAttribute('aria-current', i === k); });
    if (allein && k < bilder.length - 1 && !reduced()) uhr = setTimeout(() => spielFalle(t, e, k + 1, true), k ? 1500 : 1300);
  };
  const zeig = (t, e, k) => {
    if (jetzt === t && k === undefined) return;
    clearTimeout(uhr);
    jetzt = t;
    g.b.mark('bad', []);
    g.b.mark('p-green', []);
    if (t.falle) return spielFalle(t, e, k ?? 0, !k);
    if (!t.brett) { g.zeig(start.c, null); return g.faden(null, e); } // ohne eigenes Brett: Grundstellung, nichts markiert
    const c = new Chess(t.brett.fen), pf = [...t.brett.shapes.matchAll(/[A-Z]([a-h][1-8])([a-h][1-8])/g)].map((m) => [c.get(m[1])?.color === 'b' ? 'R' : 'G', m[1], m[2]]), l = t.brett.last_move;
    const felder = [...t.brett.shapes.matchAll(/[A-Z]([a-h][1-8])(?![a-h])/g)].map((m) => m[1]);
    g.zeig(c, null, pf); // letzter Zug bleibt unmarkiert: Gelb ist nur, wovon der Satz spricht
    g.b.mark('p-green', felder);
    g.faden(pf[0]?.[2] ?? felder[0] ?? l?.[1], e);
  };
  const lies = () => { const r = roll.getBoundingClientRect(), y = r.top + r.height * 0.12; let k = 0; stuecke.forEach((e, i) => { if (e.getBoundingClientRect().top <= y) k = i; }); if (stuecke[k]) zeig(teile[k], stuecke[k]); g.zieh(); };
  roll.addEventListener('scroll', lies, { passive: true });
  g.col.append(roll);
  g.zeig(start.c, start.m);
  const krumen = h('<p class="krumen"></p>'), a = text('a', o.name);
  a.href = '#/o/' + id;
  krumen.append(a);
  const inhalt = h('<div class="dahinter"></div>');
  stuecke.forEach((e) => e.querySelectorAll('h2').forEach((x) => { const b = text('button', x.textContent); b.onclick = () => roll.scrollTo({ top: e.offsetTop - roll.offsetTop, behavior: reduced() ? 'auto' : 'smooth' }); inhalt.append(b); }));
  const links = h('<div></div>');
  links.append(krumen, kopf('Konzepte und Pläne', 'Das Brett zeigt, wovon der Absatz spricht'), inhalt);
  g.tools.append(links, unten(knopf('Üben', () => (location.hash = `#/t/${id}/${o.variations[0].id}`), 'pri'), knopf('Zurück', `#/o/${id}`)));
  return { ...g, da: lies, weg() { clearTimeout(uhr); g.weg(); }, taste: (k) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[k]; if (s && jetzt?.falle?.bilder[schritt + s]) return zeig(jetzt, stuecke[teile.indexOf(jetzt)], schritt + s), true; const d = { ArrowDown: 80, ArrowUp: -80 }[k]; if (d) return roll.scrollBy({ top: d }), true; if (k === 'Escape' || (k === 'ArrowLeft' && !jetzt?.falle)) return (location.hash = '#/o/' + id), true; } };
}

/* ---------- Gegen Maia ---------- */
const partie = { side: 'w', theorie: 3, staerke: 1500 };
async function maia(id) {
  const { openings } = await hol('openings'), da = await hol('maia/status').catch(() => null);
  if (id) partie.side = openings.find((o) => o.id === id).side;
  let zuege = [], buch = [], laeuft = false, timer = 0, danach = 0, name = '';
  const g = geruest({ zug: (m) => zieh(m.san), legal: () => laeuft && g.b.chess.turn() === partie.side });
  const wer = h('<div></div>'), acts = unten(), feld = h('<div class="regler"></div>');
  g.tools.append(wer, acts);
  g.col.append(feld);
  const dreh = () => { g.b.flip = partie.side === 'b'; g.b.drawCoords(); g.b.set(spiel(zuege).c); };
  const gruppe = (t, k, l) => { const e = h('<div class="stell"><h2></h2><div class="wahl"></div></div>'); e.firstChild.textContent = t; for (const [w, n] of l) { const b = text('button', n); b.setAttribute('aria-pressed', partie[k] === w); b.onclick = () => { partie[k] = w; setup(); }; e.lastChild.append(b); } return e; };
  function setup() {
    laeuft = false; zuege = [];
    dreh();
    g.zeig(spiel([]).c, null);
    const s = h(`<div class="stell"><h2>Stärke des Gegners</h2><output></output><input type="range" min="1100" max="1900" step="100" aria-label="Stärke des Gegners"></div>`), [, out, r] = s.children;
    r.value = partie.staerke; out.textContent = partie.staerke;
    r.oninput = () => { partie.staerke = +r.value; out.textContent = r.value; r.style.setProperty('--s', (r.value - 1100) / 800); };
    r.style.setProperty('--s', (partie.staerke - 1100) / 800);
    feld.replaceChildren(gruppe('Deine Seite', 'side', [['w', 'Weiß'], ['b', 'Schwarz']]), gruppe('Nach der Theorie weiterspielen', 'theorie', [[0, '0 Züge'], [3, '3 Züge'], [6, '6 Züge']]), s);
    wer.replaceChildren(reiter('#/maia', [['Gegen Maia', '#/maia'], ['Analyse', '#/analyse']]), kopf('Gegen Maia', id ? openings.find((o) => o.id === id).name : 'Aus deinem Repertoire'), text('p', da?.available ? '' : 'Maia ist hier nicht installiert. Der Prototyp antwortet deshalb mit Zügen aus deinem Repertoire.', 'hinweis'));
    acts.replaceChildren(knopf('Partie starten', los, 'pri'));
  }
  async function los() {
    const l = openings.filter((o) => (id ? o.id === id : o.side === partie.side && (rep.has(o.id) || !openings.some((x) => x.side === partie.side && rep.has(x.id))))), o = await hol('openings/' + l[Math.floor(Math.random() * l.length)].id);
    buch = o.variations; name = o.name; laeuft = true; zuege = []; danach = 0;
    dreh();
    stand2();
    acts.replaceChildren(knopf('Aufgeben', setup));
    if (partie.side === 'b') antwort();
  }
  const passt = (z) => buch.filter((v) => v.moves.length >= z.length && z.every((s, i) => v.moves[i].san === s));
  function stand2(t) {
    const { c, m } = spiel(zuege);
    g.zeig(c, m);
    const drin = passt(zuege).length > 0;
    const l = h('<div class="roll zugliste"></div>');
    for (let i = 0; i < zuege.length; i += 2) l.append(text('p', `${nr(i)} ${de(zuege[i])}${zuege[i + 1] ? '   ' + de(zuege[i + 1]) : ''}`));
    feld.replaceChildren(text('h2', t ?? (drin ? 'Noch in der Theorie' : 'Theorie zu Ende')), l);
    wer.replaceChildren(kopf(name, `Du spielst ${partie.side === 'w' ? 'Weiß' : 'Schwarz'} gegen ${partie.staerke}`));
    l.scrollTop = l.scrollHeight;
  }
  function ende() { laeuft = false; stand2('Partie zu Ende'); acts.replaceChildren(knopf('Analysieren', '#/analyse/' + zuege.join(','), 'pri'), knopf('Neue Partie', setup)); }
  function zieh(san) {
    zuege.push(san);
    stand2();
    if (spiel(zuege).c.isGameOver()) return ende();
    const drin = passt(zuege).some((v) => v.moves.length > zuege.length);
    if (!drin && ++danach > partie.theorie * 2) return ende();
    if (spiel(zuege).c.turn() !== partie.side) antwort();
  }
  function antwort() {
    timer = setTimeout(() => {
      const v = passt(zuege).filter((x) => x.moves.length > zuege.length), c = spiel(zuege).c;
      // shortcut: Nach der Theorie zieht ein einfacher Ersatz (schlägt, sonst Zufall); in der App übernimmt Maia.
      const frei = c.moves(), s = v.length ? v[Math.floor(Math.random() * v.length)].moves[zuege.length].san : (frei.find((x) => x.includes('x')) ?? frei[Math.floor(Math.random() * frei.length)]);
      zieh(s);
    }, 450);
  }
  setup();
  return { ...g, weg() { clearTimeout(timer); g.weg(); } };
}

/* ---------- Analyse mit Stockfish ---------- */
async function analyse(weg) {
  let zuege = weg, w = null, tiefe = 0, zeilen = [], warte = false, aus = false;
  const g = geruest({ zug: (m) => { zuege = [...zuege, m.san]; mal(); } });
  const info = h('<div></div>'), wert = h('<output class="wert"></output>'), roll = h('<div class="roll"></div>'), liste = h('<div class="roll zugliste lauf"></div>'), balken = h('<div class="ev"><i></i></div>');
  g.el.querySelector('.bw').append(balken);
  info.append(reiter('#/analyse', [['Gegen Maia', '#/maia'], ['Analyse', '#/analyse']]), kopf('Analyse', 'Spiel Züge für beide Seiten'), liste);
  g.tools.append(info, unten(knopf('Zug zurück', () => { zuege = zuege.slice(0, -1); mal(); }), knopf('Brett drehen', () => { g.b.flip = !g.b.flip; g.b.drawCoords(); g.b.set(g.b.chess); mal(); }), knopf('Neu', () => { zuege = []; mal(); })));
  g.col.append(wert, roll);
  const fmt = (l) => (l.matt ? `Matt in ${Math.abs(l.matt)}` : (l.cp > 0 ? '+' : l.cp < 0 ? '−' : '') + (Math.abs(l.cp) / 100).toFixed(1).replace('.', ','));
  const such = () => { if (!w || aus) return; const { c } = spiel(zuege); zeilen = []; if (c.isGameOver()) { wert.textContent = c.isCheckmate() ? 'Matt' : 'Remis'; roll.replaceChildren(); return; } w.postMessage('stop'); warte = true; w.postMessage('isready'); };
  function mal() {
    const { c, m } = spiel(zuege);
    g.zeig(c, m);
    g.faden(null);
    liste.replaceChildren(...zuege.map((s, i) => { const b = text('button', `${i % 2 ? '' : nr(i)}${de(s)}`); if (i === zuege.length - 1) b.setAttribute('aria-current', 'true'); b.onclick = () => { zuege = zuege.slice(0, i + 1); mal(); }; return b; }));
    such();
  }
  function zeig() {
    const { c, m } = spiel(zuege), l = zeilen.filter(Boolean);
    if (!l.length) return;
    wert.textContent = fmt(l[0]);
    balken.firstChild.style.transform = `scaleY(${l[0].matt ? +(l[0].matt > 0) : 1 / (1 + 10 ** (-l[0].cp / 400))})`;
    const erste = l[0].pv[0];
    const r = reihen(g, l, {
      bau: (x) => { const d = new Chess(c.fen()), t = []; for (const u of x.pv.slice(0, 7)) { try { t.push(d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } } return [text('strong', de(t[0] ?? '')), text('b', t.slice(1).map(de).join(' ')), text('span', fmt(x))]; },
      zeig: (x, e) => { const f = c.turn() === 'w' ? 'G' : 'R'; g.b.arrows([[f, x.pv[0].slice(0, 2), x.pv[0].slice(2, 4)]]); g.faden(x.pv[0].slice(2, 4), e); },
      los: (x) => { const d = new Chess(c.fen()), u = x.pv[0]; zuege = [...zuege, d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san]; mal(); },
    });
    r.zeilen.forEach((e) => r.roll.append(e));
    roll.replaceChildren(...r.zeilen, text('p', `Stockfish, Tiefe ${tiefe}`, 'hinweis'));
    r.waehl(Math.max(0, l.findIndex((x) => x.pv[0] === erste)));
  }
  mal();
  return {
    ...g,
    da() {
      wert.textContent = '…';
      const ohne = () => { aus = true; wert.textContent = ''; roll.replaceChildren(text('p', 'Stockfish konnte nicht starten. Lade die Seite neu.', 'hinweis')); };
      try { w = new Worker('/engine/stockfish-19-lite-single.js'); } catch { return ohne(); }
      w.onerror = ohne;
      w.onmessage = ({ data }) => {
        const s = String(data);
        if (s === 'uciok') { w.postMessage('setoption name MultiPV value 3'); return such(); }
        if (s === 'readyok') { warte = false; w.postMessage('position fen ' + spiel(zuege).c.fen()); return w.postMessage('go depth 16 movetime 2500'); }
        if (warte) return; // gehört noch zur alten Stellung
        const x = s.match(/ depth (\d+) .*multipv (\d) score (cp|mate) (-?\d+).* pv (.+)/);
        if (x) { const v = +x[4] * (spiel(zuege).c.turn() === 'w' ? 1 : -1); tiefe = +x[1]; zeilen[x[2] - 1] = { [x[3] === 'cp' ? 'cp' : 'matt']: v, pv: x[5].trim().split(' ') }; if (tiefe >= 8 && +x[2] === zeilen.length && tiefe % 4 === 0) zeig(); }
        else if (s.startsWith('bestmove')) zeig();
      };
      w.postMessage('uci');
    },
    weg() { w?.terminate(); g.weg(); },
    taste(k) { if (k === 'ArrowLeft' && zuege.length) return (zuege = zuege.slice(0, -1)), mal(), true; },
  };
}

/* ---------- Insights ---------- */
const TABS = [['Openings', '#/insights'], ['Zeiten', '#/insights/zeiten'], ['Übung', '#/insights/uebung']];
async function insights() {
  const [d, { openings, names }] = await Promise.all([hol('insights/openings'), hol('openings')]);
  const g = geruest(), nach = Object.fromEntries(Object.entries(names).map(([k, v]) => [v, k.split(' ')]).reverse()), kurz = h('<div></div>'), t = d.total;
  const zuege = (x) => openings.find((o) => o.name === x.opening && o.side === x.color)?.line.map((y) => y.san) ?? openings.find((o) => o.name === x.opening)?.line.map((y) => y.san) ?? nach[x.opening] ?? null;
  const liste = reihen(g, d.openings.slice(0, 60), {
    bau: (x) => [stein(x.color), text('b', x.opening), text('span', proz(x.score)), h(`<i class="stand" style="--s:${x.score}"></i>`)],
    zeig: (x, e) => {
      const z = zuege(x), s = spiel(z ?? []);
      if (g.b.flip !== (x.color === 'b')) { g.b.flip = x.color === 'b'; g.b.drawCoords(); g.b.set(s.c); }
      g.zeig(s.c, s.m);
      g.faden(s.m?.to, e);
      if (!s.m) e.classList.add('an');
      const zeile = (a, b) => { const p = h('<p class="wertzeile"></p>'); p.append(text('span', a), text('b', b)); return p; };
      kurz.replaceChildren(kopf(x.opening, `Mit ${x.color === 'w' ? 'Weiß' : 'Schwarz'}${openings.some((o) => o.name === x.opening && o.side === x.color && rep.has(o.id)) ? '' : ', nicht in deinem Repertoire'}`), zeile('Partien', zahl(x.games)), zeile('Siege, Remis, Niederlagen', `${x.wins}, ${x.draws}, ${x.losses}`), zeile('Theorie verlassen nach', x.avg_book_exit_move ? `${String(x.avg_book_exit_move).replace('.', ',')} Zügen` : 'unbekannt'), zeile('Punkte, wenn du abweichst', proz(x.after_book.own_deviation.score)), zeile('Punkte, wenn der Gegner abweicht', proz(x.after_book.opponent_deviation.score)));
    },
    los: (x) => { const o = openings.find((y) => y.name === x.opening && y.side === x.color); location.hash = o ? '#/o/' + o.id : '#/z/' + (zuege(x) ?? []).join(','); },
  });
  liste.roll.append(...liste.zeilen);
  g.tools.append(h('<div></div>'), text('p', `${zahl(t.games)} Partien, ${proz(t.score)} der Punkte`, 'hinweis'));
  g.tools.firstChild.append(reiter('#/insights', TABS), kurz);
  g.col.append(liste.roll);
  return { ...g, da: () => liste.waehl(0), taste: (k) => (liste.taste(k) ? true : k === 'ArrowRight' ? (liste.los(), true) : false) };
}
/** Eine Kurve, eine Farbe, eine Achse. Überfahren oder Pfeiltasten zeigen den Wert, darunter dieselben Zahlen als Tabelle. */
function kurve(daten, { wert, max, min = 0, linie50, name, fmt, skala }) {
  const B = 1000, H = 300, el = h(`<figure class="kurve"><figcaption></figcaption><div class="plot" tabindex="0" role="img"><svg viewBox="0 0 ${B} ${H}" preserveAspectRatio="none" aria-hidden="true"></svg><i class="kreuz"></i><i class="punkt"></i></div><div class="achse"></div></figure>`);
  const [cap, plot, achse] = el.children, [svg, kreuz, punkt] = plot.children, X = (i) => ((i + 0.5) / daten.length) * B, Y = (v) => H - ((v - min) / (max - min)) * H;
  svg.innerHTML = `${linie50 !== undefined ? `<line class="basis" x1="0" x2="${B}" y1="${Y(linie50)}" y2="${Y(linie50)}"/>` : ''}<path class="wertlinie" pathLength="1" d="M${daten.map((d, i) => `${X(i).toFixed(1)} ${Y(wert(d)).toFixed(1)}`).join('L')}"/>`;
  achse.append(...daten.map((d, i) => text('span', daten.length > 12 && i % 3 ? '' : d.kurz ?? d.label)));
  for (const [v, t] of skala) { const s = text('span', t, 'skala'); s.style.top = (Y(v) / H) * 100 + '%'; plot.append(s); }
  plot.setAttribute('aria-label', `${name}: ${daten.map((d) => `${d.label} ${fmt(d)}`).join(', ')}`);
  let k = -1;
  const zeig = (i) => { k = Math.max(0, Math.min(daten.length - 1, i)); const x = (X(k) / B) * 100 + '%'; kreuz.style.left = punkt.style.left = x; punkt.style.top = (Y(wert(daten[k])) / H) * 100 + '%'; cap.replaceChildren(text('b', name), text('span', `${daten[k].label}: ${fmt(daten[k])}`)); };
  plot.onpointermove = (e) => { const r = plot.getBoundingClientRect(); zeig(Math.floor(((e.clientX - r.left) / r.width) * daten.length)); };
  plot.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); zeig(k + d); } };
  zeig(daten.reduce((a, d, i) => (wert(d) > wert(daten[a]) ? i : a), 0));
  return el;
}
const tafel = (kopfzeile, zeilen) => { const t = h('<table><thead><tr></tr></thead><tbody></tbody></table>'); kopfzeile.forEach((x) => t.tHead.rows[0].append(text('th', x))); zeilen.forEach((z) => { const r = t.tBodies[0].insertRow(); z.forEach((x) => r.append(text('td', x))); }); return t; };
async function zeiten() {
  const [std, tag, lang, zeit] = await Promise.all([hol('insights/winrate?by=hour'), hol('insights/winrate?by=weekday'), hol('insights/winrate?by=length'), hol('insights/time')]);
  const el = h('<section class="blatt"><div class="leiste"></div><div class="mitte"></div></section>'), [leiste, m] = el.children, f = (d) => `${proz(d.score)} in ${mehr(d.games, 'Partie', 'Partien')}`;
  leiste.append(text('h1', 'Wann du punktest'), h('<span class="luft"></span>'), reiter('#/insights/zeiten', TABS));
  // Stunden mit wenigen Partien schwanken stark, darum je drei Stunden zusammen.
  const b = []; for (let i = 0; i < 24; i += 3) { const x = std.buckets.filter((y) => y.key >= i && y.key < i + 3), n = x.reduce((s, y) => s + y.games, 0); if (n) b.push({ label: `${i} bis ${i + 3} Uhr`, kurz: `${i}–${i + 3}`, games: n, score: x.reduce((s, y) => s + y.wins + y.draws / 2, 0) / n }); }
  m.append(kurve(b, { name: 'Punkte nach Uhrzeit', wert: (d) => d.score, min: 0.3, max: 0.7, linie50: 0.5, fmt: f, skala: [[0.7, '70 %'], [0.5, '50 %'], [0.3, '30 %']] }));
  const zwei = h('<div class="zwei"></div>'), a = h('<div></div>'), c = h('<div></div>'), tt = zeit.time_trouble_games;
  a.append(text('h2', 'Nach Wochentag'), tafel(['Tag', 'Partien', 'Punkte'], tag.buckets.map((x) => [x.label, zahl(x.games), proz(x.score)])));
  c.append(text('h2', 'Nach Länge der Partie'), tafel(['Züge', 'Partien', 'Punkte'], lang.buckets.map((x) => [x.label, zahl(x.games), proz(x.score)])), text('p', `In Zeitnot holst du ${proz(tt.with.score)} der Punkte, sonst ${proz(tt.without.score)}.`, 'hinweis'));
  zwei.append(a, c);
  m.append(zwei);
  return { el };
}
async function uebung() {
  const el = h('<section class="blatt"><div class="leiste"></div><div class="mitte"></div></section>'), [leiste, m] = el.children, tage = Object.entries(store.activity).slice(-30).map(([d, x]) => ({ label: `${+d.slice(8)}.${+d.slice(5, 7)}.`, ...x }));
  leiste.append(text('h1', 'Was du geübt hast'), h('<span class="luft"></span>'), reiter('#/insights/uebung', TABS));
  if (!tage.length) m.append(text('p', 'Noch keine Linie geübt', 'hinweis'));
  else m.append(kurve(tage, { name: 'Linien pro Tag', wert: (d) => d.lines, max: Math.max(1, ...tage.map((d) => d.lines)), skala: [[Math.max(1, ...tage.map((d) => d.lines)), zahl(Math.max(...tage.map((d) => d.lines)))], [0, '0']], fmt: (d) => `${mehr(d.lines, 'Linie', 'Linien')}, ${d.clean} ohne Fehler` }), h('<div class="zwei"></div>'));
  m.querySelector('.zwei')?.append(tafel(['Tag', 'Linien', 'Ohne Fehler', 'Gegen Maia'], [...tage].reverse().map((d) => [d.label, zahl(d.lines), zahl(d.clean), zahl(d.maia)])));
  return { el };
}

/* ---------- Suche ---------- */
/** Suchfeld als Pille, um die eine Linie läuft. */
function pille(e) { e.classList.add('pille'); e.append(h('<span class="um" aria-hidden="true"><i></i></span>')); return e; }
const suche = document.getElementById('suche'), feld = suche.querySelector('input'), treffer = suche.querySelector('.treffer');
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const geist = suche.querySelector('.geist'), knopfSuche = document.getElementById('suchen');
let vorschlag = '';
/** Nur Openings. Der beste Treffer steht grau im Feld weitergeschrieben, Tab oder Pfeil rechts übernimmt ihn. */
async function finde() {
  const { openings } = await hol('openings'), q = norm(feld.value).trimStart(), w = q.split(/\s+/).filter(Boolean);
  const rang = (o) => { const n = norm(o.name); return n.startsWith(q) ? 0 : n.split(/[\s-]+/).some((x) => x.startsWith(w[0])) ? 1 : 2; };
  const da = openings.filter((o) => (w.length ? w.every((x) => norm(o.name).includes(x)) : rep.has(o.id))).sort((a, b) => (w.length ? rang(a) - rang(b) : 0) || rep.has(b.id) - rep.has(a.id) || (w.length ? a.name.length - b.name.length : b.variation_count - a.variation_count));
  vorschlag = da[0]?.name ?? '';
  const vorn = vorschlag && norm(vorschlag).startsWith(q) && feld.value === feld.value.trimStart();
  geist.replaceChildren(text('i', feld.value), text('span', !vorschlag || norm(vorschlag) === q ? '' : vorn ? vorschlag.slice(feld.value.length) : `, ${vorschlag}`));
  suche.classList.toggle('tab', !!geist.lastChild.textContent);
  treffer.replaceChildren(...da.slice(0, 8).map((o) => { const e = h('<a class="reihe"></a>'); e.href = '#/o/' + o.id; e.append(stein(o.side), text('b', o.name), text('span', `${seite(o)}, ${rep.has(o.id) ? 'im Repertoire' : mehr(o.variation_count, 'Variation', 'Variationen')}`)); e.onclick = () => zu(); return e; }), ...(da.length ? [] : [text('p', w.length ? 'Kein Opening gefunden' : 'Schreib den Namen eines Openings', 'hinweis')]));
}
feld.oninput = finde;
const suchPille = pille(suche.querySelector('label'));
/** Das Suchfeld wächst aus der Pille in der Kopfzeile heraus und läuft beim Schließen dorthin zurück. Es ist ein einziges
 *  Element, darum Breite und Höhe statt scale: So bleiben Rundung und Rahmen in jedem Bild scharf. */
const KURVE = 'cubic-bezier(0.32, 0.72, 0, 1)';
let lauf2 = [];
const flug = (hin, dauer) => {
  const von = knopfSuche.getBoundingClientRect(), nach = suchPille.getBoundingClientRect();
  const klein = { width: `${von.width}px`, height: `${von.height}px`, transform: `translate(${von.left - nach.left}px, ${von.top - nach.top}px)` }, gross = { width: `${nach.width}px`, height: `${nach.height}px`, transform: 'none' };
  const o = { duration: dauer, easing: KURVE, fill: 'both' }, dreh = (l) => (hin ? l : [...l].reverse());
  lauf2 = [suchPille.animate(dreh([klein, gross]), o), suche.animate(dreh([{ opacity: 0 }, { opacity: 1 }]), { ...o, pseudoElement: '::backdrop' }), treffer.animate(dreh([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }]), hin ? { ...o, delay: 120 } : { ...o, duration: 90 })];
  return Promise.all(lauf2.map((a) => a.finished));
};
const still2 = () => { lauf2.forEach((a) => a.cancel()); lauf2 = []; };
const auf = (geklickt) => {
  still2();
  if (!suche.open) suche.showModal();
  feld.select();
  finde();
  knopfSuche.style.visibility = 'hidden'; // sie ist ja gerade unterwegs
  if (geklickt === true && !reduced()) flug(true, 380).then(still2, () => {});
};
const zu = () => { if (!suche.open) return; if (reduced()) return suche.close(); still2(); flug(false, 240).then(() => suche.close(), () => {}); };
suche.onclose = () => { still2(); knopfSuche.style.visibility = ''; };
suche.oncancel = (e) => { e.preventDefault(); zu(); };
knopfSuche.onclick = () => auf(true);
suche.onclick = (e) => { if (e.target === suche) zu(); };
suche.onkeydown = (e) => {
  const l = [feld, ...treffer.querySelectorAll('a')], i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'Escape') { e.preventDefault(); return zu(); } // sonst leert Chromium erst das Feld
  if (d) { e.preventDefault(); l[(i + d + l.length) % l.length].focus(); }
  else if (i === 0 && geist.lastChild?.textContent && !e.shiftKey && (e.key === 'Tab' || (e.key === 'ArrowRight' && feld.selectionStart === feld.value.length))) { e.preventDefault(); feld.value = vorschlag; finde(); }
  else if (e.key === 'Enter' && i === 0) treffer.querySelector('a')?.click();
};

/* ---------- Einstellungen und Repertoire ---------- */
const einst = document.getElementById('einst'), repEl = document.getElementById('rep'), repFeld = repEl.querySelector('input'), repListe = repEl.querySelector('.haken');
const partien = async () => { const d = await hol('insights/openings').catch(() => ({ openings: [] })); return (o) => d.openings.find((x) => x.opening === o.name && x.color === o.side)?.games ?? 0; };
/** Standard: die zwei meistgespielten Openings je Farbe; ohne eigene Partien die mit den meisten Variationen. */
async function standard() {
  const { openings } = await hol('openings'), n = await partien();
  return ['w', 'b'].flatMap((s) => openings.filter((o) => o.side === s && o.line.length).sort((a, b) => n(b) - n(a) || b.variation_count - a.variation_count).slice(0, 2)).map((o) => o.id);
}
async function repAuf() {
  einst.hidePopover();
  const { openings } = await hol('openings'), n = await partien(), info = repEl.querySelector('.fuss p');
  const zaehl = () => { const l = openings.filter((o) => rep.has(o.id)); info.textContent = `${zahl(l.filter((o) => o.side === 'w').length)} mit Weiß, ${zahl(l.filter((o) => o.side === 'b').length)} mit Schwarz`; };
  let farbe = filter.side; // beginnt mit der Farbe, die gerade auf dem Brett ist
  repEl.querySelector('.farbe')?.remove();
  repEl.querySelector('h2').after(farbwahl(farbe, (k) => { farbe = k; repFeld.oninput(); }));
  const gruppen = ['w', 'b'].map((s) => {
    const el = h(`<div role="group" aria-label="Openings mit ${s === 'w' ? 'Weiß' : 'Schwarz'}"></div>`);
    el.dataset.s = s;
    const l = openings.filter((o) => o.side === s && o.line.length).sort((a, b) => rep.has(b.id) - rep.has(a.id) || n(b) - n(a) || a.name.localeCompare(b.name));
    el.append(...l.map((o) => {
      const e = h('<label class="zeile"><input type="checkbox"></label>'), c = e.firstChild;
      c.checked = rep.has(o.id);
      c.onchange = () => { if (c.checked) rep.add(o.id); else rep.delete(o.id); wahl.clear(); merken(); zaehl(); };
      e.append(text('b', o.name), text('span', n(o) ? mehr(n(o), 'Partie', 'Partien') : ''));
      e.dataset.t = norm(o.name);
      return e;
    }));
    return el;
  });
  const leer = text('p', '', 'hinweis');
  repFeld.value = '';
  repFeld.oninput = () => { const w = norm(repFeld.value).split(/\s+/); let da = 0; for (const x of gruppen) { let k = 0; x.querySelectorAll('.zeile').forEach((e) => { e.hidden = !w.every((y) => e.dataset.t.includes(y)); k += !e.hidden; }); x.hidden = x.dataset.s !== farbe; if (!x.hidden) da = k; } leer.hidden = !!da; leer.textContent = `Nichts mit ${farbe === 'w' ? 'Weiß' : 'Schwarz'} gefunden`; repListe.scrollTop = 0; };
  repListe.replaceChildren(...gruppen, leer);
  repFeld.oninput();
  zaehl();
  repEl.showModal();
  repFeld.focus();
}
pille(repEl.querySelector('label'));
repEl.onclick = (e) => { if (e.target === repEl) repEl.close(); };
repEl.onclose = () => { if (!live?.neu) { live = live && { weg: live.weg }; route(); } }; // ein laufendes Training bleibt stehen
document.getElementById('repauf').onclick = repAuf;
einst.querySelectorAll('[data-o]').forEach((c) => { c.onchange = () => { opts[c.dataset.o] = c.checked; live?.neu?.(); }; });
einst.addEventListener('toggle', () => einst.querySelectorAll('[data-o]').forEach((c) => { c.checked = opts[c.dataset.o]; }));

/* ---------- Wege ---------- */
let live = null, lauf = 0;
async function zeige(p) {
  const n = ++lauf;
  let s;
  try { s = await p; } catch (e) { console.warn(e); s = { el: h('<section class="blatt"><div class="mitte"><h1>Diese Seite gibt es nicht</h1><p class="hinweis">Vielleicht läuft der Server nicht, oder die Adresse ist falsch.</p><p><a class="btn pri" href="#/">Zu den Openings</a></p></div></section>') }; }
  if (n !== lauf) return s.weg?.(); // inzwischen woanders hin
  live?.weg?.();
  live = s;
  stage.replaceChildren(s.el);
  s.da?.();
  s.zieh?.();
  if (!reduced()) for (const e of s.el.querySelectorAll('.col, .spalten, .mitte')) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
}
async function route() {
  const [, a = '', b = '', c = ''] = decodeURIComponent(location.hash || '#/').split('/');
  const bereich = { '': 0, l: 0, z: 0, o: 0, t: 0, k: 0, ueben: 1, start: 1, maia: 2, analyse: 2, insights: 3 }[a];
  document.querySelectorAll('.kopf nav a').forEach((x, i) => (i === bereich ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  if (a === 'z' && live?.weiter && live.side === filter.side) return live.weiter(b ? b.split(',') : []);
  document.body.classList.toggle('lernt', a === 'l' || a === 't' || (a === 'start' && b === 'ueben'));
  if (a === 'start' && b === 'ueben') { const [o, v] = await zufall(); return void location.replace(`#/t/${o.id}/${v.id}`); }
  await zeige(
    a === '' ? anfang() : a === 'l' ? lernen(b, c) : a === 'z' ? baum(b ? b.split(',') : []) : a === 'o' ? opening(b) : a === 't' ? lernen(b, c) : a === 'a' ? training(b, c, true) : a === 'k' ? konzepte(b) : a === 'ueben' ? auswahl(b) : a === 'start' ? puzzle() : a === 'maia' ? maia(b) : a === 'analyse' ? analyse(b ? b.split(',') : []) : a === 'insights' ? (b === 'zeiten' ? zeiten() : b === 'uebung' ? uebung() : insights()) : Promise.reject(Error(a)),
  );
}
addEventListener('hashchange', route);
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return auf(); }
  if (e.ctrlKey || e.metaKey || e.altKey || suche.open || repEl.open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector(':popover-open')) return;
  if (e.key === '/') { e.preventDefault(); return auf(); }
  if (live?.taste?.(e.key.length === 1 ? e.key.toLowerCase() : e.key)) e.preventDefault();
});
try { store = (await hol('progress')).store ?? store; store.variations ??= {}; store.activity ??= {}; } catch { /* ohne Lernstand steht überall 0 */ }
{ // Tage in Folge, heute darf noch fehlen
  let n = 0; const d = new Date(), key = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!store.activity[key()]) d.setDate(d.getDate() - 1);
  while (store.activity[key()]?.lines) { n++; d.setDate(d.getDate() - 1); }
  document.getElementById('serie').textContent = mehr(n, 'Tag', 'Tage') + ' in Folge';
}
{ const { openings } = await hol('openings').catch(() => ({ openings: [] })), da = new Set(openings.map((o) => o.id)); rep = new Set((Array.isArray(gemerkt.rep) ? gemerkt.rep : await standard().catch(() => [])).filter((id) => da.has(id))); }
window.seite = { get rep() { return rep; }, get live() { return live; } };
route();

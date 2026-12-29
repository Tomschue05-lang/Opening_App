// Die Lerneinheit: zeigen, nachspielen, von vorn ohne Hilfe, jede Runde ein Stück weiter. Am Ende eine Partie.
// Eingaben sind nie gesperrt: Im Zug des Gegners zieht man voraus, jede andere Pause endet beim Anfassen des Bretts.
import { Chess } from './chess.js';
import { Board, INOUT, vorausZiele, OUT, play, reduced } from './brett.js';
import { opts } from './training.js';
import { strich } from './designs.js';
import { h } from './teile.js';
import { absicht, bedroht, grund, strafe } from './grund.js';
import { gegnerzug, vorladen } from './gegner.js';

const TON = new URL('../sounds/', import.meta.url), dateien = { ich: 'move-self', er: 'move-opponent', schlag: 'capture', rochade: 'castle', schach: 'move-check', ende: 'game-end' };
function ton(k) { if (opts.sound) new Audio(new URL(dateien[k] + '.mp3', TON)).play().catch(() => {}); } // ohne Freigabe bleibt es still
const klang = (m, wer) => ton(/[kq]/.test(m.flags) ? 'rochade' : /[+#]/.test(m.san) ? 'schach' : m.captured ? 'schlag' : wer);
const stellung = (c) => c.fen().split(' ').slice(0, 4).join(' ');

/** Welche Halbzüge die nächste Runde umfasst. eigene = eigene Halbzüge des Wegs, kennt(i) = schon gezeigt. Erst drei neue Züge, danach je zwei. */
export function runde(eigene, kennt) {
  const neu = eigene.filter((i) => !kennt(i));
  if (!neu.length) return { bis: eigene.at(-1), neu: [] };
  const block = neu.slice(0, neu.length === eigene.length ? 3 : 2);
  return { bis: block.at(-1), neu: block };
}

export function lerne(o, lek, { zurueck, fertig = [], merke = () => {} }) {
  const ich = lek.side, el = h(`<section class="v linie lek"><div class="tools"><a class="btn" href="${zurueck}">Beenden</a><ol class="kap"></ol></div><div class="bw"></div><div class="col"><div class="say" role="status"><strong></strong><span></span><div class="tun"></div></div></div></section>`);
  const q = (s) => el.querySelector(s), say = q('.say'), tun = q('.tun'), kette = h('<ol class="kette" aria-label="Deine Züge"></ol>');
  const be = document.createElement('div');
  q('.bw').append(kette, be);
  // Kapitel, Partie, dann die Linien zum Vertiefen: So behalten gespeicherte Nummern ihre Bedeutung.
  const PARTIE = lek.kapitel.length, alle = [...lek.kapitel, { titel: 'Partie', merk: '', wege: [], w: {} }, ...(lek.vertiefen ?? [])];
  const da = new Set(fertig), wissen = new Map(); // Stellung → wie oft ohne Hilfe richtig
  let c = new Chess(), kap = alle.findIndex((_, i) => !da.has(i)), soll = null, frei = null, frage = null, frageZiel = null, los = null, denkt = false, lauf = 0, weg = [], letzter = null, taste = null;
  // Überlegt der Gegner, zieht man voraus. Jede andere Pause endet, sobald man das Brett anfasst.
  const b = new Board(be, { grab: () => { if (!denkt) eile(); }, tryMove: ziehe });
  b.flip = ich === 'b';
  b.pfeil = strich;
  b.drawCoords();
  b.legal = (sq) => (soll || frei ? c.moves({ square: sq, verbose: true }).map((m) => m.to) : []);
  b.voraus = (sq) => (soll || frei || taste || c.isGameOver() || c.get(sq)?.color !== ich || b.chess.fen() !== c.fen() ? [] : vorausZiele(c, sq));
  b.ask = (sq) => { if (!frage) return false; if (sq) frage(sq); return true; };

  /* ---------- Anzeige ---------- */
  const farbe = (sq) => (b.chess.get(sq)?.color === 'b' ? 'R' : 'G');
  const malen = (p = {}) => {
    for (const k of ['dran', 'ziel', 'gefahr', 'bad']) b.mark(k, p[k] ?? []);
    b.arrows((p.a ?? []).map(([x, blass]) => [farbe(x.slice(0, 2)), x.slice(0, 2), x.slice(2), blass]));
  };
  /** Der Satz steht immer an derselben Stelle. */
  const sage = (t, zusatz = '', ...knoepfe) => {
    const [a, d] = say.children;
    if (a.textContent !== t) play(a, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 180, easing: OUT });
    a.textContent = t; d.textContent = zusatz;
    tun.replaceChildren(...knoepfe);
  };
  const knopf = (t, f, pri) => { const x = h(`<button class="btn${pri ? ' pri' : ''}"></button>`); x.textContent = t; x.onclick = f; return x; };
  const zeigs = () => knopf('Zeig’s mir', () => hilf());
  const eintrag = (k, i, nr = i + 1) => {
    const e = h('<li><button><b></b><span></span></button></li>'), k0 = e.firstChild;
    k0.firstChild.textContent = nr; k0.lastChild.textContent = da.has(i) && k.merk && i < PARTIE ? k.merk : k.titel;
    if (k.name) { const n = document.createElement('small'); n.textContent = k.name; k0.lastChild.append(n); }
    e.className = [i === kap ? 'now' : da.has(i) ? 'done' : '', i > PARTIE ? 'tief' : '', (k.zu ?? i) === (alle[kap].zu ?? kap) ? 'nah' : ''].join(' ').trim();
    if (i === kap) k0.setAttribute('aria-current', 'step');
    k0.onclick = () => beginne(i);
    return e;
  };
  /** Linien stehen unter ihrem Kapitel, sobald es sitzt. */
  const liste = () => {
    const l = alle.slice(0, PARTIE + 1).flatMap((k, i) => [eintrag(k, i), ...alle.map((x, j) => [x, j]).filter(([x, j]) => x.zu === i && (da.has(i) || j === kap)).map(([x, j], n) => eintrag(x, j, 'abcdefgh'[n]))]);
    if (lek.vertiefen && !lek.vertiefen.some((x) => da.has(x.zu))) { const e = h('<li class="spaeter"></li>'); e.textContent = `Danach: ${lek.vertiefen.length} Linien zum Vertiefen`; l.push(e); }
    const ol = q('.kap'), jetzt = l.find((e) => e.classList.contains('now'));
    ol.replaceChildren(...l);
    ol.scrollTop = jetzt.offsetTop + jetzt.offsetHeight - ol.clientHeight; // auf niedrigen Bildschirmen scrollt die Liste mit
  };
  /** Was nach k dran ist: das nächste Kapitel, danach die häufigste offene Linie, sonst die Partie. */
  const danach = (k) => { if (k < PARTIE) return k + 1; const i = alle.findIndex((x, j) => j > PARTIE && !da.has(j) && da.has(x.zu)); return i < 0 ? PARTIE : i; };
  /** Die eigenen Züge als Kette von Figuren: gefüllt = gespielt, blass = kennst du schon, Punkt = kommt noch. */
  const kettenbild = (jetzt) => {
    const d = new Chess(), eig = [];
    weg.forEach((s) => { const k = stellung(d), m = d.move(s); if (m.color === ich) eig.push([k, m]); });
    kette.replaceChildren(...eig.map(([k, m], i) => {
      const e = h('<li></li>'), kennt = wissen.has(k) || i < jetzt;
      e.className = i < jetzt ? 'da' : i === jetzt ? 'jetzt' : '';
      if (kennt) e.innerHTML = `<img alt="" src="pieces/${ich}${(/[kq]/.test(m.flags) ? 'r' : m.piece).toUpperCase()}.svg">`;
      return e;
    }));
  };

  /* ---------- Ablauf ---------- */
  const eile = () => { const f = los; los = null; f?.(); };
  const ruhe = (ms) => { const n = lauf; return new Promise((ok, weg) => { const t = setTimeout(eile, ms); los = () => { clearTimeout(t); n === lauf ? ok() : weg(ENDE); }; }); };
  /** Der Gegner überlegt mindestens ms und so lange, bis sein Zug da ist. */
  const denke = async (ms, zug) => { const n = lauf; denkt = true; try { await ruhe(ms); const z = await zug; if (n !== lauf) throw ENDE; return z; } finally { if (n === lauf) denkt = false; } };
  const ENDE = Symbol('ende'), lesen = (t) => 900 + t.split(' ').length * 190;
  /** Der Satz bleibt stehen, bis man weitergeht: Knopf, Enter oder Griff ans Brett. */
  const verstanden = () => { const n = lauf; tun.replaceChildren(knopf('Verstanden', eile, true)); taste = eile; return new Promise((ok, weg) => { los = () => { taste = null; tun.replaceChildren(); n === lauf ? ok() : weg(ENDE); }; }); };
  const stopp = () => { lauf++; denkt = false; soll = frei = frage = frageZiel = null; b.el.classList.remove('asking'); b.vergiss(); eile(); };
  const starte = (f) => { stopp(); f().catch((e) => { if (e !== ENDE) throw e; }); };
  const setze = (m, wer) => { const x = c.move(m); b.move(x, new Chess(c.fen()), wer === 'er' ? 250 : 180); b.mark('last', [x.from, x.to]); klang(x, wer); letzter = x; return x; };
  /** Figur, Pfeil und Ziel: auf Wunsch oder nach zwei Fehlern. Geholfen heißt: Dieser Zug zählt noch nicht als gekonnt. */
  const hilf = () => {
    if (!soll) return;
    const { from, to } = soll.m;
    soll.hilfe = true;
    malen({ dran: [from], ziel: [to], a: [[from + to]] });
    sage(soll.text);
  };
  const abfrage = () => {
    malen({ gefahr: soll.not.map((x) => x.slice(2)), a: soll.not.map((x) => [x]) });
    sage(soll.lage, soll.fehler ? 'Noch ein Versuch.' : 'Was spielst du?', zeigs());
  };
  /** Ein eigener Zug. neu = wird zum ersten Mal gezeigt, ende = danach spielt er das Häppchen allein. */
  async function eigener(san, kapitel, ply, neu, nummer, ende = false) {
    const vor = new Chess(c.fen()), m = vor.moves({ verbose: true }).find((x) => x.san === san), key = stellung(c), hand = kapitel?.w[ply + san] ?? kapitel?.w[san] ?? alle.find((k) => k.w[san])?.w[san];
    const g = hand ? { text: hand[0], a: hand[1] ? [hand[1]] : [] } : grund(vor, m, letzter);
    const lage = letzter ? absicht(vor, letzter) : { text: 'Du beginnst', a: [] }, not = lage.art === 'droht' || lage.art === 'schach' ? lage.a : [];
    kettenbild(nummer);
    if (!neu && !wissen.get(key) && kapitel?.fragen[ply]) await fragen(kapitel.fragen[ply]);
    const n = lauf;
    await new Promise((ok, weg) => {
      soll = { m, text: g.text, lage: lage.text, not, hilfe: neu, fehler: 0, falsch: kapitel?.falsch[ply] ?? {}, ok: () => (n === lauf ? ok() : weg(ENDE)) };
      if (neu) {
        b.vergiss(); // Neues wird erst gezeigt
        malen({ dran: [m.from], ziel: [m.to], a: [[m.from + m.to]] });
        sage(g.text, nummer ? (lage.art === 'ruhig' ? '' : lage.text) : 'Zieh die markierte Figur auf das gelbe Feld.');
        // Einmal vormachen: hin und zurück. Wer sie anfasst, übernimmt.
        const pc = b.at.get(m.from), t0 = b.tf(m.from), t1 = b.tf(m.to);
        if (!pc.classList.contains('held')) play(pc, [{ transform: t0 }, { transform: t1, offset: 0.4, easing: 'linear' }, { transform: t1, offset: 0.62, easing: INOUT }, { transform: t0 }], { duration: 1300, delay: 200, easing: OUT });
      } else { abfrage(); b.loese(); }
    });
    const allein = !soll.hilfe && !soll.fehler;
    soll = null;
    wissen.set(key, (wissen.get(key) ?? 0) + (allein ? 1 : 0));
    kettenbild(nummer + 1);
    // Deckt der Zug etwas Eigenes, ist der Strich blass und ohne Spitze: Eine Spitze heißt immer „kann dorthin ziehen“.
    malen({ a: g.a.map((x) => [x, b.chess.get(x.slice(2))?.color !== gegner]) });
    sage(neu ? g.text : 'Richtig', ende ? 'Gleich spielst du das allein.' : '');
    await (ende ? verstanden() : ruhe(neu ? lesen(g.text) : 550));
    return allein;
  }
  const gegner = ich === 'w' ? 'b' : 'w';
  async function fragen([text, ziel]) {
    let falsch = 0;
    b.vergiss(); b.deselect();
    frageZiel = ziel;
    malen(); b.el.classList.add('asking'); sage(text, 'Klick sie auf dem Brett an.');
    const n = lauf;
    await new Promise((ok, weg) => {
      frage = (sq) => {
        if (sq === ziel || falsch) return n === lauf ? ok() : weg(ENDE);
        falsch++; b.mark('bad', [sq]); sage(text, 'Nicht diese. Noch ein Versuch.');
      };
      los = () => {}; // eine Frage wartet, sie läuft nicht ab
    });
    frage = frageZiel = null; b.el.classList.remove('asking');
    const von = b.chess.attackers(ziel, b.chess.get(ziel)?.color === ich ? gegner : ich)[0]; // wer die Figur angreift, nicht wer sie deckt
    malen({ gefahr: [ziel], a: von ? [[von + ziel]] : [] });
    sage('Genau hier');
    await ruhe(1100);
  }
  function ziehe(von, nach, figur) {
    const alle = c.moves({ square: von, verbose: true }).filter((x) => x.to === nach), m = alle.find((x) => x.promotion === figur);
    if (!m || !(soll || frei)) return b.home(b.at.get(von), von);
    if (frei) { const f = frei; frei = null; setze(m, 'ich'); return f(); }
    if (m.san === soll.m.san) { setze(m, 'ich'); return soll.ok(); }
    daneben(m);
  }
  /** Falscher Zug: Er bleibt stehen, der Gegner zeigt die Folge, dann geht es zurück. */
  async function daneben(m) {
    const s = soll, vor = new Chess(c.fen()), hand = s.falsch[m.san];
    soll = null; s.fehler++;
    const nach = new Chess(c.fen()); nach.move(m);
    malen(); b.move(m, new Chess(nach.fen()), 180); b.mark('last', [m.from, m.to]); klang(m, 'ich');
    const st = strafe(vor, m.san), zug = hand?.[1] ?? st?.zug.san, text = hand?.[0] ?? st?.text ?? (letzter?.captured && s.m.to === letzter.to && m.to !== letzter.to ? 'Dann behält er, was er geschlagen hat' : null);
    try {
      sage(text ?? 'Hier üben wir einen anderen Zug');
      await ruhe(600);
      if (zug) { const z = nach.move(zug); b.move(z, new Chess(nach.fen()), 250); b.mark('last', [z.from, z.to]); klang(z, 'er'); }
      await verstanden();
    } catch (e) { if (e === ENDE) return; throw e; }
    b.wandle(vor); b.mark('last', letzter ? [letzter.from, letzter.to] : []);
    soll = s;
    if (s.hilfe || s.fehler > 1) hilf(); else abfrage();
  }
  const vonVorn = async () => { b.vergiss(); b.deselect(); c = new Chess(); letzter = null; malen(); b.mark('last', []); if (b.chess) b.wandle(new Chess(), 420); else b.set(new Chess()); await ruhe(b.chess ? 500 : 0); };

  /** Ein Weg bis Halbzug bis. Liefert, ob alles ohne Hilfe ging. */
  async function spiele(kapitel, bis, neu) {
    let gut = true, nr = 0;
    await vonVorn();
    for (let i = 0; i <= bis; i++) {
      if (new Chess(c.fen()).turn() !== ich) { await denke(i ? 350 : 250); setze(weg[i], 'er'); malen(); const zeigt = neu.includes(i + 1); if (!zeigt || i < neu[0]) sage(absicht(c, letzter).text); await ruhe(zeigt ? 1100 : 300); } // zwischen zwei neuen Zügen bleibt der Satz stehen
      else gut = (await eigener(weg[i], kapitel, i, neu.includes(i), nr++, i === neu.at(-1))) && gut;
    }
    return gut;
  }
  async function kapitelLauf(k) {
    const kapitel = alle[k], tief = k > PARTIE;
    if (tief) { // Bekanntes wird nicht noch einmal gezeigt
      for (const w of alle.flatMap((x, i) => (i !== k && (da.has(i) || i === kapitel.zu) ? x.wege : []))) { const d = new Chess(); for (const s of w.split(' ')) { const x = stellung(d); if (d.turn() === ich && !wissen.has(x)) wissen.set(x, 1); d.move(s); } }
      sage('Erst wie gewohnt, dann spielt er anders'); await ruhe(2000);
    }
    let gelernt = 0;
    for (const w of kapitel.wege) {
      weg = w.split(' ');
      const d = new Chess(), keys = weg.map((s) => { const x = stellung(d); d.move(s); return x; }), eigene = keys.map((_, i) => i).filter((i) => (i % 2 ? 'b' : 'w') === ich);
      for (let voll = 0, erste = true; ;) {
        const r = runde(eigene, (i) => wissen.has(keys[i]));
        if (!erste) { const s = r.neu.length ? 'Von vorn, und ein Stück weiter' : voll ? 'Noch einmal, gleich sitzt es' : 'Jetzt alles allein'; sage(s); await ruhe(lesen(s)); }
        erste = false; gelernt += r.neu.length;
        const gut = await spiele(kapitel, r.bis, r.neu);
        if (!r.neu.length && (gut || ++voll > 2)) break;
      }
    }
    da.add(k); merke([...da]); liste(); schluss();
    const n = danach(k);
    malen(); b.mark('last', []);
    sage(kapitel.merk || 'Diese Züge sitzen', tief ? (gelernt ? `${gelernt} neue Züge in dieser Linie.` : '') : `${kette.children.length} Züge in diesem Kapitel.`, knopf(n === PARTIE ? 'Jetzt die Partie' : `Weiter: ${alle[n].titel}`, () => beginne(n), true), ...(n === PARTIE ? [] : [knopf('Gleich eine Partie', () => beginne(PARTIE))]));
    taste = () => beginne(n);
  }
  const schluss = () => {
    ton('ende');
    if (reduced()) return;
    const x = h('<div class="halo"></div>');
    q('.bw').append(x);
    x.animate([{ transform: 'none', opacity: 0.9 }, { transform: 'scale(1.06)', opacity: 0 }], { duration: 800, easing: OUT }).onfinish = () => x.remove();
  };
  async function partie() {
    weg = []; kettenbild(0);
    vorladen();
    await vonVorn();
    let n = 0, allein = 0;
    const kennt = alle.flatMap((k, i) => (da.has(i) ? k.wege : [])), linien = alle.filter((_, i) => i > PARTIE && da.has(i)).map((k) => [6, k.wege[0]]), buch = [...lek.partie, ...linien].map(([g, z]) => [g, z.split(' ')]), gespielt = [];
    const passt = () => buch.filter(([, z]) => z.length > gespielt.length && gespielt.every((s, i) => z[i] === s));
    // Wege, die er schon gelernt hat, kommen öfter; ganz neue Abweichungen bleiben die Ausnahme.
    const gewicht = ([g, z]) => (!kennt.length || kennt.includes(z.join(' ')) ? g * 2 : g);
    for (;;) {
      const p = passt();
      if (!p.length) break;
      if (c.turn() !== ich) {
        let r = Math.random() * p.reduce((s, x) => s + gewicht(x), 0);
        const z = p.find((x) => (r -= gewicht(x)) <= 0) ?? p[0], san = z[1][gespielt.length];
        await denke(gespielt.length ? 700 : 300);
        setze(san, 'er'); gespielt.push(san); malen(); await ruhe(250);
      } else {
        const san = p[0][1][gespielt.length];
        allein += await eigener(san, alle.find((k) => k.wege.some((w) => w.split(' ')[gespielt.length] === san && gespielt.every((s, i) => w.split(' ')[i] === s))), -1, false, 0);
        gespielt.push(san); n++;
      }
    }
    malen(); schluss();
    da.add(PARTIE); merke([...da]); liste();
    const offen = danach(PARTIE), neue = (pri) => knopf('Neue Partie', () => beginne(PARTIE), pri), linie = (pri) => knopf('Nächste Linie', () => beginne(offen), pri);
    const bilanz = `${allein} von ${n} Zügen allein.`, zurueckAuf = [];
    let zeile = ['Ab hier spielst du frei', `${bilanz} ${lek.plan ? `Dein Plan: ${lek.plan}.` : ''}`];
    const nimm = () => { const f = zurueckAuf.pop(); if (!f) return; stopp(); starte(() => weiter(f)); };
    async function weiter(fen) {
      if (fen) { c = new Chess(fen); b.wandle(new Chess(fen)); b.mark('last', []); malen(); letzter = null; zeile = ['Zurück. Was spielst du?', '']; }
      while (!c.isGameOver()) {
        if (c.turn() !== ich) { setze((await denke(700, gegnerzug(new Chess(c.fen())))).san, 'er'); malen(); const l = absicht(c, letzter); zeile = [l.art === 'droht' ? 'Er hat gezogen. Was will er?' : l.text, zurueckAuf.length ? '' : bilanz]; if (c.isGameOver()) break; }
        sage(zeile[0], zeile[1], knopf('Was droht?', droht), knopf('Zug zurück', nimm), offen === PARTIE ? neue() : linie());
        zurueckAuf.push(c.fen());
        const m = lauf;
        await new Promise((ok, weg) => { frei = () => (m === lauf ? ok() : weg(ENDE)); b.loese(); });
        malen();
      }
      ton('ende');
      sage(c.isCheckmate() ? (c.turn() === ich ? 'Er setzt dich matt' : 'Matt. Du hast gewonnen') : 'Unentschieden', bilanz, ...(offen === PARTIE ? [neue(true)] : [linie(true), neue()]), knopf('Zug zurück', nimm));
    }
    if (c.turn() !== ich) { sage(zeile[0], zeile[1]); await ruhe(3200); }
    await weiter(null);
  }
  const droht = () => {
    const x = c.inCheck() ? null : bedroht(c)[0];
    if (!x) { malen(); return sageText(c.inCheck() ? 'Dein König steht im Schach' : 'Gerade droht nichts'); }
    malen({ gefahr: [x.feld], a: [[x.von + x.feld]] });
    sageText('Diese Figur kann er schlagen');
  };
  const sageText = (t) => { say.children[0].textContent = t; say.children[1].textContent = ''; };
  function beginne(k) { stopp(); kap = k; taste = null; tun.replaceChildren(); liste(); starte(() => (k === PARTIE ? partie() : kapitelLauf(k))); }
  return {
    el,
    da() { b.set(new Chess()); beginne(kap < 0 ? PARTIE : kap); },
    weg: stopp,
    neu() {},
    /** Für Prüfskripte: was gerade erwartet wird. */
    pruef: () => ({ flip: b.flip, soll: soll?.m, hilfe: soll?.hilfe, frage: frageZiel, frei: !!frei, zug: frei && c.moves({ verbose: true })[0], wartet: tun.textContent === 'Verstanden', falsch: soll && c.moves({ verbose: true }).find((m) => soll.falsch[m.san] || (m.san !== soll.m.san && m.piece === 'q')) }),
    taste(k) {
      if (k === 'Enter' && taste && document.activeElement?.tagName !== 'BUTTON') return taste(), true;
      if (k === 'h') return hilf(), true;
      if (k === 'Escape') return (location.hash = zurueck), true;
    },
  };
}

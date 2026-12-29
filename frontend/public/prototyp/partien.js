// Eigene Partien: Liste, Rückblick auf eine Partie, Fehler nochmal spielen und der Insights-Reiter „Fehler“.
// Gerechnet wird im Server (warehouse/analysis_api.py), hier wird nur gezeigt und gestartet.
import { api as ruf } from './api.js';
import { Chess } from './chess.js';
import { tief } from './designs.js';
import { h } from './teile.js';
import { de, nr } from './training.js';

/** Zeichen im Raster 16 × 16, gezeichnet statt getippt: So sitzen sie auf jedem Gerät gleich und bleiben klein lesbar. */
const ausruf = (x) => `<path d="M${x} 3.6v5.2M${x} 12.3v.01"/>`, frage = (x) => `<path d="M${x - 2} 5.7c0-1.4.9-2.2 2-2.2s2 .8 2 2c0 1.6-2 1.7-2 3.4M${x} 12.3v.01"/>`, voll = (d) => `<path class="voll" d="${d}"/>`;
const BILD = {
  brillant: ausruf(5.4) + ausruf(10.6), stark: ausruf(8), ungenau: frage(5.6) + ausruf(11.4), fehler: frage(8), patzer: frage(4.7) + frage(11.3),
  stern: voll('M8 1.9l1.85 3.9 4.25.55-3.1 2.95.8 4.2L8 11.45 4.2 13.5l.8-4.2L1.9 6.35l4.25-.55z'),
  daumen: voll('M2.6 7.3h2.3v6H2.6zM6 13.3V7.4l2.3-4.9c1 0 1.7.8 1.5 1.9l-.4 2h3c.9 0 1.5.8 1.3 1.6l-1.1 4.2c-.2.7-.7 1.1-1.4 1.1z'),
  haken: '<path d="M3.6 8.4l3 3 5.8-6.4"/>', kreuz: '<path d="M4.6 4.6l6.8 6.8M11.4 4.6l-6.8 6.8"/>',
  buch: '<path class="duenn" d="M8 4.7C6.6 3.7 4.8 3.4 2.6 3.6v8.2c2.2-.2 4 .1 5.4 1.1 1.4-1 3.2-1.3 5.4-1.1V3.6C11.2 3.4 9.4 3.7 8 4.7zM8 4.7v8.2"/>',
};
/** Klassen in der Reihenfolge von chess.com: [Schlüssel, Name, Bild, Art]. „critical“ und „only_move“ sind beide Großartig. */
const KLASSEN = [
  [['brilliant'], 'Brillant', 'brillant', 'top'], [['critical', 'only_move'], 'Großartig', 'stark', 'top'], [['best'], 'Bester Zug', 'stern', 'gut'], [['excellent'], 'Ausgezeichnet', 'daumen', 'gut'], [['good'], 'Gut', 'haken', 'gut'],
  [['book'], 'Buch', 'buch', 'gut'], [['inaccuracy'], 'Ungenau', 'ungenau', 'naja'], [['mistake'], 'Fehler', 'fehler', 'schlecht'], [['missed'], 'Verpasst', 'kreuz', 'schlecht'], [['blunder'], 'Patzer', 'patzer', 'schlecht'],
];
const klasse = (c) => KLASSEN.find(([k]) => k.includes(c));
const zeichen = (k) => h(`<i class="zg ${k[3]}" aria-hidden="true"><svg viewBox="0 0 16 16">${BILD[k[2]]}</svg></i>`);
const ERGEBNIS = { win: 'Sieg', draw: 'Remis', loss: 'Niederlage' };
const TEMPO = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Schnellschach', daily: 'Tagespartie', classical: 'Klassisch' };
const PHASE = { opening: 'Eröffnung', middlegame: 'Mittelspiel', endgame: 'Endspiel' };
const MOTIV = { fork: 'Gabel', pin: 'Fesselung', skewer: 'Spieß', discovered: 'Abzug', double_check: 'Doppelschach', back_rank: 'Matt auf der Grundreihe', mate: 'Matt in wenigen Zügen', overload: 'Überlastete Figur', hanging: 'Hängende Figur', exchange_order: 'Falsche Reihenfolge beim Tausch', greek_gift: 'Läuferopfer am König' };
const tag = (d) => (d ? d.split('-').reverse().join('.') : '');
// Die Kennung kann „/“ enthalten. Der Weg wird einmal entschlüsselt und dann an „/“ geteilt, darum doppelt verpackt.
const zu = (key, rest = '') => `#/partie/${encodeURIComponent(encodeURIComponent(key))}${rest === '' ? '' : '/' + rest}`;
const analyse = (key) => `analysis/game/${encodeURIComponent(key)}`;
const uciVon = (m) => m.from + m.to + (m.promotion ?? '');
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const dauer = (s) => (s < 5400 ? `${mehrzahl(Math.max(1, Math.round(s / 60)), 'Minute', 'Minuten')}` : `${Math.round(s / 3600)} Stunden`);

/** Stellungen einer Partie: st[i] nach i Halbzügen, z[i] der Zug, der dorthin führt. */
function stellungen(moves) {
  const c = new Chess(), st = [new Chess()], z = [null];
  for (const m of moves) { z.push(c.move(m.san)); st.push(new Chess(c.fen())); }
  return { st, z };
}

export function machPartien({ cache, geruest, hol, knopf, kopf, kurve, mehr, neu, proz, reihen, reiter, stein, text, unten, zahl, TABS, TOOLS }) {
  const vergiss = (...anfang) => { for (const k of [...cache.keys()]) if (anfang.some((a) => k.startsWith(a))) cache.delete(k); };
  const drehe = (g, farbe, c) => { if (g.b.flip !== (farbe === 'b')) { g.b.flip = farbe === 'b'; g.b.drawCoords(); g.b.set(c); } };
  const pfeil = (c, uci) => [c.get(uci.slice(0, 2))?.color === 'b' ? 'R' : 'G', uci.slice(0, 2), uci.slice(2, 4)];
  /** Roter Pfeil für den schlechten Zug, bis zur nächsten Stellung. */
  const rot = (g, uci) => { g.b.drawn = [{ orig: uci.slice(0, 2), dest: uci.slice(2, 4), color: 'red' }]; g.b.redraw(); };
  const zeile = (a, b) => { const p = h('<p class="wertzeile"></p>'); p.append(text('span', a), text('b', b)); return p; };

  /** Fragt regelmäßig nach, bis tun() false liefert oder die Seite geht. */
  function takt(tun, ms) {
    let t = 0, aus = false;
    const los = async () => { clearTimeout(t); const weiter = await tun().catch((e) => { console.warn(e); return true; }); if (!aus && weiter) t = setTimeout(los, ms); };
    return { los, weg() { aus = true; clearTimeout(t); } };
  }

  /** Der große Lauf: Stand, Starten, Anhalten. */
  function laufKasten() {
    const el = h('<section class="lauf-kasten" aria-live="polite"></section>');
    let knopfArt = '';
    const mal = (s) => {
      const n = s.games.analysed, alle = s.games.total, an = s.state === 'running' || s.state === 'queued';
      if (!alle) return el.replaceChildren(), false;
      if (!s.engine.available) return el.replaceChildren(text('p', 'Stockfish fehlt, darum geht die Analyse gerade nicht.', 'hinweis')), false;
      const fertig = n >= alle, art = fertig ? '' : an ? 'halt' : 'los', hatte = document.activeElement === el.querySelector('button');
      const schalter = art && (art === knopfArt ? el.querySelector('button') : knopf(an ? 'Anhalten' : n ? 'Weiter analysieren' : 'Alle Partien analysieren', () => schalte(an ? 'stop' : 'start')));
      knopfArt = art;
      const kaputt = s.state === 'failed' && s.job.error !== 'abgebrochen';
      el.replaceChildren(
        text('p', fertig ? `Alle ${zahl(alle)} Partien sind analysiert` : `${zahl(n)} von ${zahl(alle)} Partien analysiert`),
        h(`<i class="stand" style="--s:${n / alle}"></i>`),
        ...(fertig ? [] : [text('p', kaputt ? 'Die Analyse ist abgebrochen. Du kannst sie fortsetzen.' : an ? `Noch etwa ${dauer(s.eta_seconds)}. Die neuesten Partien kommen zuerst.` : `Dauert etwa ${dauer(s.eta_seconds)}. Du kannst jederzeit anhalten und später weitermachen.`, 'hinweis'), schalter]),
      );
      if (hatte) schalter?.focus?.();
      return an && !fertig;
    };
    const t = takt(async () => mal(await ruf('analysis/status?scope=all')), 5000);
    async function schalte(was) {
      const b = el.querySelector('button');
      b.disabled = true;
      try { await ruf('analysis/' + was, 'POST', was === 'start' ? { scope: 'all' } : undefined); knopfArt = ''; vergiss('insights/'); await t.los(); } catch (e) { b.disabled = false; el.querySelector('.hinweis').textContent = e.message; }
    }
    t.los();
    return { el, weg: t.weg };
  }

  /** chess.com: verbinden oder neue Partien holen. */
  function holKasten(konto) {
    const el = h('<form class="hol-kasten"><p class="hinweis" role="status"></p></form>'), sag = el.firstChild;
    const b = knopf(konto ? 'Neue Partien holen' : 'Mit chess.com verbinden', () => {});
    b.type = 'submit';
    const feld = konto ? null : h('<label class="pille"><input aria-label="Dein Name auf chess.com" placeholder="Name auf chess.com" autocomplete="off" spellcheck="false" required></label>');
    el.append(...(feld ? [feld] : []), b);
    let name = konto?.username;
    const t = takt(async () => {
      const s = await ruf(`warehouse/chesscom/${encodeURIComponent(name)}/sync`);
      if (s.state === 'running') { sag.textContent = s.months_total ? `Monat ${s.months_done ?? 0} von ${s.months_total}` : 'Partien werden geholt'; return true; }
      b.disabled = false;
      if (s.state === 'error') sag.textContent = s.message;
      if (s.state !== 'done') return false;
      vergiss('insights/', 'warehouse/');
      if (s.result?.games_new || !konto) neu(); else sag.textContent = 'Keine neuen Partien';
      return false;
    }, 1500);
    el.onsubmit = async (e) => {
      e.preventDefault();
      name ??= feld.querySelector('input').value.trim();
      // Seit dem letzten Abruf, mit einem Monat Reserve. Ein neues Konto lädt alles.
      const monate = konto?.last_import ? Math.min(240, Math.ceil((Date.now() - new Date(konto.last_import)) / 2.6e9) + 1) : 0;
      b.disabled = true;
      sag.textContent = 'Partien werden geholt';
      try { await ruf(`warehouse/chesscom/${encodeURIComponent(name)}/sync?months=${monate}`, 'POST'); } catch (x) { if (x.status !== 409) { b.disabled = false; sag.textContent = x.message; if (!konto) name = undefined; return; } }
      t.los();
    };
    return { el, weg: t.weg };
  }

  /* ---------- Liste ---------- */
  let menge = 50, rolle = 0;
  async function partien() {
    vergiss('insights/games');
    ruf('analysis/warmup', 'POST').catch(() => {}); // Stockfish startet, während du aussuchst
    const [d, konten] = await Promise.all([hol('insights/games?limit=' + menge), hol('warehouse/accounts')]);
    const g = geruest(), links = h('<div></div>'), lauf = laufKasten(), holer = holKasten(konten.find((k) => k.platform === 'chesscom'));
    links.append(reiter('#/partien', TOOLS), kopf('Deine Partien', d.total ? 'Wähl eine Partie, dann siehst du deine Fehler' : 'Verbinde chess.com, dann stehen sie hier'), lauf.el);
    g.tools.append(links, holer.el);
    g.zeig(new Chess(), null);
    let jetzt = null;
    const rollt = () => (getComputedStyle(l.roll).overflowY === 'visible' ? g.el : l.roll); // am Handy rollt die ganze Seite
    const l = reihen(g, d.games, {
      bau: (x) => { const b = text('b', x.opening); b.append(text('small', [tag(x.date), TEMPO[x.time_class] ?? x.time_class, x.opp_rating && `gegen ${x.opp_rating}`, x.analysed && 'analysiert'].filter(Boolean).join(', '))); return [stein(x.color), b, text('span', ERGEBNIS[x.result])]; },
      zeig: async (x, e) => {
        jetzt = x;
        g.markiere(null, e);
        const p = await hol('insights/game/' + encodeURIComponent(x.game_key)).catch(() => null);
        if (!p || jetzt !== x) return; // inzwischen eine andere Zeile
        const { st, z } = stellungen(p.moves);
        drehe(g, x.color, st.at(-1));
        g.zeig(st.at(-1), z.at(-1));
      },
      los: (x) => { rolle = rollt().scrollTop; location.hash = zu(x.game_key); },
    });
    if (d.total > d.games.length) l.roll.append(knopf('Mehr Partien', () => { rolle = rollt().scrollTop; menge += 50; neu(); }));
    g.col.append(l.roll);
    return { ...g, da() { rollt().scrollTop = rolle; if (!rolle) l.waehl(0); }, weg() { lauf.weg(); holer.weg(); }, taste: (k) => (l.taste(k) ? true : k === 'ArrowRight' ? (l.los(), true) : false) };
  }

  /* ---------- Rückblick auf eine Partie ---------- */
  async function partie(id, ab) {
    const key = decodeURIComponent(id), p = await hol('insights/game/' + encodeURIComponent(key)), ich = p.color, { st, z } = stellungen(p.moves);
    let a = await ruf(analyse(key) + '/moves'), i = Math.max(0, Math.min(p.moves.length, +ab || 0)), bild = null, werte = [], fehler = '', erst = !ab;
    const g = geruest(), links = h('<div></div>'), acts = unten(), satz = h('<div class="satz" role="status"></div>'), graf = h('<div class="graf"></div>'), liste = h('<div class="roll zuege-paar"></div>');
    const blatt = h('<div class="schalter"></div>'), marke = h('<div class="marke" aria-hidden="true"></div>'), balken = h('<div class="ev"><i></i></div>');
    g.b.el.append(marke);
    g.el.querySelector('.bw').append(balken);
    g.tools.append(links, acts);
    g.col.append(satz, graf, liste, blatt);
    drehe(g, ich, st[0]);
    balken.firstChild.style.transformOrigin = ich === 'b' ? 'top' : 'bottom';
    const zurueck = knopf('Zurück', () => geh(i - 1)), vor = knopf('Weiter', () => geh(i + 1));
    blatt.append(zurueck, vor);
    const knoepfe = p.moves.map((m, k) => { const b = h('<button></button>'); b.onclick = () => geh(k + 1); return b; });
    for (let k = 0; k < knoepfe.length; k += 2) liste.append(text('span', `${k / 2 + 1}.`), knoepfe[k], knoepfe[k + 1] ?? h('<i></i>'));

    /** Alles, was von der Analyse abhängt. Läuft nochmal, wenn die genaueren Werte da sind. */
    function fuelle() {
      const fertig = a.source === 'stored', da = a.moves.some((m) => m.win_after != null);
      links.replaceChildren(reiter('', TOOLS), kopf(p.opening, [`${ERGEBNIS[p.result]}${p.opp_rating ? ` gegen ${p.opp_rating}` : ''}`, TEMPO[p.time_class] ?? p.time_class, tag(p.date)].join(', ')));
      if (da) {
        const wert = h('<div class="score"><p>Genauigkeit</p><div><h2>Du</h2><output></output></div><div><h2>Gegner</h2><output></output></div></div>'), [du, er] = wert.querySelectorAll('output'), f = (v) => (v == null ? 'keine' : `${Math.round(v)} %`);
        du.textContent = f(a.accuracy[ich]);
        er.textContent = f(a.accuracy[ich === 'w' ? 'b' : 'w']);
        const t = h('<table class="klassen"><caption>Züge je Klasse, du und dein Gegner. Tippen springt zum Zug.</caption><tbody></tbody></table>');
        for (const k of KLASSEN) {
          const r = t.tBodies[0].insertRow(), name = h('<th scope="row"></th>');
          name.append(zeichen(k), text('span', k[1]));
          r.append(name, ...[true, false].map((mein) => {
            const orte = a.moves.flatMap((m, n) => (m.by_me === mein && k[0].includes(m.class) ? [n + 1] : [])), z = h('<td></td>');
            if (!orte.length) z.append('0');
            else { const b = text('button', zahl(orte.length)); b.dataset.orte = orte; b.setAttribute('aria-label', `${k[1]}, ${mein ? 'du' : 'Gegner'}: ${mehr(orte.length, 'Zug', 'Züge')}`); b.onclick = () => geh(orte.find((o) => o > i) ?? orte[0]); z.append(b); } // nochmal klicken: zum nächsten dieser Art
            return z;
          }));
          if (!r.querySelector('button')) r.className = 'leer';
        }
        links.append(wert, t);
      }
      if (fertig && !da) links.append(text('p', 'Alle Züge dieser Partie stehen im Eröffnungsbuch.', 'hinweis'));
      if (!fertig) links.append(text('p', fehler || (da ? 'Erste Ergebnisse, gleich noch genauer.' : 'Stockfish analysiert deine Partie.'), 'hinweis'));
      const schlecht = a.moves.filter((m) => m.by_me && m.good_moves.length).length;
      acts.replaceChildren(...[
        fehler && knopf('Nochmal versuchen', starte, 'pri'),
        fertig && schlecht && knopf(`${zahl(schlecht)} Fehler üben`, zu(key, 'nochmal'), 'pri'),
        knopf('Alle Partien', '#/partien'),
        /^https:\/\//.test(p.url ?? '') && Object.assign(knopf(p.platform === 'lichess' ? 'Auf Lichess ansehen' : 'Auf chess.com ansehen', p.url), { target: '_blank', rel: 'noopener' }),
      ].filter(Boolean));
      a.moves.forEach((m, k) => { const kl = klasse(m.class); knoepfe[k].replaceChildren(de(m.san), ...(kl && m.class !== 'book' ? [zeichen(kl)] : [])); knoepfe[k].setAttribute('aria-label', `${nr(k)} ${de(m.san)}${kl ? ', ' + kl[1] : ''}`); });
      werte = a.moves.flatMap((m, k) => (m.win_after == null ? [] : [{ k, label: `${nr(k)} ${de(m.san)}`, kurz: '', win: m.by_me ? m.win_after : 100 - m.win_after }]));
      bild = werte.length > 1 ? kurve(werte, { name: 'Gewinnchance', wert: (d) => d.win, max: 100, linie50: 50, fmt: (d) => `${Math.round(d.win)} %`, skala: [[100, '100 %'], [50, '50 %']], los: (n) => geh(werte[n].k + 1) }) : null;
      graf.replaceChildren(...(bild ? [bild] : []));
      if (erst && fertig) { erst = false; const k = a.moves.findIndex((m) => m.by_me && m.good_moves.length); if (!i && k >= 0) i = k + 1; } // gleich zum ersten Fehler
      geh(i);
    }
    function geh(n) {
      i = Math.max(0, Math.min(p.moves.length, n));
      const m = a.moves[i - 1], kl = klasse(m?.class), besser = m?.best_move && m.best_move !== m.uci && ['naja', 'schlecht'].includes(kl?.[3]) ? m.best_move : null;
      g.zeig(st[i], z[i], besser ? [pfeil(st[i - 1], besser)] : []);
      marke.replaceChildren(...(kl && m.class !== 'book' ? [zeichen(kl)] : []));
      if (m) { const [x, y] = g.b.xy(z[i].to); marke.style.transform = `translate(${x * 100}%, ${y * 100}%)`; marke.classList.toggle('rechts', x === 7); marke.classList.toggle('oben', !y); }
      const w = werte.findLastIndex((d) => d.k < i), chance = w < 0 ? 50 : werte[w].win;
      bild?.zeig(Math.max(0, w));
      balken.firstChild.style.transform = `scaleY(${(ich === 'w' ? chance : 100 - chance) / 100})`;
      const t = m ? `${nr(i - 1)} ${de(m.san)}` : 'Anfang', x = new Chess(st[Math.max(0, i - 1)].fen());
      satz.replaceChildren(text('strong', kl ? `${t}: ${kl[1]}` : t), text('span', besser ? `Besser war ${de(x.move({ from: besser.slice(0, 2), to: besser.slice(2, 4), promotion: besser[4] }).san)}.` : ''));
      satz.classList.toggle('bad', kl?.[3] === 'schlecht');
      links.querySelectorAll('[data-orte]').forEach((x) => x.classList.toggle('hier', x.dataset.orte.split(',').includes(String(i))));
      const strip = links.querySelector('.klassen tbody'), hier = strip?.querySelector('.hier'); // am Handy läuft der Streifen quer
      if (hier && strip.scrollWidth > strip.clientWidth) strip.scrollLeft += hier.getBoundingClientRect().left - strip.getBoundingClientRect().left - strip.clientWidth / 2 + 22;
      knoepfe.forEach((b, k) => (k === i - 1 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      const b = knoepfe[i - 1]; // nur die Liste rollen, nie die Seite
      if (!b) liste.scrollTop = 0; else if (b.offsetTop < liste.scrollTop || b.offsetTop + b.offsetHeight > liste.scrollTop + liste.clientHeight) liste.scrollTop = b.offsetTop - liste.clientHeight / 2;
      if (b && liste.scrollWidth > liste.clientWidth) liste.scrollLeft = b.offsetLeft - (liste.clientWidth - b.offsetWidth) / 2; // am Handy läuft die Liste quer
      zurueck.disabled = !i;
      vor.disabled = i === p.moves.length;
    }
    let tot = false;
    const t = takt(async () => {
      const n = await ruf(analyse(key) + '/moves');
      if (tot) return false;
      const anders = n.source !== a.source || n.moves.filter((m) => m.class).length !== a.moves.filter((m) => m.class).length;
      a = n;
      if (a.source === 'stored') { vergiss('insights/', 'analysis/'); fuelle(); return false; }
      if (a.state === 'failed') { fehler = 'Die Analyse hat nicht geklappt.'; fuelle(); return false; }
      if (anders) fuelle();
      return true;
    }, 400);
    async function starte() {
      fehler = '';
      try { await ruf(analyse(key), 'POST'); } catch (e) { fehler = e.message; }
      if (tot) return;
      fuelle();
      if (!fehler) t.los();
    }
    return { ...g, da() { if (a.source === 'stored') fuelle(); else { fuelle(); starte(); } }, weg() { tot = true; t.weg(); }, taste(k) { const n = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: 0, ArrowDown: p.moves.length }[k]; if (n === undefined) return false; geh(n); return true; } };
  }

  /* ---------- Fehler nochmal spielen ---------- */
  async function nochmal(id) {
    const key = decodeURIComponent(id), [p, a] = await Promise.all([hol('insights/game/' + encodeURIComponent(key)), ruf(analyse(key) + '/moves')]), { st, z } = stellungen(p.moves);
    const auf = a.moves.filter((m) => m.by_me && m.good_moves.length);
    let n = -1, m = null, c = null, offen = false, daneben = 0, gut = 0, reihe = 0;
    const g = geruest({ zug: versuch, legal: () => offen });
    const frage = h('<div class="say ask" role="status"><strong></strong><span></span></div>'), mark = h('<div class="mark"></div>'), info = h('<div></div>'), acts = unten();
    mark.append(frage);
    g.col.append(mark);
    g.tools.append(info, acts);
    const sag = (x, y, frag = true) => { frage.children[0].textContent = x; frage.children[1].textContent = y; frage.classList.toggle('ask', frag); g.b.el.classList.toggle('asking', frag); tief(mark, frage, reihe); };
    const san = (uci) => de(new Chess(c.fen()).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
    const kopfzeile = () => info.replaceChildren(reiter('', TOOLS), kopf('Nochmal spielen', auf.length ? `Stelle ${Math.min(n + 1, auf.length)} von ${auf.length}` : 'In dieser Partie gibt es keine Fehler'), text('p', p.opening, 'hinweis'));
    function weiter() {
      if (++n >= auf.length) {
        offen = false;
        delete frage.dataset.k;
        kopfzeile();
        g.b.drawn = [];
        g.b.redraw();
        sag(auf.length ? `${gut} von ${auf.length} gefunden` : 'Nichts zu üben', auf.length ? 'Gezählt sind die Stellen beim ersten Versuch.' : '', false);
        acts.replaceChildren(knopf('Zurück zur Partie', zu(key), 'pri'), ...(auf.length ? [knopf('Nochmal', () => { n = -1; gut = 0; weiter(); })] : []));
        return;
      }
      m = auf[n]; c = st[m.ply]; offen = true; daneben = 0;
      drehe(g, p.color, c);
      g.zeig(c, z[m.ply]);
      rot(g, m.uci);
      reihe = g.b.xy(m.uci.slice(2, 4))[1];
      mark.style.setProperty('--y', reihe);
      frage.dataset.k = `Zug ${(m.ply >> 1) + 1}`;
      sag('Was ist besser?', `In der Partie kam ${de(m.san)}. Das war ${{ blunder: 'ein Patzer', mistake: 'ein Fehler', missed: 'eine verpasste Chance' }[m.class]}.`);
      acts.replaceChildren(knopf('Tipp', () => { daneben++; g.b.mark('tip', [m.good_moves[0].slice(0, 2)]); sag('Zieh diese Figur', 'Wohin gehört sie?'); }), knopf('Lösung', () => { daneben++; loese(m.good_moves[0]); }));
      kopfzeile();
    }
    function loese(uci) {
      offen = false;
      gut += !daneben;
      const x = new Chess(c.fen()), zug = x.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }), dann = san(uci);
      g.b.mark('tip', []);
      g.zeig(x, zug);
      delete frage.dataset.k;
      sag(daneben ? `${dann} war besser` : `${dann} ist richtig`, `Statt ${de(m.san)}.`, false);
      acts.replaceChildren(knopf(n + 1 < auf.length ? 'Nächste Stelle' : 'Fertig', weiter, 'pri'), knopf('In der Partie ansehen', zu(key, m.ply + 1)));
      acts.firstChild.focus();
    }
    function versuch(zug) {
      const uci = uciVon(zug);
      if (m.good_moves.includes(uci)) return loese(uci);
      daneben++;
      g.b.slide(g.b.at.get(zug.from), [{ transform: g.b.tf(zug.to), offset: 0.4 }, g.b.tf(zug.from)], { duration: 300, easing: 'ease-out' });
      g.b.mark('bad', [zug.to]);
      if (daneben > 1) { g.b.arrows([pfeil(c, m.good_moves[0])]); return sag(`Spiel ${san(m.good_moves[0])}`, 'Der Pfeil zeigt den Zug.'); }
      sag(uci === m.uci ? 'Das war der Zug aus der Partie' : `${de(zug.san)} ist nicht der beste Zug`, 'Such weiter.');
    }
    return { ...g, da: weiter };
  }

  /* ---------- Insights: Fehler ---------- */
  async function fehler() {
    vergiss('insights/mistakes');
    const d = await hol('insights/mistakes'), g = geruest(), links = h('<div></div>'), lauf = laufKasten();
    const auf100 = (x) => (x.rate == null ? 'keine Züge' : `${(x.rate * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} auf 100 Züge`);
    const gruppen = d.games ? [
      ['Fehler nach Phase', d.phases.filter((x) => x.moves).map((x) => ({ name: PHASE[x.phase], wert: auf100(x), spots: x.spots, satz: 'Fehler, Patzer und verpasste Chancen in dieser Phase.', zahlen: [['Fehler', zahl(x.mistakes)], ['davon Patzer', zahl(x.blunders)], ['Deine Züge ohne Buch', zahl(x.moves)]] }))],
      ['Gewonnen, aber nicht geholt', d.won.reached ? [{ name: 'Verschenkte Siege', wert: `${zahl(d.won.wasted)} von ${zahl(d.won.reached)}`, spots: d.won.spots, satz: 'Du standest klar auf Gewinn und hast die Partie nicht gewonnen.', zahlen: [['Klar auf Gewinn', mehr(d.won.reached, 'Partie', 'Partien')], ['Nicht gewonnen', proz(d.won.rate)]] }] : []],
      ['In Zeitnot', d.pressure.with.moves ? [{ name: 'Weniger als 10 % der Zeit', wert: auf100(d.pressure.with), spots: d.pressure.spots, satz: 'Fehler, wenn deine Uhr fast leer ist.', zahlen: [['In Zeitnot', auf100(d.pressure.with)], ['Mit genug Zeit', auf100(d.pressure.without)]] }] : []],
      ['Übersehene Taktik', d.tactics.slice(0, 6).map((x) => ({ name: MOTIV[x.motif] ?? x.motif, wert: `${zahl(x.count)}-mal`, spots: x.spots, satz: 'Das hättest du spielen können.', zahlen: [['Übersehen', `${zahl(x.count)}-mal`]] }))],
    ].filter(([, l]) => l.length) : [];
    const daten = gruppen.flatMap(([, l]) => l), kurz = h('<div></div>'), grund = text('p', d.games ? `Aus ${mehr(d.games, 'analysierten Partie', 'analysierten Partien')}` : 'Analysiere deine Partien, dann siehst du hier, wo du Punkte verlierst.', 'hinweis');
    links.append(reiter('#/insights/fehler', TABS), kurz);
    g.tools.append(links, lauf.el);
    g.zeig(new Chess(), null);
    let jetzt = null;
    /** Stelle aufs Brett: vor dem Zug, der schlechte rot, der bessere weiß oder schwarz. */
    async function stelle(s) {
      jetzt = s;
      const [p, a] = await Promise.all([hol('insights/game/' + encodeURIComponent(s.game_key)), hol(analyse(s.game_key) + '/moves')]).catch(() => []);
      if (!p || jetzt !== s) return;
      const { st, z } = stellungen(p.moves), m = a.moves[s.ply];
      drehe(g, p.color, st[s.ply]);
      g.zeig(st[s.ply], z[s.ply], m.best_move && m.best_move !== m.uci ? [pfeil(st[s.ply], m.best_move)] : []);
      rot(g, m.uci);
    }
    const l = reihen(g, daten, {
      bau: (x) => [text('b', x.name), text('span', x.wert)],
      zeig: (x, e) => {
        g.markiere(null, e);
        const orte = h('<div class="dahinter"></div>');
        for (const s of x.spots.slice(0, 5)) { const b = text('a', `${tag(s.date)}, ${de(s.san)}`); b.href = zu(s.game_key, s.ply + 1); b.onpointerenter = b.onfocus = () => stelle(s); b.title = s.opening; orte.append(b); }
        kurz.replaceChildren(kopf(x.name, x.satz), ...x.zahlen.map(([a, b]) => zeile(a, b)), ...(x.spots.length ? [text('h2', 'Zuletzt passiert', 'orte'), orte] : []));
        if (x.spots[0]) stelle(x.spots[0]);
      },
      los: (x) => { if (x.spots[0]) location.hash = zu(x.spots[0].game_key, x.spots[0].ply + 1); },
      erst: true,
    });
    l.roll.replaceChildren();
    let k = 0;
    for (const [t, x] of gruppen) { l.roll.append(text('h2', t), ...l.zeilen.slice(k, k + x.length)); k += x.length; }
    l.roll.classList.add('namen');
    if (!d.games) kurz.append(kopf('Deine Fehler', 'Noch ist keine Partie analysiert'));
    l.roll.append(grund);
    g.col.append(l.roll);
    return { ...g, da: () => l.waehl(0), weg: lauf.weg, taste: (x) => (l.taste(x) ? true : x === 'ArrowRight' ? (l.los(), true) : false) };
  }

  return { partien, partie, nochmal, fehler };
}

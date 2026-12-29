// Was ein Zug auf dem Brett bewirkt, in Alltagssprache und ohne Feldnamen. Alles ist berechnet und damit auf dem Brett nachprüfbar:
// Wer greift wen an, wer steht ungedeckt, wer bekommt freie Bahn.
import { Chess } from './chess.js';

export const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const NOM = { p: 'der Bauer', n: 'der Springer', b: 'der Läufer', r: 'der Turm', q: 'die Dame', k: 'der König' };
const AKK = { p: 'seinen Bauern', n: 'seinen Springer', b: 'seinen Läufer', r: 'seinen Turm', q: 'seine Dame', k: 'seinen König' };
const DEIN = { p: 'dein Bauer', n: 'dein Springer', b: 'dein Läufer', r: 'dein Turm', q: 'deine Dame', k: 'dein König' };
const DEINEN = { p: 'deinen Bauern', n: 'deinen Springer', b: 'deinen Läufer', r: 'deinen Turm', q: 'deine Dame', k: 'deinen König' };
const gross = (s) => s[0].toUpperCase() + s.slice(1);
const FELDER = 'abcdefgh'.split('').flatMap((l) => '12345678'.split('').map((r) => l + r));
const MITTE = ['d4', 'e4', 'd5', 'e5'];
const gegen = (f) => (f === 'w' ? 'b' : 'w');

/** Dieselbe Stellung, aber die andere Seite ist am Zug: So wird sichtbar, was droht. */
export function passen(c) {
  const f = c.fen().split(' ');
  f[1] = gegen(f[1]);
  f[3] = '-';
  try { return new Chess(f.join(' ')); } catch { return null; } // steht der König im Schach, gibt es kein Passen
}
/** Legale Schlagzüge in der Rohform von chess.js: moves({ verbose }) schreibt zu jedem Zug zwei FENs und ist hier hundertmal zu langsam. */
const schlaege = (c) => { const f = c.turn(); return c._moves({ legal: false }).filter((m) => { if (!m.captured) return false; c._makeMove(m); const ok = !c._isKingAttacked(f); c._undoMove(); return ok; }); };
const feld = (n) => 'abcdefgh'[n & 15] + (8 - (n >> 4));
/** Was die Seite am Zug auf dem Feld gewinnt, wenn beide dort weiter schlagen (in Bauern). z = ihre Schlagzüge */
function gewinn(c, ziel, z = schlaege(c)) {
  const m = z.filter((x) => x.to === ziel).sort((a, b) => WERT[a.piece] - WERT[b.piece])[0];
  if (!m) return 0;
  c._makeMove(m);
  const rest = c.isCheckmate() ? -100 : gewinn(c, ziel);
  c._undoMove();
  return Math.max(0, WERT[m.captured] - rest);
}
/** Alles, was die Seite am Zug gewinnbringend schlagen kann: [{ feld, von, wert }], das Wertvollste zuerst. */
export function beute(c) {
  if (!c) return [];
  const je = new Map(), z = schlaege(c); // je Feld der billigste Schläger
  for (const m of z) if (!(WERT[je.get(m.to)?.piece] <= WERT[m.piece])) je.set(m.to, m);
  return [...je.values()].map((m) => ({ feld: feld(m.to), von: feld(m.from), wert: gewinn(c, m.to, z) })).filter((x) => x.wert > 0).sort((a, b) => b.wert - a.wert);
}
/** Was dem gehört, der gerade am Zug ist, und verloren geht, wenn er nichts tut. */
export const bedroht = (c) => (c.inCheck() ? [] : beute(passen(c)));

/** Züge, die eine Langfigur oder ein Läufer von seinem Feld aus hat. */
const reich = (c, sq, farbe) => FELDER.filter((f) => c.attackers(f, farbe).includes(sq)).length;

/** Der Grund für den eigenen Zug m. vorher = Stellung davor, zuvor = letzter Gegnerzug.
 *  danach = dein nächster Zug der Linie. art: matt, schach, zurueck, frei, tausch, weg, deckt, rochade, angriff, druck, bahn, mitte, raus, fern, vor */
export function grund(vorher, m, zuvor = null, danach = null) {
  const c = new Chess(vorher.fen());
  m = c.move(m.san ?? m);
  const ich = m.color, er = gegen(ich), f = m.piece, auf = m.to;
  // Jeder Satz nennt die Figur, die zieht: „Dein Läufer zielt auf …“
  const aus = (art, text, a = []) => ({ art, text: /^(Nimmt|Greift|Beschützt|Stützt|Zielt|Bewacht|Macht|Hält) /.test(text) ? `${gross(DEIN[m.piece])} ${text[0].toLowerCase()}${text.slice(1)}` : text, a });
  if (c.isCheckmate()) return aus('matt', 'Schachmatt', []);
  const weiter = passen(c), jetzt = c.inCheck() ? [] : beute(weiter), davor = beute(new Chess(vorher.fen())).map((x) => x.feld);
  const not = bedroht(new Chess(vorher.fen())), nun = beute(c).map((x) => x.feld);
  const schach = c.inCheck();
  if (vorher.inCheck()) {
    if (f === 'k') return aus('schach', 'Der König geht aus dem Schach', []);
    if (m.captured) return aus('schach', `${gross(DEIN[f])} nimmt den Angreifer`, []);
    return aus('schach', `${gross(DEIN[f])} stellt sich dazwischen`, []);
  }
  if (m.captured) {
    if (zuvor?.captured && zuvor.to === auf) return aus('zurueck', 'Du nimmst zurück', []);
    const g = beute(new Chess(vorher.fen())).find((x) => x.feld === auf);
    if (g && g.wert >= WERT[m.captured]) return aus('frei', `${gross(NOM[m.captured])} war ungeschützt`, []);
    if (WERT[m.captured] === WERT[f] || (WERT[m.captured] === 3 && WERT[f] === 3)) return aus('tausch', f === m.captured ? `Ihr tauscht die ${{ p: 'Bauern', n: 'Springer', b: 'Läufer', r: 'Türme', q: 'Damen' }[f]}` : `Du tauschst ${DEINEN[f]} gegen ${AKK[m.captured]}`, []);
    return aus('tausch', `Du nimmst ${AKK[m.captured]}`, []);
  }
  if (/[kq]/.test(m.flags)) return aus('rochade', 'Dein König ist sicher, der Turm kommt ins Spiel', []);
  const sorge = not.find((x) => x.feld === m.from);
  const treffer = jetzt.find((x) => x.von === auf && !davor.includes(x.feld)) ?? jetzt.find((x) => c.attackers(x.feld, ich).includes(auf) && !davor.includes(x.feld));
  if (schach) return aus('schach', 'Schach', []);
  if (sorge && !nun.includes(auf)) return treffer ? aus('weg', `${gross(DEIN[f])} ist gerettet und greift ${AKK[c.get(treffer.feld).type]} an`, [auf + treffer.feld]) : aus('weg', `${gross(DEIN[f])} war angegriffen, hier ist er sicher`.replace(/(Dame .*)er sicher/, '$1sie sicher'), []);
  const rette = not.find((x) => x.feld !== m.from && !nun.includes(x.feld));
  if (rette && c.attackers(rette.feld, ich).includes(auf)) return aus('deckt', `Beschützt ${DEINEN[c.get(rette.feld).type]}`, [auf + rette.feld]);
  if (treffer) return aus('angriff', `Greift ${AKK[c.get(treffer.feld).type]} an`, [auf + treffer.feld]);
  // Ein Bauernzug, der hinter sich Platz macht, ein Feld der Mitte bewacht oder eine Figur fernhält.
  if (f === 'p') {
    const frei = FELDER.filter((s) => vorher.get(s)?.color === ich && 'bq'.includes(vorher.get(s).type) && reich(c, s, ich) - reich(vorher, s, ich) >= 2);
    const wer = [...new Set(frei.map((s) => c.get(s).type))].sort(), fuer = wer.length === 2 ? 'Läufer und Dame' : wer[0] === 'q' ? 'die Dame' : 'den Läufer';
    if (MITTE.includes(auf)) return aus('mitte', wer.length ? `Macht ${fuer === 'Läufer und Dame' ? fuer : wer[0] === 'q' ? 'der Dame' : 'dem Läufer'} den Weg frei` : 'Nimmt sich Platz in der Mitte', []);
    const stuetzt = MITTE.filter((s) => c.attackers(s, ich).includes(auf)), eigen = stuetzt.find((s) => c.get(s)?.color === ich);
    if (eigen) return aus('deckt', `Stützt ${DEINEN[c.get(eigen).type]} in der Mitte`, [auf + eigen]);
    if (wer.includes('b')) return aus('bahn', `Macht den Weg frei für ${fuer}`, []);
    const platz = FELDER.find((s) => c.get(s)?.color === ich && c.get(s).type === 'b' && c.attackers(m.from, ich).includes(s) && !vorher.moves({ square: s }).length);
    if (platz) return aus('bahn', 'Macht dem Läufer Platz', [platz + m.from]);
    if (stuetzt.length) return aus('deckt', 'Bewacht ein Feld in der Mitte', [auf + stuetzt[0]]);
    const gast = passen(vorher)?.moves({ verbose: true }).find((x) => 'nb'.includes(x.piece) && !x.captured && c.attackers(x.to, ich).includes(auf) && !vorher.attackers(x.to, ich).some((s) => vorher.get(s).type === 'p'));
    if (gast) return aus('fern', `Hält ${gast.piece === 'n' ? 'seinen Springer' : 'seinen Läufer'} fern`, [auf + gast.to]);
    return aus('vor', 'Ein kleiner Schritt, der den nächsten Zug vorbereitet', []);
  }
  const druck = FELDER.filter((s) => c.get(s)?.color === er && c.get(s).type !== 'k' && c.attackers(s, ich).includes(auf)).sort((a, b) => WERT[c.get(b).type] - WERT[c.get(a).type])[0];
  if (druck) return aus('druck', `Zielt auf ${AKK[c.get(druck).type]}`, [auf + druck]);
  const deckt = FELDER.find((s) => c.get(s)?.color === ich && c.get(s).type !== 'k' && s !== auf && c.attackers(s, ich).includes(auf) && c.attackers(s, er).length);
  if (deckt) return aus('deckt', `Beschützt ${DEINEN[c.get(deckt).type]}`, [auf + deckt]);
  if ('nb'.includes(f) && m.from[1] === (ich === 'w' ? '1' : '8')) {
    const z = MITTE.filter((s) => c.attackers(s, ich).includes(auf));
    return aus('raus', z.length ? `${gross(DEIN[f])} kommt heraus und schaut in die Mitte` : `${gross(DEIN[f])} kommt heraus`, z.slice(0, 1).map((s) => auf + s));
  }
  if (danach?.from === auf) return aus('vor', `${gross(DEIN[f])} ist unterwegs`, [auf + danach.to]);
  return aus('vor', `${gross(DEIN[f])} steht hier besser`, []);
}

/** Was der Gegner mit seinem Zug m will. Ein echtes Problem für dich kommt vor allem anderen. */
export function absicht(nachher, m) {
  const aus = (art, text, a = []) => ({ art, text, a });
  if (nachher.inCheck()) return aus('schach', 'Er gibt Schach', [m.to + FELDER.find((s) => nachher.get(s)?.type === 'k' && nachher.get(s).color === nachher.turn())]);
  const not = bedroht(nachher)[0];
  if (m.captured) return aus('schlaegt', `Er nimmt ${DEINEN[m.captured]}`, []);
  if (not) return aus('droht', `Er greift ${DEINEN[nachher.get(not.feld).type]} an`, [not.von + not.feld]);
  if (/[kq]/.test(m.flags)) return aus('ruhig', 'Er bringt seinen König in Sicherheit', []);
  if (m.piece === 'p') return aus('ruhig', MITTE.includes(m.to) ? 'Er nimmt sich Platz in der Mitte' : 'Er schiebt einen Bauern', []);
  if (m.from[1] !== (m.color === 'w' ? '1' : '8')) return aus('ruhig', `Er zieht ${{ n: 'seinen Springer', b: 'seinen Läufer', r: 'seinen Turm', q: 'seine Dame', k: 'seinen König' }[m.piece]} weiter`, []);
  return aus('ruhig', `Er bringt ${{ n: 'einen Springer', b: 'einen Läufer', r: 'einen Turm', q: 'die Dame', k: 'den König' }[m.piece]} ins Spiel`, []);
}

/** Folge eines falschen Zugs: Schlägt der Gegner jetzt etwas umsonst? { zug, text } oder null, wenn nichts Greifbares passiert. */
export function strafe(vorher, san) {
  const c = new Chess(vorher.fen()), m = c.move(san);
  if (c.isGameOver()) return null;
  const matt = c.moves({ verbose: true }).find((x) => x.san.endsWith('#'));
  if (matt) return { zug: matt, text: 'Dann ist es matt' };
  const b = beute(c)[0], eingesteckt = m.captured ? WERT[m.captured] : 0;
  if (!b || b.wert <= eingesteckt) return null;
  const zug = c.moves({ verbose: true }).find((x) => x.from === b.von && x.to === b.feld);
  return { zug, text: `Dann nimmt er ${DEINEN[zug.captured]}` };
}

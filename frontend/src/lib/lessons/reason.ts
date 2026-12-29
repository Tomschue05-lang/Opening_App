// Was ein Zug auf dem Brett bewirkt, in Alltagssprache und ohne Feldnamen. Alles ist berechnet und damit auf dem Brett nachprüfbar:
// Wer greift wen an, wer steht ungedeckt, wer bekommt freie Bahn.
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

/** Rohzug von chess.js: moves({ verbose }) schreibt zu jedem Zug zwei FENs und ist hier hundertmal zu langsam. */
interface RawMove {
  from: number;
  to: number;
  piece: PieceSymbol;
  captured?: PieceSymbol;
}
interface RawChess {
  _moves(o?: { legal: boolean }): RawMove[];
  _makeMove(m: RawMove): void;
  _undoMove(): void;
  _isKingAttacked(c: Color): boolean;
}
export const raw = (c: Chess) => c as unknown as RawChess;

type Fall = Record<PieceSymbol, string>;
export const WERT: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const NOM: Fall = { p: 'der Bauer', n: 'der Springer', b: 'der Läufer', r: 'der Turm', q: 'die Dame', k: 'der König' };
const SEINEN: Fall = { p: 'seinen Bauern', n: 'seinen Springer', b: 'seinen Läufer', r: 'seinen Turm', q: 'seine Dame', k: 'seinen König' };
const DEIN: Fall = { p: 'dein Bauer', n: 'dein Springer', b: 'dein Läufer', r: 'dein Turm', q: 'deine Dame', k: 'dein König' };
const DEINEN: Fall = { p: 'deinen Bauern', n: 'deinen Springer', b: 'deinen Läufer', r: 'deinen Turm', q: 'deine Dame', k: 'deinen König' };
const EINEN: Fall = { p: 'einen Bauern', n: 'einen Springer', b: 'einen Läufer', r: 'einen Turm', q: 'die Dame', k: 'den König' };
const BEIDE: Fall = { p: 'Bauern', n: 'Springer', b: 'Läufer', r: 'Türme', q: 'Damen', k: 'Könige' };
const FELDER = [...'abcdefgh'].flatMap((l) => [...'12345678'].map((r) => (l + r) as Square));
const MITTE: Square[] = ['d4', 'e4', 'd5', 'e5'];
const gross = (s: string) => s[0].toUpperCase() + s.slice(1);
const gegen = (f: Color): Color => (f === 'w' ? 'b' : 'w');
export const rochade = (m: Move) => m.san.startsWith('O-O');

/** art sagt, worum es geht; a = Pfeile („c6d5“). */
export interface Grund {
  art: string;
  text: string;
  a: string[];
}
export interface Beute {
  feld: Square;
  von: Square;
  wert: number;
}

/** Dieselbe Stellung, aber die andere Seite ist am Zug: So wird sichtbar, was droht. */
function passen(c: Chess): Chess | null {
  const f = c.fen().split(' ');
  f[1] = gegen(f[1] as Color);
  f[3] = '-';
  try {
    return new Chess(f.join(' '));
  } catch {
    return null; // steht der König im Schach, gibt es kein Passen
  }
}

/** Legale Schlagzüge in der Rohform. */
function schlaege(c: Chess): RawMove[] {
  const f = c.turn(),
    r = raw(c);
  return r._moves({ legal: false }).filter((m) => {
    if (!m.captured) return false;
    r._makeMove(m);
    const ok = !r._isKingAttacked(f);
    r._undoMove();
    return ok;
  });
}
const feld = (n: number) => ('abcdefgh'[n & 15] + (8 - (n >> 4))) as Square;

/** Was die Seite am Zug auf dem Feld gewinnt, wenn beide dort weiter schlagen (in Bauern). z = ihre Schlagzüge */
function gewinn(c: Chess, ziel: number, z = schlaege(c)): number {
  const m = z.filter((x) => x.to === ziel).sort((a, b) => WERT[a.piece] - WERT[b.piece])[0];
  if (!m?.captured) return 0;
  raw(c)._makeMove(m);
  const rest = c.isCheckmate() ? -100 : gewinn(c, ziel);
  raw(c)._undoMove();
  return Math.max(0, WERT[m.captured] - rest);
}

/** Alles, was die Seite am Zug gewinnbringend schlagen kann, das Wertvollste zuerst. */
export function beute(c: Chess | null): Beute[] {
  if (!c) return [];
  const je = new Map<number, RawMove>(), // je Feld der billigste Schläger
    z = schlaege(c);
  for (const m of z) {
    const da = je.get(m.to);
    if (!da || WERT[da.piece] > WERT[m.piece]) je.set(m.to, m);
  }
  return [...je.values()]
    .map((m) => ({ feld: feld(m.to), von: feld(m.from), wert: gewinn(c, m.to, z) }))
    .filter((x) => x.wert > 0)
    .sort((a, b) => b.wert - a.wert);
}
/** Was dem gehört, der gerade am Zug ist, und verloren geht, wenn er nichts tut. */
export const bedroht = (c: Chess): Beute[] => (c.inCheck() ? [] : beute(passen(c)));

/** Züge, die eine Langfigur oder ein Läufer von seinem Feld aus hat. */
const reich = (c: Chess, sq: Square, farbe: Color) => FELDER.filter((f) => c.attackers(f, farbe).includes(sq)).length;

/** Zug eines Springers oder Läufers, den der Bauer m ab jetzt verhindert. */
const ferngehalten = (vorher: Chess, c: Chess, m: Move) =>
  passen(vorher)
    ?.moves({ verbose: true })
    .find(
      (x) =>
        'nb'.includes(x.piece) &&
        !x.captured &&
        c.attackers(x.to, m.color).includes(m.to) &&
        !vorher.attackers(x.to, m.color).some((s) => vorher.get(s)?.type === 'p'),
    );

/** Läufer und Dame, die nach dem Zug mindestens zwei Felder mehr haben. */
const freieBahn = (vorher: Chess, c: Chess, ich: Color) =>
  new Set(
    FELDER.filter((s) => {
      const p = vorher.get(s);
      return p?.color === ich && (p.type === 'b' || p.type === 'q') && reich(c, s, ich) - reich(vorher, s, ich) >= 2;
    }).map((s) => c.get(s)?.type),
  );

/** Warum ein Bauer zieht: Platz in der Mitte, freie Bahn, Deckung oder eine Figur fernhalten. */
// eslint-disable-next-line sonarjs/cognitive-complexity -- eine Rangfolge von Gründen, die von oben nach unten gelesen wird
function bauerngrund(vorher: Chess, c: Chess, m: Move): Grund {
  const ich = m.color,
    auf = m.to,
    typ = (s: Square) => c.get(s)!.type;
  const wer = freieBahn(vorher, c, ich),
    beide = wer.size === 2;
  if (MITTE.includes(auf)) {
    if (!wer.size) return { art: 'mitte', text: 'Nimmt sich Platz in der Mitte', a: [] };
    return { art: 'mitte', text: `Macht ${beide ? 'Läufer und Dame' : wer.has('q') ? 'der Dame' : 'dem Läufer'} den Weg frei`, a: [] };
  }
  const stuetzt = MITTE.filter((s) => c.attackers(s, ich).includes(auf)),
    eigen = stuetzt.find((s) => c.get(s)?.color === ich);
  if (eigen) return { art: 'deckt', text: `Stützt ${DEINEN[typ(eigen)]} in der Mitte`, a: [auf + eigen] };
  if (wer.has('b')) return { art: 'bahn', text: `Macht den Weg frei für ${beide ? 'Läufer und Dame' : 'den Läufer'}`, a: [] };
  const platz = FELDER.find((s) => {
    const p = c.get(s);
    return p?.color === ich && p.type === 'b' && c.attackers(m.from, ich).includes(s) && !vorher.moves({ square: s }).length;
  });
  if (platz) return { art: 'bahn', text: 'Macht dem Läufer Platz', a: [platz + m.from] };
  if (stuetzt.length) return { art: 'deckt', text: 'Bewacht ein Feld in der Mitte', a: [auf + stuetzt[0]] };
  const gast = ferngehalten(vorher, c, m);
  if (gast) return { art: 'fern', text: `Hält ${gast.piece === 'n' ? 'seinen Springer' : 'seinen Läufer'} fern`, a: [auf + gast.to] };
  return { art: 'vor', text: 'Ein kleiner Schritt, der den nächsten Zug vorbereitet', a: [] };
}

/** Warum geschlagen wird. */
function schlaggrund(vorher: Chess, m: Move, opfer: PieceSymbol, zuvor: Move | null): Grund {
  if (zuvor?.captured && zuvor.to === m.to) return { art: 'zurueck', text: 'Du nimmst zurück', a: [] };
  const g = beute(vorher).find((x) => x.feld === m.to);
  if (g && g.wert >= WERT[opfer]) return { art: 'frei', text: `${gross(NOM[opfer])} war ungeschützt`, a: [] };
  if (opfer === m.piece) return { art: 'tausch', text: `Ihr tauscht die ${BEIDE[opfer]}`, a: [] };
  if (WERT[opfer] === WERT[m.piece]) return { art: 'tausch', text: `Du tauschst ${DEINEN[m.piece]} gegen ${SEINEN[opfer]}`, a: [] };
  return { art: 'tausch', text: `Du nimmst ${SEINEN[opfer]}`, a: [] };
}

/** Der Grund für den eigenen Zug. vorher = Stellung davor, zuvor = letzter Gegnerzug.
 *  art: matt, schach, zurueck, frei, tausch, weg, deckt, rochade, angriff, druck, bahn, mitte, raus, fern, vor */
export function grund(vorher: Chess, san: string, zuvor: Move | null = null): Grund {
  const g = figurengrund(vorher, san, zuvor);
  // Jeder Satz nennt die Figur, die zieht: „Dein Läufer zielt auf …“
  if (!/^(Nimmt|Greift|Beschützt|Stützt|Zielt|Bewacht|Macht|Hält) /.test(g.text)) return g;
  return { ...g, text: `${gross(DEIN[new Chess(vorher.fen()).move(san).piece])} ${g.text[0].toLowerCase()}${g.text.slice(1)}` };
}

// eslint-disable-next-line sonarjs/cognitive-complexity -- eine Rangfolge von Gründen, die von oben nach unten gelesen wird
function figurengrund(vorher: Chess, san: string, zuvor: Move | null): Grund {
  const alt = new Chess(vorher.fen()), // beute() spielt Züge zur Probe, das Original bleibt unberührt
    c = new Chess(vorher.fen()),
    m = c.move(san);
  const ich = m.color,
    er = gegen(ich),
    f = m.piece,
    auf = m.to;
  const aus = (art: string, text: string, a: string[] = []): Grund => ({ art, text, a });
  const typ = (s: Square) => c.get(s)!.type;
  if (c.isCheckmate()) return aus('matt', 'Schachmatt');
  if (alt.inCheck()) {
    if (f === 'k') return aus('schach', 'Der König geht aus dem Schach');
    return aus('schach', m.captured ? `${gross(DEIN[f])} nimmt den Angreifer` : `${gross(DEIN[f])} stellt sich dazwischen`);
  }
  if (m.captured) return schlaggrund(alt, m, m.captured, zuvor);
  if (rochade(m)) return aus('rochade', 'Dein König ist sicher, der Turm kommt ins Spiel');
  if (c.inCheck()) return aus('schach', 'Schach');
  const jetzt = beute(passen(c)),
    davor = beute(alt).map((x) => x.feld),
    not = bedroht(alt),
    nun = beute(c).map((x) => x.feld),
    neu = jetzt.filter((x) => !davor.includes(x.feld));
  const treffer = neu.find((x) => x.von === auf) ?? neu.find((x) => c.attackers(x.feld, ich).includes(auf));
  if (not.some((x) => x.feld === m.from) && !nun.includes(auf)) {
    if (treffer) return aus('weg', `${gross(DEIN[f])} ist gerettet und greift ${SEINEN[typ(treffer.feld)]} an`, [auf + treffer.feld]);
    return aus('weg', `${gross(DEIN[f])} war angegriffen, hier ist ${f === 'q' ? 'sie' : 'er'} sicher`);
  }
  const rette = not.find((x) => x.feld !== m.from && !nun.includes(x.feld));
  if (rette && c.attackers(rette.feld, ich).includes(auf)) return aus('deckt', `Beschützt ${DEINEN[typ(rette.feld)]}`, [auf + rette.feld]);
  if (treffer) return aus('angriff', `Greift ${SEINEN[typ(treffer.feld)]} an`, [auf + treffer.feld]);
  if (f === 'p') return bauerngrund(alt, c, m);
  const besetzt = (s: Square, farbe: Color) => {
    const p = c.get(s);
    return p?.color === farbe && p.type !== 'k' && c.attackers(s, ich).includes(auf);
  };
  const druck = FELDER.filter((s) => besetzt(s, er)).sort((a, b) => WERT[typ(b)] - WERT[typ(a)])[0];
  if (druck) return aus('druck', `Zielt auf ${SEINEN[typ(druck)]}`, [auf + druck]);
  const deckt = FELDER.find((s) => s !== auf && besetzt(s, ich) && c.attackers(s, er).length);
  if (deckt) return aus('deckt', `Beschützt ${DEINEN[typ(deckt)]}`, [auf + deckt]);
  if ('nb'.includes(f) && m.from[1] === (ich === 'w' ? '1' : '8')) {
    const z = MITTE.find((s) => c.attackers(s, ich).includes(auf));
    return aus('raus', z ? `${gross(DEIN[f])} kommt heraus und schaut in die Mitte` : `${gross(DEIN[f])} kommt heraus`, z ? [auf + z] : []);
  }
  return aus('vor', `${gross(DEIN[f])} steht hier besser`);
}

/** Was der Gegner mit seinem Zug m will. Ein echtes Problem für dich kommt vor allem anderen. nachher = Stellung danach.
 *  art: schach, schlaegt, droht, ruhig */
export function absicht(nachher: Chess, m: Move): Grund {
  const aus = (art: string, text: string, a: string[] = []): Grund => ({ art, text, a });
  if (nachher.inCheck()) return aus('schach', 'Er gibt Schach', [m.to + nachher.findPiece({ type: 'k', color: nachher.turn() })[0]]);
  if (m.captured) return aus('schlaegt', `Er nimmt ${DEINEN[m.captured]}`);
  const not = bedroht(nachher)[0];
  if (not) return aus('droht', `Er greift ${DEINEN[nachher.get(not.feld)!.type]} an`, [not.von + not.feld]);
  if (rochade(m)) return aus('ruhig', 'Er bringt seinen König in Sicherheit');
  if (m.piece === 'p') return aus('ruhig', MITTE.includes(m.to) ? 'Er nimmt sich Platz in der Mitte' : 'Er schiebt einen Bauern');
  if (m.from[1] !== (m.color === 'w' ? '1' : '8')) return aus('ruhig', `Er zieht ${SEINEN[m.piece]} weiter`);
  return aus('ruhig', `Er bringt ${EINEN[m.piece]} ins Spiel`);
}

/** Folge eines falschen Zugs: Schlägt der Gegner jetzt etwas umsonst? null, wenn nichts Greifbares passiert. */
export function strafe(vorher: Chess, san: string): { zug: Move; text: string } | null {
  const c = new Chess(vorher.fen()),
    m = c.move(san);
  if (c.isGameOver()) return null;
  const zuege = c.moves({ verbose: true }),
    matt = zuege.find((x) => x.san.endsWith('#'));
  if (matt) return { zug: matt, text: 'Dann ist es matt' };
  const b = beute(c)[0];
  if (!b || b.wert <= (m.captured ? WERT[m.captured] : 0)) return null;
  const zug = zuege.find((x) => x.from === b.von && x.to === b.feld);
  return zug?.captured ? { zug, text: `Dann nimmt er ${DEINEN[zug.captured]}` } : null;
}

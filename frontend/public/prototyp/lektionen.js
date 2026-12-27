// Lektionen: kurze Wege, die auf Anfängerniveau wirklich vorkommen. Von Hand ist nur Caro-Kann, alles andere wird aus den Inhalten gebaut.
// Je Kapitel: wege = Zugfolgen; w = Satz zum eigenen Zug [Text, Pfeil]; fragen = vor diesem Halbzug, Antwort ist ein Feld; falsch = was ein bestimmter Fehler kostet.
import { Chess } from './chess.js';

const CARO = {
  side: 'b',
  kapitel: [
    {
      titel: 'Er schlägt', name: 'Exchange Variation', merk: 'Er nimmt, dein Bauer nimmt zurück',
      wege: ['e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 Nc3 Nf6 Bb5 Bg4 O-O e6'],
      w: {
        c6: ['Dieser Bauer bewacht gleich die Mitte', 'c6d5'], d5: ['Jetzt greifst du seinen Bauern an', 'd5e4'],
        cxd5: ['Er nimmt, dein Bauer nimmt zurück', ''], Nc6: ['Dein Springer greift den Bauern an', 'c6d4'],
        Nf6: ['Noch ein Springer. Er deckt deinen Bauern', 'f6d5'], Bg4: ['Läufer raus, solange der Weg frei ist', 'g4f3'],
        e6: ['Der Läufer ist draußen, jetzt schließt du die Tür', 'e6d5'],
      },
      fragen: { 11: ['Welche Figur greift sein Läufer an?', 'c6'] },
      falsch: { 5: { Qxd5: ['Deine Dame wird sofort gejagt', 'Nc3'] }, 11: { e6: ['Jetzt kommt dein Läufer nicht mehr raus'] } },
    },
    {
      titel: 'Er schiebt vorbei', name: 'Advance Variation, Short Variation', merk: 'Erst der Läufer, dann die Tür zu',
      wege: ['e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 c3 Nc6'],
      w: {
        Bf5: ['Läufer raus, solange der Weg frei ist', ''], e6: ['Der Läufer ist draußen, jetzt schließt du die Tür', 'e6d5'],
        c5: ['Dein Bauer greift seine Mitte an', 'c5d4'], Nc6: ['Der Springer greift denselben Bauern an', 'c6d4'],
      },
      fragen: { 11: ['Welchen Bauern greifst du gerade an?', 'd4'] },
      falsch: { 5: { e6: ['Jetzt kommt dein Läufer nicht mehr raus'] } },
    },
    {
      titel: 'Er deckt seinen Bauern', name: 'Classical Variation', merk: 'Tauschen, dann der Läufer mit Angriff',
      wege: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bc4 e6 Nf3 Nf6'],
      w: {
        dxe4: ['Tausch die Bauern, dann ist der Weg frei', ''], Bf5: ['Läufer raus, und er greift den Springer an', 'f5e4'],
        Bg6: ['Dein Läufer war angegriffen, hier ist er sicher', ''], e6: ['Der Läufer ist draußen, jetzt schließt du die Tür', ''],
        Nf6: ['Springer raus, bald ist dein König sicher', ''],
      },
      fragen: { 9: ['Welche Figur greift sein Springer an?', 'f5'] },
      falsch: { 5: { e6: ['Jetzt kommt dein Läufer nicht mehr raus'] } },
    },
    {
      titel: 'Er greift früh an', name: 'Hillbilly Attack', merk: 'Angegriffen? Decken und dabei entwickeln',
      wege: ['e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Nc6', 'e4 c6 Qh5 Nf6 Qf3 d5'],
      w: {
        d5: ['Auch hier: Greif seinen Bauern an', 'd5e4'], cxd5: ['Dein Bauer nimmt und greift den Läufer an', 'd5c4'],
        Nc6: ['Der Springer stellt sich vor deinen König', ''], Nf6: ['Springer raus, und er greift die Dame an', 'f6h5'],
      },
      fragen: {},
      falsch: {},
    },
  ],
  // Was der Gegner in der Partie spielt. Gewichte nach 154.071 Lichess-Partien unter 1000 (November 2026), gerundet.
  partie: [
    [20, 'e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 Nc3 Nf6 Bb5 Bg4 O-O e6'], [8, 'e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6'], [6, 'e4 c6 d4 d5 exd5 cxd5 Nc3 Nf6'],
    [12, 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 c3 Nc6'], [6, 'e4 c6 Nf3 d5 e5 Bf5 d4 e6'], [9, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bc4 e6 Nf3 Nf6'],
    [6, 'e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Nf6'], [15, 'e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Nc6'], [10, 'e4 c6 Nc3 d5 exd5 cxd5 d4 Nf6'], [3, 'e4 c6 Qh5 Nf6 Qf3 d5'],
  ],
  plan: 'Springer und Läufer raus, dann der König in Sicherheit',
};
/** Erste Wege der übrigen Openings: die auf Anfängerniveau häufigste Folge aus derselben Auszählung. */
const ERST = {
  italian: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O O-O c3 d6 h3', london: 'd4 d5 Bf4 Nc6 e3 Nf6 Nf3 e6 Bd3 Bd6 O-O', 'ruy-lopez': 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Bc5 c3 O-O d3 d6 h3',
  scandinavian: 'e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nf6 d4 c6 Bd2 Bf5', french: 'e4 e6 Nf3 d5 exd5 exd5 d4 Nf6 Nc3 Bd6 Bg5 c6', 'vienna-game': 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5 Nf3 d6 O-O',
  scotch: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 d6 Nc3 Nf6 Bc4', sicilian: 'e4 c5 Nf3 Nc6 Bc4 e6 O-O Nf6 Nc3 d5', slav: 'd4 d5 c4 c6 Nc3 Nf6 Nf3 e6 e3 Nbd7',
};
/** Reihenfolge der Startseite: leicht zu verstehen und auf Anfängerniveau häufig. */
export const START = ['caro-kann', 'italian', 'london', 'scandinavian', 'vienna-game', 'french', 'scotch', 'ruy-lopez'];

/** Ein Weg endet nach höchstens n eigenen Zügen, immer mit einem eigenen. */
export function kuerze(san, ich, n = 7) {
  const out = san.slice(0, 2 * n - (ich === 'w' ? 1 : 0));
  while (out.length && (out.length - 1) % 2 !== (ich === 'b' ? 1 : 0)) out.pop();
  return out;
}
/** Beschreibt den ersten Zug, der in keinem früheren Weg vorkommt. */
function abweichung(san, frueher, ich) {
  const i = Math.max(0, san.findIndex((_, n) => !frueher.some((f) => san.slice(0, n + 1).every((s, x) => f[x] === s)))), c = new Chess();
  san.slice(0, i).forEach((s) => c.move(s));
  const m = c.move(san[i]), wer = m.color === ich ? 'Du' : 'Er', st = m.color === ich ? 'st' : 't';
  if (m.captured) return m.color === ich ? 'Du schlägst' : 'Er schlägt';
  if (/[kq]/.test(m.flags)) return `${wer} rochier${m.color === ich ? 'st' : 't'}`;
  return `${wer} zieh${st} ${{ p: 'einen Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame', k: 'den König' }[m.piece]}`;
}
/** Variantenteil eines Buchnamens („Italian Game: Evans Gambit“ → „Evans Gambit“), sonst ''. */
const variante = (book = '') => book.split(': ').slice(1).join(': ');
/** Lektion zu einem Opening. vid = nur diese Variation, als ein Kapitel. */
export function lektion(o, vid = null) {
  const ich = o.side[0], leer = { merk: '', w: {}, fragen: {}, falsch: {} };
  if (vid) {
    const v = o.variations.find((x) => x.id === vid), weg = kuerze(v.moves.map((m) => m.san), ich, 99);
    return { side: ich, kapitel: [{ ...leer, titel: v.title, name: variante(v.book_name) === v.title ? '' : variante(v.book_name), wege: [weg.join(' ')] }], partie: [[1, weg.join(' ')]], plan: '' };
  }
  if (o.id === 'caro-kann') return CARO;
  const erste = [];
  for (const v of o.variations) if (v.side[0] === ich && !erste.some((x) => x.group === v.group) && erste.length < 3) erste.push(v);
  const kapitel = erste.map((v) => {
    const titel = o.groups.find((g) => g.id === v.group)?.name ?? v.title;
    return { ...leer, titel, name: variante(v.book_name), wege: [kuerze(v.moves.map((m) => m.san), ich).join(' ')] };
  });
  if (ERST[o.id]) kapitel.unshift({ ...leer, titel: 'Die häufigste Folge', name: '', wege: [kuerze(ERST[o.id].split(' '), ich).join(' ')] });
  // Kapitelnamen ohne Notation. Bleibt nichts übrig, sagt der erste abweichende Zug, worum es geht.
  const da = [];
  for (const k of kapitel) {
    k.titel = k.titel.split(':')[0].replace(/(\d+\.+|…|\.{3})\s?\S+/g, '').replace(/^[\s,]*(und|oder)\b|\b(und|oder)[\s,]*$/g, '').trim();
    if (!/[a-zäöü]{4}/.test(k.titel) || /[a-h][1-8]/.test(k.titel)) k.titel = abweichung(k.wege[0].split(' '), da, ich);
    if (kapitel.some((x) => x !== k && x.titel === k.titel)) k.titel += ', zweiter Weg';
    if (k.name === k.titel) k.name = '';
    da.push(k.wege[0].split(' '));
  }
  return { side: ich, kapitel, partie: kapitel.map((k, i) => [kapitel.length - i, k.wege[0]]), plan: 'Figuren raus, dann der König in Sicherheit' };
}

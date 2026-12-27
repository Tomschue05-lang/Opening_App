// Lektionen: kurze Wege, die auf Anfängerniveau wirklich vorkommen. Von Hand sind die Openings der Startseite, alles andere wird aus den Inhalten gebaut.
// Je Kapitel: wege = Zugfolgen; w = Satz zum eigenen Zug [Text, Pfeil]; fragen = vor diesem Halbzug, Antwort ist ein Feld; falsch = was ein bestimmter Fehler kostet.
import { Chess } from './chess.js';
import { HAND } from './handlektionen.js';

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
  // Weitere Linien, jede unter dem Kapitel, von dem sie abzweigt. Häufigste zuerst, nach derselben Auszählung wie die Partie.
  vertiefen: [
    {
      zu: 3, titel: 'Sein Läufer weicht aus', name: '', merk: 'Er rückt ab, du holst alle Figuren raus',
      wege: ['e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nc6 Nf3 Nf6 d4 Bg4 O-O e6'],
      w: { Nc6: ['Er ist weggelaufen. Hol den Springer raus', ''] },
      fragen: { 9: ['Welchen Bauern greift sein Läufer an?', 'd5'] },
      falsch: {},
    },
    {
      zu: 1, titel: 'Er will Läufer tauschen', name: '', merk: 'Tauschen, dann seine Mitte angreifen',
      wege: ['e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 Nf3 c5 c3 Nc6'],
      w: { Bxd3: ['Er bietet den Tausch an. Nimm an', ''], e6: ['Dein Läufer ist getauscht, jetzt die Tür zu', 'e6d5'] },
      fragen: { 13: ['Welchen Bauern greifst du gerade an?', 'd4'] },
      falsch: { 7: { e6: ['Er nimmt zuerst, und deine Bauern stehen schief', 'Bxf5'] } },
    },
    {
      zu: 0, titel: 'Er greift deinen Läufer an', name: '', merk: 'Angegriffen? Nimm mit ihm den Springer',
      wege: ['e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 Bb5 Bg4 h3 Bxf3 Qxf3 e6 O-O Nf6'],
      w: { Bxf3: ['Dein Läufer ist angegriffen. Nimm den Springer', ''], e6: ['Die Dame greift an. Dieser Bauer deckt', 'e6d5'] },
      fragen: { 11: ['Welche Figur greift sein Bauer an?', 'g4'], 13: ['Welchen Bauern greift seine Dame an?', 'd5'] },
      falsch: {},
    },
    {
      zu: 2, titel: 'Er vergisst einen Bauern', name: '', merk: 'Steht ein Bauer allein, nimm ihn',
      wege: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Bd3 Qxd4 Nf3 Qd8 O-O e6'],
      w: {
        Qxd4: ['Dieser Bauer steht allein. Nimm ihn', ''], Qd8: ['Zurück mit der Dame, der Bauer bleibt weg', ''],
        e6: ['Jetzt kommt auch dein anderer Läufer raus', 'f8d6'],
      },
      fragen: { 11: ['Welche Figur greift sein Springer an?', 'd4'] },
      falsch: {},
    },
    {
      zu: 1, titel: 'Er bringt erst den Springer', name: 'Van der Wiel Attack', merk: 'Derselbe Plan: Läufer, Tür zu, Angriff',
      wege: ['e4 c6 d4 d5 e5 Bf5 Nc3 e6 Nf3 c5 Be2 Nc6'],
      w: {},
      fragen: { 11: ['Welchen Bauern greifst du gerade an?', 'd4'] },
      falsch: {},
    },
    {
      zu: 2, titel: 'Sein Springer prescht vor', name: '', merk: 'Erst decken, dann den Springer verjagen',
      wege: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng5 Bg6 N1f3 h6 Nh3 e6'],
      w: {
        Bg6: ['Er zielt auf diesen Bauern. Dein Läufer deckt', 'g6f7'], h6: ['Dein Bauer verjagt den Springer', 'h6g5'],
        e6: ['Jetzt kommt auch dein anderer Läufer raus', 'f8d6'],
      },
      fragen: { 11: ['Welche Figur kannst du jetzt verjagen?', 'g5'] },
      falsch: {},
    },
    {
      zu: 2, titel: 'Er will den Läufer fangen', name: 'Main Line', merk: 'Gib dem Läufer erst ein Fluchtfeld',
      wege: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 h5 Bh7 Nf3 e6'],
      w: {
        h6: ['Dein Läufer braucht ein Feld zum Fliehen', 'g6h7'], Bh7: ['Hier kommt keiner mehr an ihn heran', ''],
        e6: ['Jetzt kommt auch dein anderer Läufer raus', 'f8d6'],
      },
      fragen: { 13: ['Welche Figur greift sein Bauer an?', 'g6'] },
      falsch: { 11: { e6: ['Jetzt ist dein Läufer gefangen', 'h5'], Nf6: ['Jetzt ist dein Läufer gefangen', 'h5'] } },
    },
  ],
  // Was der Gegner in der Partie spielt. Gewichte nach 154.071 Lichess-Partien unter 1000 (November 2026), gerundet.
  partie: [
    [20, 'e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 Nc3 Nf6 Bb5 Bg4 O-O e6'], [8, 'e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6'], [6, 'e4 c6 d4 d5 exd5 cxd5 Nc3 Nf6'],
    [12, 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 c3 Nc6'], [6, 'e4 c6 Nf3 d5 e5 Bf5 d4 e6'], [9, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bc4 e6 Nf3 Nf6'],
    [6, 'e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Nf6'], [15, 'e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Nc6'], [10, 'e4 c6 Nc3 d5 exd5 cxd5 d4 Nf6'], [3, 'e4 c6 Qh5 Nf6 Qf3 d5'],
  ],
  plan: 'Figuren raus, König in Sicherheit',
};
/** Erste Wege der übrigen Openings: die auf Anfängerniveau häufigste Folge aus derselben Auszählung. */
const ERST = {
  sicilian: 'e4 c5 Nf3 Nc6 Bc4 e6 O-O Nf6 Nc3 d5', slav: 'd4 d5 c4 c6 Nc3 Nf6 Nf3 e6 e3 Nbd7',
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
  if (HAND[o.id]) return HAND[o.id];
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
  return { side: ich, kapitel, partie: kapitel.map((k, i) => [kapitel.length - i, k.wege[0]]), plan: 'Figuren raus, König in Sicherheit' };
}

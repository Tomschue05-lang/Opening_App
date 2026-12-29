// Partie am Ende der Lektion: erst die Eröffnung, so häufig wie in echten Partien, dann Maia mit 1100, also Züge wie ein Mensch.
// Ohne Maia zieht ein einfacher Ersatz, der entwickelt, schlägt, was frei steht, und manchmal eine Kleinigkeit übersieht.
// Dame und Turm stellt keiner von beiden einfach ein.
import type { Chess, Move } from 'chess.js';
import { playApi } from '../play-api';
import { PARTIE, danach, type Knopf, type LessonRun } from './lesson-run';
import { WERT, absicht, bedroht, beute, raw, rochade } from './reason';
import type { LessonPart } from './types';

const ELO = 1100;
const AB = 10; // vor Halbzug 10 kennt Maia keine Stellungen
const GEDULD = 4000;

// ---------- Der Zug des Gegners ----------

interface Kandidat {
  m: Move;
  /** Was man danach schlagen kann, in Bauern */
  weg: number;
}

/** Alle Züge außer denen, die unnötig einen Turm oder mehr verschenken. */
function auswahl(c: Chess): Kandidat[] {
  const r = raw(c),
    roh = r._moves(), // gleiche Reihenfolge wie moves()
    l = c.moves({ verbose: true }).map((m, i) => {
      r._makeMove(roh[i]);
      const weg = beute(c)[0]?.wert ?? 0;
      r._undoMove();
      return { m, weg, verlust: Math.max(0, weg - (m.captured ? WERT[m.captured] : 0)) };
    }),
    min = Math.min(...l.map((x) => x.verlust));
  return l.filter((x) => x.verlust < min + 5);
}

/** Kleine Vorlieben: Figuren raus, rochieren, Mitte besetzen, Dame und Turm nicht zu früh. */
function vorliebe(m: Move, zugnummer: number): number {
  let n = m.san.endsWith('+') ? 0.2 : 0;
  if ('nb'.includes(m.piece) && m.from[1] === (m.color === 'w' ? '1' : '8')) n += 0.8;
  if (rochade(m)) n += 1.5;
  else if (m.piece === 'k') n -= 1.2;
  if (zugnummer < 12 && 'qr'.includes(m.piece)) n -= 0.5;
  if (m.piece === 'p' && /[de][45]/.test(m.to)) n += 0.5;
  if (m.piece === 'n' && /[ah]/.test(m.to)) n -= 0.4;
  return n;
}

/** Der Ersatz: ein Zug für die Seite am Zug. Die Partie darf nicht zu Ende sein. */
export function antwort(c: Chess, zufall = Math.random): Move {
  const blind = zufall() < 0.22; // übersieht diesmal, was man danach schlagen kann
  const note = ({ m, weg }: Kandidat) => {
    if (m.san.endsWith('#')) return 99;
    const umwandlung = m.promotion ? (m.promotion === 'q' ? 8 : -5) : 0;
    return zufall() * 0.9 + (m.captured ? WERT[m.captured] : 0) + umwandlung - (blind ? 0 : weg) + vorliebe(m, c.moveNumber());
  };
  return auswahl(c)
    .map((x) => ({ m: x.m, n: note(x) }))
    .reduce((a, b) => (b.n > a.n ? b : a)).m;
}

/** Maias Zug. Antwortet sie nicht in vier Sekunden (oder gar nicht), zieht der Ersatz. */
async function gegnerzug(c: Chess, zufall: () => number): Promise<Move> {
  if ((c.moveNumber() - 1) * 2 + (c.turn() === 'b' ? 1 : 0) < AB) return antwort(c, zufall);
  const zuege = auswahl(c).map((x) => x.m);
  const uci = await Promise.race([
    playApi.move({ fen: c.fen(), elo: ELO, elo_self: ELO, restrict: zuege.map((m) => m.lan) }).then(
      (z) => z.uci,
      () => null,
    ),
    new Promise<null>((ok) => setTimeout(ok, GEDULD, null)),
  ]);
  return zuege.find((m) => m.lan === uci) ?? antwort(c, zufall);
}

// ---------- Die Partie ----------

/** Der Gegner folgt einem Weg aus dem Buch, je häufiger, desto öfter. Liefert, wie viele Züge der Lernende allein fand. */
async function eroeffnung(r: LessonRun, zufall: () => number): Promise<string> {
  const gelernt = r.alle.filter((e) => r.fertig.has(e.id)),
    kennt = new Set(gelernt.flatMap((e) => e.teil.wege)),
    // Wege, die er schon gelernt hat, kommen öfter; ganz neue Abweichungen bleiben die Ausnahme
    weg = (g: number, w: string, teil?: LessonPart) => ({ g: kennt.has(w) ? g * 2 : g, zuege: w.split(' '), teil });
  let buch = [
      ...r.lesson.partie.map(([g, w]) => weg(g, w)),
      // Nur alte Variationen brauchen ihren Teil: Sonst bekämen ihre Züge Sätze aus fremden Stellungen
      ...gelernt.filter((e) => e.art === 'tief' || e.art === 'extra').map((e) => weg(6, e.teil.wege[0], e.extra && e.teil)),
    ],
    allein = 0,
    eigene = 0;
  for (let i = 0; ; i++) {
    buch = buch.filter((x) => x.zuege.length > i);
    if (!buch.length) return `${allein} von ${eigene} Zügen allein.`;
    let san = buch[0].zuege[i];
    if (r.c.turn() === r.ich) {
      eigene++;
      if (await r.eigener(san, buch[0].teil, -1)) allein++; // -1: in der Partie keine Fragen
    } else {
      let los = zufall() * buch.reduce((s, x) => s + x.g, 0);
      san = (buch.find((x) => (los -= x.g) <= 0) ?? buch[0]).zuege[i];
      await r.denke(i ? 700 : 300);
      r.setze(san, false);
      r.male();
      await r.ruhe(250);
    }
    buch = buch.filter((x) => x.zuege[i] === san);
  }
}

/** Zeigt, was der Gegner schlagen kann, auch während er überlegt. */
function droht(r: LessonRun) {
  const dran = r.c.turn() === r.ich,
    schach = dran && r.c.inCheck(),
    x = (dran ? bedroht(r.c) : beute(r.c))[0];
  r.male(x && { gefahr: [x.feld], pfeile: [{ von: x.von, nach: x.feld, art: 'threat' }] });
  r.zeige({ satz: x ? 'Diese Figur kann er schlagen' : schach ? 'Dein König steht im Schach' : 'Gerade droht nichts', zusatz: '' });
}

function ergebnis(r: LessonRun): string {
  if (!r.c.isCheckmate()) return 'Unentschieden';
  return r.c.turn() === r.ich ? 'Er setzt dich matt' : 'Matt. Du hast gewonnen';
}

/** Ablauf der Partie, die Seite setzt run.partie = partie. */
export async function partie(r: LessonRun, zufall = Math.random): Promise<void> {
  r.weg = [];
  r.kette(0);
  void playApi.warmup();
  await r.vonVorn();
  const bilanz = await eroeffnung(r, zufall);
  r.male();
  r.hakeAb(PARTIE);

  const linie = () => danach(r.alle, r.fertig, PARTIE), // erst beim Klick: eigene Linien lassen sich zwischendurch löschen
    neu: Knopf = { text: 'Neue Partie', tun: () => r.beginne(PARTIE) },
    weiter: Knopf = linie() === PARTIE ? neu : { text: 'Nächste Linie', tun: () => r.beginne(linie()) },
    vorher: string[] = []; // Stellungen vor den eigenen freien Zügen
  let zeile = ['Ab hier spielst du frei', `${bilanz} Dein Plan: ${r.lesson.plan}.`];

  const zurueck = () => {
    const fen = vorher.pop();
    if (!fen) return;
    r.stopp();
    r.starte(async () => {
      zeile = ['Zurück. Was spielst du?', ''];
      await r.vonVorn(fen); // Stellungswiederholung zählt ab hier neu
      await spiele();
    });
  };
  const nochmal = (): Knopf[] => (vorher.length ? [{ text: 'Zug zurück', tun: zurueck }] : []);
  const hilfen = () => [{ text: 'Was droht?', tun: () => droht(r) }, ...nochmal(), weiter];

  async function gegner() {
    const m = r.setze((await r.denke(700, gegnerzug(r.c, zufall)))!.san, false),
      will = absicht(r.c, m);
    r.male();
    zeile = [will.art === 'droht' ? 'Er hat gezogen. Was will er?' : will.text, vorher.length ? '' : bilanz];
  }
  async function eigenerZug() {
    const fen = r.c.fen();
    r.sage(zeile[0], zeile[1], ...hilfen());
    await r.freierZug();
    vorher.push(fen);
    r.male();
    r.zeige({ knoepfe: hilfen() });
  }
  async function spiele() {
    while (!r.c.isGameOver()) await (r.c.turn() === r.ich ? eigenerZug() : gegner());
    r.zeige({ voraus: false });
    r.sage(ergebnis(r), bilanz, { ...weiter, haupt: true }, ...(weiter === neu ? [] : [neu]), ...nochmal());
  }

  if (r.c.turn() !== r.ich && !r.c.isGameOver()) {
    r.sage(zeile[0], zeile[1]);
    await r.ruhe(3200);
  }
  await spiele();
}

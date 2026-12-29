// Alte Variationen als Linien unter ihren Kapiteln (Z10): Jede gehört zu dem Kapitel, mit dem sie die meisten Anfangszüge
// teilt. Namen: von Hand aus extra-names.ts, sonst automatisch aus dem ersten abweichenden Zug (Z11). Reine Logik.
import { Chess, type Move, type PieceSymbol } from 'chess.js';
import type { Opening, Side, Variation } from '../api';
import { de, moveNo } from '../chess';
import { NAMES } from './extra-names';
import { absicht } from './reason';
import type { ExtraLine, Lesson } from './types';

/** So viele Halbzüge stehen klein unter dem Namen */
const SHOWN = 4;

const shared = (a: string[], b: string[]) => {
  let n = 0;
  while (n < a.length && a[n] === b[n]) n++;
  return n;
};
const most = (line: string[], wege: string[]) => Math.max(0, ...wege.map((w) => shared(line, w.split(' '))));

/** Kapitel mit den meisten gemeinsamen Anfangszügen (null bei Gleichstand) und wie viele es sind. */
export function chapterOf(line: string[], lesson: Lesson): { zu: number | null; ab: number } {
  const n = lesson.kapitel.map((k) => most(line, k.wege));
  const ab = Math.max(...n);
  return { zu: n.filter((x) => x === ab).length === 1 ? n.indexOf(ab) : null, ab };
}

/** Steckt die ganze Linie schon in einem Kapitel oder einer Vertiefung? */
export const isTaught = (line: string[], lesson: Lesson) =>
  [...lesson.kapitel, ...lesson.vertiefen].some((p) => most(line, p.wege) === line.length);

const sans = (v: Variation) => v.moves.map((m) => m.san);

/** Züge ab der Stelle, an der die Linie eigen wird, z. B. „4.Sc3 dxe4 5.Sxe4“. */
const ownMoves = (line: string[], ab: number) =>
  line
    .slice(ab, ab + SHOWN)
    .map((san, i) => ((ab + i) % 2 === 0 || i === 0 ? moveNo(ab + i) : '') + de(san))
    .join(' ');

// ---------- Automatische Namen: ein Zug in Alltagssprache, höchstens sechs Wörter, keine Notation ----------
const MAX_WORDS = 6;

const NOUN: Record<PieceSymbol, string> = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const accusative = (p: PieceSymbol) => (p === 'p' ? 'Bauern' : NOUN[p]);
const his = (p: PieceSymbol) => (p === 'q' ? 'Seine' : 'Sein');
const my = (p: PieceSymbol) => (p === 'q' ? 'Deine' : 'Dein');
const to = (p: PieceSymbol) => (p === 'q' ? 'e' : 'en');

const castles = (m: Move) => /[kq]/.test(m.flags);
const home = (m: Move) => (m.color === 'w' ? '1' : '8');

/** Wohin eine Figur zieht, in Worten */
function where(m: Move): string {
  const file = m.to[0];
  if (m.to[1] === home(m)) return m.from[1] === home(m) ? 'zur Seite' : 'zurück';
  if ('ah'.includes(file)) return 'an den Rand';
  if ('de'.includes(file)) return '27'.includes(m.to[1]) ? 'heraus' : 'in die Mitte';
  return 'bc'.includes(file) ? 'zur Damenseite' : 'zur Königsseite';
}
function pawn(m: Move, verb: string): string {
  const file = m.to[0];
  if ('de'.includes(file)) return `${verb} in der Mitte vor`;
  if ('ah'.includes(file)) return `${verb} am Rand vor`;
  return `${verb} auf der ${'bc'.includes(file) ? 'Damenseite' : 'Königsseite'} vor`;
}

/** Ein Gegnerzug, erst allgemein, dann mit der Figur, die ihn macht. */
function theirs(m: Move): string[] {
  const after = new Chess(m.after);
  const why = absicht(after, m);
  const who = `${his(m.piece)} ${NOUN[m.piece]}`;
  if (why.art === 'schach') return [why.text, `${who} gibt Schach`];
  if (m.captured) return [why.text, `${who} nimmt ${why.text.replace('Er nimmt ', '')}`];
  if (why.art === 'droht') {
    // Der Angreifer kann auch eine Figur sein, der dieser Zug nur den Weg frei macht
    const p = after.get(why.a[0].slice(0, 2) as Move['from'])!.type;
    return [why.text, why.text.replace('Er greift', `${his(p)} ${NOUN[p]} greift`)];
  }
  if (castles(m)) return [m.flags.includes('k') ? 'Er rochiert kurz' : 'Er rochiert lang'];
  if (m.piece === 'p') return [pawn(m, 'Er rückt')];
  return m.from[1] === home(m) ? [`${who} kommt ${where(m)}`, why.text] : [`${who} geht ${where(m)}`, why.text];
}

/** Ein eigener Zug: Hier spielst du anders als im Kapitel. */
function mine(m: Move): string[] {
  if (m.san.endsWith('+') || m.san.endsWith('#')) return ['Du gibst Schach', `${my(m.piece)} ${NOUN[m.piece]} gibt Schach`];
  if (m.captured) {
    const prey = `sein${to(m.captured)} ${accusative(m.captured)}`;
    return [`Du nimmst ${prey}`, `${my(m.piece)} ${NOUN[m.piece]} nimmt ${prey}`];
  }
  if (castles(m)) return [m.flags.includes('k') ? 'Du rochierst kurz' : 'Du rochierst lang'];
  if (m.piece === 'p') return [pawn(m, 'Du rückst')];
  return [`${my(m.piece)} ${NOUN[m.piece]} ${m.from[1] === home(m) ? 'kommt' : 'geht'} ${where(m)}`];
}

/** Ein Zug in einem Wort, für „Erst Springer, dann Schach“ */
function tag(m: Move): string {
  if (/[+#]$/.test(m.san)) return 'Schach';
  if (castles(m)) return 'Rochade';
  return NOUN[m.piece];
}

const fits = (name: string) => name.split(' ').length <= MAX_WORDS;

interface Line {
  id: string;
  /** Zugfolge in SAN */
  sans: string[];
  /** Halbzug, ab dem die Linie vom Kapitel abweicht */
  ab: number;
}

/** Zwei oder drei Gegnerzüge zusammen: „Er rochiert kurz, dann der Läufer“, „Erst Springer, dann Läufer, dann Rochade“ */
function* together(seq: Move[]): Generator<string> {
  const tags = seq.map(tag);
  for (let i = 0; i + 1 < seq.length; i++) {
    const { piece } = seq[i + 1];
    const article = piece === 'q' ? 'die ' : 'der ';
    const next = (NOUN[piece] === tags[i + 1] ? article : '') + tags[i + 1];
    for (const s of theirs(seq[i])) yield `${s}, dann ${next}`;
    const three = tags.slice(i, i + 3);
    if (new Set(three).size === 3) yield `Erst ${three.join(', dann ')}`;
  }
}

/**
 * Mögliche Namen einer Linie, der passendste zuerst: die Abweichung vom Kapitel, dann die Stelle, die sie von ihren
 * Nachbarn trennt, dann zwei oder drei Gegnerzüge zusammen, zuletzt die eigenen Züge.
 */
function* names(moves: Move[], side: Side, ab: number, own: number): Generator<string> {
  const say = (m: Move) => (m.color === side ? mine(m) : theirs(m));
  if (moves[ab]) yield* say(moves[ab]);
  const foe = (from: number) => moves.slice(from).filter((m) => m.color !== side);
  for (const m of foe(own).slice(0, 3)) yield* say(m);
  for (const seq of [foe(own), foe(ab)]) yield* together(seq);
  for (const m of [...foe(ab), ...moves.slice(ab)]) yield* say(m);
  for (let i = ab; i + 1 < moves.length; i++) yield `Erst ${tag(moves[i])}, dann ${tag(moves[i + 1])}`;
}

const replay = (sans: string[]): Move[] => {
  const game = new Chess();
  for (const san of sans) game.move(san);
  return game.history({ verbose: true });
};
/** Namen für alle Linien eines Kapitels, keiner doppelt und keiner aus `taken`. */
function autoNames(lines: Line[], side: Side, taken: Iterable<string>): Map<string, string> {
  const used = new Set(taken);
  const out = new Map<string, string>();
  for (const l of lines) {
    const own = Math.max(l.ab, ...lines.filter((o) => o !== l).map((o) => shared(l.sans, o.sans)));
    let name = '';
    for (const n of names(replay(l.sans), side, l.ab, own))
      if (fits(n) && !used.has(n)) {
        name = n;
        break;
      }
    used.add(name);
    out.set(l.id, name);
  }
  return out;
}

/**
 * Alle Variationen eines Openings, die nicht schon in der Lektion stecken. Eigene Linien bleiben immer dabei, damit man sie
 * löschen kann. Variationen mit der anderen Farbe gehören nicht in diese Lektion.
 */
export function extraLines(opening: Opening, lesson: Lesson): ExtraLine[] {
  const rows = opening.variations
    .filter((v) => v.side === lesson.side)
    .map((v) => ({ v, sans: sans(v) }))
    .filter(({ v, sans }) => v.custom || !isTaught(sans, lesson))
    .map(({ v, sans }) => ({ id: v.id, custom: !!v.custom, sans, ...chapterOf(sans, lesson) }));

  // Namen je Gruppe, unter der die Linien stehen: Kapitel, „Seltene Antworten“ oder eigene Linien
  const hand = NAMES[opening.id] ?? {};
  const names = new Map<string, string>();
  for (const zu of [0, 1, 2, 3, null, 'custom'] as const) {
    const group = rows.filter((r) => (r.custom ? 'custom' : r.zu) === zu);
    const titles = [...lesson.kapitel, ...lesson.vertiefen].filter((p, i) => (p.zu ?? i) === zu).map((p) => p.titel);
    const byHand = group.filter((r) => hand[r.id]);
    for (const r of byHand) names.set(r.id, hand[r.id]);
    const auto = autoNames(
      group.filter((r) => !hand[r.id]),
      lesson.side,
      [...titles, ...byHand.map((r) => hand[r.id])],
    );
    for (const [id, name] of auto) names.set(id, name);
  }
  return rows.map((r) => ({
    id: r.id,
    zu: r.zu,
    titel: names.get(r.id)!,
    zuege: ownMoves(r.sans, r.ab),
    weg: r.sans.join(' '),
    custom: r.custom,
  }));
}

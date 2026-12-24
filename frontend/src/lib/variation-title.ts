// Titel einer Variation zerlegen: Der Name steht groß in der Liste, die Züge klein darunter.
// Besteht der Titel nur aus Zügen („5.exd6 cxd6“), springt der Buchname ein („Voronezh Variation“).
import type { Variation } from './api';
import { de } from './chess';

export interface VariationTitle {
  name: string;
  /** Züge, die zu dieser Variation führen (aus dem Titel), oft leer */
  moves: string;
  /** Falle: im Titel mit „(Falle)“ oder „Falle: …“ markiert */
  trap: boolean;
}

// Ein Zug mit oder ohne Zugnummer: „6.Le2“, „...Sf6“, „0-0“, „Lb4+“, „e8=D“
const NUMBER = String.raw`(?:\d{1,2}\.(?:\.\.)?|\.\.\.)?`;
const MOVE = String.raw`${NUMBER}(?:[0O]-[0O](?:-[0O])?|[KDTLSQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[DTLS])?)[+#]?[!?]{0,2}`;
const MOVES = String.raw`${MOVE}(?:(?: |, | und )${MOVE})*`;
const ONLY_MOVES = new RegExp(`^${MOVES}$`);
const MOVES_THEN_NAME = new RegExp(`^(?:Gegen )?(${MOVES})(:?) (.+)$`);
const NAME_THEN_MOVES = new RegExp(`^(.+?):? (${MOVES})$`);
/** Davor oder danach gehört der Zug zum Satz: „Byrne mit 6.Lxf6“ bleibt ganz. */
const LINKS_ON = /(?:^|\s)(?:und|mit|gegen|nach|auf|bei|ohne|vor|kommt|statt|sofort|frühes)$/i;
const LINKED = /^(?:und|mit|gegen|nach|statt|sofort|kommt|\()/i;
/** „Modern Line“ sagt allein nichts: Dann kommt der Abschnitt davor dazu. */
const VAGUE = /^(?:Main|Modern|Normal|Classical|Old|New|\w+) Line$/;

/** Züge im Text deutsch: „O-O“ wird „0-0“, „Bg4 Line“ wird „Lg4 Line“. */
export const german = (s: string) => s.replace(/O-O(?:-O)?/g, de).replace(/\b[NBRQ](?=[a-h1-8]?x?[a-h][1-8])/g, de);

/** Satzanfang groß, außer bei Feldern und Linien („d4 mit Tempo“, „f-Linie öffnen“). */
const upper = (s: string) => (/^[a-h][1-8-]/.test(s) ? s : s.charAt(0).toUpperCase() + s.slice(1));

/** Variantenteil des Buchnamens: der genaueste Abschnitt hinter dem Doppelpunkt. */
export function bookVariant(book: string, opening: string): string {
  const parts = book
    .slice(book.indexOf(':') + 1)
    .split(',')
    .map((s) => s.trim());
  // Der Name des Openings selbst sagt über die Variation nichts
  const known = (part: string) => part === opening || opening.endsWith(`: ${part}`);
  const [before, last] = [parts[parts.length - 2], parts[parts.length - 1]];
  const helps = before && VAGUE.test(last) && !known(before) && !before.startsWith(`${opening} `);
  if (known(last)) return '';
  return german(helps ? `${before}, ${last}` : last);
}

function split(title: string): { name: string; moves: string } {
  const lead = MOVES_THEN_NAME.exec(title);
  if (lead && !ONLY_MOVES.test(lead[3]) && (lead[2] || !LINKED.test(lead[3]))) return { name: upper(lead[3]), moves: lead[1] };
  const tail = NAME_THEN_MOVES.exec(title);
  if (tail && !LINKS_ON.test(tail[1]) && !/^Gegen /.test(tail[1]) && !ONLY_MOVES.test(tail[1]))
    return { name: upper(tail[1]), moves: tail[2] };
  return { name: upper(title), moves: '' };
}

export function variationTitle(v: Pick<Variation, 'title' | 'book_name'>, opening = ''): VariationTitle {
  const title = german(v.title.replace(/^Falle: | \(Falle\)$/, ''));
  const trap = /^Falle: | \(Falle\)$/.test(v.title);
  if (ONLY_MOVES.test(title)) {
    const book = v.book_name ? bookVariant(v.book_name, opening) : '';
    return book ? { name: book, moves: title, trap } : { name: title, moves: '', trap };
  }
  return { ...split(title), trap };
}

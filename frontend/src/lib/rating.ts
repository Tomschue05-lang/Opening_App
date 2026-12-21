// Wertung und Opening-Elo (D5). Reine Funktionen ohne Runes; Formeln siehe docs/TASKS.md, D5.
import { MAX_GAMES, newRating, today, type GameRecord, type RatingState, type Store } from './progress-core';

/** entspricht FinishedGame aus play-types.ts (D4) */
export interface RatingInput {
  date: string; // ISO-Zeitpunkt
  side: 'w' | 'b';
  eloOpp: number;
  moves: string[]; // SAN
  theoryEnd: number | null; // Halbzug, ab dem die Theorie verlassen ist; null = nie
  deviatedBy: 'me' | 'opponent' | null;
  cpEnd: number; // Centipawns aus Sicht des Lernenden; |cp| >= MATE_CP gilt als Matt
  mate?: number; // optional: >0 ich setze matt, <0 ich werde matt gesetzt (hat Vorrang vor cpEnd)
  ownBookMoves: number; // eigene Züge bis Theorie-Ende, die Buchzüge waren (inkl. Repertoire-Züge)
  ownRepertoireMoves: number; // davon Repertoire-Züge
  ownMovesUntilTheoryEnd: number;
  openingId?: string; // Repertoire-Opening mit den meisten eigenen Zügen
}

const MATE_CP = 100000;
const MIN_OPENING_MOVES = 3;
const WEIGHT_POSITION = 0.6;
const WEIGHT_BOOK = 0.4;
const OTHER_BOOK_WEIGHT = 0.8;
const K_NEW = 40;
const K_NORMAL = 20;
const K_GAMES = 10;

/** Gewinnchance nach Lichess, cp aus Sicht des Lernenden. */
export const winChance = (cp: number): number => 1 / (1 + Math.exp(-0.00368208 * cp));

/** P: Stellung am Ende. Matt für mich = 1, gegen mich = 0. */
export function positionScore(cp: number, mate?: number): number {
  if (mate) return mate > 0 ? 1 : 0;
  if (cp >= MATE_CP) return 1;
  if (cp <= -MATE_CP) return 0;
  return winChance(cp);
}

/** B: Anteil Buchzüge, Repertoire voll, andere 0,8; ohne eigenen Zug 0. */
export function bookScore(i: Pick<RatingInput, 'ownBookMoves' | 'ownRepertoireMoves' | 'ownMovesUntilTheoryEnd'>): number {
  const n = i.ownMovesUntilTheoryEnd;
  // `!(n > 0)` mit Absicht: NaN gibt ebenfalls 0 (`n <= 0` ließe es durch)
  // eslint-disable-next-line sonarjs/no-inverted-boolean-check
  if (!(n > 0)) return 0;
  const rep = Math.min(Math.max(i.ownRepertoireMoves, 0), n);
  const other = Math.max(Math.min(i.ownBookMoves, n) - rep, 0);
  return Math.min(1, (rep + OTHER_BOOK_WEIGHT * other) / n);
}

export const expectedScore = (eloMe: number, eloOpp: number): number => 1 / (1 + Math.pow(10, (eloOpp - eloMe) / 400));
export const kFactor = (gamesPlayed: number): number => (gamesPlayed < K_GAMES ? K_NEW : K_NORMAL);
const combine = (P: number, B: number): number => WEIGHT_POSITION * P + WEIGHT_BOOK * B;

/** Math.round rundet bei .5 zu +unendlich; für negative Werte ist das gewollt symmetrisch zu vermeiden, hier bewusst einfach. */
export const eloDelta = (K: number, S: number, E: number): number => Math.round(K * (S - E));

interface Breakdown {
  cpEnd: number;
  mate: number; // 0, 1 oder -1
  P: number;
  B: number;
  S: number;
  E: number;
  K: number;
  eloMe: number; // Gesamt-Elo vor der Partie
  eloOpp: number;
  delta: number;
  ownBookMoves: number;
  ownRepertoireMoves: number;
  ownMovesUntilTheoryEnd: number;
  theoryEnd: number | null;
  deviatedBy: 'me' | 'opponent' | null;
  /** SAN des Zugs, mit dem die Theorie verlassen wurde (Halbzug theoryEnd), falls bekannt */
  leavingMove?: string;
}

export interface GameResultData {
  delta: number;
  newRating: number;
  perOpening?: { id: string; delta: number; newRating: number };
  breakdown: Breakdown;
}

const mateOf = (i: RatingInput): number => (i.mate ? Math.sign(i.mate) : i.cpEnd >= MATE_CP ? 1 : i.cpEnd <= -MATE_CP ? -1 : 0);

function bump(state: RatingState, delta: number, day: string): void {
  state.rating += delta;
  state.games += 1;
  state.history.push({ date: day, rating: state.rating });
  if (state.history.length > MAX_GAMES) state.history.splice(0, state.history.length - MAX_GAMES);
}

/** Wertet eine Partie, verändert den Store (Ratings, Verlauf, games, höchstens 200) und liefert das Ergebnis für die Anzeige. */
export function applyGame(store: Store, input: RatingInput, now: Date = new Date()): GameResultData {
  const mate = mateOf(input);
  const P = positionScore(input.cpEnd, mate);
  const B = bookScore(input);
  const S = combine(P, B);
  const overall = store.rating.overall;
  const E = expectedScore(overall.rating, input.eloOpp);
  const K = kFactor(overall.games);
  const delta = eloDelta(K, S, E);
  const day = today(now);
  const eloMe = overall.rating;

  const res: GameResultData = {
    delta,
    newRating: eloMe + delta,
    breakdown: {
      cpEnd: input.cpEnd,
      mate,
      P,
      B,
      S,
      E,
      K,
      eloMe,
      eloOpp: input.eloOpp,
      delta,
      ownBookMoves: input.ownBookMoves,
      ownRepertoireMoves: input.ownRepertoireMoves,
      ownMovesUntilTheoryEnd: input.ownMovesUntilTheoryEnd,
      theoryEnd: input.theoryEnd,
      deviatedBy: input.deviatedBy,
      leavingMove: input.theoryEnd != null ? input.moves[input.theoryEnd] : undefined,
    },
  };
  bump(overall, delta, day);

  let opening: string | undefined;
  if (input.openingId && input.ownMovesUntilTheoryEnd >= MIN_OPENING_MOVES) {
    opening = input.openingId;
    const st = (store.rating.perOpening[opening] ??= newRating());
    const Eo = expectedScore(st.rating, input.eloOpp);
    const d = eloDelta(kFactor(st.games), S, Eo);
    bump(st, d, day);
    res.perOpening = { id: opening, delta: d, newRating: st.rating };
  }

  const rec: GameRecord = {
    date: input.date || now.toISOString(),
    side: input.side,
    eloOpp: input.eloOpp,
    moves: input.moves,
    theoryEnd: input.theoryEnd,
    deviatedBy: input.deviatedBy,
    cpEnd: input.cpEnd,
    mate,
    P,
    B,
    S,
    E,
    delta,
    ratingAfter: overall.rating,
    opening,
  };
  store.games.push(rec);
  if (store.games.length > MAX_GAMES) store.games.splice(0, store.games.length - MAX_GAMES);
  return res;
}

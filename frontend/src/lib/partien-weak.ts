// Eigene Abweichungen aus echten chess.com-Partien werden Schwachstellen der Variation (I5). Reine Logik, ohne Svelte.
import type { ChesscomGame } from './chesscom-api';
import { daysBetween, newRecord, today, type Store } from './progress-core';

/** Nur Partien der letzten so vielen Tage zählen, ältere sind Geschichte. */
const WEAK_DAYS = 30;
/** So viele gebuchte Partie-IDs werden höchstens gemerkt. */
export const MAX_BOOKED = 2000;

/** Eigene Abweichung (nicht die des Gegners) in bekannter Variation, jung genug. */
export function bookable(g: ChesscomGame, now: Date = new Date()): boolean {
  const l = g.left_repertoire_at;
  if (!l || l.by !== 'me' || !l.variation || !g.opening.id || l.ply < 1) return false;
  const age = daysBetween(g.date, now);
  return Number.isFinite(age) && age <= WEAK_DAYS;
}

/**
 * Bucht die Abweichungen als Schwachstelle (Halbzug 0-basiert wie im Training) und setzt die Variation auf „fällig heute“.
 * `known(opening, variation)` sagt, ob es die Variation gibt. Verändert den Store; gibt die neu gebuchten Partien zurück.
 */
export function bookPartienWeak(
  store: Store,
  games: ChesscomGame[],
  known: (opening: string, variation: string) => boolean,
  now: Date = new Date(),
): number {
  const seen = new Set(store.bookedGames);
  const day = today(now);
  let booked = 0;
  for (const g of games) {
    if (seen.has(g.id) || !bookable(g, now)) continue;
    const opening = g.opening.id!;
    const variation = g.left_repertoire_at!.variation!;
    if (!known(opening, variation)) continue;
    const rec = (store.variations[`${opening}/${variation}`] ??= newRecord());
    const ply = g.left_repertoire_at!.ply - 1;
    rec.weak[ply] = { n: (rec.weak[ply]?.n ?? 0) + 1, last: day };
    if (!rec.due || rec.due > day) rec.due = day;
    seen.add(g.id);
    store.bookedGames.push(g.id);
    booked++;
  }
  if (store.bookedGames.length > MAX_BOOKED) store.bookedGames = store.bookedGames.slice(-MAX_BOOKED);
  return booked;
}

/** Wie viele der Partien (letzte 30 Tage) sind als Stelle in „Wiederholen“ gebucht. */
export function bookedCount(store: Store, games: ChesscomGame[], now: Date = new Date()): number {
  const seen = new Set(store.bookedGames);
  return games.filter((g) => seen.has(g.id) && bookable(g, now)).length;
}

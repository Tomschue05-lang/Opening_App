// Eigene Abweichungen aus den chess.com-Partien in „Wiederholen“ buchen (I5), auch ohne Besuch von Insights.
import { api } from './api';
import type { ChesscomGame } from './chesscom-api';
import { LOAD_MONTHS, weakGames } from './partien-core';
import { loadGames, partien } from './partien-store.svelte';
import { bookable, bookedCount } from './partien-weak';
import { bookPartien, progress } from './progress.svelte';

/** Eigene Abweichungen der letzten 30 Tage als Schwachstellen buchen; je Partie nur einmal. */
export async function bookWeak(list: ChesscomGame[]): Promise<void> {
  if (!progress.settings.partienWeak) return;
  const todo = list.filter((g) => bookable(g) && !progress.bookedGames.includes(g.id));
  if (!todo.length) return;
  const vars = new Map<string, Set<string>>();
  await Promise.all(
    [...new Set(todo.map((g) => g.opening.id!))].map((id) =>
      api
        .opening(id)
        .then((o) => vars.set(id, new Set(o.variations.map((v) => v.id))))
        .catch(() => {}),
    ),
  );
  bookPartien(todo, (o, v) => !!vars.get(o)?.has(v));
}

/** Partien laden (gedrosselt) und buchen; gibt die Zahl der Stellen für den Hinweis in Insights zurück. */
export async function runWeakBooking(user: string): Promise<number> {
  if (!progress.settings.partienWeak) return 0;
  await loadGames(user, LOAD_MONTHS['30d']); // gebucht werden nur die letzten 30 Tage
  if (partien.user.toLowerCase() !== user.toLowerCase()) return 0;
  const mine = weakGames(partien.games);
  await bookWeak(mine);
  return bookedCount(progress, mine);
}

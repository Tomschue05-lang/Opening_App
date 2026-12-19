// Aufbereitung der Rating-Daten für die Rating-Seite (reine Funktionen, ohne Svelte).
import { START_RATING, type GameRecord, type RatingState, type Store } from './progress-core';

export interface Point {
  date: string;
  rating: number;
}

/** Letzte `n` Punkte des Verlaufs (älteste zuerst). */
export function lastPoints(history: Point[] | undefined, n = 50): Point[] {
  return (history ?? []).filter((p) => Number.isFinite(p?.rating)).slice(-n);
}

/** Veränderung der Elo über die letzten `n` Partien. Ohne Verlauf: 0. Mit weniger Partien als `n`: gegenüber der Start-Elo. */
export function trend(history: Point[] | undefined, n = 10): number {
  const h = lastPoints(history, Number.MAX_SAFE_INTEGER);
  if (!h.length) return 0;
  const base = h.length > n ? h[h.length - 1 - n].rating : START_RATING;
  return h[h.length - 1].rating - base;
}

export interface OpeningRow {
  id: string;
  rating: number;
  games: number;
  lastPlayed?: string;
}

/** Zeilen der Tabelle je Opening, meiste Partien zuerst; „zuletzt gespielt“ aus den gespeicherten Partien. */
export function openingRows(perOpening: Record<string, RatingState> | undefined, games: GameRecord[] | undefined): OpeningRow[] {
  const last: Record<string, string> = {};
  for (const g of games ?? []) if (g.opening && (!last[g.opening] || g.date > last[g.opening])) last[g.opening] = g.date;
  return Object.entries(perOpening ?? {})
    .map(([id, s]) => ({ id, rating: s?.rating ?? START_RATING, games: s?.games ?? 0, lastPlayed: last[id] }))
    .sort((a, b) => b.games - a.games || b.rating - a.rating || a.id.localeCompare(b.id));
}

/** Letzte `n` Partien, neueste zuerst. */
export function recentGames(games: GameRecord[] | undefined, n = 10): GameRecord[] {
  return (games ?? []).slice(-n).reverse();
}

/** Elo-Änderung einer Partie, falls D5 sie als `delta` speichert. */
export function gameDelta(g: GameRecord): number | undefined {
  const d = (g as Record<string, unknown>).delta;
  return typeof d === 'number' && Number.isFinite(d) ? d : undefined;
}

/**
 * Link zur Analyse einer gespeicherten Partie.
 * TODO nach dem Merge mit D4/D5 anpassen: Sobald die Analyse eine Route für Partien gegen Maia hat
 * (z. B. `#/maia/analyse/<index>`), hier eintragen. Bis dahin: Analyse der Variation, falls bekannt, sonst keiner.
 */
export function analysisHref(g: GameRecord, index: number): string | undefined {
  const x = g as Record<string, unknown>;
  if (typeof x.analysisHref === 'string') return x.analysisHref;
  void index;
  if (g.opening && g.variation) return `#/o/${g.opening}/v/${g.variation}`;
  return undefined;
}

export const hasRating = (s: Pick<Store, 'rating' | 'games'>): boolean => (s.rating?.overall?.games ?? 0) > 0 || (s.games?.length ?? 0) > 0;

/** Skalierung für die Liniengrafik: y-Bereich mit etwas Luft, auf 10 gerundet; x gleichmäßig nach Partie. */
export function chartScale(points: Point[]): { min: number; max: number } {
  if (!points.length) return { min: START_RATING - 50, max: START_RATING + 50 };
  const rs = points.map((p) => p.rating);
  let lo = Math.min(...rs);
  let hi = Math.max(...rs);
  if (hi - lo < 40) {
    const mid = (hi + lo) / 2;
    lo = mid - 20;
    hi = mid + 20;
  }
  const pad = (hi - lo) * 0.15;
  return { min: Math.floor((lo - pad) / 10) * 10, max: Math.ceil((hi + pad) / 10) * 10 };
}

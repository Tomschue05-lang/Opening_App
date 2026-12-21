// Reine Logik der Startseite: „Heute“-Bereich, Kachel-Status, Stellung für das Mini-Brett.
import { dueVariations, isStale, latestPlayed, type Store } from './progress-core';
import { hasRating, trend } from './rating-view';
import { START_RATING } from './progress-core';

export interface Resume {
  opening: string;
  variation: string;
  lastPlayed: string;
}

/** Zuletzt gespielte Variation (jüngster `lastPlayed`), ohne Treffer `undefined`. */
export function lastPlayedVariation(store: Pick<Store, 'variations'>): Resume | undefined {
  let best: Resume | undefined;
  for (const [k, r] of Object.entries(store.variations)) {
    const i = k.indexOf('/');
    if (i < 1 || !r.lastPlayed || (best && r.lastPlayed <= best.lastPlayed)) continue;
    best = { opening: k.slice(0, i), variation: k.slice(i + 1), lastPlayed: r.lastPlayed };
  }
  return best;
}

export interface Today {
  /** Anzahl fälliger Linien */
  due: number;
  /** in wie vielen Openings */
  dueOpenings: number;
  resume?: Resume;
  /** Opening-Elo samt Trend (letzte 10 Partien); nur wenn schon Partien gewertet sind */
  elo?: { rating: number; trend: number; games: number };
  /** Gibt es überhaupt etwas Persönliches zu zeigen? Sonst steht oben ein ruhiger Satz. */
  empty: boolean;
}

export function todaySummary(store: Store, now: Date = new Date()): Today {
  const keys = dueVariations(store, now);
  const resume = lastPlayedVariation(store);
  const o = store.rating?.overall;
  const elo = hasRating(store) && o ? { rating: o.rating ?? START_RATING, trend: trend(o.history), games: o.games ?? 0 } : undefined;
  return { due: keys.length, dueOpenings: new Set(keys.map((k) => k.split('/')[0])).size, resume, elo, empty: !keys.length && !resume && !elo };
}

export type TileKind = 'new' | 'started';

export interface TileStatus {
  kind: TileKind;
  total: number;
  solved: number;
  perfect: number;
  stale: boolean;
  /** Anteil gelöster Variationen in Prozent (0 bei neuen) */
  pct: number;
  due: number;
}

/** Status einer Kachel; `id` ist die Opening-ID, `total` die Zahl der Variationen. */
export function tileStatus(store: Store, id: string, total: number, now: Date = new Date()): TileStatus {
  const prefix = id + '/';
  const recs = Object.entries(store.variations).filter(([k]) => k.startsWith(prefix));
  const solved = Math.min(total, recs.filter(([, r]) => r.stars > 0).length);
  const perfect = Math.min(total, recs.filter(([, r]) => !!r.perfect).length);
  const started = recs.some(([, r]) => r.stars > 0 || r.plays > 0 || !!r.lastPlayed);
  const iso = latestPlayed(store, prefix);
  const due = dueVariations(store, now).filter((k) => k.startsWith(prefix)).length;
  if (!started) return { kind: 'new', total, solved: 0, perfect: 0, stale: false, pct: 0, due };
  const stale = isStale(iso, now);
  return { kind: 'started', total, solved, perfect, stale, pct: total ? Math.round((100 * solved) / total) : 0, due };
}

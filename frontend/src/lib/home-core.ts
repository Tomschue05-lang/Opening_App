// Reine Logik der Startseite: Kachel-Status.
import { isStale, latestPlayed, type Store } from './progress-core';
import { isOpeningMastered, masteredCount } from './mastery-core';

type TileKind = 'new' | 'started';

export interface TileStatus {
  kind: TileKind;
  total: number;
  solved: number;
  /** Gemeisterte Variationen (einmal fehlerfrei perfektioniert) */
  mastered: number;
  /** Alle Variationen gemeistert: Kachel wird golden */
  gold: boolean;
  stale: boolean;
  /** Anteil gelöster Variationen in Prozent (0 bei neuen) */
  pct: number;
}

/** Status einer Kachel; `id` ist die Opening-ID, `total` die Zahl der Variationen. */
export function tileStatus(store: Store, id: string, total: number, now: Date = new Date()): TileStatus {
  const prefix = id + '/';
  const recs = Object.entries(store.variations).filter(([k]) => k.startsWith(prefix));
  const solved = Math.min(total, recs.filter(([, r]) => r.stars > 0).length);
  const mastered = masteredCount(store.variations, id, total);
  const gold = isOpeningMastered(store.variations, id, total);
  const started = recs.some(([, r]) => r.stars > 0 || r.plays > 0 || !!r.lastPlayed);
  const iso = latestPlayed(store, prefix);
  if (!started) return { kind: 'new', total, solved: 0, mastered: 0, gold: false, stale: false, pct: 0 };
  const stale = isStale(iso, now);
  return { kind: 'started', total, solved, mastered, gold, stale, pct: total ? Math.round((100 * solved) / total) : 0 };
}

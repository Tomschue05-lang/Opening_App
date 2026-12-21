// Reine Logik der Startseite: Kachel-Status.
import { dueVariations, isStale, latestPlayed, type Store } from './progress-core';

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

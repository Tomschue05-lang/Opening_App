// Reine Logik der Startseite: Stand je Opening und zuletzt geübte Openings.
import type { Store } from './progress-core';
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
  /** Anteil gelöster Variationen in Prozent (0 bei neuen) */
  pct: number;
}

/** Status einer Kachel; `id` ist die Opening-ID, `total` die Zahl der Variationen. */
export function tileStatus(store: Store, id: string, total: number): TileStatus {
  const prefix = id + '/';
  const recs = Object.entries(store.variations).filter(([k]) => k.startsWith(prefix));
  const solved = Math.min(total, recs.filter(([, r]) => r.stars > 0).length);
  const mastered = masteredCount(store.variations, id, total);
  const gold = isOpeningMastered(store.variations, id, total);
  const started = recs.some(([, r]) => r.stars > 0 || r.plays > 0 || !!r.lastPlayed);
  if (!started) return { kind: 'new', total, solved: 0, mastered: 0, gold: false, pct: 0 };
  return { kind: 'started', total, solved, mastered, gold, pct: total ? Math.round((100 * solved) / total) : 0 };
}

/** Zuletzt geübte Openings (IDs), das jüngste zuerst. */
export function recentOpenings(store: Pick<Store, 'variations'>): string[] {
  const last = new Map<string, string>();
  for (const [key, { lastPlayed }] of Object.entries(store.variations)) {
    const id = key.split('/')[0];
    if (lastPlayed && lastPlayed > (last.get(id) ?? '')) last.set(id, lastPlayed);
  }
  return [...last].sort((a, b) => b[1].localeCompare(a[1])).map(([id]) => id);
}

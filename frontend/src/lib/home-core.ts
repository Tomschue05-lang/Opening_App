// Reine Logik der Startseite: Stand je Opening und Suche.
import type { OpeningOverview, Side } from './api';
import type { Store } from './progress-core';
import { isOpeningMastered, masteredCount } from './mastery-core';
import { matches } from './motion';
import { variationTitle } from './variation-title';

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

export const sideName = (side: Side) => (side === 'w' ? 'Weiß' : 'Schwarz');

export interface OpeningHit {
  opening: OpeningOverview;
  /** Name der ersten passenden Variation, nur wenn das Opening selbst nicht passt */
  hit?: string;
}

/** Suche über Openings und ihre Variationen; Openings, die selbst passen, stehen zuerst. */
export function searchOpenings(openings: OpeningOverview[], query: string): OpeningHit[] {
  const own: OpeningHit[] = [];
  const viaVariation: OpeningHit[] = [];
  for (const o of openings) {
    if (matches(query, o.name, o.description, o.parent_name, sideName(o.side), ...o.groups.map((g) => g.name))) {
      own.push({ opening: o });
      continue;
    }
    for (const v of o.titles) {
      const { name } = variationTitle(v, o.name);
      if (!matches(query, name, v.title, v.book_name ?? '', o.name)) continue;
      viaVariation.push({ opening: o, hit: name });
      break;
    }
  }
  return [...own, ...viaVariation];
}

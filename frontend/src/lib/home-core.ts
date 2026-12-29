// Reine Logik der Startseite: Stand je Opening und Suche.
import type { OpeningOverview, Side } from './api';
import { chaptersDone, type Store } from './progress-core';
import { isOpeningMastered, masteredCount } from './mastery-core';
import { matches } from './motion';
import { variationTitle } from './variation-title';

/** Kapitel je Opening (Partie und Vertiefen zählen nicht) */
const CHAPTERS = 4;

export interface TileStatus {
  /** Gelernte Kapitel, 0–4 */
  chapters: number;
  /** Gemeisterte Variationen (einmal fehlerfrei perfektioniert) */
  mastered: number;
  /** Alle Variationen gemeistert: Kachel wird golden */
  gold: boolean;
  /** Anteil gelernter Kapitel in Prozent */
  pct: number;
}

/** Status einer Kachel; `id` ist die Opening-ID, `total` die Zahl der Variationen. */
export function tileStatus(store: Store, id: string, total: number): TileStatus {
  const chapters = chaptersDone(store, id);
  return {
    chapters,
    mastered: masteredCount(store.variations, id, total),
    gold: isOpeningMastered(store.variations, id, total),
    pct: (100 * chapters) / CHAPTERS,
  };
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

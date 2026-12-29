// Rest von „Neu lernen“ (I7): Tageslimit für OpeningActions.svelte und die Reihenfolge der Linien. Gelernt wird jetzt mit
// Kapiteln (lib/lessons/).
import { today, type Store } from './progress-core';

const LEARN_DEFAULT = 3;
const LEARN_MAX = 10;

export interface LearnItem {
  opening: string;
  variation: string;
}

/** Linien pro Tag laut Einstellung, auf 1..10 begrenzt. */
export function learnPerDay(store: Pick<Store, 'settings'>): number {
  const n = Math.floor(Number(store.settings.learnPerDay));
  return Number.isFinite(n) ? Math.min(LEARN_MAX, Math.max(1, n)) : LEARN_DEFAULT;
}

/** Heute schon gelernte neue Linien. */
const learnedToday = (store: Pick<Store, 'learn'>, now: Date = new Date()): number => (store.learn?.day === today(now) ? store.learn.n : 0);

/** Wie viele neue Linien heute noch gelernt werden dürfen. */
export const remainingToday = (store: Pick<Store, 'settings' | 'learn'>, now: Date = new Date()): number =>
  Math.max(0, learnPerDay(store) - learnedToday(store, now));

export interface OpeningLike {
  id: string;
  groups: { id: string }[];
  variations: { id: string; group: string }[];
}

/** Linien eines Openings in der Reihenfolge der Gruppen (Variationen ohne bekannte Gruppe am Ende). */
export function orderedLines(o: OpeningLike): LearnItem[] {
  const gids = o.groups.map((g) => g.id);
  const rank = (g: string) => (gids.includes(g) ? gids.indexOf(g) : gids.length);
  return o.variations
    .map((v, i) => ({ v, i }))
    .sort((a, b) => rank(a.v.group) - rank(b.v.group) || a.i - b.i)
    .map(({ v }) => ({ opening: o.id, variation: v.id }));
}

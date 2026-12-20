// Reine Logik für „Neu lernen“ (I7): Auswahl der nächsten neuen Linien, Tageslimit, Sitzungsplan (ohne Runes, testbar).
import { isNeverPlayed, today, type Store } from './progress-core';
import { shuffle } from './review-core';

export const LEARN_DEFAULT = 3;
export const LEARN_MAX = 10;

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
export const learnedToday = (store: Pick<Store, 'learn'>, now: Date = new Date()): number => (store.learn?.day === today(now) ? store.learn.n : 0);

/** Wie viele neue Linien heute noch gelernt werden dürfen. */
export const remainingToday = (store: Pick<Store, 'settings' | 'learn'>, now: Date = new Date()): number => Math.max(0, learnPerDay(store) - learnedToday(store, now));

/** Eine neue Linie als gelernt zählen (verändert den Store). */
export function noteLearned(store: Pick<Store, 'learn'>, now: Date = new Date()) {
  const day = today(now);
  store.learn = { day, n: (store.learn?.day === day ? store.learn.n : 0) + 1 };
}

interface OpeningLike {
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

/** Die nächsten nie geübten Linien aus `lines` (schon in Reihenfolge), höchstens so viele, wie das Tageslimit noch erlaubt. */
export function pickNew(store: Store, lines: LearnItem[], now: Date = new Date()): LearnItem[] {
  return lines.filter((l) => isNeverPlayed(store, l.opening, l.variation)).slice(0, remainingToday(store, now));
}

export type LearnPhase = 'watch' | 'train' | 'recap';

export interface LearnStep extends LearnItem {
  phase: LearnPhase;
}

export interface LearnSession {
  steps: LearnStep[];
  idx: number;
}

/** Plan: je Linie Ansehen, dann Üben; am Ende jede Linie noch einmal gemischt (Abschluss-Runde). */
export function buildSession(items: LearnItem[], rnd?: () => number): LearnSession {
  const steps: LearnStep[] = items.flatMap((it) => [
    { ...it, phase: 'watch' as const },
    { ...it, phase: 'train' as const },
  ]);
  for (const it of shuffle(items, rnd)) steps.push({ ...it, phase: 'recap' });
  return { steps, idx: 0 };
}

export const currentStep = (s: LearnSession): LearnStep | null => s.steps[s.idx] ?? null;

export function advanceStep(s: LearnSession): LearnStep | null {
  if (s.idx < s.steps.length) s.idx++;
  return currentStep(s);
}

/** Zählung „Neu 2 / 3“: Nummer der aktuellen Linie (1-basiert) und Zahl der Linien. In der Abschluss-Runde: Nummer in der Runde. */
export function progressOf(s: LearnSession): { phase: LearnPhase; n: number; total: number } | null {
  const st = currentStep(s);
  if (!st) return null;
  const total = s.steps.filter((x) => x.phase === 'train').length;
  if (st.phase === 'recap') return { phase: st.phase, n: s.steps.slice(0, s.idx + 1).filter((x) => x.phase === 'recap').length, total };
  return { phase: st.phase, n: Math.floor(s.idx / 2) + 1, total };
}

/** Grobe Zahl neuer Linien eines Openings aus dem Fortschritt (für die Startseite, ohne die Linien zu laden). */
export function newCount(store: Store, openingId: string, total: number): number {
  const done = Object.entries(store.variations).filter(([k, r]) => k.startsWith(openingId + '/') && (r.plays > 0 || r.stars > 0)).length;
  return Math.max(0, total - done);
}

/** Startseite: Zahl der Linien, die „Neu lernen“ heute bringt; 0, wenn es keine neuen gibt oder das Tageslimit erreicht ist. */
export function learnOffer(store: Store, openings: { id: string; variation_count: number }[], now: Date = new Date()): number {
  const fresh = openings.reduce((n, o) => n + newCount(store, o.id, o.variation_count), 0);
  return Math.min(fresh, remainingToday(store, now));
}

// Warteschlange für „Wiederholen“: jede fällige Variation genau einmal, in zufälliger Reihenfolge (ohne Runes, testbar).

export interface ReviewItem {
  opening: string;
  variation: string;
}

export interface ReviewQueue {
  items: ReviewItem[];
  idx: number;
}

/** Fisher-Yates mit austauschbarer Zufallsquelle. */
export function shuffle<T>(xs: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Aus Schlüsseln `opening/variation`; `exists` filtert Linien, die es nicht mehr gibt. */
export function buildQueue(
  keys: string[],
  exists: (opening: string, variation: string) => boolean = () => true,
  rnd?: () => number,
): ReviewQueue {
  const items = keys
    .map((k) => {
      const i = k.indexOf('/');
      return { opening: k.slice(0, i), variation: k.slice(i + 1) };
    })
    .filter((it) => it.opening && it.variation && exists(it.opening, it.variation));
  return { items: shuffle(items, rnd), idx: 0 };
}

export const current = (q: ReviewQueue): ReviewItem | null => q.items[q.idx] ?? null;
export const finished = (q: ReviewQueue) => q.idx >= q.items.length;

/** Eine Linie weiter; gibt die nächste zurück oder null am Ende. */
export function advance(q: ReviewQueue): ReviewItem | null {
  if (q.idx < q.items.length) q.idx++;
  return current(q);
}

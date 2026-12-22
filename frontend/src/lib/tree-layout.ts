// Maße im Repertoire-Baum (alles in rem): Karten und die Namen dahinter passen ohne Scrollen in die Höhe `room`.

/** Abstand zwischen zwei Karten und zwischen zwei Gruppen von Namen */
const GAP = 0.5;
/** Höhe einer Namenszeile */
const LINE = 1.625;
const CARD_MIN = 3;
const CARD_MAX = 4.75;

/** Höhe jeder der `n` Karten; `room` = 0, solange noch nichts gemessen ist. */
export function cardHeight(n: number, room: number): number {
  if (!room || !n) return CARD_MAX;
  return Math.max(CARD_MIN, Math.min(CARD_MAX, (room - (n - 1) * GAP) / n));
}

export interface NameGroup {
  /** Nummer der Karte */
  card: number;
  /** so viele Namen stehen da */
  show: number;
  /** so viele fehlen („7 weitere“) */
  rest: number;
  /** obere Kante */
  top: number;
}

/** Namen hinter den Karten: `counts` = Zahl der Openings je Karte. Die Karten stehen mittig untereinander. */
export function nameGroups(counts: number[], room: number): NameGroup[] {
  const height = cardHeight(counts.length, room) + GAP;
  const top = (room - counts.length * height + GAP) / 2;
  const lines = spreadNames(counts, room, LINE, GAP);
  const cards = counts.map((_, i) => i).filter((i) => lines[i]);
  const tops = placeGroups(
    cards.map((i) => top + i * height + (height - GAP) / 2),
    cards.map((i) => lines[i] * LINE),
    GAP,
    room,
  );
  return cards.map((card, k) => {
    // Reicht der Platz nicht, sagt die letzte Zeile, wie viele fehlen
    const show = lines[card] < counts[card] ? lines[card] - 1 : lines[card];
    return { card, show, rest: counts[card] - show, top: tops[k] };
  });
}

/**
 * Wie viele Namen hinter jeder Karte stehen: reihum einer mehr, solange die Höhe reicht (große Äste zuerst).
 * `counts` = Zahl der Namen je Karte, `gap` = Abstand zwischen den Gruppen; alle Maße in derselben Einheit.
 */
export function spreadNames(counts: number[], avail: number, line: number, gap: number): number[] {
  const show = counts.map(() => 0);
  const order = counts.map((_, i) => i).sort((a, b) => counts[b] - counts[a]);
  let used = -gap;
  for (let grown = true; grown;) {
    grown = false;
    for (const i of order) {
      const need = line + (show[i] ? 0 : gap);
      if (show[i] >= counts[i] || used + need > avail) continue;
      show[i]++;
      used += need;
      grown = true;
    }
  }
  return show;
}

/**
 * Gruppen möglichst mittig neben ihre Karten setzen (`centers`), ohne dass sie sich überlappen oder oben und unten
 * hinausragen. Was zu eng steht, rückt gemeinsam auseinander. Gibt die oberen Kanten zurück.
 */
export function placeGroups(centers: number[], heights: number[], gap: number, avail: number): number[] {
  interface Block {
    /** Summe der gewünschten oberen Kanten, bezogen auf den Anfang des Blocks */
    sum: number;
    height: number;
    items: number[];
  }
  const top = (b: Block) => Math.max(0, Math.min(avail - b.height, b.sum / b.items.length));
  const blocks: Block[] = [];
  heights.forEach((height, i) => {
    let block: Block = { sum: centers[i] - height / 2, height, items: [i] };
    for (let prev = blocks.at(-1); prev && top(prev) + prev.height + gap > top(block); prev = blocks.at(-1)) {
      blocks.pop();
      block = {
        sum: prev.sum + block.sum - block.items.length * (prev.height + gap),
        height: prev.height + gap + block.height,
        items: [...prev.items, ...block.items],
      };
    }
    blocks.push(block);
  });
  const out: number[] = [];
  for (const b of blocks) {
    let y = top(b);
    for (const i of b.items) {
      out[i] = y;
      y += heights[i] + gap;
    }
  }
  return out;
}

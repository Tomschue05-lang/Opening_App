// Sitzung "Schwachstellen üben": eine feste Warteschlange, die TrainPage von Stelle zu Stelle weiterschaltet.
import type { WeakItem } from './progress-core';

interface Session {
  opening: string;
  items: WeakItem[];
  idx: number;
}

let session: Session | null = null;

export function startSession(opening: string, items: WeakItem[]): WeakItem | null {
  session = items.length ? { opening, items: [...items], idx: 0 } : null;
  return session ? session.items[0] : null;
}

/** Läuft die Sitzung gerade bei dieser Stelle? Dann ist sie die aktive; sonst ist es eine einzelne Übung. */
export function inSession(opening: string, variation: string, ply: number): boolean {
  const it = session?.opening === opening ? session.items[session.idx] : undefined;
  return !!it && it.variation === variation && it.ply === ply;
}

export function sessionInfo(): { idx: number; total: number } | null {
  return session ? { idx: session.idx, total: session.items.length } : null;
}

/** Nächste Stelle der Sitzung, oder null am Ende (die Sitzung wird dann beendet). */
export function nextInSession(): WeakItem | null {
  if (!session) return null;
  session.idx++;
  const it = session.items[session.idx] ?? null;
  if (!it) session = null;
  return it;
}

export function endSession() {
  session = null;
}

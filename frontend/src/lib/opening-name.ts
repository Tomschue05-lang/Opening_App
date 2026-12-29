// Name der Eröffnung über der Zugliste (Task H2): Buchabfrage mit Cache, reine Logik ohne Runes.

interface BookPly {
  in_book: boolean;
  in_repertoire: boolean;
  name: string;
}
export interface BookLine {
  plies: BookPly[];
  theory_end: number | null;
}

/** Name der tiefsten benannten Stellung bis einschließlich Halbzug `ply` (0 = Grundstellung → leer).
 *  Verlässt die Zugfolge das Buch, bleibt der letzte Name stehen. */
export function nameAt(line: BookLine | null | undefined, ply: number): string {
  if (!line) return '';
  for (let i = Math.min(ply, line.plies.length) - 1; i >= 0; i--) {
    if (line.plies[i].name) return line.plies[i].name;
  }
  return '';
}

/** Kurzer Kachelname: bei „Caro-Kann Defense: Alien Gambit“ nur der Teil hinter dem Doppelpunkt. */
export function shortName(name: string): string {
  const i = name.indexOf(':');
  return (i > 0 && name.slice(i + 1).trim()) || name;
}

/** „Pirc Defense: Main Line, Byrne Variation“ → Familie „Pirc Defense“, Variante „Main Line, Byrne Variation“. */
export function splitName(name: string): { family: string; variant: string } {
  const i = name.indexOf(':');
  if (i < 0) return { family: name, variant: '' };
  return { family: name.slice(0, i).trim(), variant: name.slice(i + 1).trim() };
}

const cache = new Map<string, BookLine>();
const pending = new Map<string, Promise<BookLine | null>>();

export const lineKey = (moves: string[]) => moves.join(' ');

/** Holt die Buchinfo für eine Zugfolge (SAN); je Zugfolge nur eine Abfrage, Fehler ergeben null. */
export function fetchLine(moves: string[], fetcher: typeof fetch = fetch): Promise<BookLine | null> {
  if (!moves.length) return Promise.resolve({ plies: [], theory_end: null });
  const key = lineKey(moves);
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(key);
  if (!p) {
    p = fetcher('/api/book/line', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moves }),
    })
      .then((r) => (r.ok ? (r.json() as Promise<BookLine>) : null))
      .then((l) => {
        if (l) {
          if (cache.size > 200) cache.clear();
          cache.set(key, l);
        }
        return l;
      })
      .catch(() => null)
      .finally(() => pending.delete(key));
    pending.set(key, p);
  }
  return p;
}

export function clearNameCache() {
  cache.clear();
  pending.clear();
}

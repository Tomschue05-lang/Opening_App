// Aufrufe für „Gegen Maia“ (Backend: /api/maia/*, /api/book/line)
import type { BookLine, MaiaMove, MaiaStatus } from './play-types';

async function json<T>(r: Response): Promise<T> {
  if (!r.ok) {
    let detail = `${r.status}`;
    try {
      const j = await r.json();
      detail = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail);
    } catch {
      /* kein JSON */
    }
    throw new Error(detail);
  }
  return r.json();
}

const post = (url: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => json<any>(r));

export const playApi = {
  status: () => fetch('/api/maia/status').then((r) => json<MaiaStatus>(r)),
  /** Lädt das Modell im Hintergrund vor; Fehler sind egal. */
  warmup: () => fetch('/api/maia/warmup', { method: 'POST' }).catch(() => undefined),
  book: (moves: string[]) => post('/api/book/line', { moves }) as Promise<BookLine>,
  move: (body: { fen: string; elo: number; elo_self: number; temperature?: number; restrict?: string[] }) =>
    post('/api/maia/move', { temperature: 1, ...body }) as Promise<MaiaMove>,
};

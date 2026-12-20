// Aufrufe für „Gegen Maia“ (Backend: /api/maia/*, /api/book/line)
import { ApiError, apiFetch } from './api';
import type { BookLine, MaiaMove, MaiaStatus } from './play-types';

/** Maia: 503 heißt „nicht installiert“, der Server-Text sagt was fehlt. */
async function json<T>(r: Response): Promise<T> {
  return r.json();
}

async function call(url: string, init?: RequestInit): Promise<Response> {
  const r = await apiFetch(url, init).catch((e) => {
    throw e instanceof ApiError && e.status === 503 ? new ApiError(503, e.detail, e.detail || 'Maia ist nicht bereit.') : e;
  });
  return r;
}

const post = (url: string, body: unknown) =>
  call(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => json<any>(r));

export const playApi = {
  status: () => call('/api/maia/status').then((r) => json<MaiaStatus>(r)),
  /** Lädt das Modell im Hintergrund vor; Fehler sind egal. */
  warmup: () => fetch('/api/maia/warmup', { method: 'POST' }).catch(() => undefined),
  book: (moves: string[]) => post('/api/book/line', { moves }) as Promise<BookLine>,
  move: (body: { fen: string; elo: number; elo_self: number; temperature?: number; restrict?: string[] }) =>
    post('/api/maia/move', { temperature: 1, ...body }) as Promise<MaiaMove>,
};

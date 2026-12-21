// Aufrufe der Insights- und Warehouse-API (L3, L2) für die Insights-Seite (L9). Fehler als ApiError (api.ts).
import { apiFetch } from './api';
import type { CcStatus, GamesResponse } from './insights-games';
import type { OpeningsResponse, WinrateBy, WinrateResponse } from './insights-core';

export interface WarehouseAccount {
  platform: string;
  username: string;
  games: number;
  last_import: string | null;
  sync_cursor: string | null;
}

export interface SyncState {
  state: 'idle' | 'running' | 'done' | 'error';
  message?: string;
  result?: { games_new?: number; seen?: number };
}

export interface UploadResult {
  seen: number;
  games_new: number;
  games_updated: number;
  skipped: number;
}

/** Schlüssel eines Kontos für den Filter `account` (`plattform:name`, wie die API ihn annimmt). */
export const accountKey = (a: Pick<WarehouseAccount, 'platform' | 'username'>) => `${a.platform}:${a.username}`.toLowerCase();

const json = async <T>(url: string, init?: RequestInit) => (await apiFetch(url, init)).json() as Promise<T>;

export const insightsApi = {
  openings: (q: URLSearchParams, signal?: AbortSignal) => json<OpeningsResponse>(`/api/insights/openings?${q}`, { signal }),
  winrate: (by: WinrateBy, q: URLSearchParams, signal?: AbortSignal) => {
    const p = new URLSearchParams(q);
    p.set('by', by);
    return json<WinrateResponse>(`/api/insights/winrate?${p}`, { signal });
  },
  games: (q: URLSearchParams, signal?: AbortSignal) => json<GamesResponse>(`/api/insights/games?${q}`, { signal }),
  chesscomSync: (name: string, months = 6) =>
    json<CcStatus>(`/api/warehouse/chesscom/${encodeURIComponent(name)}/sync?months=${months}`, { method: 'POST' }),
  chesscomStatus: (name: string) => json<CcStatus>(`/api/warehouse/chesscom/${encodeURIComponent(name)}/sync`),
  accounts: (signal?: AbortSignal) => json<WarehouseAccount[]>('/api/warehouse/accounts', { signal }),
  lichessSync: (name: string) => json<SyncState>(`/api/warehouse/lichess/${encodeURIComponent(name)}/sync`, { method: 'POST' }),
  lichessStatus: (name: string) => json<SyncState>(`/api/warehouse/lichess/${encodeURIComponent(name)}/sync`),
  upload: (player: string, body: Blob | string) =>
    json<UploadResult>(`/api/warehouse/upload?player=${encodeURIComponent(player)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body,
    }),
};

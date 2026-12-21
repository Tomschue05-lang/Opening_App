// Insights je Opening (L9b): Partienliste (Seiten à 50) und chess.com-Sync (Fortschritt, Fehlertexte). Rein, ohne Browser.
import type { Color } from './insights-filters';
import { apiParams, TC_LABEL, type InsightFilters, type TimeClass } from './insights-filters';

export const PAGE_SIZE = 50;

export interface GameRow {
  game_key: string;
  date: string | null;
  color: Color;
  opp_rating: number | null;
  my_rating: number | null;
  result: 'win' | 'draw' | 'loss' | null;
  time_class: string | null;
  opening: string | null;
  /** voller Zug, in dem das Buch endet */
  book_exit_move: number | null;
  url: string | null;
  platform: string | null;
  account: string | null;
}

export interface GamesResponse {
  total: number;
  limit: number;
  offset: number;
  games: GameRow[];
}

export interface GamesState {
  rows: GameRow[];
  total: number;
}

export const EMPTY_GAMES: GamesState = { rows: [], total: 0 };

/** Parameter für /api/insights/games: Filter wie die Diagramme (Farbe und Opening des Drill-downs), dazu Seite. */
export function gamesParams(f: InsightFilters, today: Date, d: { name: string; color: Color }, offset: number, limit = PAGE_SIZE) {
  const q = apiParams(f, today, { color: d.color, opening: d.name });
  q.set('limit', String(limit));
  q.set('offset', String(offset));
  return q;
}

/** Hängt eine Seite an (ohne Doppelte, falls sich während des Blätterns Partien verschoben haben). */
export function appendPage(prev: GamesState, page: GamesResponse): GamesState {
  const seen = new Set(prev.rows.map((g) => g.game_key));
  return { rows: [...prev.rows, ...page.games.filter((g) => !seen.has(g.game_key))], total: page.total };
}

export const hasMore = (s: GamesState) => s.rows.length < s.total;

export const RESULT_LABEL = { win: 'Sieg', draw: 'Remis', loss: 'Niederlage' } as const;
export const resultLabel = (r: GameRow['result']) => (r ? RESULT_LABEL[r] : '–');
export const timeClassLabel = (t: string | null) => (t && t in TC_LABEL ? TC_LABEL[t as TimeClass] : (t ?? '–'));

/** 2026-12-21 → 21.12.2026 */
export function fmtDate(iso: string | null): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '–';
}

/** Nur http(s)-Adressen der Plattform werden verlinkt. */
export const safeUrl = (u: string | null) => (u && /^https:\/\//i.test(u) ? u : null);

// ───────── chess.com-Sync

export interface CcStatus {
  state: 'idle' | 'running' | 'done' | 'error';
  message?: string;
  months_done?: number;
  months_total?: number;
  result?: { games_new?: number; seen?: number };
}

export const CC_NAME_RE = /^[A-Za-z0-9_-]{3,25}$/;

/** Fortschritt in Prozent (0–100); null, solange die Monatszahl noch nicht feststeht. */
export function syncPercent(s: CcStatus): number | null {
  if (!s.months_total) return null;
  return Math.min(100, Math.round(((s.months_done ?? 0) / s.months_total) * 100));
}

export function syncLabel(s: CcStatus): string {
  switch (s.state) {
    case 'running':
      return s.months_total ? `Monat ${Math.min(s.months_done ?? 0, s.months_total)} von ${s.months_total}` : 'Verbinde mit chess.com …';
    case 'done': {
      const n = s.result?.games_new ?? 0;
      return `Fertig: ${n} ${n === 1 ? 'neue Partie' : 'neue Partien'}.`;
    }
    case 'error':
      return s.message || 'Sync fehlgeschlagen.';
    default:
      return '';
  }
}

/** Kurzer deutscher Text zu einem fehlgeschlagenen Start (POST) bzw. Statusabruf. */
export function syncErrorText(status?: number): string {
  switch (status) {
    case 409:
      return 'Für dieses Konto läuft schon ein Abruf.';
    case 503:
      return 'Ohne Netzzugriff geht der Abruf nicht.';
    case 422:
      return 'Der chess.com-Name ist ungültig.';
    case undefined:
      return 'Keine Verbindung zum Server.';
    default:
      return 'Abruf fehlgeschlagen.';
  }
}

export type PollOutcome = { kind: 'done'; status: CcStatus } | { kind: 'error'; message: string };

/**
 * Fragt den Stand ab, bis er nicht mehr „running“ ist. `onTick` bekommt jeden Zwischenstand.
 * Ein „idle“ nach dem Start (Server neu gestartet) zählt als Fehler. `stop()` bricht ab (null).
 */
export async function pollSync(
  fetchStatus: () => Promise<CcStatus>,
  onTick: (s: CcStatus) => void,
  opts: { sleep: (ms: number) => Promise<void>; intervalMs?: number; stop?: () => boolean; maxPolls?: number },
): Promise<PollOutcome | null> {
  const { sleep, intervalMs = 1500, stop, maxPolls = 4000 } = opts;
  for (let i = 0; i < maxPolls; i++) {
    if (stop?.()) return null;
    const s = await fetchStatus();
    if (stop?.()) return null;
    onTick(s);
    if (s.state === 'done') return { kind: 'done', status: s };
    if (s.state === 'error') return { kind: 'error', message: syncLabel(s) };
    if (s.state === 'idle') return { kind: 'error', message: 'Der Abruf ist abgebrochen.' };
    await sleep(intervalMs);
  }
  return { kind: 'error', message: 'Der Abruf dauert zu lange.' };
}

// Typen und Aufrufe der chess.com-Schnittstelle des Backends (Task H5, gespeicherte Analyse I1).
import { ACCURACY_VERSION } from './accuracy';
import type { AccuracyResult } from './accuracy-store';
import { ApiError, errorKind, toApiError } from './api';
import type { Fetched } from './partien-cache';
// Das Backend-Format (Raw*) wird hier in die Typen der Seite übersetzt; die Seite kennt nur ChesscomGame usw.

export type TimeClass = 'bullet' | 'blitz' | 'rapid' | 'daily';
export type GameResult = 'win' | 'draw' | 'loss';

export interface LeftRepertoire {
  /** Halbzug (1-basiert), an dem das Repertoire verlassen wurde */
  ply: number;
  /** gespielter Zug (SAN) */
  played: string;
  /** Zug, den das Repertoire vorsieht (SAN) */
  expected: string;
  /** wer abgewichen ist: du oder der Gegner */
  by: 'me' | 'opponent';
  /** Variation, in der man gelandet wäre (zum Üben ab der Stelle) */
  variation?: string;
}

export interface ChesscomGame {
  id: string;
  /** ISO-Datum JJJJ-MM-TT */
  date: string;
  side: 'w' | 'b';
  opponent: { name: string; rating: number };
  my_rating?: number;
  result: GameResult;
  time_class: TimeClass;
  /** Züge in SAN */
  moves: string[];
  url: string;
  /** Genauigkeit der ganzen Partie von chess.com, falls dort analysiert */
  accuracies?: { me?: number; opponent?: number };
  opening: {
    /** ID des eigenen Repertoire-Openings, sonst nicht gesetzt */
    id?: string;
    name: string;
    in_repertoire: boolean;
  };
  /** Halbzüge, die noch in der Theorie lagen */
  theory_end: number;
  left_repertoire_at?: LeftRepertoire;
}

export interface ChesscomStatus {
  exists: boolean;
  /** Monate mit Partien insgesamt und schon geladen */
  months_total: number;
  months_cached: number;
}

export interface SyncProgress {
  /** fertige Monate und alle Monate, z. B. „Monat 4 von 12“ */
  done: number;
  total: number;
  month?: string;
  finished?: boolean;
  error?: string;
}

export interface GamesQuery {
  months: number; // 0 = alles
  timeClasses: TimeClass[];
}

// ---------- Format des Backends (H5) ----------
interface RawGame {
  id: string;
  url: string;
  date: string;
  side: 'w' | 'b';
  me: { name: string; rating: number };
  opponent: { name: string; rating: number };
  result: GameResult;
  time_class: TimeClass;
  moves: string[];
  accuracies: { me: number | null; opponent: number | null } | null;
  opening: { id: string | null; name: string; family?: string; in_repertoire: boolean };
  /** Index des ersten Halbzugs außerhalb der Theorie (= Zahl der Halbzüge in der Theorie); null = alles Buch */
  theory_end: number | null;
  /** ply 0-basiert; expected null heißt: das Repertoire endet hier, keine echte Abweichung */
  left_repertoire_at: { ply: number; played: string; expected: string | null; who: 'me' | 'opponent'; variation: string | null } | null;
}
interface RawStatus {
  exists: boolean;
  months_total: number;
  cached_count: number;
}
type RawSync =
  | { type: 'start'; total: number }
  | { type: 'progress'; month: string; index: number; total: number }
  | { type: 'done'; total: number }
  | { type: 'error'; month?: string; message: string };

function toGame(r: RawGame): ChesscomGame {
  const l = r.left_repertoire_at;
  return {
    id: r.id,
    date: r.date,
    side: r.side,
    opponent: r.opponent,
    my_rating: r.me?.rating,
    result: r.result,
    time_class: r.time_class,
    moves: r.moves,
    url: r.url,
    accuracies: r.accuracies ? { me: r.accuracies.me ?? undefined, opponent: r.accuracies.opponent ?? undefined } : undefined,
    opening: { id: r.opening.id ?? undefined, name: r.opening.name, in_repertoire: r.opening.in_repertoire },
    theory_end: r.theory_end ?? r.moves.length,
    left_repertoire_at:
      l && l.expected
        ? { ply: l.ply + 1, played: l.played, expected: l.expected, by: l.who, variation: l.variation ?? undefined }
        : undefined,
  };
}
function toSync(r: RawSync): SyncProgress {
  if (r.type === 'start') return { done: 0, total: r.total };
  if (r.type === 'progress') return { done: r.index, total: r.total, month: r.month };
  if (r.type === 'done') return { done: r.total, total: r.total, finished: true };
  return { done: 0, total: 0, month: r.month, error: r.message };
}

const base = (user: string) => `/api/chesscom/${encodeURIComponent(user)}`;

/** Sätze für chess.com; alles andere kommt aus ERROR_TEXT. */
export function chesscomText(status?: number, detail = ''): string | undefined {
  const k = errorKind(status, detail);
  if (k === 'not_found') return 'Diesen Namen gibt es bei chess.com nicht.';
  if (k === 'rate_limited') return 'chess.com bremst gerade. Gleich nochmal versuchen.';
  if (k === 'server' && status === 502) return 'chess.com ist gerade nicht erreichbar. Gleich nochmal versuchen.';
  return undefined;
}

async function detailOf(res: Response): Promise<string> {
  try {
    const j = await res.json();
    return typeof j.detail === 'string' ? j.detail : '';
  } catch {
    return '';
  }
}

async function cc(url: string, init?: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (e) {
    if (init?.signal?.aborted) throw e;
    throw toApiError(e);
  }
  if (!res.ok && res.status !== 304) {
    const detail = await detailOf(res);
    throw new ApiError(res.status, detail, chesscomText(res.status, detail));
  }
  return res;
}

const json = <T>(res: Response): Promise<T> => res.json();

/** Bedingter Abruf mit ETag (I18): 304 heißt, der gespeicherte Stand gilt weiter. */
async function ccIf<T>(url: string, etag: string | undefined, map: (r: Response) => Promise<T>): Promise<Fetched<T>> {
  const res = await cc(url, etag ? { headers: { 'If-None-Match': etag } } : undefined);
  if (res.status === 304) return { notModified: true };
  return { data: await map(res), etag: res.headers.get('etag') ?? undefined };
}

/** Alle Zeitkontrollen; die Seite filtert selbst. */
export const ALL_CLASSES: TimeClass[] = ['bullet', 'blitz', 'rapid', 'daily'];

const q = (p: GamesQuery) => `months=${p.months}&time_classes=${p.timeClasses.join(',')}`;

/** Gespeicherte Genauigkeiten im Backend (I1): nur Ergebnisse der aktuellen Version. */
export interface StoredAnalysis {
  version: string;
  results: Record<string, unknown>;
}

/** Höchstens so viele Ergebnisse je Anfrage (das Backend lehnt mehr ab). */
const SAVE_BATCH = 200;

export const chesscomApi = {
  status: (user: string) =>
    cc(`${base(user)}/status`)
      .then(json<RawStatus>)
      .then((r): ChesscomStatus => ({ exists: r.exists, months_total: r.months_total, months_cached: r.cached_count })),
  games: (user: string, p: GamesQuery) =>
    cc(`${base(user)}/games?${q(p)}`)
      .then(json<{ games: RawGame[] }>)
      .then((r) => r.games.map(toGame)),

  /** Alle gespeicherten Monate und Zeitkontrollen auf einmal, bedingt per ETag (I18). */
  allGames: (user: string, etag?: string) =>
    ccIf(`${base(user)}/games?${q({ months: 0, timeClasses: ALL_CLASSES })}`, etag, (res) =>
      json<{ games: RawGame[] }>(res).then((r) => r.games.map(toGame)),
    ),

  /** Gespeicherte Genauigkeiten, bedingt per ETag (I18). */
  analysisIf: (user: string, etag?: string) =>
    ccIf(`${base(user)}/analysis?version=${encodeURIComponent(ACCURACY_VERSION)}`, etag, json<StoredAnalysis>),

  analysis: (user: string) => cc(`${base(user)}/analysis?version=${encodeURIComponent(ACCURACY_VERSION)}`).then(json<StoredAnalysis>),

  /** Im Browser gerechnete Ergebnisse dauerhaft speichern (in Paketen zu SAVE_BATCH). */
  async saveAnalysis(user: string, results: AccuracyResult[]): Promise<void> {
    for (let i = 0; i < results.length; i += SAVE_BATCH) {
      const part = results.slice(i, i + SAVE_BATCH).map(({ id, accuracy, perMove }) => ({ id, accuracy, perMove }));
      await cc(`${base(user)}/analysis`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ version: ACCURACY_VERSION, results: part }),
      }).then(json<unknown>);
    }
  },

  /** Lädt fehlende Monate; der Fortschritt kommt als NDJSON-Zeilen. */
  async sync(user: string, p: GamesQuery, onProgress: (s: SyncProgress) => void, signal?: AbortSignal): Promise<void> {
    const res = await cc(`${base(user)}/sync`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ months: p.months, time_classes: p.timeClasses }),
      signal,
    });
    if (!res.body) throw new ApiError(0);
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl: number;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (line) onProgress(toSync(JSON.parse(line) as RawSync));
      }
    }
    if (buf.trim()) onProgress(toSync(JSON.parse(buf) as RawSync));
  },
};

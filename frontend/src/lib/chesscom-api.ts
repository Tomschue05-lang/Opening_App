// Typen und Aufrufe der chess.com-Schnittstelle des Backends (Task H5).
// ANGENOMMENES FORMAT: nach dem Merge mit H5 hier (und nur hier) an das echte Format anpassen.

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

const base = (user: string) => `/api/chesscom/${encodeURIComponent(user)}`;

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const e = new Error(String(res.status)) as Error & { status: number };
    e.status = res.status;
    throw e;
  }
  return res.json();
}

const q = (p: GamesQuery) => `months=${p.months}&time_classes=${p.timeClasses.join(',')}`;

export const chesscomApi = {
  status: (user: string) => fetch(`${base(user)}/status`).then(json<ChesscomStatus>),
  games: (user: string, p: GamesQuery) => fetch(`${base(user)}/games?${q(p)}`).then(json<{ games: ChesscomGame[] } | ChesscomGame[]>).then((r) => (Array.isArray(r) ? r : r.games)),

  /** Lädt fehlende Monate; der Fortschritt kommt als NDJSON-Zeilen. */
  async sync(user: string, p: GamesQuery, onProgress: (s: SyncProgress) => void, signal?: AbortSignal): Promise<void> {
    const res = await fetch(`${base(user)}/sync`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ months: p.months, time_classes: p.timeClasses }),
      signal,
    });
    if (!res.ok || !res.body) throw new Error(String(res.status));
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
        if (line) onProgress(JSON.parse(line) as SyncProgress);
      }
    }
    if (buf.trim()) onProgress(JSON.parse(buf) as SyncProgress);
  },
};

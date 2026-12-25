// Typen und Aufrufe der Backend-API (siehe backend/opening_trainer/app.py)

export type Side = 'w' | 'b';
export type ArrowKind = 'plan' | 'threat' | 'key' | 'engine';

interface Alternative {
  san: string;
  uci: string;
  verdict: 'ok' | 'bad';
  comment: string;
  arrows?: [string, string, ArrowKind][];
  marks?: string[];
  /** Fortsetzung in SAN, zum Durchspielen */
  line?: string[];
}

interface Move {
  ply: number;
  san: string;
  uci: string;
  color: Side;
  fen_before: string;
  comment: string;
  hint: string;
  arrows: [string, string, ArrowKind][];
  marks: string[];
  alternatives: Alternative[];
}

export interface Summary {
  why: string;
  my_ideas: string[];
  opponent_ideas: string[];
  continuation: string;
}

export interface Variation {
  id: string;
  opening: string;
  title: string;
  group: string;
  side: Side;
  intro: string;
  start: number;
  moves: Move[];
  summary: Summary;
  draft: boolean;
  /** Plan-Quiz am Ende der Linie: Frage mit der Lösung als [%cal …] */
  quiz?: string;
  /** eigene Linie aus „Meine Partien“ (I6): lokal gespeichert, löschbar */
  custom?: boolean;
  /** Buchname der tiefsten benannten Stellung auf dem Weg (englisch), leer ohne eigenen Namen */
  book_name?: string;
}

interface Group {
  id: string;
  name: string;
  description: string;
}

export interface OpeningOverview {
  id: string;
  name: string;
  side: Side;
  description: string;
  draft: boolean;
  variation_count: number;
  /** Stellung nach den gemeinsamen ersten Zügen (für das Mini-Brett), leer ohne Variationen */
  fen?: string;
  /** Züge bis zu dieser Stellung: Platz des Openings im Repertoire-Baum */
  line: { san: string; uci: string }[];
  /** alle Variationen, für die Suche */
  titles: Pick<Variation, 'id' | 'title' | 'book_name'>[];
  groups: Group[];
  /** Unter-Opening: ID und Name des Eltern-Openings (sonst leer) */
  parent: string;
  parent_name: string;
}

/** Ergebnisse nach Partien: Siege Weiß, Remis, Siege Schwarz */
export interface WDB {
  games: number;
  white: number;
  draws: number;
  black: number;
}

export interface OpeningStats extends WDB {
  source: 'masters' | 'lichess';
  date: string;
  root: string[];
  root_fen: string;
  moves: (WDB & { san: string; uci: string })[];
  lines: (WDB & { moves: string[] })[];
}

/** Block der Übersichtsseite: Markdown-Text oder ein Brett-Diagramm */
type GuideBlock =
  { type: 'text'; md: string } | { type: 'board'; fen: string; last_move: string[]; shapes: string; caption: string; orientation: Side };

/** Ein Unter-Opening, wie es auf der Seite des Eltern-Openings erscheint */
interface ChildRef {
  id: string;
  name: string;
  side: Side;
  description: string;
  variation_count: number;
  /** Gruppe des Eltern-Openings, in der es steht (leer = eigener Abschnitt) */
  group: string;
}

export interface Opening extends Omit<OpeningOverview, 'variation_count'> {
  variations: Variation[];
  children: ChildRef[];
  /** Übersichtsseite (overview.md), leer wenn es keine gibt */
  guide: GuideBlock[];
  /** Meistgespielte Züge und Linien aus der Lichess-Datenbank (leer, wenn nicht geladen) */
  stats: Partial<OpeningStats>;
}

/** Knoten im Repertoire-Baum. Eine einzelne Variation ist ein Baum mit genau einem Pfad. */
export interface TreeNode {
  san?: string;
  uci?: string;
  color?: Side;
  comment?: string;
  hint?: string;
  arrows?: [string, string, ArrowKind][];
  marks?: string[];
  alternatives?: Alternative[];
  /** Reale Häufigkeit unter den Geschwistern (Summe 1), nur bei Verzweigungen mit Daten. */
  weight?: number;
  children: TreeNode[];
  ends: { opening: string; variation: string }[];
}

interface VariationRef {
  title: string;
  opening: string;
  opening_name: string;
  summary: Summary;
}

export interface MixedData {
  trees: Record<Side, TreeNode>;
  counts: Record<Side, number>;
  variations: Record<string, VariationRef>;
}

// ---- Fehler: ein Typ für alle Aufrufe (Task I15) ----

export type ApiErrorKind = 'offline' | 'not_found' | 'rate_limited' | 'server' | 'unknown';

/** Ein ruhiger deutscher Satz zu jeder Fehlerart. */
export const ERROR_TEXT: Record<ApiErrorKind, string> = {
  offline: 'Der Trainer-Server antwortet nicht. Läuft er noch?',
  not_found: 'Das gibt es hier nicht.',
  rate_limited: 'Gerade zu viele Anfragen. Gleich nochmal versuchen.',
  server: 'Der Server hat gerade ein Problem.',
  unknown: 'Das hat nicht geklappt.',
};

/** Ordnet Status (und ggf. den Text der Antwort) einer Fehlerart zu; ohne Status = keine Verbindung. */
export function errorKind(status?: number, detail = ''): ApiErrorKind {
  if (status === undefined || status === 0) return 'offline';
  if (status === 404 || status === 410) return 'not_found';
  if (status === 429 || (status === 502 && /\b429\b/.test(detail))) return 'rate_limited';
  if (status >= 500) return 'server';
  return 'unknown';
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  /** Technischer Zusatz für „Details“ (Antworttext des Servers), nicht für den Haupttext */
  readonly detail: string;
  constructor(status?: number, detail = '', text?: string) {
    const kind = errorKind(status, detail);
    super(text ?? ERROR_TEXT[kind]);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.detail = detail;
  }
}

/** Macht aus jedem geworfenen Wert einen ApiError (fetch ohne Verbindung wirft einen TypeError). */
export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  const status = (e as { status?: unknown } | null)?.status;
  if (typeof status === 'number') return new ApiError(status, String((e as Error).message ?? ''));
  if (e instanceof TypeError) return new ApiError(undefined, e.message);
  return new ApiError(-1, e instanceof Error ? e.message : String(e));
}

/** Der Server-Text einer Fehlerantwort (FastAPI: `detail`), sonst leer. */
async function detailOf(r: Response): Promise<string> {
  try {
    const j = await r.json();
    return typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail ?? '');
  } catch {
    return '';
  }
}

/** fetch, das bei fehlender Verbindung oder Fehlerstatus einen ApiError wirft. */
export async function apiFetch(url: string, init?: RequestInit): Promise<Response> {
  let r: Response;
  try {
    r = await fetch(url, init);
  } catch (e) {
    if (init?.signal?.aborted) throw e;
    throw toApiError(e);
  }
  if (!r.ok) throw new ApiError(r.status, await detailOf(r));
  return r;
}

async function get<T>(url: string): Promise<T> {
  return (await apiFetch(url)).json();
}

/** Alle Openings in Kurzform; `names`: Buchnamen der Stellungen auf dem Weg dorthin, Schlüssel „e4 e5 Nf3“ */
export interface OverviewData {
  openings: OpeningOverview[];
  names: Record<string, string>;
  errors: string[];
}

export interface About {
  version: string | null;
  commit: string | null;
  repo_url: string;
  source_url: string;
}

export const api = {
  about: (): Promise<About> => fetch('/api/about').then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))),
  openings: () => get<OverviewData>('/api/openings'),
  opening: (id: string) => get<Opening>(`/api/openings/${encodeURIComponent(id)}`),
  /** Gemischter Modus: ein Opening, mehrere Openings oder einzelne Variationen (`opening/variation`); ohne Angabe alles. */
  mixed: (opening?: string, openings?: string[], variations?: string[]) => {
    const q = new URLSearchParams();
    if (opening) q.set('opening', opening);
    if (openings?.length) q.set('openings', openings.join(','));
    if (variations?.length) q.set('variations', variations.join(','));
    const qs = q.toString();
    return get<MixedData>('/api/mixed' + (qs ? `?${qs}` : ''));
  },
};

// ---- Eigene Linien aus „Meine Partien“ (I6, backend/opening_trainer/custom_lines.py) ----

export interface CustomLineCreated {
  id: string;
  opening: string;
  /** false: diese Lücke gab es schon als Linie */
  created: boolean;
  /** woher die Antwort kommt: repertoire | lichess | stockfish */
  source: string;
  title: string;
}

const jsonInit = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const customLinesApi = {
  /** Antwort auf eine Abweichung des Gegners suchen und als eigene Linie speichern. moves: SAN bis inkl. Gegnerzug. */
  create: async (req: { opening: string; variation?: string; moves: string[]; count?: number }) =>
    (await apiFetch('/api/custom-lines', jsonInit('POST', req))).json() as Promise<CustomLineCreated>,
  remove: async (opening: string, id: string) =>
    (await apiFetch(`/api/custom-lines/${encodeURIComponent(opening)}/${encodeURIComponent(id)}`, jsonInit('DELETE'))).json(),
};

/** Macht aus einer Variation einen Baum mit einem Pfad, damit der Trainer nur ein Modell kennt. */
export function variationTree(v: Variation): TreeNode {
  const root: TreeNode = { children: [], ends: [] };
  let node = root;
  for (const m of v.moves) {
    const child: TreeNode = { ...m, children: [], ends: [] };
    node.children.push(child);
    node = child;
  }
  node.ends.push({ opening: v.opening, variation: v.id });
  return root;
}

// ---- KI-Chat (Task F1, backend/opening_trainer/llm.py) ----

export type ChatProvider = 'ollama' | 'claude';

interface ChatProviderStatus {
  available: boolean;
  model: string;
  /** Was fehlt (leer, wenn verfügbar) */
  reason: string;
  /** Befehle zur Einrichtung */
  install: string[];
}

export interface ChatStatus {
  providers: Record<ChatProvider, ChatProviderStatus>;
}

/** Eine Zeile des NDJSON-Stroms von POST /api/chat */
export interface ChatEvent {
  delta?: string;
  done?: boolean;
  error?: string;
  provider?: ChatProvider;
  model?: string;
  first_token_s?: number | null;
  total_s?: number;
}

/** Zerlegt gepufferten NDJSON-Text in fertige Zeilen; gibt den unvollständigen Rest zurück. */
export function ndjsonLines(buf: string): { lines: ChatEvent[]; rest: string } {
  const parts = buf.split('\n');
  const rest = parts.pop() ?? '';
  const lines: ChatEvent[] = [];
  for (const p of parts) {
    if (!p.trim()) continue;
    try {
      lines.push(JSON.parse(p));
    } catch {
      // kaputte Zeile überspringen
    }
  }
  return { lines, rest };
}

export const chatApi = {
  status: () => get<ChatStatus>('/api/chat/status'),
  /** Lädt das lokale Modell vorab in den Speicher; Fehler sind egal. */
  warmup: () => fetch('/api/chat/warmup', { method: 'POST' }).catch(() => undefined),
  /** Frage stellen; jede Zeile der Antwort geht an `on`. Abbrechen über `signal`. */
  async ask(
    body: { messages: { role: 'user' | 'assistant'; content: string; label?: string }[]; context: unknown; provider: ChatProvider },
    signal: AbortSignal,
    on: (e: ChatEvent) => void,
  ) {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (!r.ok || !r.body) {
      let detail = `${r.status}`;
      try {
        const j = await r.json();
        detail = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail);
      } catch {
        /* kein JSON */
      }
      throw new Error(detail);
    }
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      const { lines, rest } = ndjsonLines(buf + value);
      buf = rest;
      lines.forEach(on);
    }
    ndjsonLines(buf + '\n').lines.forEach(on);
  },
};

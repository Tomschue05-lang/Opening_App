// Insights (L9): Typen der API-Antworten, Sortierung, Kennzahlen und Balken-Skalen. Rein, ohne Browser.
import type { Color } from './insights-filters';

export interface Counts {
  games: number;
  wins: number;
  draws: number;
  losses: number;
  /** Punktquote 0..1 aus Sicht des Nutzers (Sieg 1, Remis ½); null ohne Partien */
  score: number | null;
}

export interface AfterBook {
  games: number;
  score: number | null;
}

export interface OpeningRow extends Counts {
  opening: string;
  color: Color;
  in_repertoire: boolean;
  avg_elo_diff: number | null;
  avg_book_exit_move: number | null;
  after_book: { own_deviation: AfterBook; opponent_deviation: AfterBook };
}

/** Summen je Farbe aus den Opening-Zeilen (für „Mit Weiß“ und „Mit Schwarz“). */
export function sideTotals(rows: readonly OpeningRow[]): Record<Color, Counts> {
  const sum = (color: Color): Counts => {
    const own = rows.filter((r) => r.color === color);
    const add = (k: 'games' | 'wins' | 'draws' | 'losses') => own.reduce((n, r) => n + r[k], 0);
    const [games, wins, draws, losses] = [add('games'), add('wins'), add('draws'), add('losses')];
    return { games, wins, draws, losses, score: games ? (wins + draws / 2) / games : null };
  };
  return { w: sum('w'), b: sum('b') };
}

export interface OpeningsResponse {
  filters: Record<string, unknown>;
  total: Counts;
  openings: OpeningRow[];
}

export interface Bucket extends Counts {
  key: number;
  label: string;
}

export const WINRATE_BY = ['elo_diff', 'hour', 'weekday', 'length'] as const;
export type WinrateBy = (typeof WINRATE_BY)[number];

export interface WinrateResponse {
  by: WinrateBy;
  filters: Record<string, unknown>;
  buckets: Bucket[];
}

export const WINRATE_TITLE: Record<WinrateBy, string> = {
  elo_diff: 'Elo-Abstand',
  hour: 'Tageszeit',
  weekday: 'Wochentag',
  length: 'Partielänge',
};

/** Unter dieser Zahl Partien ist ein Wert unsicher (grau mit Hinweis, Nachtrag L3). */
const MIN_GAMES = 10;
export const isThin = (n: number) => n < MIN_GAMES;

/** Score als ganze Prozent (null bleibt null). */
export const pct = (score: number | null | undefined) => (score == null ? null : Math.round(score * 100));

export const fmtPct = (score: number | null | undefined) => {
  const p = pct(score);
  return p == null ? '–' : `${p} %`;
};

/** Vorzeichen mit echtem Minus: +12, −17, ±0; null → „–“. */
export function signed(n: number | null | undefined, digits = 0): string {
  if (n == null) return '–';
  const r = Number(n.toFixed(digits));
  const abs = Math.abs(r).toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return r > 0 ? `+${abs}` : r < 0 ? `−${abs}` : '±0';
}

/** Anteile Sieg/Remis/Niederlage in ganzen Prozent, die zusammen genau 100 ergeben (größter Rest). */
export function wdlParts(c: Pick<Counts, 'wins' | 'draws' | 'losses'>): [number, number, number] {
  const n = c.wins + c.draws + c.losses;
  if (!n) return [0, 0, 0];
  const raw = [c.wins, c.draws, c.losses].map((x) => (x * 100) / n);
  const out = raw.map(Math.floor);
  let rest = 100 - out.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (rest-- <= 0) break;
    out[i]++;
  }
  return out as [number, number, number];
}

// ───────── Sortierung der Opening-Tabelle

export type SortKey = 'opening' | 'games' | 'score' | 'elo' | 'exit' | 'own' | 'opp';
export type SortDir = 'asc' | 'desc';

const VALUE: Record<SortKey, (r: OpeningRow) => string | number | null> = {
  opening: (r) => r.opening,
  games: (r) => r.games,
  score: (r) => r.score,
  elo: (r) => r.avg_elo_diff,
  exit: (r) => r.avg_book_exit_move,
  own: (r) => (r.after_book.own_deviation.games ? r.after_book.own_deviation.score : null),
  opp: (r) => (r.after_book.opponent_deviation.games ? r.after_book.opponent_deviation.score : null),
};

/** Sinnvolle erste Richtung je Spalte (Name A–Z, Zahlen absteigend). */
const firstDir = (k: SortKey): SortDir => (k === 'opening' ? 'asc' : 'desc');

/** Sortiert stabil; leere Werte immer ans Ende; Gleichstand nach Partien, dann Name. */
export function sortRows(rows: readonly OpeningRow[], key: SortKey, dir: SortDir): OpeningRow[] {
  const get = VALUE[key];
  const sign = dir === 'asc' ? 1 : -1;
  return rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const va = get(a.r);
      const vb = get(b.r);
      if (va == null && vb != null) return 1;
      if (vb == null && va != null) return -1;
      if (va != null && vb != null && va !== vb) {
        const c = typeof va === 'string' ? va.localeCompare(vb as string, 'de') : (va as number) - (vb as number);
        if (c) return c * sign;
      }
      return b.r.games - a.r.games || a.r.opening.localeCompare(b.r.opening, 'de') || a.i - b.i;
    })
    .map((x) => x.r);
}

/** Nächster Sortierzustand beim Klick auf eine Spalte. */
export function nextSort(cur: { key: SortKey; dir: SortDir }, key: SortKey): { key: SortKey; dir: SortDir } {
  if (cur.key !== key) return { key, dir: firstDir(key) };
  return { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' };
}

// ───────── Repertoire

/** ID des Repertoire-Openings zu Name und Seite (die API nennt Repertoire-Openings mit ihrem Inhaltsnamen). */
export function repertoireId(
  row: Pick<OpeningRow, 'opening' | 'color' | 'in_repertoire'>,
  openings: readonly { id: string; name: string; side: Color }[],
): string | undefined {
  if (!row.in_repertoire) return undefined;
  const norm = (s: string) => s.trim().toLowerCase();
  return openings.find((o) => o.side === row.color && norm(o.name) === norm(row.opening))?.id;
}

/** Hat die API den Opening-Filter angewandt? Sie spiegelt angewandte Filter in `filters` zurück. */
export const appliesOpening = (r: Pick<WinrateResponse, 'filters'>) => 'opening' in (r.filters ?? {});

// ───────── Balkengrafik (Winrate je Stufe)

export interface Bar {
  key: number;
  label: string;
  /** kurze Achsenbeschriftung; leer = an dieser Stelle keine */
  tick: string;
  games: number;
  score: number | null;
  /** Höhe 0..1 (Score auf fester Skala 0–100 %) */
  h: number;
  thin: boolean;
}

/** Jede wievielte Beschriftung passt (Ziel: mindestens `minGap` px je Beschriftung). */
export function tickEvery(count: number, width: number, minGap: number): number {
  if (count <= 0 || width <= 0) return 1;
  const per = width / count;
  return Math.max(1, Math.ceil(minGap / per));
}

/** Kurze Achsenbeschriftung: Stunden als Zahl, sonst die Beschriftung der API. */
function shortLabel(by: WinrateBy | undefined, b: Pick<Bucket, 'key' | 'label'>): string {
  if (by === 'hour') return String(b.key);
  if (by === 'elo_diff') {
    // Untergrenze der Stufe als Marke („ab“), die volle Spanne steht im Titel und in der Tabelle
    const m = /^([≤≥])?\s*(-?\d+)/.exec(b.label);
    if (!m) return b.label;
    const n = Number(m[2]);
    return (m[1] ?? '') + (n > 0 && !m[1] ? '+' : '') + String(n).replace('-', '−');
  }
  return b.label;
}

export function bars(by: WinrateBy | undefined, buckets: readonly Bucket[], every = 1): Bar[] {
  return buckets.map((b, i) => ({
    key: b.key,
    label: b.label,
    tick: i % every === 0 ? shortLabel(by, b) : '',
    games: b.games,
    score: b.games ? b.score : null,
    h: b.games && b.score != null ? Math.min(1, Math.max(0, b.score)) : 0,
    thin: isThin(b.games),
  }));
}

/** Stufen aus einzelnen Abfragen (z. B. je Zeitklasse): fehlende Zeile = 0 Partien. */
export function rowBuckets(steps: readonly { label: string }[], rows: readonly (Counts | undefined)[]): Bucket[] {
  return steps.map((s, key) => {
    const r = rows[key];
    return {
      key,
      label: s.label,
      games: r?.games ?? 0,
      wins: r?.wins ?? 0,
      draws: r?.draws ?? 0,
      losses: r?.losses ?? 0,
      score: r?.games ? r.score : null,
    };
  });
}

/** Stärkste und schwächste Stufe mit genug Partien (für einen knappen Satz unter der Grafik). */
export function extremes(buckets: readonly Bucket[]): { best?: Bucket; worst?: Bucket } {
  const ok = buckets.filter((b) => !isThin(b.games) && b.score != null);
  if (ok.length < 2) return {};
  const sorted = [...ok].sort((a, b) => b.score! - a.score! || b.games - a.games);
  const best = sorted[0];
  const worst = sorted.at(-1)!;
  return best.score === worst.score ? {} : { best, worst };
}

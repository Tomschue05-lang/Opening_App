// Reine Rechenlogik zu den chess.com-Partien (Insights, Abschnitt „Repertoire“): Aggregation, Sortierung, Abweichungen.
import type { ChesscomGame, GameResult, TimeClass } from './chesscom-api';
import { dateRange, type InsightFilters, type Period } from './insights-filters';

export interface Wdl {
  win: number;
  draw: number;
  loss: number;
}

export interface OpeningRow extends Wdl {
  key: string;
  /** ID des Repertoire-Openings (sonst nicht gesetzt) */
  id?: string;
  name: string;
  side: 'w' | 'b';
  games: number;
  /** Anteil an allen Partien, 0–1 */
  share: number;
  /** Gewinnquote 0–100 (Siege zählen 1, Remis 0,5) */
  score: number;
  /** Mittel der Genauigkeit im Opening, undefined wenn keine Partie analysiert */
  accuracy?: number;
  analyzed: number;
  /** durchschnittliche Länge im Buch (Halbzüge) */
  avgTheory: number;
  inRepertoire: boolean;
  /** oft gespielt, aber nicht im Repertoire */
  suggest: boolean;
}

export type SortKey = 'games' | 'score' | 'accuracy' | 'name';

export const pct = (n: number, total: number) => (total ? (100 * n) / total : 0);

export function wdl(games: Pick<ChesscomGame, 'result'>[]): Wdl {
  const r: Wdl = { win: 0, draw: 0, loss: 0 };
  for (const g of games) r[g.result as GameResult]++;
  return r;
}

export const score = (w: Wdl) => pct(w.win + w.draw / 2, w.win + w.draw + w.loss);

export function totals(games: ChesscomGame[]) {
  const part = (side: 'w' | 'b') => {
    const gs = games.filter((g) => g.side === side);
    const w = wdl(gs);
    return { games: gs.length, ...w, score: score(w) };
  };
  const all = wdl(games);
  return { games: games.length, ...all, score: score(all), white: part('w'), black: part('b') };
}

/** Ab so vielen Partien (oder diesem Anteil) gilt ein Opening außerhalb des Repertoires als „oft gespielt“. */
const SUGGEST_MIN_GAMES = 3;
const SUGGEST_MIN_SHARE = 0.05;

export function aggregateOpenings(games: ChesscomGame[], accuracyOf: (id: string) => number | undefined = () => undefined): OpeningRow[] {
  const groups = new Map<string, ChesscomGame[]>();
  for (const g of games) {
    const key = `${g.side}|${g.opening.id ?? g.opening.name}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(g);
  }
  const rows: OpeningRow[] = [];
  for (const [key, gs] of groups) {
    const w = wdl(gs);
    const accs = gs.map((g) => accuracyOf(g.id)).filter((a): a is number => a !== undefined);
    const inRep = gs[0].opening.in_repertoire;
    const share = games.length ? gs.length / games.length : 0;
    rows.push({
      key,
      id: gs[0].opening.id,
      name: gs[0].opening.name,
      side: gs[0].side,
      games: gs.length,
      share,
      ...w,
      score: score(w),
      accuracy: accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : undefined,
      analyzed: accs.length,
      avgTheory: gs.reduce((a, g) => a + g.theory_end, 0) / gs.length,
      inRepertoire: inRep,
      suggest: !inRep && (gs.length >= SUGGEST_MIN_GAMES || share >= SUGGEST_MIN_SHARE),
    });
  }
  return sortRows(rows, 'games', 'desc');
}

/** Stabile Sortierung; fehlende Genauigkeit steht immer unten. */
export function sortRows(rows: OpeningRow[], key: SortKey, dir: 'asc' | 'desc'): OpeningRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  return rows
    .map((r, i) => [r, i] as const)
    .sort(([a, ia], [b, ib]) => {
      if (key === 'name') return sign * a.name.localeCompare(b.name, 'de') || ia - ib;
      const va = a[key],
        vb = b[key];
      if (va === undefined && vb === undefined) return ia - ib;
      if (va === undefined) return 1;
      if (vb === undefined) return -1;
      return sign * (va - vb) || b.games - a.games || ia - ib;
    })
    .map(([r]) => r);
}

export interface Deviation {
  key: string;
  opening: string;
  openingName: string;
  variation?: string;
  ply: number;
  played: string;
  expected: string;
  by: 'me' | 'opponent';
  count: number;
  /** Züge (SAN) der ersten Partie bis einschließlich der Abweichung, für „Antwort lernen“ (I6) */
  moves?: string[];
}

/** Häufigste Stellen, an denen das Repertoire verlassen wurde. */
export function deviations(games: ChesscomGame[], nameOf: (id: string) => string = (id) => id, limit = 8): Deviation[] {
  const m = new Map<string, Deviation>();
  for (const g of games) {
    const l = g.left_repertoire_at;
    if (!l || !g.opening.id) continue;
    const key = [g.opening.id, l.variation ?? '', l.ply, l.played, l.expected, l.by].join('|');
    const d = m.get(key);
    if (d) d.count++;
    else
      m.set(key, {
        key,
        opening: g.opening.id,
        openingName: nameOf(g.opening.id),
        variation: l.variation,
        ply: l.ply,
        played: l.played,
        expected: l.expected,
        by: l.by,
        count: 1,
        moves: g.moves.slice(0, l.ply),
      });
  }
  return [...m.values()].sort((a, b) => b.count - a.count || a.ply - b.ply).slice(0, limit);
}

/** Ab so vielen Partien lohnt eine eigene Übungslinie (I6). */
const LEARN_MIN_COUNT = 2;

/** „Antwort lernen“ gibt es nur, wenn der Gegner abwich, das mindestens zweimal und die Züge bekannt sind. */
export function canLearn(d: Pick<Deviation, 'by' | 'count' | 'moves' | 'ply'>): boolean {
  return d.by === 'opponent' && d.count >= LEARN_MIN_COUNT && !!d.moves && d.moves.length === d.ply && d.ply > 0;
}

/** Zugnummer in deutscher Schreibweise: „6...Sbd7“ bzw. „7.Lc4“. */
export function moveLabel(ply: number, san: string): string {
  const n = Math.ceil(ply / 2);
  return ply % 2 ? `${n}.${san}` : `${n}...${san}`;
}

/** Übt die Variation ab der Abweichung (vgl. Schwachstellen, Route `…/ab/<halbzug>`). */
export function practiceHref(d: Pick<Deviation, 'opening' | 'variation' | 'ply'>): string {
  // d.ply ist 1-basiert, die Route ab/<halbzug> erwartet den 0-basierten Halbzug (wie bei den Schwachstellen)
  return d.variation ? `#/o/${d.opening}/v/${d.variation}/ab/${Math.max(0, d.ply - 1)}` : `#/o/${d.opening}`;
}

/** Partien passend zu den Insights-Filtern (Zeitkontrolle, Zeitraum, Farbe). Der Konten-Filter gilt hier nicht. */
export function gamesFor(
  games: ChesscomGame[],
  f: Pick<InsightFilters, 'tc' | 'period' | 'color'>,
  today: Date = new Date(),
): ChesscomGame[] {
  const { from } = dateRange(f.period, today); // lokale Kalendertage
  return games.filter(
    (g) => (!from || g.date >= from) && (!f.tc.length || f.tc.includes(g.time_class)) && (!f.color || g.side === f.color),
  );
}

/** Was in „Wiederholen“ gebucht wird: die gewählten Zeitkontrollen, ohne Auswahl alles außer Daily (I5). */
export function weakGames(games: ChesscomGame[], tc: TimeClass[] = []): ChesscomGame[] {
  return games.filter((g) => (tc.length ? tc.includes(g.time_class) : g.time_class !== 'daily'));
}

/** Von selbst analysiert Stockfish wie früher nur ein halbes Jahr ohne Daily, mehr auf Wunsch (sonst tausende Partien). */
export function autoAnalyse(games: ChesscomGame[], tc: TimeClass[] = [], today: Date = new Date()): ChesscomGame[] {
  const from = new Date(today.getFullYear(), today.getMonth() - 6, today.getDate()).getTime();
  return weakGames(games, tc).filter((g) => new Date(`${g.date}T00:00`).getTime() >= from);
}

/** Kalendermonate, die für einen Zeitraum geladen werden müssen (0 = alle). */
export const LOAD_MONTHS: Record<Period, number> = { '30d': 2, '3m': 4, '12m': 13, all: 0 };

/** Verlangt `want` mehr Monate als schon geladen (`have`; 0 = alle, undefined = nichts)? */
export function wider(want: number, have: number | undefined): boolean {
  if (have === undefined) return true;
  return have !== 0 && (want === 0 || want > have);
}

/** Automatischer Abgleich mit chess.com höchstens alle 10 Minuten. */
export const SYNC_INTERVAL_MS = 10 * 60 * 1000;

/** Abgleich nötig? `last` ist der Zeitstempel des letzten Abgleichs (ms) oder undefined. */
export function syncDue(last: number | undefined, now: number = Date.now()): boolean {
  return last === undefined || !Number.isFinite(last) || now - last >= SYNC_INTERVAL_MS || now < last;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y.slice(2)}`;
}

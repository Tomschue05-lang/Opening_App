// Auswertungen der eigenen Spielweise (L13): Taktik-Motive (L6), Endspiele (L7), Struktur, Entwicklung und Zeit (L8).
// Rein: Antwortformen der API, deutsche Namen, Sortierung und Formate. Ohne Browser, daher testbar.
import { apiFetch } from './api';
import { apiParams, type InsightFilters } from './insights-filters';
import { signed } from './insights-core';

// ── Taktik
export const MOTIF_LABEL: Record<string, string> = {
  fork: 'Gabel',
  pin: 'Fesselung',
  skewer: 'Spieß',
  discovered: 'Abzug',
  double_check: 'Doppelschach',
  back_rank: 'Grundreihe',
  mate: 'Matt',
  overload: 'Überlastung',
  hanging: 'Hängende Figur',
  exchange_order: 'Falsche Reihenfolge',
  greek_gift: 'Greek Gift',
};
export const motifLabel = (key: string) => MOTIF_LABEL[key] ?? key;

export type MotifCounts = Record<string, number>;
export interface TacticsResponse {
  rule_version: string;
  motifs: string[];
  games: number;
  me: { missed: MotifCounts; allowed: MotifCounts };
  opponent: { missed: MotifCounts; allowed: MotifCounts };
  exploited: MotifCounts;
  per_100_games: { missed: Record<string, number>; allowed: Record<string, number> } | null;
}
export interface MotifRow {
  key: string;
  label: string;
  per100: number;
  n: number;
}

/** Motive einer Richtung, nur mit Treffern, absteigend nach „je 100 Partien“, gleiche Werte nach Name. */
export function motifRows(res: TacticsResponse, kind: 'missed' | 'allowed'): MotifRow[] {
  const per = res.per_100_games?.[kind] ?? {};
  return res.motifs
    .map((key) => ({ key, label: motifLabel(key), per100: per[key] ?? 0, n: res.me[kind][key] ?? 0 }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.per100 - a.per100 || b.n - a.n || a.label.localeCompare(b.label, 'de'));
}

/** Gemeinsamer Maßstab für beide Balkenlisten, damit „verpasst“ und „zugelassen“ vergleichbar bleiben. */
export const maxPer100 = (...lists: MotifRow[][]) => Math.max(0, ...lists.flat().map((r) => r.per100));
export const barWidth = (v: number, max: number) => (max > 0 ? Math.max(2, Math.round((v / max) * 100)) : 0);
export const fmtPer100 = (v: number) => v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// ── Endspiele
export const ENDGAME_LABEL: Record<string, string> = { pawn: 'Bauern', rook: 'Turm', minor: 'Leichtfiguren', queen: 'Dame', mixed: 'Gemischt' };
export interface Rate {
  n: number;
  rate: number | null;
  low_n: boolean;
}
export interface EndgameType {
  type: string;
  games: number;
  score: number | null;
  low_n: boolean;
  vs_overall: number | null;
  evaluated: number;
  conversion: Rate;
  holding: Rate;
}
export interface EndgamesResponse {
  overall: { games: number; score: number | null };
  games_analysed: number;
  games_with_endgame: number;
  types: EndgameType[];
}
export const endgameLabel = (t: string) => ENDGAME_LABEL[t] ?? t;
/** Typen mit Partien zuerst (nach Anzahl), leere Typen am Ende in fester Reihenfolge. */
export const endgameRows = (types: EndgameType[]) => [...types].sort((a, b) => Number(b.games > 0) - Number(a.games > 0) || b.games - a.games);
/** Abweichung zum Gesamt-Score in Prozentpunkten: „+8 Pkt.“ */
export const fmtPoints = (d: number | null | undefined) => (d == null ? '–' : `${signed(d * 100)} Pkt.`);
export const fmtRate = (r: Rate) => (r.rate == null ? '–' : `${Math.round(r.rate * 100)} %`);
/** Richtung ohne Farbe: Pfeil und Vorzeichen stehen im Text, Farbe verstärkt nur. */
export function trend(d: number | null | undefined): 'up' | 'down' | 'flat' | 'none' {
  if (d == null) return 'none';
  const p = Math.round(d * 100);
  return p > 0 ? 'up' : p < 0 ? 'down' : 'flat';
}
export const TREND_MARK = { up: '▲', down: '▼', flat: '●', none: '' } as const;

// ── Struktur und Entwicklung
export interface FeatureSide {
  games: number;
  share: number | null;
  score: number | null;
  games_without: number;
  score_without: number | null;
  score_diff: number | null;
  avg_count: number | null;
}
export interface StructureResponse {
  games: number;
  score: number | null;
  features: { feature: string; label: string; me: FeatureSide; opponent: FeatureSide }[];
  types: { type: string; label: string; color: string; games: number; score: number | null }[];
}
export interface DevSide {
  games: number;
  avg_score: number | null;
  castled_by_15: number;
  castled_share: number | null;
  early_queen_games: number;
  early_queen_share: number | null;
}
export interface DevelopmentResponse {
  me: DevSide;
  opponent: DevSide;
  by_class: { class: string; label: string; games: number; score: number | null }[];
  compare: { key: string; label: string; with: { games: number; score: number | null }; without: { games: number; score: number | null } }[];
}

/** Merkmale mit mindestens einer eigenen Partie, nach Betrag der Score-Differenz absteigend. */
export const featureRows = (res: StructureResponse) =>
  res.features
    .filter((f) => f.me.games > 0)
    .sort((a, b) => Math.abs(b.me.score_diff ?? 0) - Math.abs(a.me.score_diff ?? 0) || b.me.games - a.me.games);
export const hasStructure = (s: StructureResponse | null) => !!s && (s.types.length > 0 || s.features.some((f) => f.me.games > 0));
export const hasDevelopment = (d: DevelopmentResponse | null) => !!d && d.me.games > 0;
export const COLOR_NAME: Record<string, string> = { w: 'Weiß', b: 'Schwarz' };

// ── Zeit
export interface PressureSide {
  moves: number;
  error_rate: number | null;
  blunder_rate: number | null;
}
export interface TimeResponse {
  threshold: number;
  games: number;
  games_with_clock: number;
  phases: Record<string, { moves: number; seconds: number; avg_seconds_per_move: number | null; share: number | null }>;
  book: { games: number; avg_share_of_base: number | null; avg_seconds_per_move: number | null };
  pressure: { pressure: PressureSide; normal: PressureSide };
  time_trouble_games: { with: { games: number; score: number | null }; without: { games: number; score: number | null } };
  timeouts: { lost: number; won: number; losses: number; lost_share_of_losses: number | null };
}
export const PHASE_LABEL: Record<string, string> = { opening: 'Eröffnung', middlegame: 'Mittelspiel', endgame: 'Endspiel' };
export const PHASES = ['opening', 'middlegame', 'endgame'] as const;
export const hasTime = (t: TimeResponse | null) => !!t && t.games_with_clock > 0;
/** Sekunden je Zug: „4,2 s“, ab einer Minute „1:05 min“. */
export function fmtSeconds(s: number | null | undefined): string {
  if (s == null) return '–';
  if (s < 60) return `${s.toLocaleString('de-DE', { maximumFractionDigits: 1 })} s`;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.round(s - m * 60)).padStart(2, '0')} min`;
}
export const fmtShare = (v: number | null | undefined, digits = 0) =>
  v == null ? '–' : `${(v * 100).toLocaleString('de-DE', { maximumFractionDigits: digits })} %`;
/** Schwelle der Zeitnot als Satz: 0,1 → „unter 10 % der Grundzeit“. */
export const pressureText = (threshold: number) => `unter ${Math.round(threshold * 100)} % der Grundzeit`;

// ── Abfragen (gleiche Filter wie die übrigen Auswertungen)
const get = async <T>(path: string, f: InsightFilters, signal?: AbortSignal) =>
  (await apiFetch(`/api/insights/${path}?${apiParams(f, new Date())}`, { signal })).json() as Promise<T>;
export const patternsApi = {
  tactics: (f: InsightFilters, s?: AbortSignal) => get<TacticsResponse>('tactics', f, s),
  endgames: (f: InsightFilters, s?: AbortSignal) => get<EndgamesResponse>('endgames', f, s),
  structure: (f: InsightFilters, s?: AbortSignal) => get<StructureResponse>('structure', f, s),
  development: (f: InsightFilters, s?: AbortSignal) => get<DevelopmentResponse>('development', f, s),
  time: (f: InsightFilters, s?: AbortSignal) => get<TimeResponse>('time', f, s),
};

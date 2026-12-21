// Analyse-Bereich der Insights-Seite (L4b): Status der Engine-Analyse, Restzeit, Polling und Zugklassen. Rein, ohne Browser.
import { apiFetch } from './api';
import { apiParams, type InsightFilters } from './insights-filters';

export type Scope = 'latest500' | 'all';
export type JobState = 'idle' | 'queued' | 'running' | 'done' | 'failed';

export interface AnalysisStatus {
  scope: Scope;
  state: JobState;
  job: { error: string | null } | null;
  engine: { available: true; kind: 'native' | 'wasm'; name: string } | { available: false; error: string | null };
  games: { total: number; pass1: number; pass2: number; analysed: number; classified?: number };
  positions: { total: number; evaluated: number; critical: number };
  eta_seconds: number | null;
  worker?: { running: boolean; error: string | null };
}

export const CLASS_KEYS = [
  'book',
  'brilliant',
  'critical',
  'only_move',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
  'missed',
] as const;
export type MoveClass = (typeof CLASS_KEYS)[number];
export type ClassCounts = Record<MoveClass, number>;

export interface MoveClassesResponse {
  rule_version: string;
  games: number;
  moves: { me: number; opponent: number };
  me: ClassCounts;
  opponent: ClassCounts;
}

export const CLASS_LABEL: Record<MoveClass, string> = {
  book: 'Buch',
  brilliant: 'Brillant',
  critical: 'Kritisch',
  only_move: 'Einziger Zug',
  best: 'Bester',
  excellent: 'Exzellent',
  good: 'Gut',
  inaccuracy: 'Ungenau',
  mistake: 'Fehler',
  blunder: 'Patzer',
  missed: 'Verpasst',
};

export const SCOPE_LABEL: Record<Scope, string> = { latest500: 'Neueste 500', all: 'Alle' };
export const SCOPES: Scope[] = ['all', 'latest500']; // „Alle“ zuerst wie bei den anderen Schaltern

export const POLL_MS = 3000;

/** Solange der Job wartet oder läuft, fragen wir den Stand regelmäßig ab. */
export const isActive = (state: JobState | undefined): boolean => state === 'queued' || state === 'running';

/** Ob die Analyse noch nie lief (Knopf „Partien analysieren“ statt Fortschritt). */
export function needsStart(s: AnalysisStatus): boolean {
  return !isActive(s.state) && s.games.analysed === 0 && (s.games.classified ?? 0) === 0;
}

/** Fortschritt in Prozent (0–100) der Partien mit abgeschlossenem Durchgang 2; ohne Partien 0. */
export function percent(s: AnalysisStatus): number {
  const t = s.games.total;
  return t > 0 ? Math.max(0, Math.min(100, Math.round((s.games.analysed / t) * 100))) : 0;
}

/** Restzeit menschlich gerundet: „weniger als 1 Minute“, „ca. 5 Minuten“, „ca. 2 Stunden“. */
export function fmtEta(sec: number | null | undefined): string {
  if (sec == null || !Number.isFinite(sec) || sec < 0) return '';
  if (sec < 60) return 'weniger als 1 Minute';
  const min = Math.round(sec / 60);
  if (min < 60) return `ca. ${min} ${min === 1 ? 'Minute' : 'Minuten'}`;
  const h = Math.round(sec / 360) / 10; // eine Nachkommastelle
  if (h < 10 && h !== Math.round(h)) return `ca. ${h.toLocaleString('de-DE')} Stunden`;
  const hr = Math.round(h);
  return `ca. ${hr} ${hr === 1 ? 'Stunde' : 'Stunden'}`;
}

export const engineLabel = (e: AnalysisStatus['engine']): string =>
  e.available ? `${e.name || 'Stockfish'} (${e.kind === 'native' ? 'auf diesem Rechner' : 'im Browser'})` : '';

/** Verständlicher Text, wenn die Analyse nicht startet (503 = keine Engine). */
export function startErrorText(status: number | undefined): string {
  if (status === 503) return 'Keine Engine gefunden. Stockfish muss installiert sein, dann geht die Analyse.';
  return 'Die Analyse ließ sich nicht starten. Bitte nochmal versuchen.';
}

/** Zeile „x von y Partien“ mit Durchgängen. */
export function progressLine(s: AnalysisStatus): string {
  const g = s.games;
  const n = (v: number) => v.toLocaleString('de-DE');
  return `${n(g.analysed)} von ${n(g.total)} Partien analysiert`;
}

export function passLine(s: AnalysisStatus): string {
  const pass = s.games.pass1 >= s.games.total && s.games.total > 0 ? 2 : 1;
  return `Durchgang ${pass} von 2`;
}

/** Zugklassen als Anteile für die Balken: nur Klassen mit Zügen, Anteil an allen Zügen in Prozent (eine Nachkommastelle). */
export function classShares(c: ClassCounts): { key: MoveClass; n: number; pct: number }[] {
  const total = CLASS_KEYS.reduce((a, k) => a + (c[k] ?? 0), 0);
  return CLASS_KEYS.filter((k) => (c[k] ?? 0) > 0).map((key) => ({
    key,
    n: c[key],
    pct: total ? Math.round((c[key] / total) * 1000) / 10 : 0,
  }));
}

export const fmtShare = (pct: number): string => `${pct.toLocaleString('de-DE', { maximumFractionDigits: 1 })} %`;

/** Nächster Zustand beim Polling: weiter fragen nur während der Job aktiv ist. */
export const keepPolling = (s: AnalysisStatus | null): boolean => !!s && isActive(s.state);

export const analysisApi = {
  status: async (signal?: AbortSignal) => (await apiFetch('/api/analysis/status', { signal })).json() as Promise<AnalysisStatus>,
  start: async (scope: Scope) =>
    (
      await apiFetch('/api/analysis/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope }),
      })
    ).json() as Promise<AnalysisStatus>,
  moveClasses: async (f: InsightFilters, signal?: AbortSignal) =>
    (await apiFetch(`/api/insights/move-classes?${apiParams(f, new Date())}`, { signal })).json() as Promise<MoveClassesResponse>,
};

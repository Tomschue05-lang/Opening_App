// Filter der Insights-Seite (L9): Hash-Abfrage <-> Filter <-> Parameter für /api/insights/*.
// Rein und ohne Browser, damit vitest es prüft. Die Adresse ist teilbar: nur Abweichungen vom Standard stehen darin.

export const TIME_CLASSES = ['bullet', 'blitz', 'rapid', 'daily'] as const;
export type TimeClass = (typeof TIME_CLASSES)[number];
export const PERIODS = ['all', '30d', '3m', '12m'] as const; // „Alles“ zuerst, wie „Alle“ bei der Farbe
export type Period = (typeof PERIODS)[number];
export type Color = 'w' | 'b';

export interface InsightFilters {
  /** leer = alle Zeitklassen */
  tc: TimeClass[];
  period: Period;
  color: Color | null;
  /** leer = alle Konten; Namen wie die API sie annimmt (`plattform:name`) */
  accounts: string[];
}

export const DEFAULT_FILTERS: InsightFilters = { tc: [], period: 'all', color: null, accounts: [] };

export const TC_LABEL: Record<TimeClass, string> = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapid', daily: 'Daily' };
export const PERIOD_LABEL: Record<Period, string> = { '30d': '30 Tage', '3m': '3 Monate', '12m': '12 Monate', all: 'Alles' };

const ACCOUNT_RE = /^[A-Za-z0-9_:.-]{1,80}$/;

/** Liest die Abfrage hinter `?` (fehlerhafte Werte fallen still auf den Standard). */
export function parseQuery(query: string): InsightFilters {
  const q = new URLSearchParams(query);
  const tcSet = new Set((q.get('tc') ?? '').split(','));
  const tc = TIME_CLASSES.filter((t) => tcSet.has(t));
  const p = q.get('p') as Period | null;
  const c = q.get('c');
  const accounts = [...new Set((q.get('a') ?? '').split(',').filter((a) => ACCOUNT_RE.test(a)))].slice(0, 20);
  return {
    // alle vier gewählt = keine Einschränkung
    tc: tc.length === TIME_CLASSES.length ? [] : tc,
    period: p && (PERIODS as readonly string[]).includes(p) ? p : 'all',
    color: c === 'w' || c === 'b' ? c : null,
    accounts,
  };
}

/** Kanonische Abfrage (ohne `?`), Standardwerte fehlen; Zeitklassen in fester Reihenfolge. */
export function toQuery(f: InsightFilters): string {
  const q = new URLSearchParams();
  const tc = TIME_CLASSES.filter((t) => f.tc.includes(t));
  if (tc.length && tc.length < TIME_CLASSES.length) q.set('tc', tc.join(','));
  if (f.period !== 'all') q.set('p', f.period);
  if (f.color) q.set('c', f.color);
  if (f.accounts.length) q.set('a', [...new Set(f.accounts)].sort().join(','));
  return q.toString().replace(/%2C/g, ',').replace(/%3A/g, ':');
}

/** Pfad (für navigate/pushState) der Übersicht oder eines Openings mit den Filtern. */
export function insightsPath(f: InsightFilters, opening?: { name: string; color: Color }): string {
  const q = toQuery(f);
  const base = opening ? `/insights/o/${opening.color}/${encodeURIComponent(opening.name)}` : '/insights';
  return q ? `${base}?${q}` : base;
}

export function isDefault(f: InsightFilters): boolean {
  return toQuery(f) === '';
}

/** Schaltet einen Wert in einer Mehrfachauswahl um. */
export function toggle<T>(list: readonly T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Zeitraum als lokale Tage (beide Grenzen einschließlich, wie die API); „alles“ ohne Grenzen. */
export function dateRange(period: Period, today: Date): { from?: string; to?: string } {
  if (period === 'all') return {};
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (period === '30d') from.setDate(from.getDate() - 29);
  else from.setMonth(from.getMonth() - (period === '3m' ? 3 : 12));
  return { from: ymd(from), to: ymd(today) };
}

/** Parameter für /api/insights/*; `color` überschreibt die Farbe (Opening-Detail). */
export function apiParams(f: InsightFilters, today: Date, extra: { color?: Color; opening?: string } = {}): URLSearchParams {
  const q = new URLSearchParams();
  for (const t of f.tc) q.append('time_class', t);
  const r = dateRange(f.period, today);
  if (r.from) q.set('from', r.from);
  if (r.to) q.set('to', r.to);
  const color = extra.color ?? f.color;
  if (color) q.set('color', color);
  for (const a of f.accounts) q.append('account', a);
  if (extra.opening) q.set('opening', extra.opening);
  return q;
}

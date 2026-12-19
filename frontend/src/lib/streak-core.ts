// Streak-Flammen, reine Logik ohne Runes (Zustand in streak.svelte.ts).
// Rote Flamme: Kalendertage in Folge, an denen die App geöffnet wurde (lokale Zeit).
// Blaue Flamme: Linien in Folge ohne Fehler und ohne Tipp; ein falscher Zug setzt sie auf 0.

export const STREAK_KEY = 'opening-trainer-streak';

export interface Streak {
  days: number;
  daysBest: number;
  /** letzter Kalendertag mit Besuch, 'JJJJ-MM-TT' in lokaler Zeit */
  lastDay: string | null;
  lines: number;
  linesBest: number;
}

export const emptyStreak = (): Streak => ({ days: 0, daysBest: 0, lastDay: null, lines: 0, linesBest: 0 });

/** Kalendertag in lokaler Zeit als 'JJJJ-MM-TT' */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Tage zwischen zwei Kalendertagen; über UTC gerechnet, damit die Sommerzeit nichts verschiebt */
export function dayDiff(a: string, b: string): number {
  const utc = (k: string) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(b) - utc(a)) / 86_400_000);
}

const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** Gespeicherte Daten prüfen; fehlende oder kaputte Werte werden 0 */
export function parseStreak(raw: unknown): Streak {
  if (!raw || typeof raw !== 'object') return emptyStreak();
  const r = raw as Record<string, unknown>;
  const lastDay = typeof r.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.lastDay) ? r.lastDay : null;
  const days = lastDay ? count(r.days) : 0;
  const lines = count(r.lines);
  return { days, daysBest: Math.max(count(r.daysBest), days), lastDay, lines, linesBest: Math.max(count(r.linesBest), lines) };
}

/** App geöffnet: gleicher Tag unverändert, nächster Tag +1, Lücke wieder 1 */
export function visit(s: Streak, now: Date): Streak {
  const today = dayKey(now);
  if (s.lastDay === today) return s;
  const gap = s.lastDay ? dayDiff(s.lastDay, today) : Infinity;
  if (gap < 0) return s; // Uhr zurückgestellt: nichts kaputt machen
  const days = gap === 1 ? s.days + 1 : 1;
  return { ...s, days, daysBest: Math.max(s.daysBest, days), lastDay: today };
}

/** Linie zu Ende gespielt; zählt nur ohne Fehler und ohne Tipp */
export function finishLine(s: Streak, errors: number, hints: number): Streak {
  if (errors > 0 || hints > 0) return s;
  const lines = s.lines + 1;
  return { ...s, lines, linesBest: Math.max(s.linesBest, lines) };
}

/** Falscher Zug: blaue Serie sofort auf 0 */
export function wrongMove(s: Streak): Streak {
  return s.lines === 0 ? s : { ...s, lines: 0 };
}

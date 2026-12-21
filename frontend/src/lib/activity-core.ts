// Aktivität je Kalendertag (lokales Datum): reine Funktionen für Tageslog und Wochenraster.
import { dayPlus, today, type Run, type Store } from './progress-core';

/** Ein Tag: gespielte Linien, davon fehlerfrei, und Partien gegen Maia. */
interface DayActivity {
  lines: number;
  clean: number;
  maia: number;
}

export type ActivityLog = Record<string, DayActivity>;

export const MAX_ACTIVITY_DAYS = 400;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Rohdaten bereinigen (kaputte Einträge weg) und auf die jüngsten `MAX_ACTIVITY_DAYS` Tage begrenzen. */
export function normalizeActivity(raw: unknown): ActivityLog {
  const out: ActivityLog = {};
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return out;
  const keys = Object.keys(raw)
    .filter((k) => DAY_RE.test(k))
    .sort()
    .slice(-MAX_ACTIVITY_DAYS);
  for (const k of keys) {
    const v = (raw as Record<string, Record<string, unknown>>)[k] ?? {};
    const lines = num(v.lines);
    const clean = Math.min(lines, num(v.clean));
    const maia = num(v.maia);
    if (lines || maia) out[k] = { lines, clean, maia };
  }
  return out;
}

function entry(log: ActivityLog, now: Date): DayActivity {
  const day = today(now);
  const e = (log[day] ??= { lines: 0, clean: 0, maia: 0 });
  const keys = Object.keys(log);
  if (keys.length > MAX_ACTIVITY_DAYS) for (const k of keys.sort().slice(0, keys.length - MAX_ACTIVITY_DAYS)) delete log[k];
  return e;
}

/** Zählt einen abgeschlossenen Linien-Durchgang (gescheiterte zählen nicht). */
export function logRun(log: ActivityLog, run: Pick<Run, 'errors' | 'hints' | 'failed'>, now: Date = new Date()): void {
  if (run.failed) return;
  const e = entry(log, now);
  e.lines += 1;
  if (run.errors === 0 && run.hints === 0) e.clean += 1;
}

/** Zählt eine Partie gegen Maia. */
export function logMaiaGame(log: ActivityLog, now: Date = new Date()): void {
  entry(log, now).maia += 1;
}

/** Wochentag 0 = Montag … 6 = Sonntag für ein YYYY-MM-DD. */
export function weekdayIndex(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** Montag der Woche, in der `day` liegt. */
export function mondayOf(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d - weekdayIndex(day));
  return today(dt);
}

export interface Cell {
  day: string;
  lines: number;
  clean: number;
  maia: number;
  level: 0 | 1 | 2 | 3 | 4;
  future: boolean;
}

/** Farbstufe 0..4 nach Linienzahl (Partien gegen Maia zählen als eine Linie dazu). */
export function levelOf(n: number): 0 | 1 | 2 | 3 | 4 {
  return n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4;
}

/** Raster der letzten `weeks` Wochen (inkl. der laufenden): Spalten = Wochen, je 7 Zellen Mo–So. */
export function weekGrid(log: ActivityLog, weeks = 12, now: Date = new Date()): Cell[][] {
  const t = today(now);
  const start = mondayOf(dayPlus(-(weeks - 1) * 7, now));
  const cols: Cell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: Cell[] = [];
    for (let d = 0; d < 7; d++) {
      const [y, m, dd] = start.split('-').map(Number);
      const day = today(new Date(y, m - 1, dd + w * 7 + d));
      const a = log[day];
      const lines = a?.lines ?? 0;
      const maia = a?.maia ?? 0;
      col.push({ day, lines, clean: a?.clean ?? 0, maia, level: levelOf(lines + maia), future: day > t });
    }
    cols.push(col);
  }
  return cols;
}

export interface WeekSummary {
  lines: number;
  clean: number;
  maia: number;
  /** Anteil fehlerfreier Linien in Prozent, null ohne Linien */
  cleanPct: number | null;
}

/** Summe der laufenden Woche (Montag bis heute). */
export function thisWeek(log: ActivityLog, now: Date = new Date()): WeekSummary {
  const t = today(now);
  const mon = mondayOf(t);
  let lines = 0,
    clean = 0,
    maia = 0;
  for (const [k, a] of Object.entries(log)) {
    if (k >= mon && k <= t) {
      lines += a.lines;
      clean += a.clean;
      maia += a.maia;
    }
  }
  return { lines, clean, maia, cleanPct: lines ? Math.round((clean / lines) * 100) : null };
}

/** Anzahl Variationen, die in den nächsten `days` Tagen (inkl. heute und überfälliger) fällig werden. */
export function dueWithin(store: Store, days = 7, now: Date = new Date()): number {
  const limit = dayPlus(days, now);
  return Object.values(store.variations).filter((r) => r.due && r.due <= limit).length;
}

/** Kurzer Wochentag + Datum für Tooltips: „Di 17.12.“ */
export function dayLabel(day: string): string {
  const names = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const [, m, d] = day.split('-');
  return `${names[weekdayIndex(day)]} ${Number(d)}.${Number(m)}.`;
}

/** Tooltip einer Zelle: „Di 17.12.: 6 Linien, 5 fehlerfrei“. */
export function cellTitle(c: Pick<Cell, 'day' | 'lines' | 'clean' | 'maia'>): string {
  const parts = [`${c.lines} ${c.lines === 1 ? 'Linie' : 'Linien'}, ${c.clean} fehlerfrei`];
  if (c.maia) parts.push(`${c.maia} ${c.maia === 1 ? 'Partie' : 'Partien'} gegen Maia`);
  return `${dayLabel(c.day)}: ${parts.join(', ')}`;
}

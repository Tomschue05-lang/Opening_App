// Perfektionieren (C2): reine Logik ohne Svelte-Runes und ohne Backend, damit vitest sie direkt testet.
// Eine Sitzung gilt für eine Auswahl von Openings. Jede Variante (Schlüssel "opening/variation") soll
// einmal fehlerfrei gespielt werden; welche als Nächstes kommt, ist zufällig.
// Eine Sitzung enthält nur noch nicht gemeisterte Varianten (W3); sind alle gemeistert, wieder alle.

import { isMastered } from './mastery-core';
import { loadStore } from './progress-core';

export interface PerfectSession {
  /** Varianten dieser Sitzung (nicht gemeisterte, sonst alle), in fester Reihenfolge (Reihenfolge der Punkte) */
  keys: string[];
  /** alle Varianten der Auswahl, auch gemeisterte; fehlt in alten Sitzungen */
  all?: string[];
  /** in dieser Sitzung perfekt gespielt */
  perfect: string[];
  /** zuletzt gespielte Variante; sie kommt nicht direkt noch einmal */
  last?: string;
  /** abgeschlossene Versuche (perfekt oder gescheitert) */
  attempts: number;
  /** gemessene Zeit in ms, ohne Pausen */
  elapsed: number;
  /** Uhr läuft seit (ms seit 1970); fehlt, wenn sie steht */
  since?: number;
}

/** Varianten einer neuen Sitzung: nur die nicht gemeisterten; sind alle gemeistert, wieder alle. */
export function sessionKeys(all: string[], mastered: (k: string) => boolean): string[] {
  const open = all.filter((k) => !mastered(k));
  return open.length ? open : all;
}

/** Meisterung aus dem gespeicherten Fortschritt (localStorage); ohne Speicher gilt nichts als gemeistert. */
function savedMastered(): (k: string) => boolean {
  try {
    const v = loadStore(localStorage).variations;
    return (k) => isMastered(v[k]);
  } catch {
    return () => false;
  }
}

export function newSession(keys: string[], now: number, all: string[] = keys): PerfectSession {
  return { keys: [...new Set(keys)], all: [...new Set(all)], perfect: [], attempts: 0, elapsed: 0, since: now };
}

export const isComplete = (s: PerfectSession) => s.keys.length > 0 && s.keys.every((k) => s.perfect.includes(k));

/** Nummer der Variante, die gerade dran ist („Variante 3 von 11“). */
export const position = (s: PerfectSession) => Math.min(s.perfect.length + 1, s.keys.length);

/**
 * Nächste Variante: zufällig eine, die in dieser Sitzung noch nicht perfekt war, nie zweimal dieselbe
 * hintereinander. Ausnahme: Ist nur noch die zuletzt gespielte offen, kommt sie wieder. Alles perfekt: null.
 */
export function pickNext(s: PerfectSession, rnd: () => number = Math.random): string | null {
  const open = s.keys.filter((k) => !s.perfect.includes(k));
  if (!open.length) return null;
  const pool = open.length > 1 ? open.filter((k) => k !== s.last) : open;
  return pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
}

/** Uhr anhalten (beim Verlassen der Seite und wenn alles perfekt ist). */
export function pause(s: PerfectSession, now: number): PerfectSession {
  if (s.since === undefined) return s;
  const { since, ...rest } = s;
  return { ...rest, elapsed: s.elapsed + Math.max(0, now - since) };
}

/** Uhr weiterlaufen lassen (nicht, wenn schon alles perfekt ist). */
export function resume(s: PerfectSession, now: number): PerfectSession {
  return s.since !== undefined || isComplete(s) ? s : { ...s, since: now };
}

export const elapsedMs = (s: PerfectSession, now: number) => s.elapsed + (s.since !== undefined ? Math.max(0, now - s.since) : 0);

/** Ein Versuch ist zu Ende: perfekt (`ok`) oder am ersten Fehler gescheitert. Ist danach alles perfekt, steht die Uhr. */
export function finishAttempt(s: PerfectSession, key: string, ok: boolean, now: number): PerfectSession {
  const perfect = ok && s.keys.includes(key) && !s.perfect.includes(key) ? [...s.perfect, key] : s.perfect;
  const next: PerfectSession = { ...s, perfect, last: key, attempts: s.attempts + 1 };
  return isComplete(next) ? pause(next, now) : next;
}

/** „Nochmal“: setzt nur die Sitzung zurück (die Meisterung bleibt), wieder mit den noch offenen Varianten. */
export function restartSession(s: PerfectSession, now: number, mastered: (k: string) => boolean = savedMastered()): PerfectSession {
  const all = s.all ?? s.keys;
  return { keys: sessionKeys(all, mastered), all, perfect: [], last: s.last, attempts: 0, elapsed: 0, since: now };
}

/** Gespeicherte Sitzung an die aktuellen Varianten anpassen (Inhalte können sich geändert haben). */
export function syncKeys(s: PerfectSession, keys: string[]): PerfectSession {
  const set = new Set(keys);
  return {
    ...s,
    keys: [...set],
    all: [...new Set(keys)],
    perfect: s.perfect.filter((k) => set.has(k)),
    last: s.last && set.has(s.last) ? s.last : undefined,
  };
}

export type DotState = 'now' | 'before' | 'open';

/** Je Variante ein Punkt: in dieser Sitzung perfekt (gefüllt), schon früher perfekt (Ring) oder offen. */
export function dotStates(s: PerfectSession, earlier: (key: string) => boolean): { key: string; state: DotState }[] {
  return s.keys.map((key) => ({ key, state: s.perfect.includes(key) ? 'now' : earlier(key) ? 'before' : 'open' }));
}

/** Dauer als „0:42 min“, „12:04 min“ oder „1:02:03 h“. */
export function fmtDuration(ms: number): string {
  const t = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec} h` : `${m}:${sec} min`;
}

/** Abschlussbild: „Alle 11 Varianten in 12:04 min, 15 Versuche.“ */
export function summaryText(s: PerfectSession, now: number): string {
  const n = s.keys.length;
  const a = s.attempts;
  const which = n === 1 ? 'Die Variante' : `Alle ${n} Varianten`;
  return `${which} in ${fmtDuration(elapsedMs(s, now))}, ${a} ${a === 1 ? 'Versuch' : 'Versuche'}.`;
}

// ---------- Sitzung im sessionStorage: überlebt Neuladen und Seitenwechsel, endet mit dem Tab ----------

export const SESSION_KEY = 'opening-trainer-perfect';

interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

/** Schlüssel einer Auswahl, unabhängig von der Reihenfolge der Openings. */
export const selectionKey = (ids: string[]) => [...new Set(ids)].sort().join(',');

const isStrList = (x: unknown): x is string[] => Array.isArray(x) && x.every((k) => typeof k === 'string');

function valid(x: unknown): x is PerfectSession {
  if (typeof x !== 'object' || x === null) return false;
  const s = x as Record<string, unknown>;
  return (
    isStrList(s.keys) &&
    (s.all === undefined || isStrList(s.all)) &&
    isStrList(s.perfect) &&
    Number.isFinite(s.attempts) &&
    Number.isFinite(s.elapsed) &&
    (s.since === undefined || Number.isFinite(s.since)) &&
    (s.last === undefined || typeof s.last === 'string')
  );
}

function readAll(storage: StorageLike): Record<string, PerfectSession> {
  try {
    const raw = JSON.parse(storage.getItem(SESSION_KEY) ?? '{}');
    return typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

/** Gespeicherte Sitzung dieser Auswahl, an die aktuellen Varianten angepasst; sonst null. */
export function loadSession(storage: StorageLike, sel: string, keys: string[]): PerfectSession | null {
  const s = readAll(storage)[sel];
  return valid(s) ? syncKeys(s, keys) : null;
}

export function saveSession(storage: StorageLike, sel: string, s: PerfectSession) {
  try {
    storage.setItem(SESSION_KEY, JSON.stringify({ ...readAll(storage), [sel]: s }));
  } catch {
    /* privater Modus o. ä. */
  }
}

/**
 * Sitzung beim Öffnen: die gespeicherte fortsetzen (Uhr läuft weiter), sonst eine neue.
 * Eine neue oder schon abgeschlossene Sitzung beginnt mit den noch nicht gemeisterten Varianten.
 */
export function openSession(
  stored: PerfectSession | null,
  keys: string[],
  now: number,
  mastered: (k: string) => boolean = savedMastered(),
): PerfectSession {
  if (!stored || isComplete(stored) || !stored.keys.length) return newSession(sessionKeys(keys, mastered), now, keys);
  return resume(stored, now);
}

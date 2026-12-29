// Fortschritt sichern (I10): Export/Import und Vergleich mit dem Backend-Spiegel. Reine Funktionen.
import { lessonsSize, normalize, type Store } from './progress-core';

const EXPORT_FORMAT = 'opening-trainer-fortschritt';

export interface BackendProgress {
  exists: boolean;
  savedAt?: string;
  store?: unknown;
}

const pad = (n: number) => String(n).padStart(2, '0');
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export const exportFileName = (now: Date = new Date()) =>
  `opening-trainer-fortschritt-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;

export function buildExport(store: Store, now: Date = new Date()): string {
  return JSON.stringify({ format: EXPORT_FORMAT, exportedAt: now.toISOString(), store }, null, 2);
}

export type ImportResult = { ok: true; store: Store } | { ok: false; error: string };

/** Datei-Inhalt prüfen: Export-Datei oder rohes v2-Objekt, dann durch `normalize`. */
export function parseImport(text: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Keine gültige JSON-Datei.' };
  }
  const inner = isObj(raw) && raw.format === EXPORT_FORMAT ? raw.store : raw;
  if (!isObj(inner) || inner.v !== 2) return { ok: false, error: 'Das ist keine Fortschritts-Datei.' };
  return { ok: true, store: normalize(inner) };
}

/** Noch nichts geübt, gespielt oder eingestellt verändert. */
export function isEmptyStore(store: Store): boolean {
  return (
    Object.keys(store.variations).length === 0 &&
    Object.keys(store.activity).length === 0 &&
    store.games.length === 0 &&
    Object.keys(store.puzzles.stats).length === 0 &&
    store.rating.overall.games === 0 &&
    Object.keys(store.rating.perOpening).length === 0 &&
    lessonsSize(store) === 0
  );
}

/** Wiederherstellung anbieten: lokal leer, Backend hat einen nicht leeren Stand. */
export function backendRestorable(local: Store, backend: BackendProgress | null | undefined): Store | null {
  if (!backend?.exists || !isEmptyStore(local)) return null;
  const s = normalize(backend.store);
  return isEmptyStore(s) ? null : s;
}

/** „18.12.“ aus einem ISO-Zeitstempel (lokale Zeit). */
export function shortDate(iso: string | undefined): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${d.getDate()}.${d.getMonth() + 1}.`;
}

/** Soll gespiegelt werden? Nie einen leeren Stand über einen vorhandenen schreiben. */
export const shouldMirror = (store: Store): boolean => !isEmptyStore(store);

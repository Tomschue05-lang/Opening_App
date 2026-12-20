// Fortschritt im Browser (localStorage, Schlüssel opening-trainer-v2). Später ggf. über das Backend pro Nutzer.
// Die Rechenlogik steht in progress-core.ts; hier liegt nur der $state.
import { backendRestorable, shouldMirror, type BackendProgress } from './backup';
import { logMaiaGame, logRun } from './activity-core';
import type { ChesscomGame } from './chesscom-api';
import { bookPartienWeak } from './partien-weak';
import { applyGame, type RatingInput } from './rating';
import { KEY_V2, isNeverPlayed, defaultStore, loadStore, isStale, latestPlayed, recordRun, relDay, starsIn, type Run, type Store } from './progress-core';

function load(): Store {
  try {
    return loadStore(localStorage);
  } catch {
    return defaultStore();
  }
}

export const progress = $state<Store>(load());

export function save() {
  try {
    localStorage.setItem(KEY_V2, JSON.stringify(progress));
  } catch {
    /* privater Modus o. ä. */
  }
  scheduleMirror();
}

// --- Spiegel im Backend (I10): gedrosselt nach der letzten Änderung und beim Schließen ---
const MIRROR_MS = 3000;
let mirrorTimer: ReturnType<typeof setTimeout> | undefined;
let mirrorDirty = false;

function putMirror(keepalive = false) {
  mirrorDirty = false;
  if (!shouldMirror(progress)) return;
  fetch('/api/progress', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(progress), keepalive }).catch(() => {
    /* Backend nicht erreichbar: der nächste Speichervorgang versucht es erneut */
  });
}

function scheduleMirror() {
  mirrorDirty = true;
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(() => putMirror(), MIRROR_MS);
}

if (typeof window !== 'undefined') {
  // keepalive-Anfragen sind auf 64 KB begrenzt; ist der Stand größer, greift der Timer vorher
  addEventListener('pagehide', () => mirrorDirty && putMirror(true));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && mirrorDirty && putMirror(true));
}

/** Den ganzen Stand ersetzen (Import, Wiederherstellung) und speichern. */
export function replaceProgress(next: Store) {
  Object.assign(progress, next);
  save();
}

/** Backend-Stand holen; nur wenn lokal nichts ist und das Backend etwas hat, kommt ein Stand zurück. */
export async function fetchRestorable(): Promise<{ store: Store; savedAt?: string } | null> {
  try {
    const r = await fetch('/api/progress');
    if (!r.ok) return null;
    const b = (await r.json()) as BackendProgress;
    const store = backendRestorable(progress, b);
    return store ? { store, savedAt: b.savedAt } : null;
  } catch {
    return null;
  }
}

export function record(opening: string, variation: string, run: Run) {
  recordRun(progress, `${opening}/${variation}`, run);
  logRun(progress.activity, run);
  save();
}

export const starsOf = (opening: string, variation: string) => starsIn(progress, opening, variation);

/** „Zuletzt geübt“ für eine Variation (`opening/variation`) oder ein ganzes Opening (`opening/`, jüngster Wert); ohne Präfix über alles. */
export function lastSeen(prefix: string) {
  const iso = prefix.endsWith('/') || !prefix ? latestPlayed(progress, prefix) : progress.variations[prefix]?.lastPlayed;
  return { text: relDay(iso), stale: isStale(iso), never: !iso };
}

/** Zielpfad für eine Variation: nie geübt, dann zuerst Ansehen. */
export const variationPath = (opening: string, variation: string) => `/o/${opening}/v/${variation}${isNeverPlayed(progress, opening, variation) ? '/ansehen' : ''}`;
/** Eine Partie gegen Maia werten und speichern (Gesamt- und Opening-Elo, GameRecord). */
export function recordGame(input: RatingInput) {
  const res = applyGame(progress, input, new Date());
  logMaiaGame(progress.activity);
  save();
  return res;
}

/** Abweichungen aus echten Partien als Schwachstellen buchen (I5); gibt die Zahl neu gebuchter Partien zurück. */
export function bookPartien(games: ChesscomGame[], known: (opening: string, variation: string) => boolean): number {
  const n = bookPartienWeak(progress, games, known);
  if (n) save();
  return n;
}

// chess.com-Partien des gespeicherten Kontos (Insights, Abschnitt „Repertoire“; I5, I18). Der Stand liegt im Modul,
// damit Laden und Stockfish-Lauf beim Tab- oder Seitenwechsel weiterlaufen und nichts doppelt startet.
import { ApiError, toApiError } from './api';
import { chesscomApi, type ChesscomGame, type StoredAnalysis } from './chesscom-api';
import { insightsApi } from './insights-api';
import { pollSync, syncErrorText } from './insights-games';
import { analyzeGames, clearAccuracies, getAccuracy, importAccuracies, unsavedAccuracies, type AccuracyResult } from './partien-accuracy';
import { partienCache } from './partien-cache';
import { syncDue, wider } from './partien-core';

class Partien {
  user = $state('');
  games = $state.raw<ChesscomGame[]>([]); // nur ersetzt, nie verändert
  /** mindestens ein Ladeversuch für `user` ist durch */
  loaded = $state(false);
  loading = $state(false);
  syncMsg = $state('');
  error = $state('');
  /** zählt hoch, wenn neue Genauigkeiten da sind (die Ergebnisse selbst liegen nicht im $state) */
  accTick = $state(0);
}
export const partien = new Partien();
/** „Partien laden“ (Lichess, PGN, chess.com) wird im Konto-Menü geöffnet und auf Insights gezeigt. */
export const importBox = $state({ open: false });

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

// ── Zeitstempel und geladene Monate (ein Objekt im localStorage; chess.com-Namen enthalten keinen „:“)
const SYNC_KEY = 'opening-trainer-chesscom-sync';
function marks(): Record<string, unknown> {
  try {
    return JSON.parse(localStorage.getItem(SYNC_KEY) ?? '{}');
  } catch {
    return {};
  }
}
const mark = (key: string) => {
  const v = marks()[key.toLowerCase()];
  return typeof v === 'number' ? v : undefined;
};
function setMarks(values: Record<string, number>) {
  try {
    const all = marks();
    for (const [k, v] of Object.entries(values)) all[k.toLowerCase()] = v;
    localStorage.setItem(SYNC_KEY, JSON.stringify(all));
  } catch {
    /* ohne Zeitstempel wird beim nächsten Laden eben wieder abgeglichen */
  }
}

// ── Laden: gespeicherter Stand sofort, dann Abgleich mit chess.com (höchstens alle 10 Minuten)
let loadCtl = new AbortController();
let chain: Promise<boolean> = Promise.resolve(false);

function reset(user: string) {
  loadCtl.abort();
  loadCtl = new AbortController();
  chain = Promise.resolve(false);
  cancelAnalysis();
  partien.user = user;
  partien.games = [];
  partien.loaded = false;
  partien.loading = false;
  partien.syncMsg = '';
  partien.error = '';
}

/** Gespeicherten Stand aus dem Browser sofort zeigen (I18). */
async function showCached(user: string, signal: AbortSignal) {
  if (partien.games.length) return;
  const g = await partienCache.get<ChesscomGame[]>(user, 'games');
  if (signal.aborted) return;
  if (g) partien.games = g.data;
  const a = await partienCache.get<StoredAnalysis>(user, 'analysis');
  if (a && !signal.aborted) {
    importAccuracies(a.data.results);
    partien.accTick++;
  }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Abruf starten (läuft schon: mitverfolgen) und bis zum Ende verfolgen. Ergebnis: Fehlertext, '' bei Erfolg, null bei Abbruch. */
async function fetchMonths(user: string, months: number, signal: AbortSignal): Promise<string | null> {
  try {
    try {
      await insightsApi.chesscomSync(user, months);
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 409)) throw err; // läuft schon (z. B. anderer Tab)
    }
    const out = await pollSync(
      () => insightsApi.chesscomStatus(user),
      (s) => {
        const total = s.months_total;
        if (!signal.aborted)
          partien.syncMsg = s.state === 'running' && total ? `Monat ${Math.min(s.months_done ?? 0, total)} von ${total}` : '';
      },
      { sleep, stop: () => signal.aborted },
    );
    if (!out) return null;
    if (out.kind === 'error') return out.message;
    const before = mark(`m:${user}`);
    setMarks({ [user]: Date.now(), [`m:${user}`]: wider(months, before) ? months : before! });
    return '';
  } catch (err) {
    if (signal.aborted) return null;
    return err instanceof ApiError ? syncErrorText(err.status) : toApiError(err).message;
  }
}

/**
 * Neue Monate bei chess.com holen und ins Warehouse übernehmen (Job mit Fortschritt „Monat x von y“), dann die Partien
 * aus dem Warehouse übernehmen (bedingt per ETag). true, wenn der Abruf fertig wurde.
 */
async function sync(user: string, months: number, signal: AbortSignal): Promise<boolean> {
  partien.loading = true;
  partien.error = '';
  // Scheitert der Abruf, bleiben die Partien aus dem Zwischenspeicher
  let failed = await fetchMonths(user, months, signal);
  if (failed === null) return false;
  partien.syncMsg = '';
  const ok = failed === '';
  // Alle Monate und Zeitkontrollen; Zeitraum und Zeitkontrolle filtert die Seite selbst
  try {
    const r = await partienCache.refresh(user, 'games', (etag) => chesscomApi.allGames(user, etag));
    if (signal.aborted) return false;
    if (r.changed || !partien.games.length) partien.games = r.data;
  } catch (err) {
    if (signal.aborted) return false;
    failed ||= toApiError(err).message;
  }
  if (failed) partien.error = failed;
  return ok;
}

async function run(user: string, months: number, force: boolean, signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return false;
  let synced = false;
  try {
    await showCached(user, signal);
    if (signal.aborted) return false;
    if (force || !partien.games.length || syncDue(mark(user)) || wider(months, mark(`m:${user}`)))
      synced = await sync(user, months, signal);
  } catch (err) {
    if (!signal.aborted) partien.error = toApiError(err).message;
  } finally {
    if (!signal.aborted) {
      partien.loading = false;
      partien.syncMsg = '';
      partien.loaded = true;
    }
  }
  return synced && !signal.aborted;
}

/**
 * Partien laden; Aufrufe laufen nacheinander. `force`: abgleichen, egal wann zuletzt. Fehler stehen in `partien.error`.
 * Ergebnis: true, wenn ein Abgleich mit chess.com fertig wurde (die Partien im Warehouse können sich geändert haben).
 */
export function loadGames(user: string, months: number, force = false): Promise<boolean> {
  if (!same(user, partien.user)) reset(user);
  const { signal } = loadCtl;
  chain = chain.then(() => run(user, months, force, signal));
  return chain;
}

/** Name entfernt oder gewechselt: Lauf abbrechen und den Zwischenspeicher im Browser leeren. Das Backend behält alles. */
export function forgetPartien(user: string) {
  if (same(user, partien.user)) reset('');
  clearAccuracies();
  void partienCache.clear(user);
}

// ── Genauigkeit im Opening mit Stockfish (Ergebnisse bleiben über die analysis-API gespeichert, I1)
let accCtl: AbortController | undefined;
let accKey = '';

function cancelAnalysis() {
  accCtl?.abort();
  accKey = '';
}

/** Im Backend gespeicherte Ergebnisse holen (bedingt per ETag) und lokal gerechnete, die dort fehlen, nachreichen (I1). */
async function loadStored(user: string, ids: string[]) {
  try {
    const st = await partienCache.refresh(user, 'analysis', (etag) => chesscomApi.analysisIf(user, etag));
    if (st.changed) importAccuracies(st.data.results);
    const up = unsavedAccuracies(new Set(Object.keys(st.data.results)), ids);
    if (up.length) await chesscomApi.saveAnalysis(user, up);
  } catch {
    /* Backend ohne Speicher: dann nur im Browser */
  }
  partien.accTick++;
}

/** Die noch nicht analysierten dieser Partien im Browser rechnen. Läuft derselbe Auftrag schon, passiert nichts. */
export async function analysePartien(user: string, todo: ChesscomGame[]): Promise<void> {
  const key = `${user}|${todo.map((g) => g.id).join()}`;
  if (key === accKey) return;
  cancelAnalysis();
  accKey = key;
  const ctl = (accCtl = new AbortController());
  await loadStored(
    user,
    todo.map((g) => g.id),
  );
  if (ctl.signal.aborted) return;
  // Nur der Rest wird im Browser gerechnet; schon gespeicherte zählen sofort als fertig
  const rest = todo.filter((g) => !getAccuracy(g.id));
  partien.accTick++;
  const pending: AccuracyResult[] = [];
  const flush = () => {
    if (pending.length) chesscomApi.saveAnalysis(user, pending.splice(0)).catch(() => {});
  };
  try {
    await analyzeGames(
      rest.map((g) => ({ id: g.id, moves: g.moves, side: g.side, theoryEnd: g.theory_end })),
      () => {
        if (!ctl.signal.aborted) partien.accTick++;
      },
      ctl.signal,
      (r) => {
        pending.push(r);
        if (pending.length >= 10) flush();
      },
    );
  } finally {
    flush();
    if (accCtl === ctl) accKey = '';
  }
}

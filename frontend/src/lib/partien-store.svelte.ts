// chess.com-Partien des gespeicherten Kontos (Insights, Abschnitt „Repertoire“; I5, I18). Der Stand liegt im Modul,
// damit Laden und Stockfish-Lauf beim Tab- oder Seitenwechsel weiterlaufen und nichts doppelt startet.
import { toApiError } from './api';
import { ALL_CLASSES, chesscomApi, type ChesscomGame, type StoredAnalysis } from './chesscom-api';
import { insightsApi } from './insights-api';
import { pollSync } from './insights-games';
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
  acc = $state({ done: 0, total: 0 });
  accRunning = $state(false);
  /** zählt hoch, wenn neue Genauigkeiten da sind (die Ergebnisse selbst liegen nicht im $state) */
  accTick = $state(0);
}
export const partien = new Partien();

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
let chain: Promise<void> = Promise.resolve();

function reset(user: string) {
  loadCtl.abort();
  loadCtl = new AbortController();
  chain = Promise.resolve();
  cancelAnalysis();
  partien.user = user;
  partien.games = [];
  partien.loaded = false;
  partien.loading = false;
  partien.syncMsg = '';
  partien.error = '';
  partien.acc = { done: 0, total: 0 };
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

/** Fehlende Monate bei chess.com holen und die Partien aus dem Backend übernehmen (bedingt per ETag). */
async function sync(user: string, months: number, signal: AbortSignal) {
  partien.loading = true;
  partien.error = '';
  let syncError: unknown;
  // Scheitert chess.com, bleiben die Partien aus dem Zwischenspeicher
  try {
    await chesscomApi.sync(user, { months, timeClasses: ALL_CLASSES }, (p) => (partien.syncMsg = p.finished ? '' : `Monat ${p.done} von ${p.total}`), signal);
    const before = mark(`m:${user}`);
    setMarks({ [user]: Date.now(), [`m:${user}`]: wider(months, before) ? months : before! });
  } catch (err) {
    if (signal.aborted) return;
    syncError = err;
  }
  partien.syncMsg = '';
  // Alle Monate und Zeitkontrollen; Zeitraum und Zeitkontrolle filtert die Seite selbst
  const r = await partienCache.refresh(user, 'games', (etag) => chesscomApi.allGames(user, etag));
  if (signal.aborted) return;
  if (r.changed || !partien.games.length) partien.games = r.data;
  if (syncError) partien.error = toApiError(syncError).message;
}

async function run(user: string, months: number, force: boolean, signal: AbortSignal) {
  if (signal.aborted) return;
  try {
    await showCached(user, signal);
    if (signal.aborted) return;
    if (force || !partien.games.length || syncDue(mark(user)) || wider(months, mark(`m:${user}`))) await sync(user, months, signal);
  } catch (err) {
    if (!signal.aborted) partien.error = toApiError(err).message;
  } finally {
    if (!signal.aborted) {
      partien.loading = false;
      partien.syncMsg = '';
      partien.loaded = true;
    }
  }
}

/** Partien laden; Aufrufe laufen nacheinander. `force`: abgleichen, egal wann zuletzt. Fehler stehen in `partien.error`. */
export function loadGames(user: string, months: number, force = false): Promise<void> {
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

export function cancelAnalysis() {
  accCtl?.abort();
  accKey = '';
  partien.accRunning = false;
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
  partien.acc = { done: 0, total: 0 };
  await loadStored(user, todo.map((g) => g.id));
  if (ctl.signal.aborted) return;
  // Nur der Rest wird im Browser gerechnet; schon gespeicherte zählen sofort als fertig
  const rest = todo.filter((g) => !getAccuracy(g.id));
  const before = todo.length - rest.length;
  partien.acc = { done: before, total: todo.length };
  partien.accTick++;
  const pending: AccuracyResult[] = [];
  const flush = () => {
    if (pending.length) chesscomApi.saveAnalysis(user, pending.splice(0)).catch(() => {});
  };
  partien.accRunning = true;
  try {
    await analyzeGames(
      rest.map((g) => ({ id: g.id, moves: g.moves, side: g.side, theoryEnd: g.theory_end })),
      (done) => {
        if (ctl.signal.aborted) return;
        partien.acc = { done: before + done, total: todo.length };
        partien.accTick++;
      },
      ctl.signal,
      (r) => {
        pending.push(r);
        if (pending.length >= 10) flush();
      },
    );
  } finally {
    flush();
    if (accCtl === ctl) {
      accKey = '';
      partien.accRunning = false;
    }
  }
}

// ── Warehouse (Zahlen der anderen Insights-Abschnitte)
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Neue Partien ins Warehouse holen, still und höchstens alle 10 Minuten. true, wenn ein Abruf fertig wurde. */
export async function syncWarehouse(user: string, stop: () => boolean): Promise<boolean> {
  const key = `wh:${user}`;
  if (!syncDue(mark(key))) return false;
  setMarks({ [key]: Date.now() });
  try {
    await insightsApi.chesscomSync(user);
    const out = await pollSync(() => insightsApi.chesscomStatus(user), () => {}, { sleep, stop });
    return out?.kind === 'done';
  } catch {
    return false; // offline, läuft schon o. ä.: die Seite zeigt weiter den vorhandenen Stand
  }
}

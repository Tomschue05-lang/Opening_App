// Genauigkeit vieler Partien nacheinander mit Stockfish berechnen.
// Eigene Engine-Instanz (eigener Worker), damit die Trainingsseite nicht gestört wird.
// Dauerhaft gespeichert wird im Backend (analysis.json, I1); der localStorage ist nur Zwischenspeicher.

import { Chess } from 'chess.js';
import { Engine, type Score } from './engine';
import { ACCURACY_VERSION, accuracyFromEvals, cpFromScore, neededPlies, openingPlies } from './accuracy';
import { cleanAll, countAnalyzed, isCurrent, mergeStored, missingRemote, type AccuracyResult } from './accuracy-store';

export type { AccuracyResult } from './accuracy-store';

export interface AccuracyInput {
  id: string;
  moves: string[]; // SAN
  side: 'w' | 'b';
  theoryEnd: number | null;
}

/** Gemessen: Tiefe 12 braucht im Schnitt etwa 55 ms je Stellung (Tiefe 14: etwa 190 ms). */
export const ACCURACY_DEPTH = 12;
const KEY = 'opening-trainer-accuracy-v1';

let store: Record<string, AccuracyResult> | null = null;
let eng: Engine | null = null;

function load(): Record<string, AccuracyResult> {
  if (store) return store;
  try {
    store = cleanAll(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    store = {};
  }
  return store!;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(load()));
  } catch {
    /* Speicher voll: Ergebnisse bleiben für diese Sitzung im Arbeitsspeicher (und im Backend) */
  }
}

export function getAccuracy(id: string): AccuracyResult | undefined {
  const r = load()[id];
  return isCurrent(r) ? r : undefined;
}

/** Ergebnisse vom Backend übernehmen; gibt die Zahl der neu übernommenen zurück. */
export function importAccuracies(remote: Record<string, unknown>): number {
  const n = mergeStored(load(), cleanAll(remote));
  if (n) save();
  return n;
}

/** Lokal gerechnete Ergebnisse, die das Backend noch nicht hat (z. B. aus der Zeit vor I1). */
export const unsavedAccuracies = (remoteIds: Set<string>, ids: string[]) => missingRemote(load(), remoteIds, ids);

export const analyzedCount = (ids: string[]) => countAnalyzed(load(), ids);

export function clearAccuracyCache() {
  store = {};
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* egal */
  }
}

function evalFen(fen: string): Promise<number> {
  return new Promise((resolve, reject) => {
    eng ??= new Engine();
    const e = eng;
    const off = e.onStatus(() => {
      if (e.failed) {
        off();
        reject(new Error('Engine nicht verfügbar'));
      }
    });
    e.analyse(fen, { depth: ACCURACY_DEPTH, movetime: 5000, fresh: true }, (a) => {
      if (!a.done) return;
      off();
      const s: Score | undefined = a.lines[0]?.score;
      if (!s) {
        // Kein legaler Zug: Matt oder Patt
        const c = new Chess(fen);
        resolve(c.isCheckmate() ? (c.turn() === 'w' ? -10000 : 10000) : 0);
      } else resolve(cpFromScore(s));
    });
  });
}

async function analyseGame(g: AccuracyInput, signal?: AbortSignal): Promise<AccuracyResult> {
  const plies = openingPlies(g.moves, g.side, g.theoryEnd);
  const chess = new Chess();
  const fens: string[] = [chess.fen()];
  const sans: string[] = [];
  const last = plies.length ? plies[plies.length - 1] + 1 : 0; // Stellung nach dem letzten eigenen Zug
  for (let i = 0; i < last && i < g.moves.length; i++) {
    sans.push(chess.move(g.moves[i]).san);
    fens.push(chess.fen());
  }
  const cp = new Map<number, number>(); // Bewertung aus Sicht von Weiß
  for (const i of neededPlies(plies)) {
    if (signal?.aborted) throw new DOMException('abgebrochen', 'AbortError');
    cp.set(i, await evalFen(fens[i]));
  }
  const r = accuracyFromEvals(sans, g.side, plies, (i) => cp.get(i)!);
  return { id: g.id, ...r, v: ACCURACY_VERSION };
}

/**
 * Partien nacheinander analysieren; schon berechnete werden übersprungen. Abbruch per signal.
 * onResult bekommt jedes neue Ergebnis (zum Speichern im Backend).
 */
export async function analyzeGames(
  games: AccuracyInput[],
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal,
  onResult?: (r: AccuracyResult) => void,
): Promise<void> {
  const total = games.length;
  let done = 0;
  onProgress(done, total);
  for (const g of games) {
    if (signal?.aborted) break;
    if (!getAccuracy(g.id)) {
      try {
        const r = await analyseGame(g, signal);
        load()[g.id] = r;
        save();
        onResult?.(r);
      } catch (e) {
        if ((e as Error).name === 'AbortError') break;
        // ungültige Partie (z. B. unlegaler Zug) überspringen
      }
    }
    done++;
    onProgress(done, total);
  }
  eng?.stop();
}

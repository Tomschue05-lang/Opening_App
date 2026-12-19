// Genauigkeit vieler Partien nacheinander mit Stockfish berechnen und dauerhaft speichern.
// Eigene Engine-Instanz (eigener Worker), damit die Trainingsseite nicht gestört wird.

import { Chess } from 'chess.js';
import { Engine, type Score } from './engine';
import { cpFromScore, gameAccuracy, moveAccuracy, openingPlies, winPercent } from './accuracy';

export interface AccuracyInput {
  id: string;
  moves: string[]; // SAN
  side: 'w' | 'b';
  theoryEnd: number | null;
}

export interface AccuracyResult {
  id: string;
  accuracy: number;
  perMove: { ply: number; san: string; acc: number }[];
}

/** Gemessen: Tiefe 12 braucht im Schnitt etwa 55 ms je Stellung (Tiefe 14: etwa 190 ms). */
export const ACCURACY_DEPTH = 12;
const KEY = 'opening-trainer-accuracy-v1';

let store: Record<string, AccuracyResult> | null = null;
let eng: Engine | null = null;

function load(): Record<string, AccuracyResult> {
  if (store) return store;
  try {
    store = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    store = {};
  }
  return store!;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(load()));
  } catch {
    /* Speicher voll: Ergebnisse bleiben für diese Sitzung im Arbeitsspeicher */
  }
}

export function getAccuracy(id: string): AccuracyResult | undefined {
  return load()[id];
}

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
    e.analyse(fen, { depth: ACCURACY_DEPTH, movetime: 5000 }, (a) => {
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
  const needed = new Set<number>();
  for (const p of plies) {
    needed.add(p);
    needed.add(p + 1);
  }
  const cp = new Map<number, number>(); // Bewertung aus Sicht von Weiß
  for (const i of [...needed].sort((a, b) => a - b)) {
    if (signal?.aborted) throw new DOMException('abgebrochen', 'AbortError');
    cp.set(i, await evalFen(fens[i]));
  }
  const sign = g.side === 'w' ? 1 : -1;
  const perMove = plies.map((p) => ({
    ply: p,
    san: sans[p],
    acc: moveAccuracy(winPercent(sign * cp.get(p)!), winPercent(sign * cp.get(p + 1)!)),
  }));
  return { id: g.id, accuracy: gameAccuracy(perMove.map((m) => m.acc)), perMove };
}

/** Partien nacheinander analysieren; schon berechnete werden übersprungen. Abbruch per signal. */
export async function analyzeGames(
  games: AccuracyInput[],
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const total = games.length;
  let done = 0;
  onProgress(done, total);
  for (const g of games) {
    if (signal?.aborted) break;
    if (!getAccuracy(g.id)) {
      try {
        load()[g.id] = await analyseGame(g, signal);
        save();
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

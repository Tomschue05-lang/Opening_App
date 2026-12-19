// Reine Logik der Startseite: „Heute“-Bereich, Kachel-Status, Stellung für das Mini-Brett.
import { dueVariations, isStale, latestPlayed, relDay, type Store } from './progress-core';
import { hasRating, trend } from './rating-view';
import { START_RATING } from './progress-core';

export interface Resume {
  opening: string;
  variation: string;
  lastPlayed: string;
}

/** Zuletzt gespielte Variation (jüngster `lastPlayed`), ohne Treffer `undefined`. */
export function lastPlayedVariation(store: Pick<Store, 'variations'>): Resume | undefined {
  let best: Resume | undefined;
  for (const [k, r] of Object.entries(store.variations)) {
    const i = k.indexOf('/');
    if (i < 1 || !r.lastPlayed || (best && r.lastPlayed <= best.lastPlayed)) continue;
    best = { opening: k.slice(0, i), variation: k.slice(i + 1), lastPlayed: r.lastPlayed };
  }
  return best;
}

export interface Today {
  /** Anzahl fälliger Linien */
  due: number;
  /** in wie vielen Openings */
  dueOpenings: number;
  resume?: Resume;
  /** Opening-Elo samt Trend (letzte 10 Partien); nur wenn schon Partien gewertet sind */
  elo?: { rating: number; trend: number; games: number };
  /** Gibt es überhaupt etwas Persönliches zu zeigen? Sonst steht oben ein ruhiger Satz. */
  empty: boolean;
}

export function todaySummary(store: Store, now: Date = new Date()): Today {
  const keys = dueVariations(store, now);
  const resume = lastPlayedVariation(store);
  const o = store.rating?.overall;
  const elo = hasRating(store) && o ? { rating: o.rating ?? START_RATING, trend: trend(o.history), games: o.games ?? 0 } : undefined;
  return { due: keys.length, dueOpenings: new Set(keys.map((k) => k.split('/')[0])).size, resume, elo, empty: !keys.length && !resume && !elo };
}

export type TileKind = 'new' | 'started';

export interface TileStatus {
  kind: TileKind;
  total: number;
  solved: number;
  perfect: number;
  /** „4 / 11 perfekt“ bzw. „4 / 11 gelöst“; bei neuen Openings „Noch nicht begonnen“ */
  label: string;
  /** „zuletzt vor 3 Tagen“, „auffrischen“ oder leer, solange nie geübt */
  seen: string;
  stale: boolean;
  /** Anteil gelöster Variationen in Prozent (0 bei neuen) */
  pct: number;
  due: number;
}

/** Status einer Kachel; `id` ist die Opening-ID, `total` die Zahl der Variationen. */
export function tileStatus(store: Store, id: string, total: number, now: Date = new Date()): TileStatus {
  const prefix = id + '/';
  const recs = Object.entries(store.variations).filter(([k]) => k.startsWith(prefix));
  const solved = Math.min(total, recs.filter(([, r]) => r.stars > 0).length);
  const perfect = Math.min(total, recs.filter(([, r]) => !!r.perfect).length);
  const started = recs.some(([, r]) => r.stars > 0 || r.plays > 0 || !!r.lastPlayed);
  const iso = latestPlayed(store, prefix);
  const due = dueVariations(store, now).filter((k) => k.startsWith(prefix)).length;
  if (!started) return { kind: 'new', total, solved: 0, perfect: 0, label: 'Noch nicht begonnen', seen: '', stale: false, pct: 0, due };
  const label = perfect > 0 ? `${perfect} / ${total} perfekt` : `${solved} / ${total} gelöst`;
  const stale = isStale(iso, now);
  return { kind: 'started', total, solved, perfect, label, seen: iso ? (stale ? 'auffrischen' : `zuletzt ${relDay(iso, now)}`) : '', stale, pct: total ? Math.round((100 * solved) / total) : 0, due };
}

export interface MiniPiece {
  /** 0 = a-Linie, 0 = oberste Reihe (Rang 8) */
  file: number;
  row: number;
  color: 'white' | 'black';
  role: 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';
}

const ROLES: Record<string, MiniPiece['role']> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

/** Figuren aus dem Brettteil einer FEN; ungültige Eingaben ergeben eine leere Liste. */
export function fenPieces(fen: string | undefined): MiniPiece[] {
  const rows = (fen ?? '').split(' ')[0].split('/');
  if (rows.length !== 8) return [];
  const out: MiniPiece[] = [];
  rows.forEach((r, row) => {
    let file = 0;
    for (const ch of r) {
      if (/[1-8]/.test(ch)) file += Number(ch);
      else {
        const role = ROLES[ch.toLowerCase()];
        if (role && file < 8) out.push({ file, row, color: ch === ch.toLowerCase() ? 'black' : 'white', role });
        file++;
      }
    }
  });
  return out;
}

/** Prozentposition (links, oben) eines Feldes; aus Sicht von Schwarz ist das Brett gedreht. */
export function pieceSpot(p: Pick<MiniPiece, 'file' | 'row'>, flipped: boolean): { left: number; top: number } {
  const f = flipped ? 7 - p.file : p.file;
  const r = flipped ? 7 - p.row : p.row;
  return { left: f * 12.5, top: r * 12.5 };
}

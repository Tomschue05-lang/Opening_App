// Partie per Kennung laden (L9c): #/analyse/<game_key>. Züge aus /api/insights/game/…, Zugklassen und Taktik-Motive
// aus /api/analysis/game/…/moves (optional: fehlt die Analyse, läuft die Seite wie bei einer Partie aus dem Speicher).
import { apiFetch } from './api';
import type { AnalysisGame, MoveNote } from './analysis-game';

export interface GameDetail {
  game_key: string;
  date: string | null;
  color: 'w' | 'b';
  result: 'win' | 'draw' | 'loss' | null;
  my_rating: number | null;
  opp_rating: number | null;
  time_class: string | null;
  opening: string | null;
  book_exit_move: number | null;
  url: string | null;
  platform: string | null;
  moves: { ply: number; color: 'w' | 'b'; by_me: boolean; san: string; uci: string }[];
}

export interface ClassesResponse {
  moves: { ply: number; class: string | null; best_move: string | null; tactics?: { motif: string; kind: string }[] }[];
}

export const CLASS_LABEL: Record<string, string> = {
  brilliant: 'Brillant',
  critical: 'Kritischer Zug',
  only_move: 'Einziger Zug',
  best: 'Bester Zug',
  good: 'Guter Zug',
  inaccuracy: 'Ungenauigkeit',
  mistake: 'Fehler',
  blunder: 'Patzer',
  missed: 'Chance verpasst',
  book: 'Buchzug',
};

export const MOTIF_LABEL: Record<string, string> = {
  fork: 'Gabel',
  pin: 'Fesselung',
  skewer: 'Spieß',
  discovered: 'Abzug',
  double_check: 'Doppelschach',
  back_rank: 'Grundreihe',
  mate: 'Matt',
  overload: 'Überlastung',
  hanging: 'Hängende Figur',
  exchange_order: 'Abtauschreihenfolge',
  greek_gift: 'Läuferopfer h7/h2',
};

const KIND_PREFIX: Record<string, string> = { missed: 'Verpasst', allowed: 'Zugelassen' };

/** „Verpasst: Gabel“ – knapp, höchstens zwei Motive je Zug. */
export function tacticText(t: { motif: string; kind: string }[] | undefined): string {
  if (!t?.length) return '';
  const by = new Map<string, string[]>();
  for (const x of t) {
    const k = KIND_PREFIX[x.kind];
    if (!k) continue;
    const l = MOTIF_LABEL[x.motif] ?? x.motif;
    by.set(k, [...(by.get(k) ?? []), l]);
  }
  return [...by].map(([k, ls]) => `${k}: ${[...new Set(ls)].slice(0, 2).join(', ')}`).join(' · ');
}

/** Detail + optionale Klassen zu einer AnalysisGame. `notes[i]` gehört zum Zug i (0-basiert, wie `ply`). */
export function toAnalysisGame(d: GameDetail, c?: ClassesResponse | null): AnalysisGame {
  const notes: Record<number, MoveNote> = {};
  for (const m of c?.moves ?? []) {
    if (!m.class && !m.tactics?.length) continue;
    notes[m.ply] = { cls: m.class ?? undefined, best: m.best_move ?? undefined, tactic: tacticText(m.tactics) || undefined };
  }
  const res = d.result === 'win' ? 'Sieg' : d.result === 'loss' ? 'Niederlage' : d.result === 'draw' ? 'Remis' : '';
  const title = [d.opening, res, d.date && d.date.split('-').reverse().join('.')].filter(Boolean).join(' · ') || 'Partie';
  return { moves: d.moves.map((m) => m.uci), side: d.color, title, key: d.game_key, notes: Object.keys(notes).length ? notes : undefined };
}

/** Lädt die Partie; 404 u. a. wirft (ApiError aus apiFetch). Fehlen die Klassen, bleibt `notes` leer. */
export async function loadGameByKey(key: string, signal?: AbortSignal): Promise<AnalysisGame> {
  const enc = encodeURIComponent(key).replace(/%3A/gi, ':').replace(/%2F/gi, '/');
  const [d, c] = await Promise.all([
    apiFetch(`/api/insights/game/${enc}`, { signal }).then((r) => r.json() as Promise<GameDetail>),
    apiFetch(`/api/analysis/game/${enc}/moves`, { signal })
      .then((r) => r.json() as Promise<ClassesResponse>)
      .catch(() => null),
  ]);
  return toAnalysisGame(d, c);
}

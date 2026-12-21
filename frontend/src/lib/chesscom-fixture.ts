// Beispieldaten im angenommenen Format von chesscom-api.ts, für Tests und Screenshots ohne Backend.
import type { ChesscomGame, GameResult, LeftRepertoire, TimeClass } from './chesscom-api';

interface Spec {
  side: 'w' | 'b';
  open: { id?: string; name: string; in_repertoire: boolean };
  n: number;
  results: GameResult[];
  theory: number;
  left?: LeftRepertoire;
  leftEvery?: number;
}

const specs: Spec[] = [
  {
    side: 'b',
    open: { id: 'sicilian', name: 'Sizilianisch', in_repertoire: true },
    n: 14,
    results: ['win', 'loss', 'win', 'draw', 'loss', 'win', 'win'],
    theory: 14,
    left: { ply: 9, played: 'a6', expected: 'Sc6', by: 'me', variation: 'n1' },
    leftEvery: 3,
  },
  {
    side: 'w',
    open: { id: 'italian', name: 'Italian Game', in_repertoire: true },
    n: 12,
    results: ['win', 'win', 'loss', 'win', 'draw', 'win'],
    theory: 12,
    left: { ply: 8, played: 'Sbd7', expected: 'Sf6', by: 'opponent', variation: 'g1' },
    leftEvery: 2,
  },
  {
    side: 'b',
    open: { id: 'pirc', name: 'Pirc Defense', in_repertoire: true },
    n: 9,
    results: ['loss', 'loss', 'win', 'draw', 'loss'],
    theory: 10,
    left: { ply: 12, played: 'Le3', expected: 'Lg5', by: 'opponent', variation: 'a1' },
    leftEvery: 2,
  },
  {
    side: 'w',
    open: { id: 'queens-gambit', name: "Queen's Gambit", in_repertoire: true },
    n: 7,
    results: ['win', 'draw', 'win', 'loss'],
    theory: 11,
    left: { ply: 7, played: 'Lg5', expected: 'Sc3', by: 'me', variation: 'a1' },
    leftEvery: 3,
  },
  { side: 'w', open: { name: 'Londoner System', in_repertoire: false }, n: 8, results: ['win', 'loss', 'win', 'win', 'draw'], theory: 8 },
  { side: 'b', open: { name: 'Skandinavisch', in_repertoire: false }, n: 5, results: ['loss', 'win', 'loss'], theory: 6 },
  { side: 'b', open: { id: 'french', name: 'Französisch', in_repertoire: true }, n: 6, results: ['win', 'draw', 'loss', 'win'], theory: 9 },
  { side: 'w', open: { name: 'Réti-Eröffnung', in_repertoire: false }, n: 1, results: ['draw'], theory: 4 },
];

const classes: TimeClass[] = ['blitz', 'rapid', 'blitz', 'bullet'];
const names = ['Nordlicht', 'Springer77', 'Matt_Fix', 'e4e5', 'LaeuferLuis', 'dame_dame', 'Tempo42', 'Rochade'];
const sans = ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5', 'Nb3', 'Be6', 'f3', 'Be7'];

/** Deterministisch erzeugte Partien der letzten ~5 Monate, neueste zuerst. */
export function fixtureGames(now = new Date('2026-12-19T12:00:00Z')): ChesscomGame[] {
  const out: ChesscomGame[] = [];
  let k = 0;
  for (const s of specs) {
    for (let i = 0; i < s.n; i++, k++) {
      const day = (k * 37) % 150;
      const d = new Date(now.getTime() - day * 86400000);
      const leaves = s.left && s.leftEvery && i % s.leftEvery === 0;
      out.push({
        id: `fx${k}`,
        date: d.toISOString().slice(0, 10),
        side: s.side,
        opponent: { name: names[k % names.length], rating: 1180 + ((k * 53) % 420) },
        my_rating: 1300 + ((k * 7) % 60),
        result: s.results[i % s.results.length],
        time_class: classes[k % classes.length],
        moves: sans.slice(0, 10 + (k % 6)),
        url: `https://www.chess.com/game/live/${100000 + k}`,
        accuracies: k % 3 === 0 ? { me: 70 + ((k * 3) % 25), opponent: 65 + ((k * 5) % 25) } : undefined,
        opening: { ...s.open },
        theory_end: Math.max(3, s.theory + ((k % 5) - 2)),
        left_repertoire_at: leaves ? s.left : undefined,
      });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/** Gemessene Genauigkeit im Opening je Partie (für Tests und Screenshots). */
export const fixtureAccuracy = (id: string): number | undefined => {
  const n = Number(id.replace('fx', ''));
  return n % 4 === 3 ? undefined : 62 + ((n * 11) % 36);
};

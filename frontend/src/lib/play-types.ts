// Typen für „Gegen Maia“ (Task D4). D5 (Wertung) hängt sich über `onGameEnd` in PlayPage.svelte an.

/** Eine beendete, zu wertende Partie (nicht bei „Aufgeben“). */
export interface FinishedGame {
  /** ISO-Zeitpunkt (UTC); die Anzeige rechnet auf den lokalen Tag um */
  date: string;
  /** Seite des Lernenden */
  side: 'w' | 'b';
  /** Elo des Gegners (Regler) */
  eloOpp: number;
  /** Alle Züge als SAN ab der Grundstellung */
  moves: string[];
  /** Index (0-basiert) des Halbzugs, nach dem die Stellung in keiner Quelle mehr vorkommt; null = bis zum Ende Buch */
  theoryEnd: number | null;
  /** Wer die Theorie verlassen hat (null, wenn sie nicht verlassen wurde) */
  deviatedBy: 'me' | 'opponent' | null;
  /** Bewertung der Endstellung in Centipawns aus Sicht des Lernenden (bei Matt ±10000, dann gilt `mate`) */
  cpEnd: number;
  /** Matt am Ende: +1 ich setze matt, −1 ich werde matt gesetzt; sonst leer */
  mate?: number;
  /** Eigene Züge bis zum Theorie-Ende (einschließlich des abweichenden Zugs), die Buchzüge waren (Repertoire-Züge eingeschlossen) */
  ownBookMoves: number;
  /** Davon Repertoire-Züge (die Stellung kommt im eigenen Repertoire vor) */
  ownRepertoireMoves: number;
  /** Alle eigenen Züge bis zum Theorie-Ende (einschließlich des abweichenden Zugs); ohne Theorie-Ende alle eigenen Züge */
  ownMovesUntilTheoryEnd: number;
  /** Repertoire-Opening, in dem die meisten eigenen Züge liefen (mindestens 3), sonst leer */
  openingId?: string;
  /** Warum die Partie endete */
  reason: 'theory' | 'mate' | 'draw' | 'limit';
}

/** Antwort von POST /api/book/line */
export interface BookPly {
  in_book: boolean;
  in_repertoire: boolean;
  name: string;
}
export interface BookLine {
  plies: BookPly[];
  theory_end: number | null;
}

/** Antwort von GET /api/maia/status */
export interface MaiaStatus {
  available: boolean;
  reason: string;
  elo_min: number;
  elo_max: number;
  min_ply: number;
  loading: boolean;
  ready: boolean;
}

export interface MaiaMove {
  uci: string | null;
  san: string | null;
  source: 'maia' | 'repertoire' | 'book-needed';
  win_prob: number | null;
}

export const MAX_PLIES = 60;

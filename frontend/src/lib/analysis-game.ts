// Übergabe einer Partie an die Seite „Analyse“ (#/analyse). Die Partie liegt im sessionStorage.
// Von „Gegen Maia“ und Insights (chess.com-Partien im Abschnitt „Repertoire“) benutzt.

import { navigate } from './router.svelte';

export interface AnalysisGame {
  /** Züge als SAN oder UCI */
  moves: string[];
  /** Seite des Lernenden, unten am Brett */
  side: 'w' | 'b';
  title: string;
  /** Halbzug, bei dem die Ansicht startet (Standard: Ende der Partie) */
  startPly?: number;
}

const KEY = 'analysis-game';
export const ANALYSIS_EVENT = 'analysis-game';

export function loadAnalysisGame(): AnalysisGame | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as AnalysisGame;
    return Array.isArray(g.moves) && g.moves.length ? g : null;
  } catch {
    return null;
  }
}

/** Partie ablegen und die Analyse-Seite öffnen. */
export function openAnalysis(game: AnalysisGame) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(game));
  } catch {
    /* Speicher voll oder gesperrt: Seite zeigt dann den Hinweis */
  }
  dispatchEvent(new Event(ANALYSIS_EVENT));
  navigate('/analyse');
}

// Plan-Quiz (C6): Am Ende einer Linie zeichnet man den Plan selbst als Pfeil.
// Die Lösung steht in der Variation als Text mit [%cal …], genau wie die Pfeile der Pläne.

import { parseNotes, type Shape } from './shapes';

export interface Quiz {
  question: string;
  /** Lösungspfeile (nur Pfeile, keine Felder); jeder davon gilt als richtig */
  solution: Shape[];
}

export type QuizResult = 'none' | 'right' | 'wrong';

/** „Frage? [%cal Gg3f5]“ in Frage und Lösungspfeile zerlegen. Ohne Frage oder Pfeil gibt es kein Quiz. */
export function parseQuiz(raw: string | undefined): Quiz | null {
  if (!raw) return null;
  const { text, shapes } = parseNotes(raw);
  const solution = shapes.filter((s) => s.dest);
  return text && solution.length ? { question: text, solution } : null;
}

/** Gleiches Start- und Zielfeld zählt, die Farbe nicht. */
export function sameArrow(a: Shape, b: Shape): boolean {
  return !!a.dest && !!b.dest && a.orig === b.orig && a.dest === b.dest;
}

/** Bewertet den zuletzt gezeichneten Pfeil. Felder und Pfeile ohne Ziel zählen nicht. */
export function checkGuess(drawn: Shape[], solution: Shape[]): QuizResult {
  const last = [...drawn].reverse().find((s) => s.dest);
  if (!last) return 'none';
  return solution.some((s) => sameArrow(last, s)) ? 'right' : 'wrong';
}

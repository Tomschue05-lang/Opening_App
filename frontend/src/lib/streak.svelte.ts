// Streak-Flammen: Zustand und Speicher (eigener localStorage-Schlüssel, getrennt vom Fortschritt).
import { STREAK_KEY, finishLine, parseStreak, visit, wrongMove, type Streak } from './streak-core';

function load(): Streak {
  try {
    return parseStreak(JSON.parse(localStorage.getItem(STREAK_KEY) ?? 'null'));
  } catch {
    return parseStreak(null);
  }
}

export const streak = $state<{ s: Streak }>({ s: load() });

function set(next: Streak) {
  if (next === streak.s) return;
  streak.s = next;
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  } catch {
    /* privater Modus o. ä. */
  }
}

/** App geöffnet oder wieder sichtbar (läuft die App über Mitternacht, zählt der neue Tag) */
export const streakVisit = () => set(visit(streak.s, new Date()));
export const streakLine = (errors: number, hints: number) => set(finishLine(streak.s, errors, hints));
export const streakWrong = () => set(wrongMove(streak.s));

let watching = false;
/** Einmal beim Start: Besuch zählen und bei Fokus/Sichtbarkeit erneut prüfen */
export function startStreak() {
  streakVisit();
  if (watching) return;
  watching = true;
  const again = () => document.visibilityState === 'visible' && streakVisit();
  document.addEventListener('visibilitychange', again);
  window.addEventListener('focus', again);
}

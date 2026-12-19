// Genauigkeit im Opening für „Meine Partien“: nutzt die Analyse-Warteschlange aus H6 (accuracy-queue.ts).
export { analyzeGames, getAccuracy, type AccuracyInput, type AccuracyResult } from './accuracy-queue';
import { clearAccuracyCache } from './accuracy-queue';

/** „Trennen“ löscht auch die gespeicherten Genauigkeiten. */
export const clearAccuracies = () => clearAccuracyCache();

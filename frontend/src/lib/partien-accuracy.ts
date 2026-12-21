// Genauigkeit im Opening für die chess.com-Partien: nutzt die Analyse-Warteschlange aus H6 (accuracy-queue.ts).
export {
  analyzeGames,
  analyzedCount,
  getAccuracy,
  importAccuracies,
  unsavedAccuracies,
  type AccuracyInput,
  type AccuracyResult,
} from './accuracy-queue';
import { clearAccuracyCache } from './accuracy-queue';

/** Kontowechsel/„Trennen“ löscht die Genauigkeiten im Browser; die im Backend gespeicherten bleiben (I1). */
export const clearAccuracies = () => clearAccuracyCache();

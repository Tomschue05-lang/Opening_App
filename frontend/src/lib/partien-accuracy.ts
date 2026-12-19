// Platzhalter für die Genauigkeitsanalyse (Task H6).
// TODO: wird nach dem Merge mit H6 auf `accuracy-queue.ts` umgestellt (analyzeGames, getAccuracy).

export interface AccuracyInput {
  id: string;
  moves: string[];
  side: 'w' | 'b';
  theoryEnd: number;
}
export interface AccuracyResult {
  id: string;
  accuracy: number;
  perMove: number[];
}

export async function analyzeGames(_games: AccuracyInput[], _onProgress: (done: number, total: number) => void, _signal?: AbortSignal): Promise<void> {}

export function getAccuracy(_id: string): AccuracyResult | undefined {
  return undefined;
}

/** „Trennen“ löscht auch die gespeicherten Genauigkeiten. */
export function clearAccuracies(): void {}

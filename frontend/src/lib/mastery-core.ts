// Meisterung (W3): Eine Variante gilt als gemeistert, sobald sie einmal fehlerfrei im
// Perfektionieren gespielt wurde (`perfect`-Datum). Das Datum wird nie gelöscht, also bleibt
// die Meisterung dauerhaft, auch nach späteren Fehlern. Reine Logik, ohne Svelte-Runes.

type Rec = { perfect?: string } | undefined;
type Vars = Record<string, Rec>;

export const isMastered = (rec: Rec): boolean => !!rec?.perfect;

/** Gemeisterte Varianten eines Openings (Schlüssel `<opening>/…`), höchstens `total`. */
export function masteredCount(vars: Vars, opening: string, total: number): number {
  const prefix = `${opening}/`;
  let n = 0;
  for (const [key, rec] of Object.entries(vars)) {
    if (key.startsWith(prefix) && isMastered(rec)) n++;
  }
  return Math.min(n, total);
}

export const isOpeningMastered = (vars: Vars, opening: string, total: number): boolean =>
  total > 0 && masteredCount(vars, opening, total) >= total;

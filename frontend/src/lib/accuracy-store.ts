// Gespeicherte Genauigkeiten zusammenführen: Ergebnisse vom Backend (dauerhaft, analysis.json) und aus dem
// localStorage (nur Zwischenspeicher). Reine Funktionen, ohne Svelte und ohne Engine.

import { ACCURACY_VERSION, MAX_OPENING_MOVES, type MoveAcc } from './accuracy';

export interface AccuracyResult {
  id: string;
  accuracy: number;
  perMove: MoveAcc[];
  /** Version (Tiefe und Formel), mit der gerechnet wurde */
  v: string;
}

/** Ergebnisse ohne Version stammen aus der Zeit vor I1 (Tiefe 12, Hash nicht geleert): sie werden neu gerechnet. */
export const LEGACY_VERSION = 'sf19lite-d12-f1';

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/** Prüft ein einzelnes Ergebnis (aus localStorage oder Backend) und gibt es bereinigt zurück. */
export function cleanResult(id: string, raw: unknown): AccuracyResult | null {
  if (!raw || typeof raw !== 'object' || !id || id.length > 200) return null;
  const r = raw as Record<string, unknown>;
  if (!num(r.accuracy) || r.accuracy < 0 || r.accuracy > 100) return null;
  if (!Array.isArray(r.perMove) || r.perMove.length > MAX_OPENING_MOVES) return null;
  const perMove: MoveAcc[] = [];
  for (const m of r.perMove as Record<string, unknown>[]) {
    if (!m || !num(m.ply) || !num(m.acc) || typeof m.san !== 'string') return null;
    perMove.push({ ply: m.ply, san: m.san, acc: m.acc });
  }
  const v = typeof r.v === 'string' ? r.v : LEGACY_VERSION;
  return { id, accuracy: r.accuracy, perMove, v };
}

/** Rohdaten (Objekt id -> Ergebnis) lesen; Ungültiges fällt weg. */
export function cleanAll(raw: unknown): Record<string, AccuracyResult> {
  const out: Record<string, AccuracyResult> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, r] of Object.entries(raw as Record<string, unknown>)) {
    const c = cleanResult(id, r);
    if (c) out[id] = c;
  }
  return out;
}

export const isCurrent = (r: AccuracyResult | undefined, version = ACCURACY_VERSION): r is AccuracyResult =>
  !!r && r.v === version;

/**
 * Gespeicherte Ergebnisse vom Backend in den lokalen Bestand übernehmen. Übernommen wird alles mit der
 * aktuellen Version, das lokal fehlt oder lokal veraltet ist. Gibt die Zahl der übernommenen Ergebnisse zurück.
 */
export function mergeStored(
  local: Record<string, AccuracyResult>,
  remote: Record<string, AccuracyResult>,
  version = ACCURACY_VERSION,
): number {
  let n = 0;
  for (const [id, r] of Object.entries(remote)) {
    if (!isCurrent(r, version) || isCurrent(local[id], version)) continue;
    local[id] = r;
    n++;
  }
  return n;
}

/** Lokale Ergebnisse (aktuelle Version) der Partien `ids`, die dem Backend noch fehlen: diese hochladen. */
export function missingRemote(
  local: Record<string, AccuracyResult>,
  remoteIds: Set<string>,
  ids: string[],
  version = ACCURACY_VERSION,
): AccuracyResult[] {
  return ids.filter((id) => !remoteIds.has(id) && isCurrent(local[id], version)).map((id) => local[id]);
}

/** Wie viele der Partien schon ein gültiges Ergebnis haben. */
export function countAnalyzed(local: Record<string, AccuracyResult>, ids: string[], version = ACCURACY_VERSION): number {
  return ids.reduce((n, id) => n + (isCurrent(local[id], version) ? 1 : 0), 0);
}

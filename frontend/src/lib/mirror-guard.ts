// Schutz des Backend-Spiegels (O7): Ein kleinerer lokaler Stand darf einen größeren Backend-Stand nicht ersetzen.
// Reine Funktionen, ohne Netz und ohne $state.
import { lessonsSize, normalize, type Store } from './progress-core';
import type { BackendProgress } from './backup';

/** Maß für den Umfang eines Stands: Variationen mit Fortschritt + Tage mit Aktivität + Partien + Maia-Partien + Openings mit Wertung + Gelerntes in den Lektionen. */
export function storeSize(store: Store): number {
  return (
    Object.keys(store.variations).length +
    Object.keys(store.activity).length +
    store.games.length +
    Object.keys(store.puzzles.stats).length +
    store.rating.overall.games +
    Object.keys(store.rating.perOpening).length +
    lessonsSize(store)
  );
}

export type MirrorDecision =
  | { action: 'mirror' } // Backend leer, nicht erreichbar oder nicht größer: normal spiegeln
  | { action: 'block'; store: Store; savedAt?: string }; // Backend hat mehr: nicht spiegeln, Wiederherstellen anbieten

/** Vor dem ersten PUT einer Sitzung: Spiegeln oder blockieren? Entscheidung: blockiert, sobald das Backend strikt mehr enthält. */
export function decideMirror(local: Store, backend: BackendProgress | null | undefined): MirrorDecision {
  if (!backend?.exists || backend.store == null) return { action: 'mirror' };
  const remote = normalize(backend.store);
  return storeSize(remote) > storeSize(local) ? { action: 'block', store: remote, savedAt: backend.savedAt } : { action: 'mirror' };
}

/**
 * Zustand der Sitzung: `unchecked` (noch nicht gefragt), `allowed` (Spiegeln erlaubt),
 * `blocked` (Backend hat mehr; erst nach Wiederherstellen oder bewusstem Überschreiben wieder erlaubt).
 */
export type GuardState = 'unchecked' | 'allowed' | 'blocked';

export const nextGuardState = (d: MirrorDecision): GuardState => (d.action === 'block' ? 'blocked' : 'allowed');

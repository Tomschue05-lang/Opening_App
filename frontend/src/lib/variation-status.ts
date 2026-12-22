import { orderedLines, type OpeningLike } from './learn-core';
import type { Store, VariationRecord } from './progress-core';

export type VariationStatus = 'new' | 'practiced' | 'perfect';

export const STATUS_LABEL: Record<VariationStatus, string> = {
  new: 'noch nie gespielt',
  practiced: 'geübt',
  perfect: 'gemeistert',
};

/** Lernstand einer Variation in der Liste: gemeistert (einmal fehlerfrei perfektioniert) vor geübt vor neu. */
export function variationStatus(rec: VariationRecord | undefined): VariationStatus {
  if (rec?.perfect) return 'perfect';
  return rec && (rec.plays > 0 || rec.stars > 0) ? 'practiced' : 'new';
}

/** Womit es weitergeht: die erste nie gespielte Linie, sonst die erste noch nicht gemeisterte; leer, wenn alles sitzt. */
export function nextVariation(store: Pick<Store, 'variations'>, opening: OpeningLike): string {
  const ids = orderedLines(opening).map((l) => l.variation);
  const status = (id: string) => variationStatus(store.variations[`${opening.id}/${id}`]);
  return ids.find((id) => status(id) === 'new') ?? ids.find((id) => status(id) !== 'perfect') ?? '';
}

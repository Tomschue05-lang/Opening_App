import { isDue, type VariationRecord } from './progress-core';

export type VariationStatus = 'new' | 'practiced' | 'perfect' | 'due';

export const STATUS_LABEL: Record<VariationStatus, string> = {
  new: 'noch nie gespielt',
  practiced: 'geübt',
  perfect: 'perfekt',
  due: 'fällig',
};

/** Status einer Variation für die Opening-Seite: fällig vor perfekt vor geübt vor neu. */
export function variationStatus(rec: VariationRecord | undefined, now: Date = new Date()): VariationStatus {
  if (!rec) return 'new';
  if (isDue(rec, now)) return 'due';
  if (rec.perfect) return 'perfect';
  if (rec.plays > 0 || rec.stars > 0) return 'practiced';
  return 'new';
}

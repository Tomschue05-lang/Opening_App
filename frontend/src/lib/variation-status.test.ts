import { describe, expect, it } from 'vitest';
import { newRecord } from './progress-core';
import { nextVariation, variationStatus } from './variation-status';

describe('variationStatus', () => {
  it('ohne Eintrag oder ohne Spiel: neu', () => {
    expect(variationStatus(undefined)).toBe('new');
    expect(variationStatus(newRecord())).toBe('new');
  });
  it('gespielt: geübt', () => {
    expect(variationStatus({ ...newRecord(), plays: 2 })).toBe('practiced');
    expect(variationStatus({ ...newRecord(), stars: 1 })).toBe('practiced');
  });
  it('einmal fehlerfrei perfektioniert: gemeistert', () => {
    expect(variationStatus({ ...newRecord(), plays: 3, perfect: '2026-12-10' })).toBe('perfect');
  });
});

describe('nextVariation', () => {
  const opening = {
    id: 'pirc',
    groups: [{ id: 'g1' }, { id: 'g2' }],
    variations: [
      { id: 'c', group: 'g2' },
      { id: 'a', group: 'g1' },
      { id: 'b', group: 'g1' },
    ],
  };
  const played = { ...newRecord(), plays: 1 };
  const perfect = { ...newRecord(), plays: 1, perfect: '2026-12-10' };
  const next = (variations: Record<string, typeof played>) => nextVariation({ variations }, opening);

  it('nimmt die erste nie gespielte Linie in der Reihenfolge der Gruppen', () => {
    expect(next({})).toBe('a');
    expect(next({ 'pirc/a': played, 'pirc/b': perfect })).toBe('c');
  });
  it('sonst die erste, die noch nicht gemeistert ist', () => {
    expect(next({ 'pirc/a': perfect, 'pirc/b': played, 'pirc/c': played })).toBe('b');
    expect(next({ 'pirc/a': perfect, 'pirc/b': perfect, 'pirc/c': perfect })).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { newRecord } from './progress-core';
import { variationStatus } from './variation-status';

const now = new Date(2026, 11, 19);
describe('variationStatus', () => {
  it('ohne Eintrag oder ohne Spiel: neu', () => {
    expect(variationStatus(undefined, now)).toBe('new');
    expect(variationStatus(newRecord(), now)).toBe('new');
  });
  it('gespielt: geübt', () => {
    expect(variationStatus({ ...newRecord(), plays: 2 }, now)).toBe('practiced');
    expect(variationStatus({ ...newRecord(), stars: 1 }, now)).toBe('practiced');
  });
  it('perfekt', () => {
    expect(variationStatus({ ...newRecord(), plays: 3, perfect: '2026-12-10' }, now)).toBe('perfect');
  });
  it('fällig geht vor perfekt und geübt', () => {
    expect(variationStatus({ ...newRecord(), plays: 3, perfect: '2026-12-01', due: '2026-12-19' }, now)).toBe('due');
    expect(variationStatus({ ...newRecord(), plays: 3, due: '2026-12-20' }, now)).toBe('practiced');
  });
});

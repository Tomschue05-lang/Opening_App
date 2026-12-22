import { describe, expect, it } from 'vitest';
import { isMastered, isOpeningMastered, masteredCount } from './mastery-core';

const done = { perfect: '2026-12-21' };

describe('isMastered', () => {
  it('ohne Eintrag oder Datum nicht gemeistert, mit Datum schon', () => {
    expect(isMastered(undefined)).toBe(false);
    expect(isMastered({})).toBe(false);
    expect(isMastered(done)).toBe(true);
  });
  it('ein späterer gescheiterter Lauf ändert nichts (das Datum bleibt)', () => {
    const rec: { perfect?: string; stars?: number } = { ...done };
    rec.stars = 0; // z. B. Fehler im Training: nur andere Felder ändern sich
    expect(isMastered(rec)).toBe(true);
  });
});

describe('masteredCount', () => {
  it('ignoriert fremde Präfixe (`ab/1` zählt nicht für `a`)', () => {
    expect(masteredCount({ 'a/1': done, 'a/2': {}, 'ab/1': done }, 'a', 5)).toBe(1);
  });
  it('ist durch total gedeckelt', () => {
    expect(masteredCount({ 'a/1': done, 'a/2': done, 'a/3': done }, 'a', 2)).toBe(2);
  });
});

describe('isOpeningMastered', () => {
  it('bei total=0 nie', () => {
    expect(isOpeningMastered({}, 'a', 0)).toBe(false);
    expect(isOpeningMastered({ 'a/1': done }, 'a', 0)).toBe(false);
  });
  it('wahr, wenn alle gemeistert; sonst falsch', () => {
    expect(isOpeningMastered({ 'a/1': done, 'a/2': done }, 'a', 2)).toBe(true);
    expect(isOpeningMastered({ 'a/1': done, 'a/2': {} }, 'a', 2)).toBe(false);
  });
});

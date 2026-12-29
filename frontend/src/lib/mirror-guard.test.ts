import { describe, expect, it } from 'vitest';
import { decideMirror, nextGuardState, storeSize } from './mirror-guard';
import { defaultStore, newRecord } from './progress-core';

const withVars = (n: number) => {
  const s = defaultStore();
  for (let i = 0; i < n; i++) s.variations[`o/v${i}`] = { ...newRecord(), stars: 1, plays: 1 };
  return s;
};
const backend = (s: unknown) => ({ exists: true, savedAt: '2026-12-20T10:00:00Z', store: s });

describe('mirror-guard', () => {
  it('storeSize zählt Einträge', () => {
    expect(storeSize(defaultStore())).toBe(0);
    expect(storeSize(withVars(3))).toBe(3);
  });
  it('Gelerntes in den Lektionen zählt mit', () => {
    const s = defaultStore();
    s.lessons.pirc = { parts: [0, 1], lines: ['g1'] };
    expect(storeSize(s)).toBe(3);
    expect(decideMirror(defaultStore(), backend(s)).action).toBe('block');
  });
  it('leerer Browser, volles Backend: blockieren', () => {
    const d = decideMirror(defaultStore(), backend(withVars(5)));
    expect(d.action).toBe('block');
    expect(nextGuardState(d)).toBe('blocked');
  });
  it('lokal kleiner als Backend: blockieren', () => {
    expect(decideMirror(withVars(1), backend(withVars(4))).action).toBe('block');
  });
  it('lokal gleich oder größer: spiegeln', () => {
    expect(decideMirror(withVars(4), backend(withVars(4))).action).toBe('mirror');
    expect(decideMirror(withVars(6), backend(withVars(4))).action).toBe('mirror');
  });
  it('Backend leer, fehlend oder nicht erreichbar: spiegeln', () => {
    expect(decideMirror(withVars(1), { exists: false }).action).toBe('mirror');
    expect(decideMirror(withVars(1), null).action).toBe('mirror');
    expect(decideMirror(defaultStore(), backend(defaultStore())).action).toBe('mirror');
    expect(nextGuardState({ action: 'mirror' })).toBe('allowed');
  });
});

import { describe, expect, it } from 'vitest';
import { learnPerDay, orderedLines, remainingToday } from './learn-core';
import { defaultStore } from './progress-core';

const NOW = new Date(2026, 11, 20, 10, 0);
const opening = {
  id: 'pirc',
  groups: [{ id: 'a' }, { id: 'b' }],
  variations: [
    { id: 'b1', group: 'b' },
    { id: 'a1', group: 'a' },
    { id: 'x1', group: '?' },
    { id: 'a2', group: 'a' },
  ],
};

describe('learn-core', () => {
  it('ordnet Linien nach Gruppen, stabil innerhalb der Gruppe', () => {
    expect(orderedLines(opening).map((l) => l.variation)).toEqual(['a1', 'a2', 'b1', 'x1']);
  });

  it('Standard 3 pro Tag, Einstellung wird begrenzt', () => {
    const s = defaultStore();
    expect(learnPerDay(s)).toBe(3);
    s.settings.learnPerDay = 99;
    expect(learnPerDay(s)).toBe(10);
    s.settings.learnPerDay = 0;
    expect(learnPerDay(s)).toBe(1);
  });

  it('gespeicherter Tageszähler zählt nur am selben Tag', () => {
    const s = defaultStore();
    s.learn = { day: '2026-12-20', n: 2 };
    expect(remainingToday(s, NOW)).toBe(1);
    expect(remainingToday(s, new Date(2026, 11, 21))).toBe(3);
  });
});

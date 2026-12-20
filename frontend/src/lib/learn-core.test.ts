import { describe, expect, it } from 'vitest';
import { advanceStep, buildSession, currentStep, learnOffer, learnPerDay, newCount, noteLearned, orderedLines, pickNew, progressOf, remainingToday } from './learn-core';
import { defaultStore, recordRun, dueVariations, today } from './progress-core';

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
const clean = { stars: 3, errors: 0, hints: 0, mode: 'train' as const, wrongPlies: [] };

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

  it('wählt genau n nie geübte Linien und überspringt geübte', () => {
    const s = defaultStore();
    recordRun(s, 'pirc/a1', clean, NOW);
    const pick = pickNew(s, orderedLines(opening), NOW);
    expect(pick.map((l) => l.variation)).toEqual(['a2', 'b1', 'x1']);
    s.settings.learnPerDay = 2;
    expect(pickNew(s, orderedLines(opening), NOW)).toHaveLength(2);
  });

  it('Tageslimit gilt insgesamt und setzt sich am nächsten Tag zurück', () => {
    const s = defaultStore();
    noteLearned(s, NOW);
    noteLearned(s, NOW);
    expect(remainingToday(s, NOW)).toBe(1);
    expect(pickNew(s, orderedLines(opening), NOW)).toHaveLength(1);
    noteLearned(s, NOW);
    expect(remainingToday(s, NOW)).toBe(0);
    expect(pickNew(s, orderedLines(opening), NOW)).toEqual([]);
    expect(remainingToday(s, new Date(2026, 11, 21))).toBe(3);
  });

  it('Sitzungsplan: Ansehen und Üben je Linie, dann alle einmal als Abschluss', () => {
    const items = orderedLines(opening).slice(0, 3);
    const ses = buildSession(items, () => 0.5);
    expect(ses.steps).toHaveLength(9);
    expect(ses.steps.slice(0, 4).map((x) => `${x.variation}:${x.phase}`)).toEqual(['a1:watch', 'a1:train', 'a2:watch', 'a2:train']);
    const recap = ses.steps.filter((x) => x.phase === 'recap').map((x) => x.variation);
    expect([...recap].sort()).toEqual(['a1', 'a2', 'b1']);
    expect(progressOf(ses)).toEqual({ phase: 'watch', n: 1, total: 3 });
    advanceStep(ses);
    advanceStep(ses);
    expect(progressOf(ses)).toEqual({ phase: 'watch', n: 2, total: 3 });
    for (let i = 0; i < 4; i++) advanceStep(ses);
    expect(progressOf(ses)).toEqual({ phase: 'recap', n: 1, total: 3 });
    while (currentStep(ses)) advanceStep(ses);
    expect(progressOf(ses)).toBeNull();
  });

  it('Üben stellt auf Stufe 1 (morgen fällig), die Abschluss-Runde ändert nichts daran', () => {
    const s = defaultStore();
    recordRun(s, 'pirc/a1', clean, NOW);
    expect(s.variations['pirc/a1'].step).toBe(1);
    const due = s.variations['pirc/a1'].due;
    expect(due).toBe(today(new Date(2026, 11, 21)));
    recordRun(s, 'pirc/a1', { ...clean, mode: 'recap' }, NOW);
    expect(s.variations['pirc/a1'].step).toBe(1);
    expect(s.variations['pirc/a1'].due).toBe(due);
    expect(dueVariations(s, NOW)).toEqual([]);
    expect(dueVariations(s, new Date(2026, 11, 21))).toEqual(['pirc/a1']);
  });

  it('Startseite: Angebot nur mit neuen Linien und freiem Limit', () => {
    const s = defaultStore();
    const ops = [{ id: 'pirc', variation_count: 5 }, { id: 'dg', variation_count: 1 }];
    expect(learnOffer(s, ops, NOW)).toBe(3);
    recordRun(s, 'dg/x', clean, NOW);
    expect(newCount(s, 'dg', 1)).toBe(0);
    expect(learnOffer(s, [{ id: 'dg', variation_count: 1 }], NOW)).toBe(0);
    for (let i = 0; i < 3; i++) noteLearned(s, NOW);
    expect(learnOffer(s, ops, NOW)).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import {
  cellTitle,
  dayLabel,
  dueWithin,
  levelOf,
  logMaiaGame,
  logRun,
  mondayOf,
  normalizeActivity,
  thisWeek,
  weekGrid,
  weekdayIndex,
  MAX_ACTIVITY_DAYS,
} from './activity-core';
import { defaultStore, normalize, newRecord } from './progress-core';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h, 30);

describe('Wochentage', () => {
  it('Montag = 0, Sonntag = 6', () => {
    expect(weekdayIndex('2026-12-14')).toBe(0);
    expect(weekdayIndex('2026-12-19')).toBe(5);
    expect(weekdayIndex('2026-12-20')).toBe(6);
    expect(weekdayIndex('2026-12-21')).toBe(0);
  });
  it('mondayOf über Monats- und Jahresgrenze', () => {
    expect(mondayOf('2026-12-19')).toBe('2026-12-14');
    expect(mondayOf('2027-01-01')).toBe('2026-12-28');
    expect(mondayOf('2026-12-14')).toBe('2026-12-14');
  });
});

describe('Log', () => {
  it('zählt Linien, fehlerfreie und Maia getrennt; gescheitert zählt nicht', () => {
    const log = {};
    logRun(log, { errors: 0, hints: 0 }, at(2026, 12, 17));
    logRun(log, { errors: 1, hints: 0 }, at(2026, 12, 17, 23));
    logRun(log, { errors: 0, hints: 0, failed: true }, at(2026, 12, 17));
    logMaiaGame(log, at(2026, 12, 17));
    expect(log).toEqual({ '2026-12-17': { lines: 2, clean: 1, maia: 1 } });
  });
  it('begrenzt auf 400 Tage', () => {
    const raw: Record<string, unknown> = {};
    for (let i = 0; i < 500; i++) raw[new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10)] = { lines: 1, clean: 1, maia: 0 };
    const n = normalizeActivity(raw);
    expect(Object.keys(n)).toHaveLength(MAX_ACTIVITY_DAYS);
    expect(n['2025-01-01']).toBeUndefined();
    const log = { ...n };
    logRun(log, { errors: 0, hints: 0 }, at(2030, 1, 1));
    expect(Object.keys(log)).toHaveLength(MAX_ACTIVITY_DAYS);
  });
  it('normalize: alte Stände ohne Log, kaputte Einträge', () => {
    expect(normalize({ v: 2 }).activity).toEqual({});
    expect(defaultStore().activity).toEqual({});
    const n = normalizeActivity({
      '2026-12-01': { lines: 2, clean: 5 },
      kaputt: { lines: 1 },
      '2026-12-02': 'x',
      '2026-12-03': { lines: -1 },
    });
    expect(n).toEqual({ '2026-12-01': { lines: 2, clean: 2, maia: 0 } });
    expect(normalizeActivity(null)).toEqual({});
  });
});

describe('Raster', () => {
  const now = at(2026, 12, 17); // Donnerstag
  it('12 Spalten à 7 Tage, beginnt Montag, Lücken = 0, Zukunft markiert', () => {
    const g = weekGrid({ '2026-12-17': { lines: 6, clean: 5, maia: 0 } }, 12, now);
    expect(g).toHaveLength(12);
    expect(g.every((c) => c.length === 7)).toBe(true);
    expect(g[0][0].day).toBe('2026-09-28');
    expect(weekdayIndex(g[0][0].day)).toBe(0);
    expect(g[11][0].day).toBe('2026-12-14');
    const cell = g[11][3];
    expect(cell).toMatchObject({ day: '2026-12-17', lines: 6, clean: 5, level: 3, future: false });
    expect(g[11][4].future).toBe(true);
    expect(g[11][1].level).toBe(0);
  });
  it('Stufen', () => {
    expect([0, 1, 2, 3, 5, 6, 10, 11].map(levelOf)).toEqual([0, 1, 1, 2, 2, 3, 3, 4]);
  });
  it('Woche: Summe ab Montag, Prozent', () => {
    const log = {
      '2026-12-13': { lines: 9, clean: 9, maia: 0 }, // Sonntag davor
      '2026-12-14': { lines: 10, clean: 8, maia: 1 },
      '2026-12-17': { lines: 13, clean: 12, maia: 0 },
      '2026-12-18': { lines: 4, clean: 4, maia: 0 }, // Zukunft
    };
    expect(thisWeek(log, now)).toEqual({ lines: 23, clean: 20, maia: 1, cleanPct: 87 });
    expect(thisWeek({}, now).cleanPct).toBeNull();
  });
  it('Sonntag gehört zur Woche davor', () => {
    expect(
      thisWeek({ '2026-12-20': { lines: 2, clean: 2, maia: 0 }, '2026-12-14': { lines: 1, clean: 0, maia: 0 } }, at(2026, 12, 20)).lines,
    ).toBe(3);
  });
});

describe('Fällig und Texte', () => {
  it('dueWithin zählt überfällige und bis +7 Tage', () => {
    const s = defaultStore();
    const r = (due?: string) => ({ ...newRecord(), due });
    s.variations = { a: r('2026-12-10'), b: r('2026-12-24'), c: r('2026-12-25'), d: r(undefined) };
    expect(dueWithin(s, 7, at(2026, 12, 17))).toBe(2);
  });
  it('Beschriftung', () => {
    expect(dayLabel('2026-12-15')).toBe('Di 15.12.');
    expect(cellTitle({ day: '2026-12-15', lines: 6, clean: 5, maia: 0 })).toBe('Di 15.12.: 6 Linien, 5 fehlerfrei');
    expect(cellTitle({ day: '2026-12-15', lines: 1, clean: 1, maia: 2 })).toBe('Di 15.12.: 1 Linie, 1 fehlerfrei, 2 Partien gegen Maia');
  });
});

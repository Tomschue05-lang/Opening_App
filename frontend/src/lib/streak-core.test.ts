import { describe, expect, it } from 'vitest';
import { dayDiff, dayKey, emptyStreak, finishLine, parseStreak, visit, wrongMove } from './streak-core';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);

describe('Tage in Folge', () => {
  it('erster Besuch startet mit 1', () => {
    expect(visit(emptyStreak(), at(2026, 12, 19))).toMatchObject({ days: 1, daysBest: 1, lastDay: '2026-12-19' });
  });
  it('gleicher Tag bleibt unverändert', () => {
    const s = visit(emptyStreak(), at(2026, 12, 19, 8));
    expect(visit(s, at(2026, 12, 19, 23))).toBe(s);
  });
  it('nächster Tag zählt hoch, auch kurz nach Mitternacht', () => {
    const s = visit(emptyStreak(), at(2026, 12, 19, 23));
    expect(visit(s, new Date(2026, 11, 20, 0, 5)).days).toBe(2);
  });
  it('Lücke setzt auf 1, Bestwert bleibt', () => {
    let s = visit(emptyStreak(), at(2026, 12, 1));
    s = visit(s, at(2026, 12, 2));
    s = visit(s, at(2026, 12, 3));
    s = visit(s, at(2026, 12, 5));
    expect(s).toMatchObject({ days: 1, daysBest: 3 });
  });
  it('Monats- und Jahreswechsel', () => {
    expect(visit({ ...emptyStreak(), days: 4, daysBest: 4, lastDay: '2026-02-28' }, at(2026, 3, 1)).days).toBe(5);
    expect(visit({ ...emptyStreak(), days: 4, daysBest: 4, lastDay: '2026-12-31' }, at(2027, 1, 1)).days).toBe(5);
    expect(dayDiff('2028-02-28', '2028-03-01')).toBe(2);
  });
  it('Sommerzeit: 23- und 25-Stunden-Tage zählen als ein Tag', () => {
    expect(dayDiff('2026-03-28', '2026-03-29')).toBe(1);
    expect(dayDiff('2026-03-29', '2026-03-30')).toBe(1);
    expect(dayDiff('2026-10-24', '2026-10-25')).toBe(1);
    expect(dayDiff('2026-10-25', '2026-10-26')).toBe(1);
    const s = visit(emptyStreak(), new Date(2026, 2, 29, 0, 30));
    expect(visit(s, new Date(2026, 2, 30, 0, 10)).days).toBe(2);
  });
  it('zurückgestellte Uhr macht nichts kaputt', () => {
    const s = { ...emptyStreak(), days: 5, daysBest: 5, lastDay: '2026-12-19' };
    expect(visit(s, at(2026, 12, 18))).toBe(s);
  });
  it('dayKey nutzt lokale Zeit', () => {
    expect(dayKey(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
  });
});

describe('Linien in Folge', () => {
  it('fehlerfreie Linie zählt hoch, Bestwert folgt', () => {
    const s = finishLine(finishLine(emptyStreak(), 0, 0), 0, 0);
    expect(s).toMatchObject({ lines: 2, linesBest: 2 });
  });
  it('falscher Zug setzt auf 0, Bestwert bleibt', () => {
    const s = wrongMove(finishLine(finishLine(emptyStreak(), 0, 0), 0, 0));
    expect(s).toMatchObject({ lines: 0, linesBest: 2 });
  });
  it('Tipp setzt nicht zurück, zählt aber nicht', () => {
    const s = finishLine(emptyStreak(), 0, 0);
    expect(finishLine(s, 0, 1)).toBe(s);
    expect(finishLine(s, 1, 0)).toBe(s);
  });
});

describe('Laden', () => {
  it('fehlende und kaputte Daten starten mit 0', () => {
    expect(parseStreak(null)).toEqual(emptyStreak());
    expect(parseStreak('x')).toEqual(emptyStreak());
    expect(parseStreak({ days: 'drei', lines: -2, lastDay: 'gestern' })).toEqual(emptyStreak());
  });
  it('übernimmt gültige Werte, Bestwert mindestens aktuelle Serie', () => {
    expect(parseStreak({ days: 5, daysBest: 3, lastDay: '2026-12-18', lines: 4, linesBest: 9 })).toEqual({
      days: 5,
      daysBest: 5,
      lastDay: '2026-12-18',
      lines: 4,
      linesBest: 9,
    });
  });
});

import { describe, expect, it } from 'vitest';
import {
  barWidth,
  endgameRows,
  featureRows,
  fmtPer100,
  fmtPoints,
  fmtSeconds,
  hasTime,
  maxPer100,
  motifLabel,
  motifRows,
  pressureText,
  trend,
  type EndgameType,
  type StructureResponse,
  type TacticsResponse,
} from './insights-patterns';

const res = (o: Partial<TacticsResponse> = {}): TacticsResponse => ({
  rule_version: 't1',
  motifs: ['fork', 'pin', 'mate', 'greek_gift'],
  games: 50,
  me: { missed: { fork: 5, pin: 10, mate: 0, greek_gift: 1 }, allowed: { fork: 20, pin: 0, mate: 2, greek_gift: 0 } },
  opponent: { missed: {}, allowed: {} },
  exploited: {},
  per_100_games: { missed: { fork: 10, pin: 20, mate: 0, greek_gift: 2 }, allowed: { fork: 40, pin: 0, mate: 4, greek_gift: 0 } },
  ...o,
});

describe('Taktik', () => {
  it('deutsche Namen, unbekannte Schlüssel bleiben', () => {
    expect(motifLabel('exchange_order')).toBe('Falsche Reihenfolge');
    expect(motifLabel('neu')).toBe('neu');
  });
  it('sortiert nach Häufigkeit und lässt Nullen weg', () => {
    expect(motifRows(res(), 'missed').map((r) => r.key)).toEqual(['pin', 'fork', 'greek_gift']);
    expect(motifRows(res(), 'allowed').map((r) => r.key)).toEqual(['fork', 'mate']);
  });
  it('ohne Analyse (per_100 null) keine Zeilen', () => {
    expect(motifRows(res({ per_100_games: null, games: 0, me: { missed: {}, allowed: {} } }), 'missed')).toEqual([]);
  });
  it('Balkenbreite mit gemeinsamem Maßstab', () => {
    const m = maxPer100(motifRows(res(), 'missed'), motifRows(res(), 'allowed'));
    expect(m).toBe(40);
    expect(barWidth(20, m)).toBe(50);
    expect(barWidth(0.1, m)).toBe(2);
    expect(barWidth(5, 0)).toBe(0);
    expect(fmtPer100(4)).toBe('4,0');
  });
});

describe('Endspiele', () => {
  const t = (type: string, games: number): EndgameType => ({
    type,
    games,
    score: null,
    low_n: games < 10,
    vs_overall: null,
    evaluated: 0,
    conversion: { n: 0, rate: null, low_n: true },
    holding: { n: 0, rate: null, low_n: true },
  });
  it('Typen mit Partien zuerst', () => {
    expect(endgameRows([t('pawn', 0), t('rook', 4), t('queen', 12)]).map((r) => r.type)).toEqual(['queen', 'rook', 'pawn']);
  });
  it('Abweichung mit echtem Minus und Richtung', () => {
    expect(fmtPoints(0.081)).toBe('+8 Pkt.');
    expect(fmtPoints(-0.17)).toBe('−17 Pkt.');
    expect(fmtPoints(null)).toBe('–');
    expect([trend(0.2), trend(-0.2), trend(0.001), trend(null)]).toEqual(['up', 'down', 'flat', 'none']);
  });
});

describe('Struktur', () => {
  it('Merkmale nach Betrag der Differenz', () => {
    const side = (games: number, d: number | null) => ({
      games,
      share: null,
      score: null,
      games_without: 0,
      score_without: null,
      score_diff: d,
      avg_count: null,
    });
    const s = {
      games: 9,
      score: 0.5,
      types: [],
      features: [
        { feature: 'a', label: 'A', me: side(5, 0.05), opponent: side(0, null) },
        { feature: 'b', label: 'B', me: side(5, -0.2), opponent: side(0, null) },
        { feature: 'c', label: 'C', me: side(0, null), opponent: side(0, null) },
      ],
    } as StructureResponse;
    expect(featureRows(s).map((f) => f.feature)).toEqual(['b', 'a']);
  });
});

describe('Zeit', () => {
  it('Sekunden', () => {
    expect(fmtSeconds(4.25)).toBe('4,3 s');
    expect(fmtSeconds(65)).toBe('1:05 min');
    expect(fmtSeconds(null)).toBe('–');
  });
  it('Schwelle als Satz', () => expect(pressureText(0.1)).toBe('unter 10 % der Grundzeit'));
  it('ohne Uhr keine Auswertung', () => {
    expect(hasTime(null)).toBe(false);
    expect(hasTime({ games_with_clock: 0 } as never)).toBe(false);
  });
});

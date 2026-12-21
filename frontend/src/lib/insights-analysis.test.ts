import { describe, expect, it } from 'vitest';
import {
  CLASS_KEYS,
  CLASS_LABEL,
  classShares,
  engineLabel,
  fmtEta,
  fmtShare,
  isActive,
  keepPolling,
  needsStart,
  passLine,
  percent,
  progressLine,
  startErrorText,
  type AnalysisStatus,
  type ClassCounts,
} from './insights-analysis';

const st = (o: Omit<Partial<AnalysisStatus>, 'games'> & { games?: Partial<AnalysisStatus['games']> } = {}): AnalysisStatus => ({
  scope: 'latest500',
  state: 'idle',
  job: null,
  engine: { available: true, kind: 'native', name: 'Stockfish 17' },
  positions: { total: 100, evaluated: 0, critical: 0 },
  eta_seconds: null,
  ...o,
  games: { total: 10, pass1: 0, pass2: 0, analysed: 0, classified: 0, ...o.games },
});

describe('Restzeit', () => {
  it('rundet menschlich', () => {
    expect(fmtEta(null)).toBe('');
    expect(fmtEta(-1)).toBe('');
    expect(fmtEta(0)).toBe('weniger als 1 Minute');
    expect(fmtEta(59)).toBe('weniger als 1 Minute');
    expect(fmtEta(60)).toBe('ca. 1 Minute');
    expect(fmtEta(300)).toBe('ca. 5 Minuten');
    expect(fmtEta(3600)).toBe('ca. 1 Stunde');
    expect(fmtEta(5400)).toBe('ca. 1,5 Stunden');
    expect(fmtEta(3600 * 12)).toBe('ca. 12 Stunden');
  });
});

describe('Zustände und Polling', () => {
  it('aktiv nur bei queued und running', () => {
    expect(['idle', 'queued', 'running', 'done', 'failed'].map((s) => isActive(s as never))).toEqual([false, true, true, false, false]);
  });
  it('Polling stoppt außerhalb von queued/running', () => {
    expect(keepPolling(null)).toBe(false);
    expect(keepPolling(st({ state: 'running' }))).toBe(true);
    expect(keepPolling(st({ state: 'queued' }))).toBe(true);
    expect(keepPolling(st({ state: 'done' }))).toBe(false);
    expect(keepPolling(st({ state: 'failed' }))).toBe(false);
  });
  it('Start nötig, solange nichts analysiert ist', () => {
    expect(needsStart(st())).toBe(true);
    expect(needsStart(st({ state: 'running' }))).toBe(false);
    expect(needsStart(st({ games: { analysed: 3 } }))).toBe(false);
    expect(needsStart(st({ games: { classified: 2 } }))).toBe(false);
  });
  it('Prozent und Zeilen', () => {
    expect(percent(st({ games: { total: 0 } }))).toBe(0);
    expect(percent(st({ games: { total: 8, analysed: 2 } }))).toBe(25);
    expect(percent(st({ games: { total: 8, analysed: 20 } }))).toBe(100);
    expect(progressLine(st({ games: { total: 1200, analysed: 300 } }))).toBe('300 von 1.200 Partien analysiert');
    expect(passLine(st({ games: { total: 10, pass1: 4 } }))).toBe('Durchgang 1 von 2');
    expect(passLine(st({ games: { total: 10, pass1: 10 } }))).toBe('Durchgang 2 von 2');
  });
  it('Engine und Fehlertexte', () => {
    expect(engineLabel({ available: true, kind: 'wasm', name: 'Stockfish' })).toBe('Stockfish (im Browser)');
    expect(engineLabel({ available: false, error: 'x' })).toBe('');
    expect(startErrorText(503)).toContain('Keine Engine');
    expect(startErrorText(500)).toContain('nochmal');
  });
});

describe('Zugklassen', () => {
  const zero = Object.fromEntries(CLASS_KEYS.map((k) => [k, 0])) as ClassCounts;
  it('jede Klasse hat einen deutschen Namen', () => {
    for (const k of CLASS_KEYS) expect(CLASS_LABEL[k]).toBeTruthy();
    expect(CLASS_LABEL.only_move).toBe('Einziger Zug');
    expect(CLASS_LABEL.missed).toBe('Verpasst');
  });
  it('Anteile nur für belegte Klassen, in fester Reihenfolge', () => {
    const s = classShares({ ...zero, blunder: 1, best: 3 });
    expect(s).toEqual([
      { key: 'best', n: 3, pct: 75 },
      { key: 'blunder', n: 1, pct: 25 },
    ]);
    expect(classShares(zero)).toEqual([]);
  });
  it('Prozent deutsch', () => {
    expect(fmtShare(12.34)).toBe('12,3 %');
  });
});

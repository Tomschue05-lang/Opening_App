import { describe, expect, it } from 'vitest';
import { commonPrefix, deviationStart, previewLength, previewText } from './preview';

const a = 'e4 e5 Nf3 Nc6 Bc4 Bc5'.split(' ');
const b = 'e4 e5 Nf3 Nc6 Bb5 a6'.split(' ');
const c = 'e4 e5 Nf3 d6'.split(' ');

describe('preview', () => {
  it('gemeinsamer Anfang', () => {
    expect(commonPrefix([a, b])).toBe(4);
    expect(commonPrefix([a, b, c])).toBe(3);
    expect(commonPrefix([a])).toBe(6);
    expect(commonPrefix([])).toBe(0);
  });
  it('Vorschau mit Zugnummern', () => {
    expect(previewText(a, 0, 4)).toBe('1.e4 e5 2.Sf3 Sc6 …');
    expect(previewText(a, 4)).toBe('… 3.Lc4 Lc5');
    expect(previewText(a, 3, 2)).toBe('… 2…Sc6 3.Lc4 …');
  });
  it('Präfix: letzter Zug bleibt sichtbar', () => {
    const p = 'e4 e5'.split(' ');
    expect(deviationStart([p, a], [p, a])).toBe(2);
    expect(previewText(p, 2)).toBe('… 1…e5');
  });
  it('Gruppe mit einer Variation nutzt das ganze Opening', () => {
    expect(deviationStart([c], [a, b, c])).toBe(3);
    expect(deviationStart([a], [a])).toBe(0);
  });
  it('Fenster wächst, bis der Unterschied zur Schwester sichtbar ist', () => {
    const x = 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4'.split(' ');
    const y = [...x.slice(0, 10), 'd3'];
    expect(previewLength(x, 2, [x, y, c], [])).toBe(11);
    expect(previewLength(c, 2, [x, y, c], [])).toBe(8);
  });
});

import { ownDeviation } from './preview';
describe('ownDeviation', () => {
  it('beginnt dort, wo sich die ähnlichste Schwester trennt', () => {
    const a = ['e4', 'e5', 'd4', 'exd4', 'c3', 'Nf6', 'Nc3', 'Bb4', 'Qb3', 'd6'];
    const b = ['e4', 'e5', 'd4', 'exd4', 'c3', 'Nf6', 'Nc3', 'Bb4', 'Qb3', 'Nxe4'];
    const c = ['e4', 'e5', 'd4', 'exd4', 'c3', 'd5'];
    expect(ownDeviation(a, [a, b, c], [a, b, c])).toBe(5);
    expect(ownDeviation(c, [a, b, c], [a, b, c])).toBe(5);
  });
});

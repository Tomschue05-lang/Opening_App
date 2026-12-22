import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { nextIndex, pickerLayout, promotionColor, promotionMove } from './promotion';

describe('promotionColor', () => {
  it('erkennt Umwandlung für Weiß und Schwarz', () => {
    expect(promotionColor('8/P7/8/8/8/8/8/k6K w - - 0 1', 'a7', 'a8')).toBe('w');
    expect(promotionColor('K6k/8/8/8/8/8/p7/8 b - - 0 1', 'a2', 'a1')).toBe('b');
  });
  it('ignoriert andere Züge', () => {
    expect(promotionColor('8/P7/8/8/8/8/8/k6K w - - 0 1', 'h1', 'g1')).toBeNull();
    expect(promotionColor('8/8/P7/8/8/8/8/k6K w - - 0 1', 'a6', 'a7')).toBeNull();
  });
});

describe('promotionMove', () => {
  it('führt mit der gewählten Figur aus', () => {
    const g = new Chess('8/P7/8/8/8/8/8/k6K w - - 0 1');
    expect(g.move(promotionMove('a7', 'a8', 'n')).san).toContain('N');
  });
});

describe('pickerLayout', () => {
  it('Weiß unten: Ziel a8 oben, Spalte 0', () => {
    expect(pickerLayout('a8', 'white')).toEqual({ col: 0, edgeRow: 0 });
  });
  it('Schwarz unten: Ziel a8 liegt unten rechts', () => {
    expect(pickerLayout('a8', 'black')).toEqual({ col: 7, edgeRow: 7 });
  });
  it('Schwarz wandelt auf der 1. Reihe um', () => {
    expect(pickerLayout('h1', 'white')).toEqual({ col: 7, edgeRow: 7 });
    expect(pickerLayout('h1', 'black')).toEqual({ col: 0, edgeRow: 0 });
  });
});

describe('nextIndex', () => {
  it('läuft im Kreis', () => {
    expect(nextIndex(3, 'ArrowDown')).toBe(0);
    expect(nextIndex(0, 'ArrowUp')).toBe(3);
    expect(nextIndex(1, 'End')).toBe(3);
    expect(nextIndex(2, 'x')).toBe(2);
  });
});

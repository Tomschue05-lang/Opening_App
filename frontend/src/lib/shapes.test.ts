import { describe, expect, it } from 'vitest';
import { arrowOutline, arrowPoints, isKnightMove, squareCenter, ARROW_HEAD_W, ARROW_SHAFT, ARROW_START } from './shapes';

describe('Pfeil-Geometrie', () => {
  it('Feldmitte je nach Ausrichtung', () => {
    expect(squareCenter('a1', 'white')).toEqual([0.5, 7.5]);
    expect(squareCenter('a1', 'black')).toEqual([7.5, 0.5]);
  });

  it('erkennt Springerzüge', () => {
    expect(isKnightMove('g1', 'f3')).toBe(true);
    expect(isKnightMove('e2', 'e4')).toBe(false);
  });

  it('gerader Pfeil: 7 Ecken, Spitze exakt auf dem Zielzentrum, Anfang abgesetzt', () => {
    const o = arrowOutline('e2', 'e4', 'white');
    expect(o).toHaveLength(7);
    expect(o[3][0]).toBeCloseTo(4.5);
    expect(o[3][1]).toBeCloseTo(4.5);
    // Schaft beginnt ARROW_START oberhalb der Mitte von e2 (y = 6.5)
    expect(o[0][1]).toBeCloseTo(6.5 - ARROW_START);
    expect(Math.abs(o[0][0] - o[6][0])).toBeCloseTo(ARROW_SHAFT);
    expect(Math.abs(o[2][0] - o[4][0])).toBeCloseTo(ARROW_HEAD_W);
  });

  it('Springerpfeil: 9 Ecken, rechtwinkliger Knick, Spitze auf dem Ziel', () => {
    const o = arrowOutline('g1', 'f3', 'white');
    expect(o).toHaveLength(9);
    // Spitze (Index 4) auf f3
    expect(o[4][0]).toBeCloseTo(5.5);
    expect(o[4][1]).toBeCloseTo(5.5);
    // erst die lange Strecke (nach oben), Knick bei g3: Gehrungspunkte rechts und links der Mitte
    expect(o[1][1]).toBeCloseTo(5.5 - ARROW_SHAFT / 2);
    expect(o[7][1]).toBeCloseTo(5.5 + ARROW_SHAFT / 2);
  });

  it('gedrehtes Brett spiegelt den Pfeil', () => {
    const w = arrowOutline('e2', 'e4', 'white')[3];
    const b = arrowOutline('e2', 'e4', 'black')[3];
    expect(b[0]).toBeCloseTo(8 - w[0]);
    expect(b[1]).toBeCloseTo(8 - w[1]);
  });

  it('arrowPoints liefert eine Punktliste', () => {
    expect(arrowPoints('e2', 'e4', 'white').split(' ')).toHaveLength(7);
  });
});

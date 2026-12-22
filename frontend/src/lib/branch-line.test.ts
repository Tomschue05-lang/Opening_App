import { describe, expect, it } from 'vitest';
import { branchLine, trunkLine } from './branch-line';
import { springStep } from './spring';

const a = { x: 0, y: 100 };

describe('branchLine', () => {
  it('ist auf gleicher Höhe eine Gerade', () => {
    expect(branchLine(a, { x: 80, y: 100.4 })).toBe('M0 100H80');
  });
  it('schwingt, biegt rund ab oder knickt je nach Design', () => {
    expect(branchLine(a, { x: 80, y: 20 })).toBe('M0 100C40 100 40 20 80 20');
    expect(branchLine(a, { x: 80, y: 20 }, 'round')).toBe('M0 100H26Q40 100 40 86V34Q40 20 54 20H80');
    expect(branchLine(a, { x: 80, y: 20 }, 'cut')).toBe('M0 100H24L40 84V36L56 20H80');
  });
  it('teilt sich mit den Nachbarn den Stamm bis zum Abzweig', () => {
    const paths = [130, 160, 260].map((y) => branchLine(a, { x: 80, y }, 'arc'));
    expect(paths[2]).toBe('M0 100H28Q40 100 40 112V220Q40 260 80 260H80');
    for (const p of paths) expect(p.startsWith('M0 100H28Q40 100 40 112V')).toBe(true);
  });
  it('läuft auch nach links (zur Variationsliste)', () => {
    expect(branchLine({ x: 80, y: 100 }, { x: 0, y: 180 }, 'round')).toBe('M80 100H54Q40 100 40 114V166Q40 180 26 180H0');
  });
  it('macht den Radius kleiner, wenn der Platz fehlt', () => {
    expect(branchLine(a, { x: 80, y: 110 }, 'round')).toBe('M0 100H35Q40 100 40 105V105Q40 110 45 110H80');
  });
});

it('trunkLine geht am Rand hinunter und biegt zur Karte ab', () => {
  expect(trunkLine(10, 0, { x: 40, y: 60 })).toBe('M10 0V50Q10 60 20 60H40');
});

describe('springStep', () => {
  it('kommt ohne Überschwingen an', () => {
    let [d, v] = [100, 0];
    for (let i = 0; i < 90; i++) {
      [d, v] = springStep(d, v, 10, 1 / 60);
      expect(d).toBeGreaterThanOrEqual(0);
    }
    expect(d).toBeLessThan(0.1);
  });
  it('hängt nicht von der Bildrate ab', () => {
    const run = (fps: number) => {
      let [d, v] = [100, 0];
      for (let i = 0; i < fps / 4; i++) [d, v] = springStep(d, v, 10, 1 / fps);
      return d;
    };
    expect(run(120)).toBeCloseTo(run(60), 6);
  });
});

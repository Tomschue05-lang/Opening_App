import { describe, expect, it } from 'vitest';
import { cardHeight, nameGroups, placeGroups, spreadNames } from './tree-layout';

describe('cardHeight', () => {
  it('teilt die Höhe auf, in Grenzen', () => {
    expect(cardHeight(6, 0)).toBe(4.75); // noch nicht gemessen
    expect(cardHeight(3, 40)).toBe(4.75);
    expect(cardHeight(10, 40)).toBeCloseTo(3.55);
    expect(cardHeight(20, 40)).toBe(3);
  });
});

describe('nameGroups', () => {
  it('zeigt alle Namen, wenn Platz ist, und lässt Karten ohne Namen aus', () => {
    expect(nameGroups([2, 0, 1], 40).map(({ card, show, rest }) => ({ card, show, rest }))).toEqual([
      { card: 0, show: 2, rest: 0 },
      { card: 2, show: 1, rest: 0 },
    ]);
  });
  it('nennt in der letzten Zeile, wie viele fehlen', () => {
    const [g] = nameGroups([30], 13); // 8 Zeilen
    expect(g).toMatchObject({ show: 7, rest: 23, top: 0 });
  });
  it('setzt eine Gruppe mittig neben ihre Karte', () => {
    const [g] = nameGroups([1], 20);
    expect(g.top).toBeCloseTo(10 - 1.625 / 2);
  });
});

describe('spreadNames', () => {
  it('verteilt reihum, solange Platz ist', () => {
    expect(spreadNames([9, 2, 0], 170, 20, 10)).toEqual([6, 2, 0]); // 8 Zeilen à 20 und ein Abstand
    expect(spreadNames([3, 1], 500, 20, 10)).toEqual([3, 1]);
    expect(spreadNames([5, 5], 25, 20, 10)).toEqual([1, 0]);
  });
});

describe('placeGroups', () => {
  it('setzt Gruppen mittig neben ihre Karte', () => {
    expect(placeGroups([50, 200], [40, 20], 10, 300)).toEqual([30, 190]);
  });
  it('schiebt zu enge Gruppen gemeinsam auseinander', () => {
    // beide wollen bei 80 bis 120 stehen: Mitte bleibt 100
    expect(placeGroups([100, 100], [40, 40], 10, 300)).toEqual([55, 105]);
  });
  it('bleibt oben und unten im Bild', () => {
    expect(placeGroups([10, 60], [60, 40], 10, 300)).toEqual([0, 70]);
    expect(placeGroups([200, 290], [80, 60], 10, 300)).toEqual([150, 240]);
  });
});

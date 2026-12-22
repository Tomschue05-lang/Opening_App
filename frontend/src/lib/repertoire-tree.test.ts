import { describe, expect, it } from 'vitest';
import type { OpeningOverview, Side } from './api';
import {
  branchAt,
  branchOf,
  buildTree,
  familyName,
  isBelow,
  journey,
  kidsOf,
  movesText,
  openingsAt,
  openingsIn,
  shortName,
  stepText,
  stopOf,
  stopsTo,
} from './repertoire-tree';

const o = (id: string, side: Side, variation_count: number, line: string) =>
  ({
    id,
    name: id,
    side,
    variation_count,
    line: line
      .split(' ')
      .filter(Boolean)
      .map((m) => ({ san: m.split(':')[0], uci: m.split(':')[1] })),
  }) as OpeningOverview;

const E4 = 'e4:e2e4';
const OPEN = `${E4} e5:e7e5 Nf3:g1f3`;
const openings = [
  o('sicilian', 'b', 5, `${E4} c5:c7c5`),
  o('alapin', 'w', 2, `${E4} c5:c7c5 c3:c2c3`),
  o('italian', 'w', 9, `${OPEN} Nc6:b8c6 Bc4:f1c4`),
  o('ruy', 'w', 4, `${OPEN} Nc6:b8c6 Bb5:f1b5`),
  o('english', 'w', 1, 'c4:c2c4'),
  o('leer', 'w', 0, ''),
];
const names = { e4: "King's Pawn Game", 'e4 e5 Nf3': "King's Knight Opening" };
const root = buildTree(openings, names);
const at = (path: string) => branchAt(root, path.split(' '))!;

describe('buildTree', () => {
  it('legt gemeinsame Züge zusammen, der größte Ast zuerst', () => {
    expect(root.kids.map((k) => k.san)).toEqual(['e4', 'c4']);
    expect(at('e4').kids.map((k) => k.san)).toEqual(['e5', 'c5']);
    expect(root.all).toHaveLength(5); // ohne das leere Opening
  });

  it('kennt Openings auf und hinter einem Knoten', () => {
    expect(openingsAt(at('e4 c5')).map((x) => x.id)).toEqual(['sicilian']);
    expect(openingsIn(at('e4 c5')).map((x) => x.id)).toEqual(['sicilian', 'alapin']);
    expect(branchOf(root, 'alapin')).toBe(at('e4 c5 c3'));
    expect(branchOf(root, 'gibt-es-nicht')).toBeNull();
    expect(branchAt(root, ['a3'])).toBeNull();
  });

  it('gibt jedem Knoten den Buchnamen, sonst den des Wegs dorthin', () => {
    expect(root.name).toBe('');
    expect(at('e4 e5').name).toBe("King's Pawn Game");
    expect(at('e4 e5 Nf3 Nc6').name).toBe("King's Knight Opening");
  });

  it('führt die Stellung mit', () => {
    expect(at('e4 e5 Nf3 Nc6 Bc4').position.last).toEqual(['f1', 'c4']);
    expect(at('e4 e5 Nf3 Nc6 Bc4').position.ply).toBe(5);
  });
});

describe('Halte', () => {
  it('laufen bis zur Verzweigung oder zum Opening durch', () => {
    expect(stopOf(at('e4 e5'))).toBe(at('e4 e5 Nf3 Nc6'));
    expect(stopOf(at('e4 c5'))).toBe(at('e4 c5'));
    expect(stopsTo(at('e4 e5 Nf3 Nc6 Bc4')).map((b) => b.id)).toEqual(['', 'e4', 'e4 e5 Nf3 Nc6', 'e4 e5 Nf3 Nc6 Bc4']);
  });

  it('richten sich nach dem Seitenfilter', () => {
    expect(kidsOf(at('e4'), 'b').map((k) => k.san)).toEqual(['c5']);
    expect(stopOf(root.kids[0], 'b')).toBe(at('e4 c5'));
    // mit Weiß ist 1...c5 kein Opening: der Weg läuft bis zum Alapin durch
    expect(stopOf(at('e4 c5'), 'w')).toBe(at('e4 c5 c3'));
    expect(stopsTo(at('e4 c5 c3'), 'w').map((b) => b.id)).toEqual(['', 'e4', 'e4 c5 c3']);
  });

  it('isBelow erkennt, was hinter einem Knoten liegt', () => {
    expect(isBelow(at('e4'), at('e4 c5 c3'))).toBe(true);
    expect(isBelow(at('e4 c5'), at('e4 e5'))).toBe(false);
    expect(isBelow(root, at('e4'))).toBe(true);
  });
});

describe('journey', () => {
  const legs = (from: string, to: string) =>
    journey(from ? at(from) : root, stopsTo(to ? at(to) : root)).map((l) =>
      [l.hop, l.branch.id || 'Start', l.via && `über ${l.via}`].filter(Boolean).join(' '),
    );

  it('geht zum nächsten Halt', () => {
    expect(legs('', 'e4')).toEqual(['down e4 über e4']);
  });
  it('geht einen weiten Weg in einem Zug, aus der Karte am Anfang des Wegs', () => {
    expect(legs('', 'e4 e5 Nf3 Nc6 Bc4')).toEqual(['down e4 e5 Nf3 Nc6 Bc4 über e4']);
  });
  it('geht in einem Schritt zurück', () => {
    expect(legs('e4 c5 c3', 'e4')).toEqual(['up e4']);
    expect(legs('e4 c5 c3', '')).toEqual(['up Start']);
  });
  it('geht zum Nachbarast über die gemeinsame Stelle', () => {
    expect(legs('e4 c5 c3', 'e4 e5 Nf3 Nc6')).toEqual(['up e4', 'down e4 e5 Nf3 Nc6 über e4 e5 Nf3 Nc6']);
    expect(legs('c4', 'e4')).toEqual(['up Start', 'down e4 über e4']);
  });
  it('bleibt bei einem anderen Opening derselben Stellung stehen', () => {
    expect(legs('e4', 'e4')).toEqual(['side e4']);
  });
});

describe('Texte', () => {
  it('schreibt Züge deutsch mit Nummern', () => {
    expect(movesText(['e4', 'e5', 'Nf3', 'Nc6'], 0)).toBe('1.e4 e5 2.Sf3 Sc6');
    expect(movesText(['Nc6', 'Bb5'], 3)).toBe('2...Sc6 3.Lb5');
    expect(stepText(at('e4'), at('e4 e5 Nf3 Nc6'))).toBe('1...e5 2.Sf3 Sc6');
  });
  it('kürzt Namen', () => {
    expect(familyName('Indian Defense: Normal Variation')).toBe('Indian Defense');
    expect(shortName('Caro-Kann Defense: Alien Gambit')).toBe('Alien Gambit');
    expect(shortName('Ruy Lopez')).toBe('Ruy Lopez');
  });
});

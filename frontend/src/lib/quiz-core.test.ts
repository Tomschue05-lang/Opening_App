import { describe, expect, it } from 'vitest';
import { checkGuess, parseQuiz, sameArrow } from './quiz-core';
import type { Shape } from './shapes';

const arrow = (orig: string, dest: string, color: Shape['color'] = 'orange'): Shape => ({ orig, dest, color });

describe('parseQuiz', () => {
  it('trennt Frage und Lösungspfeile', () => {
    const q = parseQuiz('Wohin springt dein Sg3? [%cal Gg3f5]');
    expect(q?.question).toBe('Wohin springt dein Sg3?');
    expect(q?.solution).toEqual([{ orig: 'g3', dest: 'f5', color: 'green' }]);
  });
  it('erlaubt mehrere Lösungen und ignoriert Felder', () => {
    const q = parseQuiz('Frage? [%cal Gb7b5,Ge7e6] [%csl Yd5]');
    expect(q?.solution.map((s) => s.orig + s.dest)).toEqual(['b7b5', 'e7e6']);
  });
  it('ohne Frage, ohne Pfeil oder leer gibt es kein Quiz', () => {
    expect(parseQuiz('[%cal Gb7b5]')).toBeNull();
    expect(parseQuiz('Nur eine Frage?')).toBeNull();
    expect(parseQuiz('Frage? [%csl Yd5]')).toBeNull();
    expect(parseQuiz(undefined)).toBeNull();
    expect(parseQuiz('')).toBeNull();
  });
});

describe('checkGuess', () => {
  const solution = [arrow('g3', 'f5', 'green'), arrow('e7', 'e5', 'green')];
  it('gleiches Start- und Zielfeld ist richtig, egal in welcher Farbe', () => {
    expect(checkGuess([arrow('g3', 'f5', 'red')], solution)).toBe('right');
    expect(checkGuess([arrow('e7', 'e5')], solution)).toBe('right');
  });
  it('anderes Ziel, andere Richtung oder anderer Start ist falsch', () => {
    expect(checkGuess([arrow('g3', 'h5')], solution)).toBe('wrong');
    expect(checkGuess([arrow('f5', 'g3')], solution)).toBe('wrong');
    expect(checkGuess([arrow('f1', 'f5')], solution)).toBe('wrong');
  });
  it('bewertet den zuletzt gezeichneten Pfeil', () => {
    expect(checkGuess([arrow('a1', 'a2'), arrow('g3', 'f5')], solution)).toBe('right');
    expect(checkGuess([arrow('g3', 'f5'), arrow('a1', 'a2')], solution)).toBe('wrong');
  });
  it('ohne Pfeil (leer oder nur markiertes Feld) gibt es kein Ergebnis', () => {
    expect(checkGuess([], solution)).toBe('none');
    expect(checkGuess([{ orig: 'f5', color: 'orange' }], solution)).toBe('none');
  });
  it('sameArrow ignoriert Felder', () => {
    expect(sameArrow({ orig: 'a1', color: 'red' }, { orig: 'a1', color: 'red' })).toBe(false);
  });
});

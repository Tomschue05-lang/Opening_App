import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { absicht, bedroht, grund, strafe } from './reason';

const spiele = (weg: string) => {
  const c = new Chess();
  weg.split(' ').forEach((s) => c.move(s));
  return c;
};
const letzter = (c: Chess) => c.history({ verbose: true }).at(-1)!;

describe('reason', () => {
  it('grund nennt die Figur und worauf sie wirkt', () => {
    expect(grund(spiele('e4 e5'), 'Nf3')).toEqual({ art: 'angriff', text: 'Dein Springer greift seinen Bauern an', a: ['f3e5'] });
    expect(grund(spiele('e4 e5 Nf3 Nc6 Bc4 Bc5'), 'O-O').art).toBe('rochade');
    const c = spiele('e4 c6 d4 d5 exd5');
    expect(grund(c, 'cxd5', letzter(c)).text).toBe('Du nimmst zurück');
  });
  it('absicht nennt zuerst, was droht', () => {
    const c = spiele('e4 d5 exd5 Qxd5 Nc3');
    expect(absicht(c, letzter(c))).toEqual({ art: 'droht', text: 'Er greift deine Dame an', a: ['c3d5'] });
    const s = spiele('e4 e5 Qh5 Nc6 Qxf7+');
    expect(absicht(s, letzter(s))).toEqual({ art: 'schach', text: 'Er gibt Schach', a: ['f7e8'] });
    const r = spiele('e4 c6 d4');
    expect(absicht(r, letzter(r))).toMatchObject({ art: 'ruhig', text: 'Er nimmt sich Platz in der Mitte' });
  });
  it('strafe: Der Gegner nimmt, was frei steht', () => {
    expect(strafe(spiele('e4 e5 Nf3'), 'Qg5')).toMatchObject({ zug: { san: 'Nxg5' }, text: 'Dann nimmt er deine Dame' });
    expect(strafe(spiele('e4 e5'), 'Nf3')).toBeNull();
    expect(bedroht(spiele('e4 d5 exd5 Qxd5 Nc3'))[0].feld).toBe('d5');
  });
  it('lässt die übergebene Stellung unverändert', () => {
    const c = spiele('e4 e5 Nf3'),
      fen = c.fen();
    grund(c, 'Nc6');
    strafe(c, 'Qg5');
    bedroht(c);
    expect(c.fen()).toBe(fen);
  });
});

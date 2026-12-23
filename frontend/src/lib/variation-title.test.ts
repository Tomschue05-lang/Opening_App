import { describe, expect, it } from 'vitest';
import { bookVariant, variationTitle } from './variation-title';

const t = (title: string, book_name = '', opening = '') => variationTitle({ title, book_name }, opening);

describe('variationTitle', () => {
  it.each([
    ['4.d4 exd4 5.0-0 Lc5: Max-Lange-Angriff', 'Max-Lange-Angriff', '4.d4 exd4 5.0-0 Lc5'],
    ['5...Lf5: kein Opfer', 'Kein Opfer', '5...Lf5'],
    ['5...Lc5: d4 mit Tempo', 'd4 mit Tempo', '5...Lc5'],
    ['8...Lh7: f-Linie öffnen', 'f-Linie öffnen', '8...Lh7'],
    ['4.Sf3 und 5.Le2: kurzes System', 'Kurzes System', '4.Sf3 und 5.Le2'],
    ['Gegen ...g6: Königsindischer Aufbau', 'Königsindischer Aufbau', '...g6'],
    ['3.e4 c5 7...Ld6?: Sb5 gewinnt', 'Sb5 gewinnt', '3.e4 c5 7...Ld6?'],
  ])('Züge vor dem Namen: %s', (title, name, moves) => {
    expect(t(title)).toEqual({ name, moves, trap: false });
  });

  it.each([
    ['Zaitsev 9...Lb7', 'Zaitsev', '9...Lb7'],
    ['Klassisch 7.Sf3 Lg7 8.Le2', 'Klassisch', '7.Sf3 Lg7 8.Le2'],
    ['Italienisch: 4...Sxe4 5.Sxe4 d5', 'Italienisch', '4...Sxe4 5.Sxe4 d5'],
    ["O'Kelly-Verteidigung 4...c6", "O'Kelly-Verteidigung", '4...c6'],
    ['Doppelspanisch: Lg5 und d4', 'Doppelspanisch', 'Lg5 und d4'],
  ])('Züge hinter dem Namen: %s', (title, name, moves) => {
    expect(t(title)).toEqual({ name, moves, trap: false });
  });

  it('erkennt Fallen und nimmt den Zusatz aus dem Namen', () => {
    expect(t('9...Sxe4?? Matt auf g7 (Falle)')).toEqual({ name: 'Matt auf g7', moves: '9...Sxe4??', trap: true });
    expect(t('4.e3? Lasker-Falle')).toEqual({ name: 'Lasker-Falle', moves: '4.e3?', trap: false });
    expect(t('7...Lg4? (Falle)')).toEqual({ name: '7...Lg4?', moves: '', trap: true });
    expect(t('Falle: 6...Sd5?? verliert eine Figur')).toEqual({ name: 'Verliert eine Figur', moves: '6...Sd5??', trap: true });
    expect(t('Falle: Sg5 mit Abzug')).toEqual({ name: 'Sg5 mit Abzug', moves: '', trap: true });
    expect(t('Falle: zu frühes 5...e5?')).toEqual({ name: 'Zu frühes 5...e5?', moves: '', trap: true });
  });

  it.each([
    'Byrne mit 6.Lxf6',
    'Gegen f4 kommt ...c5',
    '6.Ld3 Sa6 und die Benoni-Struktur',
    'Sofort 5...c5 gegen Österreich',
    'Gegen 1...d5: ...c5, ...Sc6',
    'Die Pirc-Grundstellung',
  ])('lässt Sätze ganz: %s', (title) => {
    expect(t(title)).toEqual({ name: title, moves: '', trap: false });
  });

  it('nimmt den Buchnamen, wenn der Titel nur aus Zügen besteht', () => {
    expect(t('5.exd6 cxd6', 'Alekhine Defense: Exchange Variation, Voronezh Variation').name).toBe('Voronezh Variation');
    expect(t('5.exd6 cxd6', 'Alekhine Defense: Exchange Variation, Voronezh Variation').moves).toBe('5.exd6 cxd6');
    expect(t('4.f4 Sf6 5.Sf3 O-O', 'Modern Defense: Pseudo-Austrian Attack')).toEqual({
      name: 'Pseudo-Austrian Attack',
      moves: '4.f4 Sf6 5.Sf3 0-0',
      trap: false,
    });
    expect(t('3.Ld3 e6').name).toBe('3.Ld3 e6');
    expect(t('4.cxd5 exd5', "Queen's Gambit Declined: Tarrasch Defense", 'Tarrasch Defense').name).toBe('4.cxd5 exd5');
    const alien = 'Caro-Kann Defense: Alien Gambit';
    expect(t('7...Lg4? (Falle)', alien, alien).name).toBe('7...Lg4?');
  });
});

describe('bookVariant', () => {
  it('hängt an nichtssagende Zeilen den Abschnitt davor', () => {
    expect(bookVariant('Scandinavian Defense: Valencian Variation, Main Line', '')).toBe('Valencian Variation, Main Line');
    expect(bookVariant('Bishop’s Opening: Urusov Gambit', '')).toBe('Urusov Gambit');
  });
  it('wiederholt dabei nicht das Opening', () => {
    const albin = "Queen's Gambit Declined: Albin Countergambit, Normal Line";
    expect(bookVariant(albin, 'Albin Countergambit')).toBe('Normal Line');
    expect(bookVariant('Indian Defense: Budapest Gambit Accepted, Main Line', 'Budapest Gambit')).toBe('Main Line');
  });
  it('schreibt Züge deutsch', () => {
    expect(bookVariant('Albin Countergambit: Fianchetto Variation, Bg4 Line', '')).toBe('Fianchetto Variation, Lg4 Line');
    expect(t('4.g3 Bb7 5.Lg2 Le7 6.0-0 O-O').name).toBe('4.g3 Lb7 5.Lg2 Le7 6.0-0 0-0');
  });
  it('nimmt Namen ohne Doppelpunkt ganz', () => {
    expect(bookVariant('Semi-Slav Defense', 'Slav Defense')).toBe('Semi-Slav Defense');
  });
});

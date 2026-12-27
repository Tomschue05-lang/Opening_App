// @ts-nocheck: der Prototyp ist reines JavaScript ohne Typen
import { expect, test } from 'vitest';
import { Chess } from '../../public/prototyp/chess.js';
import { bedroht, strafe } from '../../public/prototyp/grund.js';
import { antwort } from '../../public/prototyp/gegner.js';
import { runde } from '../../public/prototyp/lektion.js';
import { kuerze, lektion } from '../../public/prototyp/lektionen.js';

const spiele = (weg) => { const c = new Chess(); weg.split(' ').forEach((s) => c.move(s)); return c; };
const caro = lektion({ id: 'caro-kann', side: 'black' });

test('Runden: erst drei neue Züge, dann je zwei, am Ende der ganze Weg', () => {
  const eigene = [1, 3, 5, 7, 9, 11], kennt = new Set();
  const lauf = [];
  for (let i = 0; i < 4; i++) { const r = runde(eigene, (x) => kennt.has(x)); r.neu.forEach((x) => kennt.add(x)); lauf.push([r.neu.length, r.bis]); }
  expect(lauf).toEqual([[3, 5], [2, 9], [1, 11], [0, 11]]);
});

test('Caro-Kann: alle Wege sind legal, enden mit einem eigenen Zug, jeder Zug hat einen Satz', () => {
  for (const k of caro.kapitel) for (const w of k.wege) {
    expect(spiele(w).turn()).toBe('w');
    w.split(' ').forEach((s, i) => { if (i % 2) expect(caro.kapitel.some((x) => x.w[s]), `${k.titel}: ${s}`).toBe(true); });
    for (const [ply, f] of Object.entries(k.falsch)) for (const [san, [, folge]] of Object.entries(f)) {
      const c = spiele(w.split(' ').slice(0, +ply).join(' '));
      c.move(san);
      if (folge) c.move(folge);
    }
  }
  for (const [, z] of caro.partie) expect(spiele(z).turn()).toBe('w');
});

test('Kapitelnamen: Caro hat feste, sonst kommt der Name aus book_name ohne Opening-Namen', () => {
  for (const k of caro.kapitel) expect(typeof k.name).toBe('string');
  const o = { id: 'x', side: 'white', groups: [], variations: [{ id: 'a', side: 'white', title: 'Test', book_name: 'Italian Game: Evans Gambit', moves: [{ san: 'e4' }] }] };
  expect(lektion(o).kapitel[0].name).toBe('Evans Gambit');
  expect(lektion(o, 'a').kapitel[0].name).toBe('Evans Gambit');
});

test('Kürzen endet mit einem eigenen Zug', () => {
  expect(kuerze(['a', 'b', 'c', 'd', 'e'], 'w', 2)).toEqual(['a', 'b', 'c']);
  expect(kuerze(['a', 'b', 'c', 'd', 'e'], 'b', 9)).toEqual(['a', 'b', 'c', 'd']);
});

test('Folge eines Fehlers: Der Gegner nimmt, was frei steht', () => {
  expect(strafe(spiele('e4 e5 Nf3'), 'Qg5')).toMatchObject({ zug: { san: 'Nxg5' } });
  expect(strafe(spiele('e4 e5'), 'Nf3')).toBeNull();
  expect(bedroht(spiele('e4 d5 exd5 Qxd5 Nc3'))[0].feld).toBe('d5');
});

test('Der Gegner zieht legal, setzt matt, wenn er kann, und spielt mit festem Zufall gleich', () => {
  expect(antwort(spiele('f3 e5 g4'), () => 0.5).san).toBe('Qh4#');
  const c = spiele('e4 c6 Nf3 d5 exd5');
  expect(antwort(c, () => 0.5).san).toBe(antwort(c, () => 0.5).san);
});

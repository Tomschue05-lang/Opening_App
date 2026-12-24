import { expect, test } from 'vitest';
import type { Opening } from './api';
import { boldShapes, conceptSteps, guideSections } from './guide';

const FEN = 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3'; // 1.e4 c6 2.d4 d5
const board = {
  type: 'board' as const,
  fen: FEN,
  last_move: ['d7', 'd5'],
  shapes: '[%cal Gd5e4]',
  caption: 'Bild',
  orientation: 'b' as const,
};
const guide: Opening['guide'] = [
  { type: 'text', md: '> Merksatz\n\n## Die Idee\nText' },
  board,
  {
    type: 'text',
    md: '## Bauernhebel\n- **...c5** greift an\n- Weiß spielt **e4-e5**\n\n## Stärken\n- fest\n\n## Fallen zum Bestrafen\n- a\n- b\n- c\n- d',
  },
];

test('Hebel werden Pfeile, Felder werden Markierungen, Unmögliches bleibt weg', () => {
  const html = '<strong>...c5</strong> <strong>e4-e5</strong> <strong>...e5</strong> <strong>...d4</strong> <strong>...a4</strong>';
  expect(boldShapes(html, 'Bauernhebel', FEN, 'b')).toEqual([
    { orig: 'c6', dest: 'c5', color: 'green' },
    { orig: 'e4', dest: 'e5', color: 'red' },
    { orig: 'e7', dest: 'e5', color: 'green' },
  ]);
  expect(boldShapes('<strong>d4 und e5</strong> <strong>h-Linie</strong>', 'Wichtige Felder', FEN, 'b')).toEqual([
    { orig: 'd4', color: 'orange' },
    { orig: 'e5', color: 'orange' },
  ]);
});

test('Kapitel: Idee mit Merksatz und Brett, Hebel auf demselben Brett, höchstens drei Fallen, keine Bewertungen', () => {
  expect(guideSections(guide).map((s) => s.title)).toEqual(['', 'Die Idee', 'Bauernhebel', 'Stärken', 'Fallen zum Bestrafen']);
  const s = conceptSteps(guide, 'b');
  expect(s.map((x) => x.title)).toEqual(['Die Idee', 'Bauernhebel', 'Fallen zum Bestrafen']);
  expect(s[0].html).toContain('Merksatz');
  expect(s[0].board?.shapes).toEqual([{ orig: 'd5', dest: 'e4', color: 'green' }]);
  expect(s[1].board?.shapes).toHaveLength(2);
  expect(s[2].html.match(/<li>/g)).toHaveLength(3);
  expect(s[2].board).toBeUndefined();
  expect(conceptSteps([], 'w')).toEqual([]);
});

test('Falle zum Nachspielen: Brett nach dem Fehler, Antwort als Pfeil', () => {
  const md =
    '## Die Idee\nText\n\n## Fallen zum Bestrafen\n- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4: **4.Sxe5?** Antwort: **4...Dg5** (+1,2 für dich, Häufigkeit etwa 40 %). Dame greift e5 und g2 an.\n- Nach 1.e4 e5 2.Dh8: **3.a3?** Antwort: **3...a6**. Unmöglich.';
  const s = conceptSteps([{ type: 'text', md }], 'b');
  expect(s).toHaveLength(2);
  expect(s[1].html).toContain('oft <strong>4.Sxe5?</strong> (etwa 40 %)');
  expect(s[1].html).toContain('Dame greift e5 und g2 an.');
  expect(s[1].board).toMatchObject({
    lastMove: ['f3', 'e5'],
    orientation: 'black',
    shapes: [
      { orig: 'e5', color: 'red' },
      { orig: 'd8', dest: 'g5', color: 'green' },
    ],
  });
});

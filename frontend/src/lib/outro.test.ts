import { expect, test } from 'vitest';
import { outroSteps } from './outro';

const line = ['e4', 'e5', 'Nf3'];
const summary = {
  why: '',
  my_ideas: ['Lc4 zielt auf f7 [%cal Gf1c4]', '0-0 bringt den König in Sicherheit'],
  opponent_ideas: ['...d5 greift an [%cal Rd7d5]'],
  continuation: '2...Sc6 3.Lc4 Sf6 4.0-0: etwa gleich.',
};

test('Gegner, Plan, dann die Fortsetzung Zug für Zug', () => {
  const s = outroSteps(line, 'w', summary);
  expect(s.map((x) => x.title)).toEqual([
    'Das will der Gegner',
    'Dein Plan',
    'So geht es weiter: 2...Sc6',
    'So geht es weiter: 3.Lc4',
    'So geht es weiter: 3...Sf6',
    'So geht es weiter: 4.0-0',
  ]);
  expect(s[0].shapes).toEqual([{ orig: 'd7', dest: 'd5', color: 'red' }]);
  expect(s[2].lead).toBe('Zug des Gegners.');
  expect(s[3].lead).toBe('Dein Zug.');
  expect(s[5]).toMatchObject({ lead: 'Etwa gleich.', sans: ['Nc6', 'Bc4', 'Nf6', 'O-O'] });
});

test('Umwandlung wird erkannt', () => {
  const pawn = ['e4', 'd5', 'exd5', 'c6', 'dxc6', 'a6', 'cxb7', 'a5'];
  expect(outroSteps(pawn, 'w', { ...summary, continuation: '5.bxa8=D: Gewonnen.' }).at(-1)!.sans).toEqual(['bxa8=Q']);
});

test('nicht abspielbar: als Text zeigen statt falsche Züge', () => {
  for (const continuation of ['Matt: Die Partie ist vorbei.', '3.Lc4 Sf6: Passt nicht zur Stellung.', '2...Dh1: Illegal.'])
    expect(outroSteps(line, 'w', { ...summary, continuation }).at(-1)).toMatchObject({ lead: continuation, sans: [] });
  expect(outroSteps(line, 'w', undefined)).toEqual([]);
  expect(outroSteps(line, 'w', { why: '', my_ideas: [], opponent_ideas: [], continuation: '' })).toEqual([]);
});

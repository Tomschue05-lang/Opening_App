import { describe, expect, it } from 'vitest';
import type { ChildRef, Opening, Variation } from './api';
import { searchSections, sectionsOf } from './opening-sections';

const v = (id: string, group: string, sans: string[] = []) =>
  ({ id, group, title: id, intro: '', moves: sans.map((san) => ({ san })) }) as Variation;
const child = (id: string, group: string) => ({ id, group, name: id, description: '' }) as ChildRef;
const group = (id: string): Opening['groups'][number] => ({ id, name: `Gruppe ${id}`, description: '' });

describe('Abschnitte der Opening-Seite', () => {
  it('ordnet Variationen und Unter-Openings ihrer Gruppe zu, leere Gruppen fallen weg', () => {
    const s = sectionsOf({
      groups: [group('a'), group('b'), group('leer')],
      variations: [v('1', 'a'), v('2', 'b')],
      children: [child('alapin', 'b')],
    });
    expect(s.map((x) => [x.name, x.variations.length, x.children.length])).toEqual([
      ['Gruppe a', 1, 0],
      ['Gruppe b', 1, 1],
    ]);
  });
  it('sammelt, was in keiner Gruppe steht, am Ende', () => {
    const s = sectionsOf({ groups: [group('a')], variations: [v('1', 'a'), v('2', '')], children: [child('x', 'fehlt')] });
    expect(s.map((x) => x.name)).toEqual(['Gruppe a', 'Weitere', 'Eigene Systeme']);
  });
  it('zeigt ohne Gruppen einen Abschnitt „Variationen“', () => {
    const s = sectionsOf({ groups: [], variations: [v('1', '')], children: [] });
    expect(s.map((x) => x.name)).toEqual(['Variationen']);
  });
  it('findet Variationen über Züge in deutscher und englischer Notation', () => {
    const s = sectionsOf({ groups: [group('a')], variations: [v('eins', 'a', ['e4', 'Nf3']), v('zwei', 'a', ['d4'])], children: [] });
    const titles = (q: string) => searchSections(s, q).flatMap((x) => x.variations.map((y) => y.id));
    expect(titles('Sf3')).toEqual(['eins']);
    expect(titles('Nf3')).toEqual(['eins']);
    expect(titles('')).toEqual(['eins', 'zwei']);
    expect(titles('xyz')).toEqual([]);
  });
});

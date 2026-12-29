// Prüft die Zuordnung der alten Variationen gegen die echten Inhalte (Backend muss laufen: uv run trainer --api-only).
import { beforeAll, describe, expect, it } from 'vitest';
import type { Opening, Side, Variation } from '../api';
import { chapterOf, extraLines, isTaught } from './extra';
import { NAMES } from './extra-names';
import { loadLesson } from './load';
import type { ExtraLine, Lesson, LessonPart } from './types';

const BASE: string = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.API ?? 'http://127.0.0.1:8000';
const get = async <T>(p: string): Promise<T> => (await fetch(BASE + p)).json();

// ---------- kleine Lektion für die Regeln ----------
const part = (titel: string, weg: string, zu?: number): LessonPart => ({
  titel,
  name: '',
  merk: '',
  wege: [weg],
  w: {},
  fragen: {},
  falsch: {},
  zu,
});
const lesson = {
  side: 'b',
  kapitel: [
    part('Er schlägt', 'e4 c6 d4 d5 exd5 cxd5'),
    part('Er schiebt vorbei', 'e4 c6 d4 d5 e5 Bf5'),
    part('Er greift früh an', 'e4 c6 Bc4 d5'),
    part('Er rückt am Rand vor', 'e4 c6 a4 d5'),
  ],
  vertiefen: [part('Er will Läufer tauschen', 'e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3', 1)],
  partie: [],
  plan: '',
} as Lesson;
const variation = (id: string, weg: string, extra: Partial<Variation> = {}) =>
  ({ id, title: id, side: 'b' as Side, moves: weg.split(' ').map((san) => ({ san })), ...extra }) as unknown as Variation;
const lines = (...variations: Variation[]) => extraLines({ id: 'test', variations } as unknown as Opening, lesson);

describe('extraLines', () => {
  it('ordnet dem Kapitel mit den meisten gemeinsamen Zügen zu, bei Gleichstand null', () => {
    expect(chapterOf('e4 c6 d4 d5 e5 c5'.split(' '), lesson)).toEqual({ zu: 1, ab: 5 });
    expect(chapterOf('e4 c6 d4 d5 Nc3 dxe4'.split(' '), lesson)).toEqual({ zu: null, ab: 4 });
  });
  it('zeigt die Züge ab der Abweichung in deutscher Notation', () => {
    expect(lines(variation('a', 'e4 c6 d4 d5 e5 c5 Nf3 Nc6 Be2'))).toEqual([
      {
        id: 'a',
        zu: 1,
        titel: 'Du rückst auf der Damenseite vor',
        zuege: '3...c5 4.Sf3 Sc6 5.Le2',
        weg: 'e4 c6 d4 d5 e5 c5 Nf3 Nc6 Be2',
        custom: false,
      },
    ]);
  });
  it('lässt weg, was schon in Kapitel oder Vertiefung steckt, und Linien mit der anderen Farbe', () => {
    expect(isTaught('e4 c6 d4 d5 e5 Bf5 Bd3'.split(' '), lesson)).toBe(true);
    expect(lines(variation('drin', 'e4 c6 d4 d5 exd5'), variation('weiss', 'e4 c6 h4', { side: 'w' }))).toEqual([]);
  });
  it('behält eigene Linien immer, damit man sie löschen kann', () => {
    expect(lines(variation('eigen', 'e4 c6 d4 d5 exd5', { custom: true }))).toMatchObject([{ id: 'eigen', custom: true }]);
  });
  it('nennt, was der abweichende Zug tut, und vergibt keinen Namen doppelt', () => {
    const r = lines(
      variation('a', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6'),
      variation('b', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng3 h5'),
      variation('c', 'e4 c6 d4 d5 f3 dxe4 fxe4 e5'),
    ).map((l) => l.titel);
    expect(r).toEqual(['Sein Springer kommt zur Damenseite', 'Er bringt einen Springer ins Spiel', 'Er rückt auf der Königsseite vor']);
  });
});

/** Was mit einer Variation geschieht */
function fate(v: Variation, lesson: Lesson): 'otherSide' | 'taught' | 'listed' {
  if (v.side !== lesson.side) return 'otherSide';
  const taught = isTaught(
    v.moves.map((m) => m.san),
    lesson,
  );
  return taught && !v.custom ? 'taught' : 'listed';
}

describe('alle Openings', () => {
  let all: { opening: Opening; lesson: Lesson; lines: ExtraLine[] }[] = [];
  beforeAll(async () => {
    const { openings } = await get<{ openings: { id: string }[] }>('/api/openings');
    all = await Promise.all(
      openings.map(async ({ id }) => {
        const [opening, l] = await Promise.all([get<Opening>(`/api/openings/${id}`), loadLesson(id)]);
        return { opening, lesson: l!, lines: extraLines(opening, l!) };
      }),
    );
  }, 60_000);

  it('keine Variation verschwindet unbemerkt: gelistet, schon in der Lektion oder mit der anderen Farbe', () => {
    expect(all).toHaveLength(126);
    const count = { listed: 0, taught: 0, otherSide: 0, chapter: 0, rare: 0 };
    for (const { opening, lesson, lines } of all) {
      const listed = new Set(lines.map((l) => l.id));
      expect(listed.size, opening.id).toBe(lines.length);
      for (const v of opening.variations) {
        const why = fate(v, lesson);
        expect(listed.has(v.id), `${opening.id}/${v.id}`).toBe(why === 'listed');
        count[why]++;
        if (why === 'otherSide') continue;
        const { zu } = chapterOf(
          v.moves.map((m) => m.san),
          lesson,
        );
        count[zu === null ? 'rare' : 'chapter']++;
      }
    }
    // Stand der Inhalte vom 30.12.2026; ändern sich Kapitel oder Variationen, hier bewusst nachziehen
    expect(count).toEqual({ listed: 3136, taught: 74, otherSide: 5, chapter: 2240, rare: 970 });
  });

  it('Namen: höchstens sechs Wörter, keine Notation, je Gruppe eindeutig, auch gegen Kapitel und Vertiefungen', () => {
    for (const { opening, lesson, lines } of all) {
      const seen = new Set<string>();
      for (const p of [...lesson.kapitel, ...lesson.vertiefen].map((x, i) => `${x.zu ?? i}|${x.titel}`)) seen.add(p);
      for (const l of lines) {
        const where = `${opening.id}/${l.id}: ${l.titel}`;
        expect(l.titel, where).toMatch(/^\p{Lu}/u);
        expect(l.titel.split(' ').length, where).toBeLessThanOrEqual(6);
        expect(l.titel, where).not.toMatch(/\d|\b[a-h]-|\b[KDTLS]?x?[a-h]\d|→/);
        expect(l.titel, where).not.toMatch(/\.$/);
        const key = `${l.custom ? 'eigene' : l.zu}|${l.titel}`;
        expect(seen.has(key), where).toBe(false);
        seen.add(key);
      }
    }
  });

  it('Namen von Hand gehören zu vorhandenen Variationen und decken ihr Opening ganz ab', () => {
    for (const [id, names] of Object.entries(NAMES)) {
      const o = all.find((x) => x.opening.id === id)!;
      expect(Object.keys(names).sort(), id).toEqual(
        o.opening.variations
          .filter((v) => !v.custom)
          .map((v) => v.id)
          .sort(),
      );
    }
  });
});

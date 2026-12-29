import { Chess, type Square } from 'chess.js';
import { describe, expect, it, test } from 'vitest';
import { loadLesson } from './load';
import { START } from './texts/start';
import { MORE } from './texts/more';
import type { Lesson } from './types';

const ALLE = Object.entries({ ...START, ...MORE });
const teile = (l: Lesson) => [...l.kapitel, ...l.vertiefen];

describe('loadLesson', () => {
  it('kennt alle 126 Openings, je vier Kapitel und sieben Linien zum Vertiefen', async () => {
    expect(ALLE).toHaveLength(126);
    for (const [id] of ALLE) {
      const l = (await loadLesson(id))!;
      expect([l.kapitel.length, l.vertiefen.length], id).toEqual([4, 7]);
      expect(l.partie.length, id).toBeGreaterThan(0);
    }
  });
  it('liefert undefined, wenn es keine Lektion gibt', async () => {
    expect(await loadLesson('gibt-es-nicht')).toBeUndefined();
    expect(await loadLesson('toString')).toBeUndefined();
  });
});

test.each(ALLE)('%s: Wege legal, ein Zug je Stellung, zu jedem ein Satz, Pfeile und Fragen zeigen auf Figuren', (_, l) => {
  const antwort = new Map<string, string>();
  const wege = [...teile(l).flatMap((k) => k.wege.map((w) => ({ w, k }))), ...l.partie.map(([, w]) => ({ w, k: undefined }))];
  for (const { w, k } of wege) {
    const c = new Chess();
    w.split(' ').forEach((s, i, alle) => {
      const wo = `${k?.titel ?? 'Partie'}: ${alle.slice(0, i + 1).join(' ')}`;
      if (k?.fragen[i]) expect(c.get(k.fragen[i][1] as Square), wo).toBeTruthy();
      for (const [san, [, folge]] of Object.entries(k?.falsch[i] ?? {})) {
        const d = new Chess(c.fen());
        d.move(san);
        if (folge) d.move(folge);
      }
      const pos = c.fen().split(' ').slice(0, 4).join(' '),
        ich = c.turn() === l.side;
      c.move(s);
      if (!ich) return;
      expect(antwort.get(pos) ?? s, wo).toBe(s);
      antwort.set(pos, s);
      const satz = k?.w[i + s] ?? k?.w[s] ?? teile(l).find((x) => x.w[s])?.w[s];
      expect(satz, wo).toBeTruthy();
      if (satz?.[1]) expect(c.get(satz[1].slice(0, 2) as Square)?.color, wo).toBe(l.side);
    });
    expect(c.turn(), w).not.toBe(l.side);
  }
});

test.each(ALLE)('%s, Vertiefen: Jede Linie zweigt mit einem Gegnerzug von ihrem Kapitel ab und bringt drei neue Züge', (_, l) => {
  for (const v of l.vertiefen) {
    const a = v.wege[0].split(' '),
      ab = Math.max(...l.kapitel[v.zu!].wege.map((w) => w.split(' ')).map((w) => a.findIndex((s, i) => s !== w[i])));
    expect(ab % 2, v.titel).toBe(l.side === 'w' ? 1 : 0);
    expect(a.length - ab, v.titel).toBeGreaterThanOrEqual(6);
    for (const s of [v.titel, v.merk, ...Object.values(v.w).map((x) => x[0]), ...Object.values(v.fragen).map((x) => x[0])])
      expect(s.split(' ').length, s).toBeLessThanOrEqual(9);
  }
  expect(new Set(l.vertiefen.map((v) => v.titel)).size).toBe(l.vertiefen.length);
});

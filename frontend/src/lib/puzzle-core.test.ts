import { describe, expect, it } from 'vitest';
import type { MixedData, Side, TreeNode } from './api';
import {
  MAX_STATS,
  collectPuzzles,
  emptyPuzzleData,
  judgeMove,
  newSession,
  noteResult,
  opponentReply,
  pickPuzzle,
  recordResult,
  type Puzzle,
  type PuzzleData,
} from './puzzle-core';

const node = (extra: Partial<TreeNode> = {}): TreeNode => ({ children: [], ends: [], ...extra });

/** Baum aus Zuglisten; der Zugname dient zugleich als SAN und UCI. */
function tree(lines: [string, string][]): TreeNode {
  const root = node();
  for (const [moves, id] of lines) {
    let cur = root;
    moves.split(' ').forEach((m, i) => {
      let next = cur.children.find((c) => c.san === m);
      if (!next) {
        next = node({ san: m, uci: m, color: (i % 2 ? 'b' : 'w') as Side });
        cur.children.push(next);
      }
      cur = next;
    });
    const [opening, variation] = id.split('/');
    cur.ends.push({ opening, variation });
  }
  return root;
}

function mixed(w: [string, string][], b: [string, string][] = []): MixedData {
  const variations: MixedData['variations'] = {};
  for (const [, id] of [...w, ...b]) {
    const opening = id.split('/')[0];
    variations[id] = {
      title: `T ${id}`,
      opening,
      opening_name: opening.toUpperCase(),
      summary: { why: '', my_ideas: [], opponent_ideas: [], continuation: '' },
    };
  }
  return { trees: { w: tree(w), b: tree(b) }, counts: { w: w.length, b: b.length }, variations };
}

const fake = (n: number): Puzzle[] =>
  Array.from({ length: n }, (_, i) => ({ key: `k${i}`, side: 'w', path: [], start: node(), context: {} }));

/** Fester Zufall für wiederholbare Läufe. */
function seeded(seed = 1) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

describe('collectPuzzles', () => {
  it('nur eigene Seite am Zug, ab minPly, mit mindestens zwei eigenen Zügen', () => {
    const data = mixed([['a b c d e f g h i', 'o/v']], [['a b c d e f g h i j', 'p/x']]);
    const p = collectPuzzles(data);
    expect(p.map((x) => x.key)).toEqual(['w:a b c d', 'w:a b c d e f', 'b:a b c d e', 'b:a b c d e f g']);
    for (const x of p) {
      expect(x.start).toBe(x.path.at(-1));
      expect(x.start.children[0].color).toBe(x.side);
    }
    expect(collectPuzzles(data, 6).map((x) => x.key)).toEqual(['w:a b c d e f', 'b:a b c d e f g']);
  });

  it('kurze Linie: die letzte mögliche Stellung mit einem eigenen Zug', () => {
    expect(collectPuzzles(mixed([['a b c d e', 'o/v']])).map((x) => x.key)).toEqual(['w:a b c d']);
    expect(collectPuzzles(mixed([['a b c d', 'o/v']]))).toEqual([]);
    expect(collectPuzzles(mixed([['a b', 'o/v']]), 0).map((x) => x.key)).toEqual(['w:']);
  });

  it('Kontext eindeutig und mehrdeutig', () => {
    const one = collectPuzzles(mixed([['a b c d e', 'o/v']]))[0];
    expect(one.context).toEqual({ opening: 'o', openingName: 'O', variation: 'v', title: 'T o/v' });
    const sameOpening = collectPuzzles(
      mixed([
        ['a b c d e f g', 'o/v'],
        ['a b c d e x g', 'o/w'],
      ]),
    )[0];
    expect(sameOpening.context).toEqual({ opening: 'o', openingName: 'O' });
    const two = collectPuzzles(
      mixed([
        ['a b c d e f g', 'o/v'],
        ['a b c d e x g', 'p/w'],
      ]),
    )[0];
    expect(two.context).toEqual({});
  });
});

describe('judgeMove und opponentReply', () => {
  const start = node({
    children: [
      node({ san: 'e4', uci: 'e2e4', alternatives: [{ san: 'c4', uci: 'c2c4', verdict: 'ok', comment: 'geht auch' }] }),
      node({ san: 'd4', uci: 'd2d4', alternatives: [{ san: 'f3', uci: 'f2f3', verdict: 'bad', comment: '' }] }),
    ],
  });
  it('jedes Kind ist richtig', () => {
    expect(judgeMove(start, 'e2e4')).toEqual({ kind: 'right', child: start.children[0] });
    expect(judgeMove(start, 'd2d4')).toEqual({ kind: 'right', child: start.children[1] });
  });
  it('Alternativen ok und bad, sonst falsch', () => {
    expect(judgeMove(start, 'c2c4')).toEqual({ kind: 'ok-alt', comment: 'geht auch' });
    expect(judgeMove(start, 'f2f3')).toEqual({ kind: 'bad-alt', comment: undefined });
    expect(judgeMove(start, 'a2a3')).toEqual({ kind: 'wrong' });
  });
  it('Gegnerzug gewichtet, null am Linienende', () => {
    const n = node({ children: [node({ san: 'x', weight: 0.8 }), node({ san: 'y', weight: 0.2 })] });
    expect(opponentReply(n, () => 0)?.san).toBe('x');
    expect(opponentReply(n, () => 0.9)?.san).toBe('y');
    expect(opponentReply(node())).toBeNull();
  });
});

describe('recordResult', () => {
  it('Serie, Bestwert, Tageszähler; Eingabe bleibt unverändert', () => {
    const d0 = emptyPuzzleData();
    let d = recordResult(d0, 'a', true, '2026-12-20');
    d = recordResult(d, 'a', true, '2026-12-20');
    expect(d).toMatchObject({ streak: 2, best: 2, today: { day: '2026-12-20', n: 2, ok: 2 } });
    d = recordResult(d, 'a', false, '2026-12-21');
    expect(d).toMatchObject({ streak: 0, best: 2, today: { day: '2026-12-21', n: 1, ok: 0 } });
    expect(d.stats.a).toEqual({ n: 3, ok: 2, last: '2026-12-21', again: true });
    expect(recordResult(d, 'a', true, '2026-12-21').stats.a.again).toBe(false);
    expect(d0).toEqual(emptyPuzzleData());
  });
  it('höchstens 2000 Einträge, die ältesten fliegen, der neue bleibt', () => {
    const d: PuzzleData = emptyPuzzleData();
    for (let i = 0; i < MAX_STATS; i++) d.stats[`k${i}`] = { n: 1, ok: 1, last: i === 7 ? '2026-01-01' : '2026-02-01', again: false };
    const a = recordResult(d, 'neu', true, '2025-01-01');
    expect(Object.keys(a.stats)).toHaveLength(MAX_STATS);
    expect(a.stats.neu).toBeDefined();
    expect(a.stats.k7).toBeUndefined();
    const b = recordResult(a, 'neu2', true, '2026-03-01');
    expect(b.stats.neu).toBeUndefined();
    expect(b.stats.k0).toBeDefined();
  });
});

describe('Sitzung und Auswahl', () => {
  it('leerer Vorrat und ein einzelnes Puzzle', () => {
    expect(pickPuzzle([], emptyPuzzleData(), newSession())).toBeNull();
    const all = fake(1);
    expect(pickPuzzle(all, emptyPuzzleData(), noteResult(newSession(), 'k0', false))).toBe(all[0]);
  });
  it('die letzten 10 werden nicht wiederholt', () => {
    const all = fake(15);
    const rnd = seeded();
    let s = newSession();
    const seen: string[] = [];
    for (let i = 0; i < 100; i++) {
      const p = pickPuzzle(all, emptyPuzzleData(), s, rnd)!;
      expect(seen.slice(-10)).not.toContain(p.key);
      seen.push(p.key);
      s = noteResult(s, p.key, true, rnd);
    }
  });
  it('kleiner Vorrat: nie direkt dieselbe', () => {
    const all = fake(2);
    const rnd = seeded(5);
    let s = newSession();
    let last = '';
    for (let i = 0; i < 30; i++) {
      const p = pickPuzzle(all, emptyPuzzleData(), s, rnd)!;
      expect(p.key).not.toBe(last);
      last = p.key;
      s = noteResult(s, p.key, i % 3 !== 0, rnd);
    }
  });
  it('falsch gelöste kommen nach 3 bis 6 anderen wieder', () => {
    for (const size of [3, 20]) {
      for (const [r, wait] of [
        [0, 3],
        [0.99, 6],
      ]) {
        const all = fake(size);
        const rnd = seeded(3);
        let s = noteResult(newSession(), 'k0', false, () => r);
        for (let i = 0; i < wait; i++) {
          const p = pickPuzzle(all, emptyPuzzleData(), s, rnd)!;
          expect(p.key).not.toBe('k0');
          s = noteResult(s, p.key, true, rnd);
        }
        expect(pickPuzzle(all, emptyPuzzleData(), s, rnd)!.key).toBe('k0');
        expect(noteResult(s, 'k0', true).queue).toEqual([]);
      }
    }
  });
  it('again aus früheren Sitzungen mit etwa 30 Prozent', () => {
    const all = fake(50);
    const data = emptyPuzzleData();
    data.stats.k9 = { n: 1, ok: 0, last: '2026-12-01', again: true };
    const rnd = seeded(11);
    let hits = 0;
    for (let i = 0; i < 2000; i++) if (pickPuzzle(all, data, newSession(), rnd)!.key === 'k9') hits++;
    expect(hits / 2000).toBeGreaterThan(0.25);
    expect(hits / 2000).toBeLessThan(0.37);
  });
  it('selten gesehene werden bevorzugt', () => {
    const all = fake(2);
    const data = emptyPuzzleData();
    data.stats.k0 = { n: 9, ok: 9, last: '2026-12-01', again: false };
    expect(pickPuzzle(all, data, newSession(), () => 0.2)!.key).toBe('k1');
  });
});

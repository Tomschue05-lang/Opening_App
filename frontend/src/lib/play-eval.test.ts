import { describe, expect, it, vi } from 'vitest';
import type { Analysis } from './engine';
import { checkmateScore, endScore, evaluate, mapLimit, type EngineLike } from './play-eval';
import { applyGame, type RatingInput } from './rating';
import { defaultStore } from './progress-core';

function fakeEngine(mode: 'ok' | 'silent' | 'failed' | 'fails-later' | 'mate'): EngineLike & { stopped: number } {
  const ls = new Set<() => void>();
  const e: EngineLike & { stopped: number } = {
    failed: mode === 'failed',
    stopped: 0,
    analyse(fen, _o, cb) {
      if (mode === 'ok') cb({ fen, lines: [{ score: { cp: 35 }, pv: ['e2e4'], depth: 10 }], depth: 10, done: true } as Analysis);
      if (mode === 'mate') cb({ fen, lines: [{ score: { mate: 3 }, pv: ['d1h5'], depth: 10 }], depth: 10, done: true } as Analysis);
      if (mode === 'fails-later')
        setTimeout(() => {
          e.failed = true;
          ls.forEach((f) => f());
        }, 10);
    },
    stop() {
      e.stopped++;
    },
    onStatus(f) {
      ls.add(f);
      return () => ls.delete(f);
    },
  };
  return e;
}

describe('evaluate', () => {
  it('liefert die beste Linie', async () => {
    expect((await evaluate(fakeEngine('ok'), 'x', {}))?.score).toEqual({ cp: 35 });
  });
  it('Engine fehlt: null', async () => {
    expect(await evaluate(fakeEngine('failed'), 'x', {})).toBeNull();
  });
  it('Engine fällt später aus: null', async () => {
    expect(await evaluate(fakeEngine('fails-later'), 'x', {}, 1000)).toBeNull();
  });
  it('Zeitüberschreitung: null und Suche abgebrochen', async () => {
    vi.useFakeTimers();
    const e = fakeEngine('silent');
    const p = evaluate(e, 'x', {}, 500);
    vi.advanceTimersByTime(600);
    expect(await p).toBeNull();
    expect(e.stopped).toBe(1);
    vi.useRealTimers();
  });
});

describe('Matt', () => {
  it('Stockfish-Matt bleibt Matt, aus Sicht des Lernenden', () => {
    expect(endScore({ mate: 3 }, 'w')).toEqual({ cpEnd: 10000, mate: 1 });
    expect(endScore({ mate: 3 }, 'b')).toEqual({ cpEnd: -10000, mate: -1 });
    expect(endScore({ mate: -2 }, 'b')).toEqual({ cpEnd: 10000, mate: 1 });
    expect(endScore({ cp: 120 }, 'b')).toEqual({ cpEnd: -120 });
  });
  it('Schachmatt: der Spieler am Zug ist matt', () => {
    expect(checkmateScore('b', 'w').mate).toBe(1);
    expect(checkmateScore('w', 'w').mate).toBe(-1);
  });
  it('Wertung: Matt zählt als Matt (P=1/0), nicht als Stellung', () => {
    const base: RatingInput = {
      date: '',
      side: 'w',
      eloOpp: 1500,
      moves: ['e4'],
      theoryEnd: null,
      deviatedBy: null,
      cpEnd: 0,
      ownBookMoves: 1,
      ownRepertoireMoves: 1,
      ownMovesUntilTheoryEnd: 1,
    };
    const win = applyGame(defaultStore(), { ...base, ...checkmateScore('b', 'w') });
    expect(win.breakdown.mate).toBe(1);
    expect(win.breakdown.P).toBe(1);
    const loss = applyGame(defaultStore(), { ...base, ...endScore({ mate: -4 }, 'w') });
    expect(loss.breakdown.mate).toBe(-1);
    expect(loss.breakdown.P).toBe(0);
  });
});

describe('mapLimit', () => {
  it('begrenzt Gleichzeitigkeit und erhält die Reihenfolge', async () => {
    let now = 0;
    let max = 0;
    const r = await mapLimit([1, 2, 3, 4, 5, 6, 7], 3, async (x) => {
      max = Math.max(max, ++now);
      await new Promise((res) => setTimeout(res, 5));
      now--;
      return x * 2;
    });
    expect(r).toEqual([2, 4, 6, 8, 10, 12, 14]);
    expect(max).toBeLessThanOrEqual(3);
  });
});

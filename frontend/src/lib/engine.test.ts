import { afterEach, describe, expect, it, vi } from 'vitest';
import { Engine, type Analysis } from './engine';

const FEN_A = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FEN_B = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const FEN_C = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2';

function mockWorker() {
  const sent: string[] = [];
  const w: { postMessage: (s: string) => void; terminate: () => void; onmessage?: (e: { data: string }) => void; onerror?: () => void } = {
    postMessage: (s) => sent.push(s),
    terminate: () => {},
  };
  vi.stubGlobal('Worker', function () {
    return w;
  });
  const say = (l: string) => w.onmessage?.({ data: l });
  return { sent, say };
}

afterEach(() => vi.unstubAllGlobals());

describe('Engine: verdrängte Aufträge enden mit „abgebrochen“', () => {
  it('wartender Auftrag wird beim Verdrängen aufgelöst', () => {
    const { say } = mockWorker();
    const e = new Engine();
    const got: Record<string, Analysis[]> = { A: [], B: [], C: [] };
    e.analyse(FEN_A, {}, (a) => got.A.push(a));
    say('uciok');
    say('readyok');
    e.analyse(FEN_B, {}, (a) => got.B.push(a));
    e.analyse(FEN_C, {}, (a) => got.C.push(a));
    expect(got.B).toHaveLength(1);
    expect(got.B[0]).toMatchObject({ done: true, aborted: true, lines: [] });
  });

  it('laufender, gestoppter Auftrag meldet sich nach bestmove', () => {
    const { say } = mockWorker();
    const e = new Engine();
    const got: Analysis[] = [];
    e.analyse(FEN_A, {}, (a) => got.push(a));
    say('uciok');
    say('readyok');
    e.analyse(FEN_B, {}, () => {});
    expect(got).toHaveLength(0);
    say('bestmove e2e4');
    expect(got).toHaveLength(1);
    expect(got[0].aborted).toBe(true);
    expect(e.cached(FEN_A)).toBeUndefined();
  });

  it('regulär beendeter Auftrag bleibt unverändert', () => {
    const { say } = mockWorker();
    const e = new Engine();
    const got: Analysis[] = [];
    e.analyse(FEN_A, {}, (a) => got.push(a));
    say('uciok');
    say('readyok');
    say('info depth 10 multipv 1 score cp 20 pv e2e4 e7e5');
    say('bestmove e2e4');
    expect(got.at(-1)).toMatchObject({ done: true });
    expect(got.at(-1)?.aborted).toBeUndefined();
    expect(e.cached(FEN_A)).toBeDefined();
  });
});

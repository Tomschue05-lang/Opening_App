import { Chess } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import { describeWrongMove, fenAfter, fmtPawns, materialLoss } from './wrong-move';

const pos = (...san: string[]) => {
  const g = new Chess();
  san.forEach((m) => g.move(m));
  return g.fen();
};

describe('fmtPawns', () => {
  it('eine Nachkommastelle mit Komma', () => {
    expect(fmtPawns({ cp: 183 })).toBe('+1,8');
    expect(fmtPawns({ cp: -180 })).toBe('−1,8');
    expect(fmtPawns({ cp: 4 })).toBe('0,0');
    expect(fmtPawns({ mate: -3 })).toBe('−M3');
  });
});

describe('describeWrongMove', () => {
  it('Weiß stellt den Springer ein', () => {
    const fen = pos('e4', 'e5', 'Nf3', 'd6');
    const r = describeWrongMove(fen, 'f3g5', { score: { cp: -250 }, pv: ['d8g5', 'd2d4'], depth: 12 }, { cp: 40 });
    expect(r).toEqual({ kind: 'bad', text: 'Verliert den Springer: …Dxg5', arrow: { from: 'd8', to: 'g5' } });
  });

  it('Schwarz stellt die Dame ein', () => {
    const fen = pos('e4', 'e5', 'Nf3');
    const r = describeWrongMove(fen, 'd8g5', { score: { cp: 850 }, pv: ['f3g5', 'h7h6'], depth: 12 }, { cp: 30 });
    expect(r?.text).toBe('Verliert die Dame: Sxg5');
    expect(r?.arrow).toEqual({ from: 'f3', to: 'g5' });
  });

  it('kleiner Abstand zum Linienzug: auch spielbar, ohne Pfeil', () => {
    const fen = pos('e4', 'e5');
    const r = describeWrongMove(fen, 'b1c3', { score: { cp: 15 }, pv: ['g8f6'], depth: 12 }, { cp: 35 });
    expect(r).toEqual({ kind: 'ok', text: 'Auch spielbar, aber hier lernst du einen anderen Zug.' });
  });

  it('für Schwarz zählt der Abstand mit umgekehrtem Vorzeichen', () => {
    const fen = pos('e4');
    // nach dem Linienzug −0,2, nach dem falschen Zug +0,5: Schwarz verliert 0,7
    const r = describeWrongMove(fen, 'g7g5', { score: { cp: 50 }, pv: ['d2d4'], depth: 12 }, { cp: -20 });
    expect(r?.kind).toBe('bad');
    expect(r?.text).toBe('Nach d4 steht Weiß besser (+0,5)');
  });

  it('erlaubt Matt in 1 mit Zug', () => {
    const fen = pos('f3', 'e5');
    const r = describeWrongMove(fen, 'g2g4', { score: { mate: -1 }, pv: ['d8h4'], depth: 12 }, { cp: -60 });
    expect(r).toEqual({ kind: 'bad', text: 'Erlaubt Matt: …Dh4#', arrow: { from: 'd8', to: 'h4' } });
  });

  it('erlaubt Matt in 2', () => {
    const fen = pos('f3', 'e5');
    const r = describeWrongMove(fen, 'g2g4', { score: { mate: -2 }, pv: ['d8h4'], depth: 12 }, { cp: -60 });
    expect(r?.text).toBe('Erlaubt Matt in 2');
  });

  it('deutlich schlechter ohne Materialverlust', () => {
    const fen = pos('e4', 'e5');
    const r = describeWrongMove(fen, 'e1e2', { score: { cp: -190 }, pv: ['b8c6'], depth: 12 }, { cp: 30 });
    expect(r?.text).toBe('Nach …Sc6 steht Schwarz deutlich besser (−1,9)');
  });

  it('schwächer, aber kein Vorteil für den Gegner', () => {
    const fen = pos('e4', 'e5');
    const r = describeWrongMove(fen, 'a2a3', { score: { cp: 10 }, pv: ['g8f6'], depth: 12 }, { cp: 60 });
    expect(r?.text).toBe('Schwächer als der Zug der Linie: …Sf6 (+0,1)');
  });

  it('ohne Engine-Ergebnis oder bei illegalem Zug: null', () => {
    const fen = pos('e4', 'e5');
    expect(describeWrongMove(fen, 'g1f3', undefined, { cp: 30 })).toBeNull();
    expect(describeWrongMove(fen, 'g1f3', { score: { cp: 0 }, pv: ['b8c6'], depth: 1 }, undefined)).toBeNull();
    expect(describeWrongMove(fen, 'e1e3', { score: { cp: 0 }, pv: [], depth: 1 }, { cp: 30 })).toBeNull();
  });
});

describe('materialLoss', () => {
  it('stehen gelassener Läufer', () => {
    // 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.d3?: …axb5
    const fen = fenAfter(pos('e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6'), 'd2d3')!;
    const r = materialLoss(fen, ['a6b5', 'c2c3'], 'w');
    expect(r).toEqual({ net: 3, top: 'b' });
  });
  it('Schlagen und Zurückschlagen ist ausgeglichen', () => {
    const fen = pos('e4', 'd5');
    expect(materialLoss(fen, ['e4d5', 'd8d5'], 'b').net).toBe(0);
  });
});

describe('requestWrongMove (Engine gemockt)', () => {
  const fen = pos('e4', 'e5', 'Nf3', 'd6');
  const bad = { fen: '', lines: [{ score: { cp: -250 }, pv: ['d8g5'], depth: 12 }], depth: 12, done: true };

  async function load(
    analyse: (fen: string, o: { movetime?: number }, cb: (a: unknown) => void) => void,
    cached: () => unknown = () => undefined,
  ) {
    vi.resetModules();
    vi.doMock('./engine', async (orig) => ({
      ...(await orig<typeof import('./engine')>()),
      engine: { failed: false, analyse, cached },
    }));
    return import('./wrong-move');
  }

  it('eine Suche, Budget insgesamt höchstens 400 ms', async () => {
    const times: number[] = [];
    const m = await load(
      (_f, o, cb) => {
        times.push(o.movetime ?? 0);
        cb(bad);
      },
      () => ({ lines: [{ score: { cp: 40 }, pv: [], depth: 10 }] }),
    );
    const r = await m.requestWrongMove(fen, 'f3g5', 'g1f3');
    expect(times).toEqual([400]);
    expect(r?.kind).toBe('bad');
  });

  it('ohne Cache teilen sich beide Suchen das Budget', async () => {
    const times: number[] = [];
    const m = await load((_f, o, cb) => {
      times.push(o.movetime ?? 0);
      cb(bad);
    });
    await m.requestWrongMove(fen, 'f3g5', 'g1f3');
    expect(times.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(400);
  });

  it('verdrängte Suche wird einmal wiederholt', async () => {
    let n = 0;
    const m = await load(
      (_f, _o, cb) => cb(n++ === 0 ? { fen: '', lines: [], depth: 0, done: true, aborted: true } : bad),
      () => ({ lines: [{ score: { cp: 40 }, pv: [], depth: 10 }] }),
    );
    const r = await m.requestWrongMove(fen, 'f3g5', 'g1f3');
    expect(n).toBe(2);
    expect(r?.arrow).toBeDefined();
  });

  it('zweimal abgebrochen: Kurzform ohne Pfeil', async () => {
    const m = await load((_f, _o, cb) => cb({ fen: '', lines: [], depth: 0, done: true, aborted: true }));
    const r = await m.requestWrongMove(fen, 'f3g5', 'g1f3');
    expect(r).toEqual({ kind: 'bad', text: 'Schwächer als der Zug der Linie.' });
  });
});

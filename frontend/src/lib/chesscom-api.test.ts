import { afterEach, describe, expect, it, vi } from 'vitest';
import { chesscomApi } from './chesscom-api';

afterEach(() => vi.unstubAllGlobals());

const raw = {
  id: 'g1',
  url: 'https://www.chess.com/game/live/1',
  date: '2026-12-01',
  side: 'w',
  me: { name: 'tom', rating: 1500 },
  opponent: { name: 'x', rating: 1400 },
  result: 'win',
  time_class: 'blitz',
  moves: ['e4', 'e5'],
  accuracies: null,
  opening: { id: null, name: 'King’s Pawn Game', in_repertoire: false },
  theory_end: null,
  left_repertoire_at: null,
};

describe('chesscomApi.allGames (Warehouse, P11b)', () => {
  it('liest vom Warehouse-Endpunkt und gibt den ETag weiter', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ games: [raw] }), { headers: { etag: '"a"' } }));
    vi.stubGlobal('fetch', fetchMock);
    const r = await chesscomApi.allGames('Tom_1', '"old"');
    expect(String(fetchMock.mock.calls[0]![0])).toMatch(/^\/api\/warehouse\/chesscom\/Tom_1\/games\?months=0&time_classes=/);
    expect(fetchMock.mock.calls[0]![1]).toEqual({ headers: { 'If-None-Match': '"old"' } });
    expect(r).toMatchObject({ etag: '"a"', data: [{ id: 'g1', my_rating: 1500, theory_end: 2 }] });
  });

  it('304 heißt: Stand gilt weiter', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 304 })),
    );
    expect(await chesscomApi.allGames('Tom_1', '"a"')).toEqual({ notModified: true });
  });
});

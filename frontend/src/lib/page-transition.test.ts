import { describe, expect, it, vi } from 'vitest';
vi.stubGlobal('window', globalThis);
const { direction, boardMoves } = await import('./page-transition');

describe('direction', () => {
  it('Tab ↔ Tab überblendet', () => {
    expect(direction({ page: 'home' }, { page: 'rating' })).toBe('tab');
    expect(direction({ page: 'play' }, { page: 'insights', query: '' })).toBe('tab');
  });
  it('Analyse gehört zu Insights', () => {
    expect(direction({ page: 'insights', query: '' }, { page: 'analyse' })).toBe('forward');
    expect(direction({ page: 'analyse' }, { page: 'insight', color: 'w', opening: 'a', query: '' })).toBe('back');
  });
  it('tiefer = forward, höher = back', () => {
    expect(direction({ page: 'home' }, { page: 'opening', opening: 'a' })).toBe('forward');
    expect(direction({ page: 'opening', opening: 'a' }, { page: 'train', opening: 'a', variation: 'v' })).toBe('forward');
    expect(direction({ page: 'train', opening: 'a', variation: 'v' }, { page: 'home' })).toBe('back');
  });
  it('gleiche Route mit anderem Parameter: tab, bei Zurück-Taste back', () => {
    const a = { page: 'opening', opening: 'a' } as const;
    const b = { page: 'opening', opening: 'b' } as const;
    expect(direction(a, b)).toBe('tab');
    expect(direction(a, b, true)).toBe('back');
  });
  it('Tabwechsel bleibt auch bei Zurück-Taste tab', () => {
    expect(direction({ page: 'rating' }, { page: 'home' }, true)).toBe('tab');
  });
});

describe('boardMoves', () => {
  const opening = { page: 'opening', opening: 'a' } as const;
  const learn = { page: 'learn', opening: 'a' } as const;
  it('zur Opening-Seite gleitet nur das Brett, zur Lektion bleibt es stehen', () => {
    expect(boardMoves({ page: 'home' }, opening)).toBe(true);
    expect(boardMoves(opening, learn)).toBe(true);
    expect(boardMoves(learn, opening)).toBe(true);
  });
  it('alle anderen Wechsel überblenden', () => {
    expect(boardMoves(opening, { page: 'home' })).toBe(false);
    expect(boardMoves({ page: 'home' }, learn)).toBe(false);
    expect(boardMoves(opening, { page: 'train', opening: 'a', variation: 'v' })).toBe(false);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearNameCache, fetchLine, nameAt, shortName, splitName, type BookLine } from './opening-name';

const line: BookLine = {
  theory_end: 4,
  plies: [
    { in_book: true, in_repertoire: true, name: '' },
    { in_book: true, in_repertoire: true, name: 'Pirc Defense' },
    { in_book: true, in_repertoire: true, name: 'Pirc Defense' },
    { in_book: true, in_repertoire: true, name: 'Pirc Defense: Classical Variation' },
    { in_book: false, in_repertoire: false, name: '' },
  ],
};

describe('nameAt', () => {
  it('leer vor dem ersten Zug und ohne Treffer', () => {
    expect(nameAt(line, 0)).toBe('');
    expect(nameAt(line, 1)).toBe('');
    expect(nameAt(null, 3)).toBe('');
  });
  it('wechselt mit dem Halbzug', () => {
    expect(nameAt(line, 2)).toBe('Pirc Defense');
    expect(nameAt(line, 4)).toBe('Pirc Defense: Classical Variation');
  });
  it('behält den letzten Namen außerhalb des Buchs', () => {
    expect(nameAt(line, 5)).toBe('Pirc Defense: Classical Variation');
    expect(nameAt(line, 99)).toBe('Pirc Defense: Classical Variation');
  });
});

describe('splitName', () => {
  it('trennt Familie und Variante', () => {
    expect(splitName('Pirc Defense: Main Line, Byrne Variation')).toEqual({
      family: 'Pirc Defense',
      variant: 'Main Line, Byrne Variation',
    });
    expect(splitName('Pirc Defense')).toEqual({ family: 'Pirc Defense', variant: '' });
  });
});

describe('shortName', () => {
  it('nimmt den Teil hinter dem Doppelpunkt, sonst den ganzen Namen', () => {
    expect(shortName('Caro-Kann Defense: Alien Gambit')).toBe('Alien Gambit');
    expect(shortName('Ruy Lopez')).toBe('Ruy Lopez');
    expect(shortName('Ruy Lopez: ')).toBe('Ruy Lopez: ');
  });
});

describe('fetchLine', () => {
  beforeEach(clearNameCache);
  it('cacht je Zugfolge', async () => {
    const f = vi.fn(async () => ({ ok: true, json: async () => line }) as Response);
    await fetchLine(['e4', 'd6'], f as unknown as typeof fetch);
    await fetchLine(['e4', 'd6'], f as unknown as typeof fetch);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('Fehler ergeben null, leere Zugfolge fragt nicht', async () => {
    const f = vi.fn(async () => ({ ok: false }) as Response);
    expect(await fetchLine(['e4'], f as unknown as typeof fetch)).toBeNull();
    expect(await fetchLine([], f as unknown as typeof fetch)).toEqual({ plies: [], theory_end: null });
    expect(f).toHaveBeenCalledTimes(1);
  });
});

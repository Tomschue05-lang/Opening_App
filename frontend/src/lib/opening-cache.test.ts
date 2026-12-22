import { describe, expect, it, vi } from 'vitest';
import { Shelf } from './opening-cache';

describe('Shelf', () => {
  it('fragt je Schlüssel nur einmal und gibt den Wert danach sofort', async () => {
    const fetcher = vi.fn((k: string) => Promise.resolve(k.toUpperCase()));
    const shelf = new Shelf(fetcher);
    expect(shelf.peek('a')).toBeUndefined();
    const [x, y] = await Promise.all([shelf.get('a'), shelf.get('a')]);
    expect([x, y]).toEqual(['A', 'A']);
    expect(shelf.peek('a')).toBe('A');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('lädt nach Ablauf und nach clear() neu', async () => {
    let now = 0;
    const fetcher = vi.fn(() => Promise.resolve(now));
    const shelf = new Shelf(fetcher, 100, () => now);
    await shelf.get('a');
    now = 99;
    expect(await shelf.get('a')).toBe(0);
    now = 100;
    expect(shelf.peek('a')).toBeUndefined();
    expect(await shelf.get('a')).toBe(100);
    shelf.clear();
    expect(shelf.peek('a')).toBeUndefined();
    await shelf.get('a');
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('merkt sich Fehler nicht', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('weg')).mockResolvedValueOnce('da');
    const shelf = new Shelf(fetcher);
    await expect(shelf.get('a')).rejects.toThrow('weg');
    expect(await shelf.get('a')).toBe('da');
  });
});

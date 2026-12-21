import { describe, expect, it, vi } from 'vitest';
import { cacheKey, createPartienCache, idbKV, memoryKV, type Fetched } from './partien-cache';

describe('partien-cache', () => {
  it('speichert je Nutzer (ohne Groß/klein) und Art', async () => {
    const c = createPartienCache(memoryKV());
    await c.put('Anna', 'games', [1, 2], '"e1"', 5);
    expect(await c.get('anna', 'games')).toEqual({ etag: '"e1"', data: [1, 2], savedAt: 5 });
    expect(await c.get('anna', 'analysis')).toBeUndefined();
    expect(await c.get('bert', 'games')).toBeUndefined();
    expect(cacheKey('Anna', 'games')).toBe(cacheKey('anna', 'games'));
  });

  it('erster Abruf ohne ETag speichert die Antwort', async () => {
    const c = createPartienCache(memoryKV());
    const fetcher = vi.fn(async (): Promise<Fetched<number[]>> => ({ data: [1], etag: '"a"' }));
    expect(await c.refresh('anna', 'games', fetcher)).toEqual({ data: [1], changed: true });
    expect(fetcher).toHaveBeenCalledWith(undefined);
    expect((await c.get('anna', 'games'))?.etag).toBe('"a"');
  });

  it('304 behält den gespeicherten Stand, ohne Änderung', async () => {
    const c = createPartienCache(memoryKV());
    await c.put('anna', 'games', [1], '"a"');
    const fetcher = vi.fn(async (): Promise<Fetched<number[]>> => ({ notModified: true }));
    expect(await c.refresh('anna', 'games', fetcher)).toEqual({ data: [1], changed: false });
    expect(fetcher).toHaveBeenCalledWith('"a"');
  });

  it('neue Daten ersetzen den alten Stand samt ETag', async () => {
    const c = createPartienCache(memoryKV());
    await c.put('anna', 'games', [1], '"a"');
    const r = await c.refresh('anna', 'games', async () => ({ data: [1, 2], etag: '"b"' }));
    expect(r).toEqual({ data: [1, 2], changed: true });
    expect(await c.get('anna', 'games')).toMatchObject({ data: [1, 2], etag: '"b"' });
  });

  it('304 ohne eigenen Stand holt ohne ETag neu', async () => {
    const c = createPartienCache(memoryKV());
    const fetcher = vi.fn(async (etag?: string): Promise<Fetched<number[]>> =>
      etag === undefined && fetcher.mock.calls.length > 1 ? { data: [3] } : { notModified: true },
    );
    expect(await c.refresh('anna', 'games', fetcher)).toEqual({ data: [3], changed: true });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('Fehler beim Abruf lassen den gespeicherten Stand stehen', async () => {
    const c = createPartienCache(memoryKV());
    await c.put('anna', 'games', [1], '"a"');
    await expect(c.refresh('anna', 'games', async () => Promise.reject(new Error('offline')))).rejects.toThrow('offline');
    expect((await c.get('anna', 'games'))?.data).toEqual([1]);
  });

  it('clear löscht beide Arten eines Nutzers, andere bleiben', async () => {
    const c = createPartienCache(memoryKV());
    await c.put('anna', 'games', [1]);
    await c.put('anna', 'analysis', { results: {} });
    await c.put('bert', 'games', [2]);
    await c.clear('Anna');
    expect(await c.get('anna', 'games')).toBeUndefined();
    expect(await c.get('anna', 'analysis')).toBeUndefined();
    expect((await c.get('bert', 'games'))?.data).toEqual([2]);
  });

  it('ohne IndexedDB fällt idbKV auf den Speicher zurück', async () => {
    const kv = idbKV();
    await kv.set('k', 1);
    expect(await kv.get('k')).toBe(1);
  });
});

describe('partien-cache Speicher', () => {
  it('liest nach dem ersten Treffer nicht mehr aus dem KV', async () => {
    const kv = memoryKV();
    await kv.set(cacheKey('anna', 'games'), { data: [1], savedAt: 1 });
    const get = vi.spyOn(kv, 'get');
    const c = createPartienCache(kv);
    expect((await c.get('anna', 'games'))?.data).toEqual([1]);
    expect((await c.get('anna', 'games'))?.data).toEqual([1]);
    expect(get).toHaveBeenCalledTimes(1);
  });
});

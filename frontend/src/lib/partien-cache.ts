// Letzte Antworten zu den chess.com-Partien im Browser (I18): sofort anzeigen, dann im Hintergrund mit ETag prüfen.
// IndexedDB, weil die Partien für localStorage zu groß sind. Ohne IndexedDB (Tests, privates Fenster) im Speicher.

export const CACHE_VERSION = 1;

export interface CacheEntry<T> {
  etag?: string;
  data: T;
  savedAt: number;
}

/** Schlüssel-Wert-Speicher; in Tests ein Map-Ersatz. */
export interface KV {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
}

/** Antwort eines bedingten Abrufs: unverändert (304) oder neue Daten mit ETag. */
export type Fetched<T> = { notModified: true } | { notModified?: false; data: T; etag?: string };

export function memoryKV(): KV {
  const m = new Map<string, unknown>();
  return {
    get: async (k) => m.get(k),
    set: async (k, v) => void m.set(k, v),
    del: async (k) => void m.delete(k),
  };
}

const DB = 'opening-trainer-partien';
const STORE = 'antworten';

export function idbKV(): KV {
  if (typeof indexedDB === 'undefined') return memoryKV();
  let db: Promise<IDBDatabase> | undefined;
  const open = () =>
    (db ??= new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  const run = <R>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<R>) =>
    open().then(
      (d) =>
        new Promise<R>((resolve, reject) => {
          const req = fn(d.transaction(STORE, mode).objectStore(STORE));
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        }),
    );
  return {
    get: (k) => run('readonly', (s) => s.get(k)).catch(() => undefined),
    set: (k, v) => run('readwrite', (s) => s.put(v, k)).then(() => undefined, () => undefined),
    del: (k) => run('readwrite', (s) => s.delete(k)).then(() => undefined, () => undefined),
  };
}

export type Kind = 'games' | 'analysis';
const KINDS: Kind[] = ['games', 'analysis'];
export const cacheKey = (user: string, kind: Kind) => `v${CACHE_VERSION}:${kind}:${user.toLowerCase()}`;

export function createPartienCache(kv: KV = idbKV()) {
  // Zusätzlich im Speicher: Zurück auf die Seite braucht dann nicht einmal IndexedDB
  const mem = new Map<string, CacheEntry<unknown>>();
  async function get<T>(user: string, kind: Kind): Promise<CacheEntry<T> | undefined> {
    const k = cacheKey(user, kind);
    const hit = mem.get(k) ?? ((await kv.get(k)) as CacheEntry<unknown> | undefined);
    if (!hit || typeof hit !== 'object' || !('data' in hit)) return undefined;
    mem.set(k, hit);
    return hit as CacheEntry<T>;
  }
  function put<T>(user: string, kind: Kind, data: T, etag?: string, now = Date.now()): Promise<void> {
    const e: CacheEntry<T> = { etag, data, savedAt: now };
    mem.set(cacheKey(user, kind), e);
    return kv.set(cacheKey(user, kind), e);
  }

  return {
    get,
    put,
    clear: (user: string) =>
      Promise.all(
        KINDS.map((k) => {
          mem.delete(cacheKey(user, k));
          return kv.del(cacheKey(user, k));
        }),
      ).then(() => undefined),
    /**
     * Ein Schritt stale-while-revalidate: mit dem gespeicherten ETag abrufen. Bei 304 bleibt der gespeicherte
     * Stand, sonst wird der neue gespeichert. `changed` sagt, ob sich die Anzeige ändern muss.
     */
    async refresh<T>(user: string, kind: Kind, fetcher: (etag?: string) => Promise<Fetched<T>>): Promise<{ data: T; changed: boolean }> {
      const cached = await get<T>(user, kind);
      let r = await fetcher(cached?.etag);
      if (r.notModified) {
        if (cached) return { data: cached.data, changed: false };
        r = await fetcher(); // 304 ohne eigenen Stand: ohne ETag neu holen
        if (r.notModified) throw new Error('304 ohne gespeicherte Daten');
      }
      await put(user, kind, r.data, r.etag);
      return { data: r.data, changed: true };
    },
  };
}

export type PartienCache = ReturnType<typeof createPartienCache>;
export const partienCache = createPartienCache();

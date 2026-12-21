import { describe, expect, it } from 'vitest';
import { PROFILE_KEY, readLocal, resolveName, writeName, writeRemoved } from './profile-core';

function storage(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}
const cc = (username: string) => ({ platform: 'chesscom', username });
const none = { user: null, removed: null };

describe('resolveName', () => {
  it('Backend gilt vor lokal und Warehouse', () => {
    expect(resolveName('server', { user: 'lokal', removed: null }, [cc('wh')])).toEqual({ name: 'server', write: null });
  });
  it('lokaler Name wandert ins Backend', () => {
    expect(resolveName(null, { user: 'lokal', removed: null }, [cc('wh')])).toEqual({ name: 'lokal', write: 'put' });
  });
  it('genau ein chess.com-Konto aus dem Warehouse wird übernommen', () => {
    expect(resolveName(null, none, [cc('wh'), { platform: 'lichess', username: 'li' }])).toEqual({ name: 'wh', write: 'put' });
  });
  it('mehrere oder keine Konten: nichts', () => {
    expect(resolveName(null, none, [cc('a1a'), cc('b2b')])).toEqual({ name: null, write: null });
    expect(resolveName(null, none, [])).toEqual({ name: null, write: null });
  });
  it('Backend nicht erreichbar: nur lokal', () => {
    expect(resolveName(undefined, { user: 'lokal', removed: null }, [])).toEqual({ name: 'lokal', write: null });
    expect(resolveName(undefined, none, [cc('wh')])).toEqual({ name: null, write: null });
  });
  it('bewusst entfernt: kommt nicht aus dem Warehouse zurück', () => {
    expect(resolveName(null, { user: null, removed: '' }, [cc('wh')])).toEqual({ name: null, write: null });
  });
  it('offen gebliebenes Löschen wird nachgeholt, ein anderer Backend-Name gilt aber', () => {
    expect(resolveName('Alt', { user: null, removed: 'alt' }, [])).toEqual({ name: null, write: 'delete' });
    expect(resolveName('neu', { user: null, removed: 'alt' }, [])).toEqual({ name: 'neu', write: null });
  });
});

describe('localStorage', () => {
  const full = JSON.stringify({ user: 'segad', months: '12', classes: 'blitz' });
  it('liest den bisherigen Schlüssel, Kaputtes zählt als leer', () => {
    expect(readLocal(storage({ [PROFILE_KEY]: full }))).toEqual({ user: 'segad', removed: null });
    expect(readLocal(storage({ [PROFILE_KEY]: '{' }))).toEqual(none);
    expect(readLocal(storage({ [PROFILE_KEY]: '{"user":"../x"}' }))).toEqual(none);
  });
  it('ändert und entfernt nur user', () => {
    const s = storage({ [PROFILE_KEY]: full });
    writeName(s, 'neu');
    expect(JSON.parse(s.getItem(PROFILE_KEY)!)).toEqual({ user: 'neu', months: '12', classes: 'blitz' });
    writeName(s, null);
    writeRemoved(s, '');
    expect(JSON.parse(s.getItem(PROFILE_KEY)!)).toEqual({ user: '', months: '12', classes: 'blitz' });
    expect(readLocal(s)).toEqual({ user: null, removed: '' });
  });
  it('ein neuer Name hebt den Merker auf', () => {
    const s = storage();
    writeRemoved(s, '');
    writeName(s, 'neu');
    expect(readLocal(s)).toEqual({ user: 'neu', removed: null });
  });
});

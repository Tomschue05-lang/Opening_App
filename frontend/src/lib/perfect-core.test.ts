import { describe, expect, it } from 'vitest';
import {
  SESSION_KEY,
  dotStates,
  elapsedMs,
  finishAttempt,
  fmtDuration,
  isComplete,
  loadSession,
  newSession,
  openSession,
  pause,
  pickNext,
  position,
  restartSession,
  resume,
  saveSession,
  selectionKey,
  sessionKeys,
  summaryText,
  syncKeys,
} from './perfect-core';

const keys = ['a/1', 'a/2', 'a/3'];

describe('pickNext', () => {
  it('nur noch nicht perfekte, nie die zuletzt gespielte', () => {
    let s = newSession(keys, 0);
    s = finishAttempt(s, 'a/1', true, 0);
    s = finishAttempt(s, 'a/2', false, 0);
    for (let i = 0; i < 20; i++) expect(pickNext(s, () => i / 20)).toBe('a/3');
  });
  it('ist nur die zuletzt gespielte offen, kommt sie wieder', () => {
    let s = newSession(keys, 0);
    s = finishAttempt(s, 'a/1', true, 0);
    s = finishAttempt(s, 'a/2', true, 0);
    s = finishAttempt(s, 'a/3', false, 0);
    expect(pickNext(s)).toBe('a/3');
  });
  it('zufällig über alle offenen; alles perfekt: null', () => {
    const s = newSession(keys, 0);
    const seen = new Set([0, 0.4, 0.99, 0.999999].map((r) => pickNext(s, () => r)));
    expect(seen).toEqual(new Set(keys));
    let t = s;
    for (const k of keys) t = finishAttempt(t, k, true, 0);
    expect(isComplete(t)).toBe(true);
    expect(pickNext(t)).toBeNull();
  });
});

describe('Sitzung', () => {
  it('zählt Versuche, Position und hält die Uhr am Ende an', () => {
    let s = newSession(keys, 1000);
    expect(position(s)).toBe(1);
    s = finishAttempt(s, 'a/1', false, 2000);
    s = finishAttempt(s, 'a/1', true, 3000);
    s = finishAttempt(s, 'a/1', true, 3500); // doppelt zählt nicht doppelt
    expect(s.perfect).toEqual(['a/1']);
    expect(s.attempts).toBe(3);
    expect(position(s)).toBe(2);
    s = finishAttempt(s, 'a/2', true, 4000);
    s = finishAttempt(s, 'a/3', true, 61000);
    expect(s.since).toBeUndefined();
    expect(elapsedMs(s, 999999)).toBe(60000);
    expect(position(s)).toBe(3);
    expect(summaryText(s, 0)).toBe('Alle 3 Varianten in 1:00 min, 5 Versuche.');
  });
  it('Pause zählt nicht mit', () => {
    let s = newSession(keys, 0);
    s = pause(s, 10000);
    expect(elapsedMs(s, 50000)).toBe(10000);
    s = resume(s, 50000);
    expect(elapsedMs(s, 55000)).toBe(15000);
  });
  it('„Alle nochmal“ setzt nur die Sitzung zurück', () => {
    let s = newSession(keys, 0);
    for (const k of keys) s = finishAttempt(s, k, true, 5000);
    s = restartSession(s, 9000, () => false);
    expect(s).toMatchObject({ keys, all: keys, perfect: [], attempts: 0, elapsed: 0, since: 9000, last: 'a/3' });
  });
  it('passt sich an geänderte Inhalte an', () => {
    const s = syncKeys({ ...newSession(keys, 0), perfect: ['a/1', 'x/9'], last: 'x/9' }, ['a/1', 'a/4']);
    expect(s.keys).toEqual(['a/1', 'a/4']);
    expect(s.perfect).toEqual(['a/1']);
    expect(s.last).toBeUndefined();
  });
  it('sessionKeys: ohne Gemeisterte alle, teilweise nur offene, alle gemeistert wieder alle', () => {
    expect(sessionKeys(keys, () => false)).toEqual(keys);
    expect(sessionKeys(keys, (k) => k === 'a/2')).toEqual(['a/1', 'a/3']);
    expect(sessionKeys(keys, () => true)).toEqual(keys);
  });
  it('neue Sitzung ohne die gemeisterten Varianten, `all` bleibt vollständig', () => {
    const s = openSession(null, keys, 0, (k) => k === 'a/1');
    expect(s.keys).toEqual(['a/2', 'a/3']);
    expect(s.all).toEqual(keys);
  });
  it('abgeschlossene gespeicherte Sitzung wird zu einer neuen gefilterten', () => {
    let done = newSession(keys, 0);
    for (const k of keys) done = finishAttempt(done, k, true, 0);
    const s = openSession(done, keys, 5, (k) => k === 'a/3');
    expect(s.keys).toEqual(['a/1', 'a/2']);
    expect(s.all).toEqual(keys);
    expect(s.perfect).toEqual([]);
  });
  it('Neustart nach dem Meistern des Rests nimmt wieder alle', () => {
    const s = openSession(null, keys, 0, (k) => k === 'a/1');
    const again = restartSession(s, 9, () => true);
    expect(again.keys).toEqual(keys);
    expect(again.all).toEqual(keys);
    expect(restartSession(s, 9, (k) => k !== 'a/3').keys).toEqual(['a/3']);
  });
  it('syncKeys ergänzt `all` in alten Sitzungen', () => {
    const old = { ...newSession(['a/1'], 0), all: undefined };
    const s = syncKeys(old, ['a/1', 'a/2']);
    expect(s.all).toEqual(['a/1', 'a/2']);
    expect(s.keys).toEqual(['a/1', 'a/2']);
  });
  it('ein Fehler lässt die Variante offen', () => {
    const s = finishAttempt(newSession(keys, 0), 'a/1', false, 0);
    expect(s.perfect).toEqual([]);
    expect(sessionKeys(s.all!, (k) => s.perfect.includes(k))).toEqual(keys);
  });
  it('Punkte: in dieser Sitzung, schon früher, offen', () => {
    const s = finishAttempt(newSession(keys, 0), 'a/2', true, 0);
    expect(dotStates(s, (k) => k !== 'a/3').map((d) => d.state)).toEqual(['before', 'now', 'open']);
  });
});

describe('Anzeige und Speicher', () => {
  it('fmtDuration', () => {
    expect(fmtDuration(42000)).toBe('0:42 min');
    expect(fmtDuration(724000)).toBe('12:04 min');
    expect(fmtDuration(3723000)).toBe('1:02:03 h');
    expect(summaryText({ ...newSession(['a/1'], 0), attempts: 1, since: undefined }, 0)).toBe('Die Variante in 0:00 min, 1 Versuch.');
  });
  it('speichert je Auswahl, setzt fort und beginnt abgeschlossene neu', () => {
    const data: Record<string, string> = {};
    const st = {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => {
        data[k] = v;
      },
    };
    const sel = selectionKey(['b', 'a', 'a']);
    expect(sel).toBe('a,b');
    expect(loadSession(st, sel, keys)).toBeNull();
    let s = finishAttempt(newSession(keys, 0), 'a/1', true, 0);
    saveSession(st, sel, pause(s, 5000));
    saveSession(st, 'other', newSession(['z/1'], 0));
    const back = loadSession(st, sel, keys)!;
    expect(back.perfect).toEqual(['a/1']);
    s = openSession(back, keys, 100000);
    expect(s.since).toBe(100000);
    expect(elapsedMs(s, 101000)).toBe(6000);
    let done = s;
    for (const k of keys) done = finishAttempt(done, k, true, 0);
    expect(openSession(done, keys, 7, () => false).perfect).toEqual([]);
    expect(openSession(null, keys, 7, () => false)).toEqual(newSession(keys, 7));
    data[SESSION_KEY] = '{kaputt';
    expect(loadSession(st, sel, keys)).toBeNull();
    data[SESSION_KEY] = JSON.stringify({ [sel]: { keys: 'x' } });
    expect(loadSession(st, sel, keys)).toBeNull();
    data[SESSION_KEY] = JSON.stringify({ [sel]: { ...newSession(keys, 0), all: [1] } });
    expect(loadSession(st, sel, keys)).toBeNull();
  });
});

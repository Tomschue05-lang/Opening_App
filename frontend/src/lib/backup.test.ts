import { describe, expect, it } from 'vitest';
import { backendRestorable, buildExport, exportFileName, isEmptyStore, parseImport, shortDate, shouldMirror } from './backup';
import { defaultStore, newRecord } from './progress-core';

const filled = () => {
  const s = defaultStore();
  s.variations['pirc/a'] = { ...newRecord(), stars: 2, plays: 3 };
  s.activity['2026-12-18'] = { lines: 2, clean: 1, maia: 0 };
  return s;
};

describe('backup', () => {
  it('Dateiname mit Datum', () => {
    expect(exportFileName(new Date(2026, 11, 5))).toBe('opening-trainer-fortschritt-2026-12-05.json');
  });
  it('Export -> Import liefert denselben Stand', () => {
    const s = filled();
    const r = parseImport(buildExport(s));
    expect(r.ok && r.store).toEqual(s);
  });
  it('Import nimmt auch das rohe Store-Objekt', () => {
    const s = filled();
    const r = parseImport(JSON.stringify(s));
    expect(r.ok && r.store).toEqual(s);
  });
  it('Import lehnt Unsinn ab', () => {
    expect(parseImport('kein json').ok).toBe(false);
    expect(parseImport('[1]').ok).toBe(false);
    expect(parseImport('{"v":1}').ok).toBe(false);
    expect(parseImport('{"format":"opening-trainer-fortschritt","store":{"x":1}}').ok).toBe(false);
  });
  it('Import füllt Fehlendes auf', () => {
    const r = parseImport('{"v":2,"variations":{"a/b":{"stars":1}}}');
    expect(r.ok && r.store.variations['a/b'].plays).toBe(0);
    expect(r.ok && r.store.games).toEqual([]);
  });
  it('leer erkennen', () => {
    expect(isEmptyStore(defaultStore())).toBe(true);
    expect(isEmptyStore(filled())).toBe(false);
    expect(shouldMirror(defaultStore())).toBe(false);
  });
  it('Gelernte Kapitel überstehen Export und Import und zählen als Fortschritt', () => {
    const s = defaultStore();
    s.lessons.pirc = { parts: [0, 1, 4], lines: ['g1'] };
    const r = parseImport(buildExport(s));
    expect(r.ok && r.store.lessons).toEqual({ pirc: { parts: [0, 1, 4], lines: ['g1'] } });
    expect(isEmptyStore(s)).toBe(false);
    expect(shouldMirror(s)).toBe(true);
    expect(backendRestorable(defaultStore(), { exists: true, store: s })?.lessons).toEqual(s.lessons);
  });
  it('Wiederherstellen nur bei lokal leer und Backend gefüllt', () => {
    const s = filled();
    const b = { exists: true, savedAt: '2026-12-18T10:00:00Z', store: s };
    expect(backendRestorable(defaultStore(), b)).toEqual(s);
    expect(backendRestorable(filled(), b)).toBeNull();
    expect(backendRestorable(defaultStore(), { exists: false })).toBeNull();
    expect(backendRestorable(defaultStore(), { exists: true, store: defaultStore() })).toBeNull();
    expect(backendRestorable(defaultStore(), null)).toBeNull();
  });
  it('Kurzdatum', () => {
    expect(shortDate(new Date(2026, 11, 18, 12).toISOString())).toBe('18.12.');
    expect(shortDate('x')).toBe('');
    expect(shortDate(undefined)).toBe('');
  });
});

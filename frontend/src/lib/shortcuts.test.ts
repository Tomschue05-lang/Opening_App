import { describe, expect, it } from 'vitest';
import { isEditableTarget, shortcutFor } from './shortcuts';

const all = { hint: true, showMove: true, watch: true, restart: true, next: true, flip: true, sound: true, eval: true };

describe('shortcutFor', () => {
  it('ordnet Tasten Aktionen zu, auch groß', () => {
    expect(shortcutFor({ key: 'h' }, all)).toBe('hint');
    expect(shortcutFor({ key: 'Z' }, all)).toBe('showMove');
    expect(shortcutFor({ key: 'a' }, all)).toBe('watch');
    expect(shortcutFor({ key: 'r' }, all)).toBe('restart');
    expect(shortcutFor({ key: 'n' }, all)).toBe('next');
    expect(shortcutFor({ key: 'f' }, all)).toBe('flip');
    expect(shortcutFor({ key: 'm' }, all)).toBe('sound');
    expect(shortcutFor({ key: 'e' }, all)).toBe('eval');
  });
  it('ignoriert unbekannte Tasten und Pfeile', () => {
    expect(shortcutFor({ key: 'x' }, all)).toBeNull();
    expect(shortcutFor({ key: 'ArrowLeft' }, all)).toBeNull();
  });
  it('löst nichts aus, wenn die Aktion nicht verfügbar ist', () => {
    expect(shortcutFor({ key: 'h' }, { ...all, hint: false })).toBeNull();
    expect(shortcutFor({ key: 'h' }, {})).toBeNull();
  });
  it('löst nichts aus mit Strg/Alt/Meta oder im Eingabefeld', () => {
    expect(shortcutFor({ key: 'r', ctrlKey: true }, all)).toBeNull();
    expect(shortcutFor({ key: 'r', altKey: true }, all)).toBeNull();
    expect(shortcutFor({ key: 'r', metaKey: true }, all)).toBeNull();
    expect(shortcutFor({ key: 'h', target: { tagName: 'TEXTAREA' } }, all)).toBeNull();
    expect(shortcutFor({ key: 'h', target: { tagName: 'INPUT' } }, all)).toBeNull();
    expect(shortcutFor({ key: 'h', target: { tagName: 'DIV', isContentEditable: true } }, all)).toBeNull();
    expect(shortcutFor({ key: 'h', target: { tagName: 'BUTTON' } }, all)).toBe('hint');
  });
  it('isEditableTarget', () => {
    expect(isEditableTarget(null)).toBe(false);
    expect(isEditableTarget({ tagName: 'select' })).toBe(true);
  });
});

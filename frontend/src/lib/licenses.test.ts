import { describe, expect, it } from 'vitest';
import { PARTS, PIECES, shortCommit } from './licenses';

describe('Lizenzseite', () => {
  it('kürzt Commits', () => {
    expect(shortCommit('abcdef0123456789')).toBe('abcdef0');
    expect(shortCommit(null)).toBe('');
  });
  it('jeder Eintrag hat Lizenz und https-Link', () => {
    for (const p of [...PARTS, PIECES]) {
      expect(p.license).not.toBe('');
      expect(p.href).toMatch(/^https:\/\//);
    }
  });
  it('nennt staunty als nur nicht kommerziell', () => {
    expect(PIECES.license).toContain('NC');
  });
});

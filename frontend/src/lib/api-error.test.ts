import { describe, expect, it } from 'vitest';
import { ApiError, ERROR_TEXT, errorKind, toApiError } from './api';
import { chesscomText } from './chesscom-api';

describe('errorKind', () => {
  it('ordnet Status zu', () => {
    expect(errorKind(undefined)).toBe('offline');
    expect(errorKind(404)).toBe('not_found');
    expect(errorKind(429)).toBe('rate_limited');
    expect(errorKind(502, 'chess.com begrenzt die Anfragen (429), bitte später')).toBe('rate_limited');
    expect(errorKind(502, 'chess.com nicht erreichbar')).toBe('server');
    expect(errorKind(503)).toBe('server');
    expect(errorKind(400)).toBe('unknown');
  });
});

describe('toApiError', () => {
  it('Netzwerkfehler heißt offline', () => {
    const e = toApiError(new TypeError('Failed to fetch'));
    expect(e.kind).toBe('offline');
    expect(e.message).toBe(ERROR_TEXT.offline);
  });
  it('lässt ApiError unverändert und liest status von Fehlerobjekten', () => {
    const a = new ApiError(404);
    expect(toApiError(a)).toBe(a);
    expect(toApiError({ status: 429, message: 'x' }).kind).toBe('rate_limited');
    expect(toApiError('kaputt').kind).toBe('unknown');
  });
});

describe('chesscomText', () => {
  it('liefert die chess.com-Sätze', () => {
    expect(chesscomText(404)).toBe('Diesen Namen gibt es bei chess.com nicht.');
    expect(chesscomText(502, '(429)')).toBe('chess.com bremst gerade. Gleich nochmal versuchen.');
    expect(chesscomText(502, 'nicht erreichbar')).toContain('nicht erreichbar');
    expect(chesscomText(400)).toBeUndefined();
  });
});

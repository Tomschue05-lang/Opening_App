import { describe, expect, it } from 'vitest';
import { authRedirect, fromMe, loginPath, safeNext } from './auth-core';
import { parse } from './router-core';

const user = { id: 'u1', email: 'a@example.org', display_name: 'a' };

describe('fromMe', () => {
  it('deutet die Antworten von /api/auth/me', () => {
    expect(fromMe(200, { mode: 'local', user: { id: 'l', email: null, display_name: 'Lokal' } }).status).toBe('local');
    expect(fromMe(401, { mode: 'server', registration: true })).toEqual({ status: 'anon', user: null, registration: true });
    expect(fromMe(200, { mode: 'server', user, registration: false })).toEqual({ status: 'authed', user, registration: false });
  });
  it('alter Server oder Fehler: lokal, damit die App weiterläuft', () => {
    expect(fromMe(404, null).status).toBe('local');
    expect(fromMe(500, { detail: 'x' }).status).toBe('local');
    expect(fromMe(401, { detail: 'ohne mode' }).status).toBe('local');
  });
});

describe('safeNext und loginPath', () => {
  it('nimmt nur Pfade der App', () => {
    expect(safeNext('/partien')).toBe('/partien');
    expect(safeNext(undefined)).toBe('/');
    expect(safeNext('https://boese.example.com')).toBe('/');
    expect(safeNext('//boese.example.com')).toBe('/');
    expect(safeNext('/login')).toBe('/');
    expect(safeNext('/login/%2F')).toBe('/');
  });
  it('merkt sich die Seite und kommt über den Router wieder heraus', () => {
    expect(loginPath('')).toBe('/login');
    expect(loginPath('#/')).toBe('/login');
    const p = loginPath('#/o/pirc/v/g1');
    expect(p).toBe('/login/%2Fo%2Fpirc%2Fv%2Fg1');
    expect(parse('#' + p)).toEqual({ page: 'login', next: '/o/pirc/v/g1' });
  });
});

describe('authRedirect', () => {
  const home = parse('#/');
  const partien = parse('#/partien');
  const login = parse('#/login/%2Fpartien');
  it('wartet, solange /api/auth/me läuft', () => {
    expect(authRedirect('loading', partien, '#/partien')).toBeNull();
  });
  it('Server-Modus ohne Sitzung: zur Anmeldung, mit Rückweg', () => {
    expect(authRedirect('anon', partien, '#/partien')).toBe('/login/%2Fpartien');
    expect(authRedirect('anon', home, '#/')).toBe('/login');
    expect(authRedirect('anon', login, '#/login/%2Fpartien')).toBeNull();
  });
  it('angemeldet: Login-Seite führt zurück, sonst bleiben', () => {
    expect(authRedirect('authed', login, '')).toBe('/partien');
    expect(authRedirect('authed', partien, '#/partien')).toBeNull();
  });
  it('lokal gibt es keine Login-Seite', () => {
    expect(authRedirect('local', parse('#/login'), '#/login')).toBe('/');
    expect(authRedirect('local', partien, '#/partien')).toBeNull();
  });
});

// Anmeldung (M2), reine Logik ohne Browser: Antwort von /api/auth/me deuten und entscheiden, wohin der Router muss.
import type { Route } from './router-core';

/** loading: /api/auth/me läuft · local: lokaler Modus ohne Login · authed: angemeldet · anon: Server-Modus ohne Sitzung */
export type AuthStatus = 'loading' | 'local' | 'authed' | 'anon';

export interface AuthUser {
  id: string;
  email: string | null;
  display_name: string;
}

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  /** Registrieren erlaubt (nur Server-Modus mit OPENING_TRAINER_REGISTRATION=open) */
  registration: boolean;
}

/** Antwort von GET /api/auth/me in einen Zustand übersetzen. Unklare Antworten (alter Server, Fehler) gelten als lokal. */
export function fromMe(status: number, body: unknown): AuthState {
  const b = (body ?? {}) as { mode?: string; user?: AuthUser; registration?: boolean };
  const registration = b.registration === true;
  if (status === 401 && b.mode === 'server') return { status: 'anon', user: null, registration };
  if (status === 200 && b.mode === 'server' && b.user) return { status: 'authed', user: b.user, registration };
  return { status: 'local', user: b.user ?? null, registration: false };
}

/** Ziel nach der Anmeldung: nur Pfade der App (beginnt mit „/“, nicht „//“, nicht wieder die Login-Seite). */
export function safeNext(next?: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || /^\/login(\/|$)/.test(next)) return '/';
  return next;
}

/** Pfad der Login-Seite, die nach der Anmeldung zu `hash` zurückführt. */
export function loginPath(hash: string): string {
  const here = safeNext(hash.replace(/^#/, '') || '/');
  return here === '/' ? '/login' : '/login/' + encodeURIComponent(here);
}

/** Wohin muss der Router? `null`: bleiben. */
export function authRedirect(status: AuthStatus, route: Route, hash: string): string | null {
  if (status === 'loading') return null;
  if (status === 'anon') return route.page === 'login' ? null : loginPath(hash);
  if (route.page === 'login') return safeNext(route.next);
  return null;
}

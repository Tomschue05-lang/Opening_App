// Anmeldung (M2): Zustand aus /api/auth/me und die Aufrufe für Anmelden, Registrieren, Abmelden.
// Die Sitzung steckt nur im HttpOnly-Cookie; hier liegt kein Token (auch nicht im localStorage).
import { apiFetch, onUnauthorized } from './api';
import { fromMe, type AuthState, type AuthUser } from './auth-core';

export const auth: AuthState = $state({ status: 'loading', user: null, registration: false });

function apply(s: AuthState) {
  auth.status = s.status;
  auth.user = s.user;
  auth.registration = s.registration;
}

export async function loadMe(): Promise<void> {
  try {
    const r = await fetch('/api/auth/me', { headers: { Accept: 'application/json' } });
    apply(fromMe(r.status, await r.json().catch(() => null)));
  } catch {
    apply(fromMe(0, null)); // Backend nicht erreichbar: wie bisher lokal weiter
  }
}

// Sitzung mitten in der Nutzung abgelaufen: im Server-Modus zur Anmeldung
onUnauthorized(() => {
  if (auth.status === 'authed') {
    auth.status = 'anon';
    auth.user = null;
  }
});

async function post(path: string, body?: unknown): Promise<{ user?: AuthUser }> {
  const r = await apiFetch(path, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return r.json();
}

export async function login(email: string, password: string, remember: boolean, register = false): Promise<void> {
  const d = await post(register ? '/api/auth/register' : '/api/auth/login', { email, password, remember });
  apply({ status: 'authed', user: d.user ?? null, registration: auth.registration });
}

export async function logout(everywhere = false): Promise<void> {
  try {
    await post(everywhere ? '/api/auth/logout-all' : '/api/auth/logout');
  } finally {
    apply({ status: 'anon', user: null, registration: auth.registration });
  }
}

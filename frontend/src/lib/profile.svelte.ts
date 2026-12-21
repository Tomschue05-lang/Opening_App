// chess.com-Name des Kontos: sofort aus dem localStorage, dann mit dem Backend abgeglichen (Regeln in profile-core.ts).
import { apiFetch, toApiError } from './api';
import { chesscomApi } from './chesscom-api';
import { insightsApi } from './insights-api';
import { NAME_RE, readLocal, resolveName, writeName, writeRemoved } from './profile-core';

const URL_PROFILE = '/api/profile/chesscom';

export const profile = $state<{ chesscom: string | null; ready: boolean }>({ chesscom: readLocal(localStorage).user, ready: false });

async function request(method: 'GET' | 'PUT' | 'DELETE', username?: string): Promise<{ username: string | null }> {
  const init: RequestInit = { method };
  if (username) {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = JSON.stringify({ username });
  }
  return (await apiFetch(URL_PROFILE, init)).json();
}

/** Server nicht erreichbar oder ohne Konten-DB: dann gilt nur der localStorage. */
function unreachable(e: unknown): boolean {
  const err = toApiError(e);
  return err.kind === 'offline' || err.status === 503;
}

/** Deutscher Text des Servers, sonst der allgemeine Satz zur Fehlerart. */
function failure(e: unknown): Error {
  const err = toApiError(e);
  const own = err.kind === 'unknown' && err.status !== -1 && err.detail && !err.detail.startsWith('[');
  return new Error(own ? err.detail : err.message);
}

let loading: Promise<void> | undefined;
/** zählt Speichern und Entfernen: ein älterer Abgleich überschreibt sie nicht */
let generation = 0;

async function sync(): Promise<void> {
  const started = generation;
  let backend: string | null | undefined;
  try {
    backend = (await request('GET')).username ?? null;
  } catch {
    /* Backend nicht erreichbar: es gilt der localStorage */
  }
  const local = readLocal(localStorage);
  const askWarehouse = backend === null && !local.user && local.removed === null;
  const accounts = askWarehouse ? await insightsApi.accounts().catch(() => []) : [];
  if (started !== generation) return;
  const { name, write } = resolveName(backend, local, accounts);
  if (name) writeName(localStorage, name);
  profile.chesscom = name;
  profile.ready = true;
  // scheitert das Nachholen, passiert es beim nächsten Laden
  if (write === 'put') await request('PUT', name!).catch(() => {});
  if (write === 'delete')
    await request('DELETE').then(
      () => writeRemoved(localStorage, ''),
      () => {},
    );
}

/** Idempotent: lädt einmal je Seitenaufruf. */
export async function loadProfile(): Promise<void> {
  loading ??= sync();
  return loading;
}

export async function saveChesscom(input: string): Promise<void> {
  let name = input.trim();
  if (!NAME_RE.test(name)) throw new Error('Der Name hat 3 bis 25 Zeichen: Buchstaben, Ziffern, „_“ oder „-“.');
  try {
    if (!(await chesscomApi.status(name)).exists) throw new Error('Diesen Namen gibt es bei chess.com nicht.');
  } catch (e) {
    if (!unreachable(e)) throw e instanceof Error ? e : failure(e);
  }
  generation++;
  try {
    name = (await request('PUT', name)).username || name;
  } catch (e) {
    if (!unreachable(e)) throw failure(e);
  }
  writeName(localStorage, name);
  profile.chesscom = name;
  profile.ready = true;
}

export async function removeChesscom(): Promise<void> {
  const name = profile.chesscom;
  generation++;
  let pending = '';
  try {
    await request('DELETE');
  } catch (e) {
    if (!unreachable(e)) throw failure(e);
    pending = name ?? '';
  }
  writeName(localStorage, null);
  writeRemoved(localStorage, pending);
  profile.chesscom = null;
  profile.ready = true;
}

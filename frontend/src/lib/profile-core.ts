// chess.com-Name des Kontos, reine Logik ohne Browser: localStorage lesen/schreiben und entscheiden, welcher Name gilt.

/** Bisheriger Schlüssel aus „Meine Partien“: {user, months, classes}. months/classes bleiben erhalten. */
export const PROFILE_KEY = 'opening-trainer-chesscom';
/** Merker „Name bewusst entfernt“; Wert: noch im Backend zu löschender Name, sonst leer. */
const REMOVED_KEY = 'opening-trainer-chesscom-removed';
export const NAME_RE = /^[A-Za-z0-9_-]{3,25}$/;

export interface LocalProfile {
  user: string | null;
  /** null: nie entfernt · '': entfernt · Name: entfernt, aber das Backend kennt ihn noch */
  removed: string | null;
}

export interface Resolution {
  name: string | null;
  /** was im Backend nachzuholen ist */
  write: 'put' | 'delete' | null;
}

type Read = Pick<Storage, 'getItem'>;
type Write = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function saved(s: Read): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(s.getItem(PROFILE_KEY) ?? 'null');
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function readLocal(s: Read): LocalProfile {
  const user = saved(s)?.user;
  let removed: string | null = null;
  try {
    removed = s.getItem(REMOVED_KEY);
  } catch {
    /* gesperrter Speicher */
  }
  return { user: typeof user === 'string' && NAME_RE.test(user) ? user : null, removed };
}

/** Ändert nur `user`; ein neuer Name hebt den Entfernt-Merker auf. */
export function writeName(s: Write, name: string | null): void {
  try {
    const old = saved(s);
    if (name) s.removeItem(REMOVED_KEY);
    if (name || old) s.setItem(PROFILE_KEY, JSON.stringify({ ...old, user: name ?? '' }));
  } catch {
    /* Speicher voll oder gesperrt: gilt nur für diese Sitzung */
  }
}

export function writeRemoved(s: Write, pending: string): void {
  try {
    s.setItem(REMOVED_KEY, pending);
  } catch {
    /* gesperrter Speicher */
  }
}

/**
 * Welcher Name gilt? `backend` undefined = Backend nicht erreichbar.
 * Backend vor lokal vor dem einzigen chess.com-Konto im Warehouse; Entferntes kommt nicht von selbst zurück.
 */
export function resolveName(
  backend: string | null | undefined,
  local: LocalProfile,
  warehouseAccounts: { platform: string; username: string }[],
): Resolution {
  if (backend === undefined) return { name: local.user, write: null };
  if (backend) {
    const stale = !local.user && local.removed?.toLowerCase() === backend.toLowerCase();
    return stale ? { name: null, write: 'delete' } : { name: backend, write: null };
  }
  if (local.user) return { name: local.user, write: 'put' };
  if (local.removed !== null) return { name: null, write: null };
  const own = warehouseAccounts.filter((a) => a.platform === 'chesscom');
  return own.length === 1 ? { name: own[0].username, write: 'put' } : { name: null, write: null };
}

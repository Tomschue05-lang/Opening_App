// Tastenkürzel im Training: Taste -> Aktion als reine Funktion (testbar ohne DOM).

export type ShortcutAction = 'hint' | 'showMove' | 'watch' | 'restart' | 'next' | 'flip' | 'sound' | 'eval';

/** Welche Aktionen gerade als Button sichtbar und bedienbar sind. */
export type ShortcutContext = Partial<Record<ShortcutAction, boolean>>;

export const SHORTCUT_KEYS: Record<ShortcutAction, string> = {
  hint: 'h',
  showMove: 'z',
  watch: 'a',
  restart: 'r',
  next: 'n',
  flip: 'f',
  sound: 'm',
  eval: 'e',
};

const KEY_TO_ACTION = Object.fromEntries(Object.entries(SHORTCUT_KEYS).map(([a, k]) => [k, a])) as Record<string, ShortcutAction>;

/** Tastenhinweis für aria-keyshortcuts / title, z. B. 'H'. */
export const keyLabel = (a: ShortcutAction) => SHORTCUT_KEYS[a].toUpperCase();

/** Tippt der Nutzer gerade in ein Eingabefeld (auch der KI-Chat)? */
export function isEditableTarget(t: { tagName?: string; isContentEditable?: boolean } | null | undefined): boolean {
  if (!t) return false;
  const tag = (t.tagName ?? '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!t.isContentEditable;
}

export interface KeyLike {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  repeat?: boolean;
  isComposing?: boolean;
  target?: { tagName?: string; isContentEditable?: boolean } | null;
}

/** Aktion für einen Tastendruck, oder null (Eingabefeld, Strg/Alt/Meta, Aktion gerade nicht möglich). */
export function shortcutFor(e: KeyLike, ctx: ShortcutContext): ShortcutAction | null {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.isComposing) return null;
  if (isEditableTarget(e.target)) return null;
  const action = KEY_TO_ACTION[e.key.toLowerCase()];
  return action && ctx[action] ? action : null;
}

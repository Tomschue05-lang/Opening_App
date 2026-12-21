// Reine Logik für den Fortschritt (ohne Svelte-Runes, ohne Browser-Zugriff), damit vitest sie direkt testet.

import { normalizeActivity } from './activity-core';
import { emptyPuzzleData, trimStats, type PuzzleData, type PuzzleStat } from './puzzle-core';

export const KEY_V1 = 'opening-trainer-v1';
export const KEY_V2 = 'opening-trainer-v2';

type RunMode = 'train' | 'mixed' | 'perfect' | 'review' | 'weak' | 'recap';

interface WeakPly {
  n: number;
  last: string;
}

export interface VariationRecord {
  stars: number; // beste Wertung 0..3
  plays: number; // wie oft zu Ende gespielt
  lastPlayed?: string; // ISO-Zeitpunkt des letzten Durchgangs
  perfect?: string; // Tag (YYYY-MM-DD), an dem sie zuletzt perfektioniert wurde
  step: number; // Stufe der Wiederholung, 0 = neu
  due?: string; // nächster fälliger Tag (YYYY-MM-DD)
  stepUp?: string; // Tag (YYYY-MM-DD) des letzten Stufenaufstiegs: höchstens einer pro Tag
  weak: Record<number, WeakPly>; // Halbzug -> wie oft falsch
}

export interface RatingState {
  rating: number;
  games: number;
  history: { date: string; rating: number }[];
}

/** Eine gespielte Partie gegen Maia (D5). Felder nach TASKS D5. */
export interface GameRecord {
  date: string; // ISO-Zeitpunkt
  side?: 'w' | 'b';
  eloOpp?: number;
  moves?: string[]; // SAN
  theoryEnd?: number | null; // Halbzug, ab dem die Theorie verlassen war
  deviatedBy?: 'me' | 'opponent' | null;
  cpEnd?: number; // aus Sicht des Lernenden
  mate?: number; // +1 = ich setze matt, -1 = ich werde matt gesetzt
  P?: number;
  B?: number;
  S?: number;
  E?: number;
  delta?: number;
  ratingAfter?: number;
  opening?: string;
  variation?: string;
  [k: string]: unknown;
}

interface Settings {
  bothSides: boolean;
  showEngine: boolean;
  /** Bewertungsleiste unter dem Brett (im Training; beim Perfektionieren und gegen Maia immer aus) */
  showEval: boolean;
  sound: boolean;
  mixedSelection: string[];
  maiaElo: number;
  maiaMode: 'free' | 'repertoire';
  extraPlies: number;
  /** Gegen Maia (D4): Seite und gewählte Repertoire-Openings */
  playSide: 'w' | 'b' | 'r';
  playSelection: string[];
  /** Eigene Abweichungen aus chess.com-Partien als Schwachstellen buchen (I5) */
  partienWeak: boolean;
  /** Neu lernen (I7): höchstens so viele nie geübte Linien pro Kalendertag */
  learnPerDay: number;
  /** Opening-Puzzles: gewählte Openings */
  puzzleSelection: string[];
}

export interface Store {
  v: 2;
  /** Tageslog (I14): je Kalendertag gespielte Linien, fehlerfreie und Maia-Partien */
  activity: Record<string, { lines: number; clean: number; maia: number }>;
  /** Neu lernen (I7): wie viele neue Linien am Tag `day` schon gelernt wurden */
  learn: { day: string; n: number };
  variations: Record<string, VariationRecord>;
  settings: Settings;
  rating: { overall: RatingState; perOpening: Record<string, RatingState> };
  games: GameRecord[];
  /** IDs chess.com-Partien, deren Abweichung schon als Schwachstelle gebucht ist (I5, höchstens 2000) */
  bookedGames: string[];
  /** Opening-Puzzles: Ergebnisse je Stellung, Serie und Tageszähler */
  puzzles: PuzzleData;
}

export interface Run {
  stars: number;
  errors: number;
  hints: number;
  mode: RunMode;
  failed?: boolean;
  wrongPlies: number[];
  rightPlies?: number[]; // Halbzüge, die ohne Fehler und Tipp richtig gespielt wurden (bauen Schwachstellen ab)
}

export const START_RATING = 1200;
export const MAX_GAMES = 200;

export const newRating = (): RatingState => ({ rating: START_RATING, games: 0, history: [] });
export const newRecord = (): VariationRecord => ({ stars: 0, plays: 0, step: 0, weak: {} });

export function defaultStore(): Store {
  return {
    v: 2,
    activity: {},
    learn: { day: '', n: 0 },
    variations: {},
    settings: {
      bothSides: false,
      showEngine: true,
      showEval: true,
      sound: true,
      mixedSelection: [],
      maiaElo: 1500,
      maiaMode: 'free',
      extraPlies: 3,
      playSide: 'w',
      playSelection: [],
      partienWeak: true,
      learnPerDay: 3,
      puzzleSelection: [],
    },
    rating: { overall: newRating(), perOpening: {} },
    games: [],
    bookedGames: [],
    puzzles: emptyPuzzleData(),
  };
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** v1 (stars + Einstellungen) -> v2. Fehlende oder kaputte Werte werden durch Standardwerte ersetzt. */
export function migrate(v1: unknown): Store {
  const s = defaultStore();
  if (!isObj(v1)) return s;
  if (isObj(v1.stars)) {
    for (const [k, val] of Object.entries(v1.stars)) {
      const stars = Math.min(3, Math.max(0, Math.round(Number(val))));
      if (Number.isFinite(stars) && stars > 0) s.variations[k] = { ...newRecord(), stars };
    }
  }
  for (const k of ['bothSides', 'showEngine', 'sound'] as const) {
    if (typeof v1[k] === 'boolean') s.settings[k] = v1[k];
  }
  return s;
}

const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);

/** Rating-Zustand sicher neu aufbauen; kaputte Verlaufseinträge fallen weg. */
function normalizeRating(x: unknown): RatingState {
  const r = newRating();
  if (!isObj(x)) return r;
  r.rating = num(x.rating) ?? r.rating;
  r.games = Math.max(0, Math.floor(num(x.games) ?? 0));
  if (Array.isArray(x.history)) {
    r.history = x.history
      .filter((h): h is { date: string; rating: number } => isObj(h) && typeof h.date === 'string' && num(h.rating) !== null)
      .map((h) => ({ date: h.date, rating: h.rating }))
      .slice(-MAX_GAMES);
  }
  return r;
}

/** Eintrag einer Variation sicher neu aufbauen (Zahlen geprüft, Schwachstellen einzeln). */
// eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
function normalizeRecord(x: unknown): VariationRecord {
  const rec = newRecord();
  if (!isObj(x)) return rec;
  rec.stars = Math.min(3, Math.max(0, Math.round(num(x.stars) ?? 0)));
  rec.plays = Math.max(0, Math.floor(num(x.plays) ?? 0));
  rec.step = Math.min(STEPS.length, Math.max(0, Math.floor(num(x.step) ?? 0)));
  for (const k of ['lastPlayed', 'perfect', 'due', 'stepUp'] as const) if (typeof x[k] === 'string') rec[k] = x[k] as string;
  if (isObj(x.weak)) {
    for (const [ply, w] of Object.entries(x.weak)) {
      const n = isObj(w) ? num(w.n) : null;
      if (!/^\d+$/.test(ply) || n === null || n <= 0) continue;
      rec.weak[Number(ply)] = { n: Math.floor(n), last: isObj(w) && typeof w.last === 'string' ? w.last : '' };
    }
  }
  return rec;
}

const count = (x: unknown): number => Math.max(0, Math.floor(num(x) ?? 0));

/** Puzzle-Statistik sicher neu aufbauen; kaputte Einträge fallen weg, höchstens 2000 bleiben. */
function normalizePuzzles(x: unknown): PuzzleData {
  const out = emptyPuzzleData();
  if (!isObj(x)) return out;
  const stats: Record<string, PuzzleStat> = {};
  if (isObj(x.stats)) {
    for (const [k, v] of Object.entries(x.stats)) {
      if (!isObj(v) || count(v.n) === 0 || typeof v.last !== 'string') continue;
      stats[k] = { n: count(v.n), ok: Math.min(count(v.n), count(v.ok)), last: v.last, again: v.again === true };
    }
  }
  out.stats = trimStats(stats);
  out.streak = count(x.streak);
  out.best = Math.max(count(x.best), out.streak);
  const t = x.today;
  if (isObj(t) && typeof t.day === 'string') out.today = { day: t.day, n: count(t.n), ok: Math.min(count(t.n), count(t.ok)) };
  return out;
}

/** Ein gespeichertes v2-Objekt gegen Standardwerte auffüllen. */
export function normalize(raw: unknown): Store {
  const d = defaultStore();
  if (!isObj(raw) || raw.v !== 2) return d;
  const r = raw as Partial<Store>;
  const out: Store = {
    v: 2,
    activity: normalizeActivity(r.activity),
    learn:
      isObj(r.learn) && typeof r.learn.day === 'string' && Number.isFinite(Number(r.learn.n))
        ? { day: r.learn.day, n: Math.max(0, Math.floor(Number(r.learn.n))) }
        : { day: '', n: 0 },
    variations: {},
    settings: { ...d.settings, ...(isObj(r.settings) ? r.settings : {}) },
    rating: {
      overall: normalizeRating(r.rating?.overall),
      perOpening: Object.fromEntries(
        Object.entries(isObj(r.rating?.perOpening) ? r.rating!.perOpening : {}).map(([k, v]) => [k, normalizeRating(v)]),
      ),
    },
    games: Array.isArray(r.games) ? r.games.slice(-MAX_GAMES) : [],
    bookedGames: Array.isArray(r.bookedGames) ? r.bookedGames.filter((x) => typeof x === 'string').slice(-2000) : [],
    puzzles: normalizePuzzles(r.puzzles),
  };
  const sel: unknown = out.settings.puzzleSelection;
  out.settings.puzzleSelection = Array.isArray(sel) ? sel.filter((x): x is string => typeof x === 'string').slice(0, 2000) : [];
  if (isObj(r.variations)) for (const [k, v] of Object.entries(r.variations)) out.variations[k] = normalizeRecord(v);
  return out;
}

interface StorageLike {
  getItem(k: string): string | null;
}

/** v2 laden; gibt es das nicht, aus v1 übernehmen (v1 bleibt unangetastet). */
export function loadStore(storage: StorageLike): Store {
  try {
    const v2 = storage.getItem(KEY_V2);
    if (v2) return normalize(JSON.parse(v2));
    const v1 = storage.getItem(KEY_V1);
    if (v1) return migrate(JSON.parse(v1));
  } catch {
    /* kaputtes JSON: neu anfangen */
  }
  return defaultStore();
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Lokaler Kalendertag als YYYY-MM-DD. */
export function today(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function dayNumber(x: string | Date): number {
  let y: number, m: number, d: number;
  if (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)) {
    [y, m, d] = x.split('-').map(Number);
    m -= 1;
  } else {
    const dt = typeof x === 'string' ? new Date(x) : x; // ISO-Zeitpunkt -> lokaler Tag
    y = dt.getFullYear();
    m = dt.getMonth();
    d = dt.getDate();
  }
  return Date.UTC(y, m, d) / 86400000;
}

/** Anzahl Kalendertage (lokal) von a bis b; positiv, wenn b später liegt. Nicht nach 24-Stunden-Blöcken. */
export function daysBetween(a: string | Date, b: string | Date): number {
  return Math.round(dayNumber(b) - dayNumber(a));
}

/** Abstände der verteilten Wiederholung in Tagen; Stufe n (1-basiert) = STEPS[n-1]. */
const STEPS = [1, 3, 7, 14, 30, 60, 120];

/** Tag (YYYY-MM-DD) in `days` Kalendertagen ab `now`, in lokaler Zeit (sommerzeitfest). */
export function dayPlus(days: number, now: Date = new Date()): string {
  return today(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

/** Neue Stufe nach einem Durchgang: neu -> 1; fehlerfrei und ohne Tipp -> eine hoch; 1–2 Fehler/Tipps -> gleich; mehr oder gescheitert -> 1. */
export function nextStep(step: number, run: Pick<Run, 'errors' | 'hints' | 'failed'>): number {
  const cur = Math.min(STEPS.length, Math.max(0, Math.floor(step) || 0));
  if (run.failed) return 1;
  if (cur === 0) return 1;
  const bad = run.errors + run.hints;
  if (bad === 0) return Math.min(STEPS.length, cur + 1);
  return bad <= 2 ? cur : 1;
}

function schedule(rec: VariationRecord, run: Run, now: Date) {
  const next = nextStep(rec.step, run);
  const day = today(now);
  // Höchstens ein Stufenaufstieg pro Linie und Kalendertag (z. B. „Nochmal“ im Wiederholen)
  if (next > rec.step) {
    if (rec.stepUp === day) {
      rec.lastPlayed = now.toISOString();
      return;
    }
    rec.stepUp = day;
  }
  rec.step = next;
  rec.due = dayPlus(STEPS[rec.step - 1], now);
}

/** Fällig heute oder früher (nur geübte Variationen mit Fälligkeitstag). */
export const isDue = (rec: VariationRecord | undefined, now: Date = new Date()): boolean => !!rec?.due && rec.due <= today(now);

/** Schlüssel (`opening/variation`) aller fälligen Variationen, am längsten überfällige zuerst. */
export function dueVariations(store: Store, now: Date = new Date()): string[] {
  return Object.entries(store.variations)
    .filter(([, r]) => isDue(r, now))
    .sort((a, b) => (a[1].due! < b[1].due! ? -1 : a[1].due! > b[1].due! ? 1 : 0))
    .map(([k]) => k);
}

/** Trägt einen Durchgang ein (verändert den Store). Bei `failed` zählt nur die Schwachstelle, nicht der Durchgang. */
export function recordRun(store: Store, key: string, run: Run, now: Date = new Date()): VariationRecord {
  const rec = (store.variations[key] ??= newRecord());
  const day = today(now);
  for (const ply of run.wrongPlies) {
    const w = rec.weak[ply];
    rec.weak[ply] = { n: (w?.n ?? 0) + 1, last: day };
  }
  // Ein richtiger Zug an einer schwachen Stelle zieht 1 ab, bei 0 fällt der Eintrag weg.
  // Stellen, an denen in diesem Durchgang ein Fehler passiert ist, zählen nicht als gelöst.
  for (const ply of new Set(run.rightPlies ?? [])) {
    const w = rec.weak[ply];
    if (!w || run.wrongPlies.includes(ply)) continue;
    if (w.n <= 1) delete rec.weak[ply];
    else rec.weak[ply] = { n: w.n - 1, last: day };
  }
  rec.lastPlayed = now.toISOString();
  if (run.failed) {
    if (rec.plays > 0 || rec.step > 0) schedule(rec, run, now);
    return rec;
  }
  rec.plays += 1;
  const scheduled = run.mode !== 'weak' && run.mode !== 'recap'; // Schwachstelle und Abschluss-Runde beim Neu-Lernen ändern den Wiederholungsplan nicht
  if (scheduled) schedule(rec, run, now);
  if (run.mode !== 'weak') rec.stars = Math.max(rec.stars, Math.min(3, Math.max(0, run.stars)));
  if (run.mode === 'perfect' && run.errors === 0 && run.hints === 0) rec.perfect = day;
  return rec;
}

/** Noch nie abgeschlossen: kein Durchgang gespeichert. Solche Linien startet man zuerst im Ansehen. */
export const isNeverPlayed = (store: Store, opening: string, variation: string) =>
  ((r) => !r || (r.plays === 0 && r.stars === 0))(store.variations[`${opening}/${variation}`]);

export const starsIn = (store: Store, opening: string, variation: string) => store.variations[`${opening}/${variation}`]?.stars ?? 0;

/** Ab so vielen Tagen gilt ein schon geübtes Opening als „auffrischen“. */
const STALE_DAYS = 14;

/** Wann zuletzt geübt, als Text: „heute“, „gestern“, „vor 3 Tagen“, „vor 2 Wochen“, „vor 3 Monaten“. Ohne Wert: „noch nie geübt“. */
export function relDay(iso: string | undefined, now: Date = new Date()): string {
  if (!iso) return 'noch nie geübt';
  const d = daysBetween(iso, now);
  if (!Number.isFinite(d)) return 'noch nie geübt';
  if (d <= 0) return 'heute';
  if (d === 1) return 'gestern';
  if (d < 14) return `vor ${d} Tagen`;
  if (d < 60) return `vor ${Math.floor(d / 7)} Wochen`;
  return `vor ${Math.floor(d / 30)} Monaten`;
}

/** Jüngster `lastPlayed`-Wert aller Variationen, deren Schlüssel mit `prefix` beginnt (z. B. `pirc/`); ISO-Zeitpunkte sind sortierbar. */
export function latestPlayed(store: Store, prefix: string): string | undefined {
  let best: string | undefined;
  for (const [k, r] of Object.entries(store.variations)) {
    if (k.startsWith(prefix) && r.lastPlayed && (!best || r.lastPlayed > best)) best = r.lastPlayed;
  }
  return best;
}

/** Schon geübt und länger als 14 Tage her. */
export function isStale(iso: string | undefined, now: Date = new Date()): boolean {
  return !!iso && daysBetween(iso, now) > STALE_DAYS;
}
/** Schwache Halbzüge einer Variation, häufigste zuerst (bei Gleichstand der jüngste, dann der frühere Zug). */
export function weakPlies(rec: VariationRecord | undefined): number[] {
  return Object.entries(rec?.weak ?? {})
    .map(([ply, w]) => ({ ply: Number(ply), ...w }))
    .sort((a, b) => b.n - a.n || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || a.ply - b.ply)
    .map((w) => w.ply);
}

export interface WeakItem {
  variation: string;
  ply: number;
  n: number;
}

/** Alle schwachen Stellen der angegebenen Variationen eines Openings, häufigste zuerst. `lengths` filtert Stellen hinter dem Linienende. */
export function weakQueue(store: Store, opening: string, lengths: Record<string, number>): WeakItem[] {
  const items: WeakItem[] = [];
  for (const [variation, len] of Object.entries(lengths)) {
    const rec = store.variations[`${opening}/${variation}`];
    for (const ply of weakPlies(rec)) if (ply < len) items.push({ variation, ply, n: rec!.weak[ply].n });
  }
  return items.sort((a, b) => b.n - a.n);
}

/** Vorgespielte Halbzüge, damit die Übung direkt vor dem schwachen Zug beginnt (ab dem Zug davor). */
export const weakStart = (ply: number) => Math.max(0, ply - 1);

/** "6.Lc4" bzw. "9...Dd5" für den Halbzug `ply` (0 = erster Zug von Weiß). */
export const plyLabel = (ply: number, san: string) => `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? '.' : '...'}${san}`;

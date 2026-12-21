// KI-Chat zur Stellung (Task F1): Kontext für das Backend, Stockfish-Fakten, Darstellung der Antworten.
// Das Sprachmodell rechnet nicht: Bewertung, beste Züge und Drohung kommen von Stockfish (hier im Browser),
// den Rest ergänzt das Backend mit python-chess (backend/opening_trainer/llm.py).

import { Chess } from 'chess.js';
import { chatApi, type ChatProvider, type ChatStatus, type Side, type Summary, type Variation } from './api';
import { de, moveNo, strip } from './chess';
import { engine, type Analysis, type Line } from './engine';
import { renderMarkdown } from './markdown';

interface EngineWire {
  cp?: number;
  mate?: number;
  pv: string[];
}

export interface ChatContext {
  fen: string;
  side: Side;
  /** SAN ab Grundstellung bis zur Stellung auf dem Brett */
  moves: string[];
  label: string;
  mode: 'train' | 'watch' | 'analysis';
  phase: 'play' | 'done';
  mixed: boolean;
  off_line: boolean;
  opening: string;
  variation: string;
  intro: string;
  summary: Summary | null;
  comment: string;
  engine?: { depth: number; lines: EngineWire[]; threat?: EngineWire | null } | null;
}

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
  /** Frage: auf welche Stellung sie sich bezog */
  label?: string;
  /** Antwort: ruhiger Hinweis, wenn etwas schiefging */
  error?: string;
  stopped?: boolean;
  provider?: ChatProvider;
}

export const SUGGESTIONS = ['Wer steht besser und warum?', 'Was ist der Plan für beide Seiten?', 'Was droht gerade?'];

/** „Stellung nach 7…Lg4“ bzw. „Ausgangsstellung“ */
export function positionLabel(moves: string[]): string {
  const k = moves.length;
  if (!k) return 'Ausgangsstellung';
  return `Stellung nach ${moveNo(k - 1).replace('...', '…')}${de(moves[k - 1])}`;
}

/** Training, Linie läuft noch: das Modell bekommt keine Züge für den Lernenden. */
export const spoilerFree = (c: Pick<ChatContext, 'mode' | 'phase'>) => c.mode === 'train' && c.phase === 'play';

/** Kontext aus dem Zustand der Trainingsseite (ohne Stockfish, das kommt beim Absenden dazu). */
export function chatContext(s: {
  fen: string;
  moves: string[];
  side: Side;
  mode: 'train' | 'watch' | 'analysis';
  phase: 'play' | 'done';
  mixed: boolean;
  opening?: string;
  variation?: Variation | null;
  finished?: { title: string; summary: Summary } | null;
  /** Rückmeldung des Trainers zum letzten Zug (nur in der aktuellen Stellung) */
  feedback?: { kind: string; title?: string; text?: string } | null;
  /** Wiederholen, Linie noch geheim (O3): kein Opening, keine Variation, keine Texte zur Linie */
  hideLine?: boolean;
}): ChatContext {
  const { moves, variation: v } = s;
  const k = moves.length;
  let comment = '';
  let off = false;
  if (v) {
    const same = (n: number) => moves.slice(0, n).every((m, i) => v.moves[i] && strip(v.moves[i].san) === strip(m));
    off = k > v.moves.length || !same(k);
    if (k && !off) comment = v.moves[k - 1].comment;
  } else if (k && s.feedback && s.feedback.kind !== 'bad' && s.feedback.title === de(moves[k - 1])) {
    comment = s.feedback.text ?? '';
  }
  if (s.hideLine) {
    return {
      fen: s.fen,
      side: s.side,
      moves,
      label: positionLabel(moves),
      mode: s.mode,
      phase: s.phase,
      mixed: s.mixed,
      off_line: false,
      opening: '',
      variation: '',
      intro: '',
      summary: null,
      comment: '',
    };
  }
  return {
    fen: s.fen,
    side: s.side,
    moves,
    label: positionLabel(moves),
    mode: s.mode,
    phase: s.phase,
    mixed: s.mixed,
    off_line: off,
    opening: s.opening ?? '',
    variation: v?.title ?? s.finished?.title ?? '',
    intro: v?.intro ?? '',
    summary: v?.summary ?? s.finished?.summary ?? null,
    comment,
  };
}

// ---- Stockfish ----

const wire = (l: Line): EngineWire =>
  'cp' in l.score ? { cp: l.score.cp, pv: l.pv.slice(0, 10) } : { mate: l.score.mate, pv: l.pv.slice(0, 10) };

/** Stellung mit vertauschter Seite am Zug (Nullzug), für „Was droht?“. Null bei Schach oder Partieende. */
export function nullMoveFen(fen: string): string | null {
  try {
    const g = new Chess(fen);
    if (g.isCheck() || g.isGameOver()) return null;
    const [p, t, c, , h, f] = fen.split(' ');
    const n = [p, t === 'w' ? 'b' : 'w', c, '-', h, t === 'b' ? String(+f + 1) : f].join(' ');
    new Chess(n); // gültig?
    return n;
  } catch {
    return null;
  }
}

/** Eine Suche, die auf jeden Fall endet: mit dem Ergebnis, dem letzten Zwischenstand oder null. */
function search(
  fen: string,
  opts: { multipv: number; depth: number; movetime: number },
  wait: number,
  signal: AbortSignal,
): Promise<Analysis | null> {
  return new Promise((resolve) => {
    let last: Analysis | null = null;
    const end = () => {
      clearTimeout(t);
      signal.removeEventListener('abort', end);
      resolve(last);
    };
    const t = setTimeout(end, wait);
    signal.addEventListener('abort', end);
    engine.analyse(fen, opts, (a) => {
      last = a;
      if (a.done) end();
    });
  });
}

/** Wartet, bis eine laufende Analyse (Analysemodus) für diese Stellung fertig ist. */
function waitFor(get: () => Analysis | null, fen: string, wait: number, signal: AbortSignal): Promise<Analysis | null> {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const tick = () => {
      const r = get();
      const ok = r && r.fen === fen;
      if ((ok && r.done) || signal.aborted || Date.now() - t0 > wait) return resolve(ok && r.lines.length ? r : null);
      setTimeout(tick, 120);
    };
    tick();
  });
}

/**
 * Stockfish-Fakten zur Stellung: Bewertung, die 3 besten Züge (nur wenn erlaubt) und die Drohung des Gegners
 * der Seite am Zug (Nullzug). `reuse` liefert im Analysemodus die dort laufende Suche, damit sie nicht
 * abgebrochen wird. `threat`: ob die Drohung gesucht werden darf.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
export async function engineFacts(
  fen: string,
  o: { moves: boolean; threat: boolean; reuse?: () => Analysis | null; signal: AbortSignal },
): Promise<ChatContext['engine']> {
  if (engine.failed) return null;
  let main: Analysis | null = null;
  if (o.reuse) main = await waitFor(o.reuse, fen, 6500, o.signal);
  if (!main) main = (o.moves ? (engine.cached(fen, 3) ?? engine.cached(fen, 4)) : engine.cached(fen)) ?? null;
  if (!main) main = await search(fen, { multipv: o.moves ? 3 : 1, depth: 16, movetime: o.moves ? 2500 : 1200 }, 5000, o.signal);
  if (!main?.lines.length) return null;
  let threat: EngineWire | null = null;
  const nf = o.threat ? nullMoveFen(fen) : null;
  if (nf && !o.signal.aborted) {
    const t = engine.cached(nf) ?? (await search(nf, { multipv: 1, depth: 12, movetime: 700 }, 2500, o.signal));
    if (t?.lines[0]) threat = wire(t.lines[0]);
  }
  return { depth: main.depth, lines: o.moves ? main.lines.slice(0, 3).map(wire) : [wire(main.lines[0])], threat };
}

// ---- Anbieter (lokal / Claude) ----

let statusCache: Promise<ChatStatus> | null = null;
let warmed = false;

/** Status beider Anbieter, einmal je Seitenaufruf (mit `force` neu prüfen). */
export function loadStatus(force = false): Promise<ChatStatus> {
  if (!statusCache || force) {
    statusCache = chatApi.status();
    statusCache.catch(() => (statusCache = null));
  }
  return statusCache;
}

/** Lokales Modell einmal vorab in den Speicher laden, damit die erste Antwort schneller kommt. */
export function warmLocal() {
  if (warmed) return;
  warmed = true;
  chatApi.warmup();
}

const PROVIDER_KEY = 'opening-trainer-chat-provider';

export function savedProvider(): ChatProvider | null {
  try {
    const v = localStorage.getItem(PROVIDER_KEY);
    return v === 'ollama' || v === 'claude' ? v : null;
  } catch {
    return null;
  }
}

export function saveProvider(p: ChatProvider) {
  try {
    localStorage.setItem(PROVIDER_KEY, p);
  } catch {
    /* privat/gesperrt: dann eben nicht merken */
  }
}

/** Gemerkte Wahl, wenn verfügbar; sonst lokal, wenn verfügbar; sonst Claude, wenn verfügbar. */
export function pickProvider(st: ChatStatus, saved: ChatProvider | null): ChatProvider | null {
  const ok = (p: ChatProvider) => st.providers[p]?.available;
  if (saved && ok(saved)) return saved;
  if (ok('ollama')) return 'ollama';
  if (ok('claude')) return 'claude';
  return null;
}

export function providerLabel(p: ChatProvider, model: string): string {
  if (p === 'ollama') return model === 'qwen3.5:9b' ? 'Qwen 3.5 9B · lokal' : `${model} · lokal`;
  return model === 'claude-opus-5-5' ? 'Claude Opus 5.5 · API' : `${model} · API`;
}

// ---- Darstellung ----

const PIECE = '[KDTLS][a-h]?[1-8]?x?[a-h][1-8]';
const PAWN = '[a-h](?:x[a-h])?[1-8](?:=[DTLS])?';
const CASTLE = '0-0(?:-0)?';
const NUM = '\\d{1,3}\\.(?:\\.\\.|…)?\\s?';
const ANY = `(?:${PIECE}|${PAWN}|${CASTLE})[+#]?[!?]*`;
// Ein Zug ohne Nummer nur, wenn er eindeutig ein Zug ist (Figur, Schlagen mit Bauer, Rochade), nicht „e4“ als Feld
const FIRST = `(?:${NUM}${ANY}|(?:${PIECE}|[a-h]x[a-h][1-8](?:=[DTLS])?|${CASTLE})[+#]?[!?]*)`;
const SEQ = new RegExp(`(?<![\\w*.])${FIRST}(?:\\s(?:${NUM})?${ANY})*(?![\\w*])`, 'g');

/** Züge in deutscher Notation fett, sofern das Modell es nicht schon getan hat. */
export function boldMoves(md: string): string {
  return md
    .split('**')
    .map((seg, i) => (i % 2 ? seg : seg.replace(SEQ, (m) => `**${m}**`)))
    .join('**');
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Antwort des Modells als HTML (über lib/markdown.ts, escaped). Nummerierte Listen werden zu Stichpunkten. */
export function renderAnswer(md: string): string {
  const prepared = md
    .split('\n')
    .map((l) => l.replace(/^\s*#{1,6}\s+/, '### ').replace(/^(\s*)\d+[.)]\s+(?=\D)/, '$1- '))
    .join('\n');
  return renderMarkdown(boldMoves(prepared))
    .map((s) => (s.title ? `<h3>${esc(s.title)}</h3>` : '') + s.html)
    .join('');
}

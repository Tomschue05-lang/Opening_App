// Übersicht eines Openings (overview.md) in Abschnitte zerlegen, für die Übersichtsseite und das Konzept-Kapitel vor „Neu lernen“.
import { Chess, type Square } from 'chess.js';
import type { Key } from '@lichess-org/chessground/types';
import type { Opening, Side } from './api';
import { playDe } from './chess';
import { renderMarkdown, slug } from './markdown';
import { parseNotes, type Shape } from './shapes';

interface Diagram {
  fen: string;
  lastMove?: [Key, Key];
  shapes: Shape[];
  caption: string;
  orientation: 'white' | 'black';
  turn: 'white' | 'black';
}
interface Section {
  title: string;
  id: string;
  html: string;
  boards: Diagram[];
}

type Block = Opening['guide'][number];

const toDiagram = (b: Extract<Block, { type: 'board' }>): Diagram => ({
  fen: b.fen,
  lastMove: b.last_move.length === 2 ? (b.last_move as [Key, Key]) : undefined,
  shapes: parseNotes(b.shapes).shapes,
  caption: b.caption,
  orientation: b.orientation === 'w' ? 'white' : 'black',
  turn: b.fen.split(' ')[1] === 'w' ? 'white' : 'black',
});

/** Eine ##-Überschrift beginnt einen neuen Abschnitt, Bretter gehören zu dem Abschnitt, in dem sie stehen. */
export function guideSections(guide: Opening['guide']): Section[] {
  const out: Section[] = [{ title: '', id: 'start', html: '', boards: [] }];
  for (const b of guide) {
    if (b.type === 'board') {
      out[out.length - 1].boards.push(toDiagram(b));
      continue;
    }
    for (const part of renderMarkdown(b.md)) {
      if (part.title) out.push({ title: part.title, id: slug(part.title), html: part.html, boards: [] });
      else out[out.length - 1].html += part.html;
    }
  }
  return out.filter((s) => s.title || s.html || s.boards.length);
}

/** Bauernzug nach `to`: Ausgangsfeld, wenn ein Bauer dieser Farbe dort hinziehen kann. */
function pushFrom(g: Chess, to: string, color: Side): string | undefined {
  const step = color === 'w' ? -1 : 1;
  const at = (n: number) => `${to[0]}${Number(to[1]) + n * step}` as Square;
  const pawn = (n: number) => g.get(at(n))?.type === 'p' && g.get(at(n))?.color === color;
  if (g.get(to as Square)) return;
  if (pawn(1)) return at(1);
  return !g.get(at(1)) && at(2)[1] === (color === 'w' ? '2' : '7') && pawn(2) ? at(2) : undefined;
}

/** Ein fett gesetzter Zug oder ein Feld als Form, sonst nichts („...c5“, „e3-e4“, „d5“) */
function tokenShape(token: string, levers: boolean, g: Chess, side: Side): Shape | undefined {
  const m = token.match(/^(\.\.\.)?(?:([a-h][1-8])-)?([a-h][1-8])$/);
  if (!m) return;
  const [, dots, start, to] = m;
  if (!levers) return dots || start ? undefined : { orig: to, color: 'orange' };
  const color: Side = dots ? 'b' : 'w';
  const from = pushFrom(g, to, color);
  if (from && (!start || start === from)) return { orig: from, dest: to, color: color === side ? 'green' : 'red' };
}

/** Fett gesetzte Hebel (**...c5**, **e3-e4**) als Pfeile, fett gesetzte Felder (**d5**) als Markierung. */
export function boldShapes(html: string, title: string, fen: string, side: Side): Shape[] {
  const g = new Chess(fen);
  const tokens = [...html.matchAll(/<strong>(.+?)<\/strong>/g)].flatMap((m) => m[1].split(/[\s,]+/));
  const out = new Map<string, Shape>();
  for (const t of tokens) {
    const x = tokenShape(t, /hebel/i.test(title), g, side);
    if (x) out.set(`${x.orig}${x.dest ?? ''}`, x);
  }
  return [...out.values()].slice(0, 5);
}

interface ConceptStep {
  title: string;
  html: string;
  board?: Diagram;
}

/** Bewertungen und Praxisnotizen bleiben in der Übersicht, das Kapitel zeigt Idee, Hebel, Felder, Pläne und Fallen. */
const SKIP = /stärken|schwächen|vorteile|praxis/i;
const MAX_TRAPS = 3;

/** „Nach 1.e4 …: <b>7.g3?</b> Antwort: <b>7...Dxe4+</b> (+3,9 für dich, Häufigkeit etwa 62 %). Text“ als Schritt mit eigenem Brett */
function trapStep(li: string, side: Side): ConceptStep | null {
  const [before, slip, between, answer, after] = li.split(/<\/?strong>/);
  if (!answer || !before.startsWith('Nach ') || between.trim() !== 'Antwort:') return null;
  const line = before.slice(5).replace(/:\s*$/, '');
  const why = after.replace(/^\s*\([^)]*\)\.?/, '').trim();
  const g = new Chess();
  const bad = playDe(g, `${line} ${slip}`)?.at(-1);
  if (!bad) return null;
  const fen = g.fen();
  const good = playDe(g, answer)?.at(-1);
  if (!good) return null;
  const often = after.match(/etwa (\d+) %/)?.[1];
  const share = often ? ` (etwa ${often} %)` : '';
  return {
    title: 'Typischer Fehler',
    html:
      `<p>Hier spielt dein Gegner oft <strong>${slip}</strong>${share}.</p>` + `<p>Deine Antwort: <strong>${answer}</strong>. ${why}</p>`,
    board: {
      fen,
      lastMove: [bad.from, bad.to],
      shapes: [
        { orig: bad.to, color: 'red' },
        { orig: good.from, dest: good.to, color: 'green' },
      ],
      caption: '',
      orientation: side === 'w' ? 'white' : 'black',
      turn: side === 'w' ? 'white' : 'black',
    },
  };
}

/** Fallen: jede mit eigenem Brett, höchstens `MAX_TRAPS`; was sich nicht nachspielen lässt, bleibt eine kurze Liste. */
function trapSteps(s: Section, side: Side): ConceptStep[] {
  const items = [...s.html.matchAll(/<li>(.*?)<\/li>/gs)].map((m) => m[1]);
  const steps = items.flatMap((li) => trapStep(li, side) ?? []).slice(0, MAX_TRAPS);
  if (steps.length) return steps;
  let n = 0;
  return [{ title: s.title, html: s.html.replace(/<li>.*?<\/li>/gs, (li) => (++n <= MAX_TRAPS ? li : '')), board: s.boards[0] }];
}

export function conceptSteps(guide: Opening['guide'], side: Side): ConceptStep[] {
  const all = guideSections(guide);
  const base = all.flatMap((s) => s.boards)[0];
  const lead = all[0]?.title ? '' : (all[0]?.html ?? '');
  const parts = all.filter((s) => s.title && !SKIP.test(s.title));
  return parts.flatMap((s, i) => {
    if (/fallen/i.test(s.title)) return trapSteps(s, side);
    let board: Diagram | undefined = s.boards[0];
    if (!board && base) {
      const shapes = boldShapes(s.html, s.title, base.fen, side);
      if (shapes.length) board = { ...base, shapes, caption: '' };
    }
    const step = { title: s.title, html: (i === 0 ? lead : '') + s.html, board };
    return [step, ...s.boards.slice(1).map((b) => ({ title: s.title, html: '', board: b }))];
  });
}

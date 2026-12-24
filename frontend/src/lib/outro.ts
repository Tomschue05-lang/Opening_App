// Nach dem letzten Zug einer Linie: was der Gegner vorhat, dein Plan und die Fortsetzung, Schritt für Schritt auf dem Brett.
import { Chess } from 'chess.js';
import type { Side, Summary } from './api';
import { de, playDe, tryMove } from './chess';
import { parseNotes, type Shape } from './shapes';

export interface OutroStep {
  title: string;
  lead: string;
  shapes: Shape[];
  /** Züge der Fortsetzung bis zu diesem Schritt (leer: die Endstellung der Linie bleibt stehen) */
  sans: string[];
}

/** „8...Lg4 9.Sb5: Urteil“ in Züge ab der Endstellung zerlegen; null, wenn es keine abspielbare Zugfolge ist. */
function playable(line: string[], text: string): { labels: string[]; sans: string[]; verdict: string } | null {
  const g = new Chess();
  for (const s of line) if (!tryMove(g, s)) return null;
  const [head, ...tail] = text.split(': ');
  const moves = playDe(g, head.replace(/\.$/, ''));
  if (!moves) return null;
  const labels = moves.map((m, i) => {
    const ply = line.length + i;
    return `${Math.floor(ply / 2) + 1}${ply % 2 ? '...' : '.'}${de(m.san)}`;
  });
  const verdict = tail.join(': ');
  return { labels, sans: moves.map((m) => m.san), verdict: verdict.charAt(0).toUpperCase() + verdict.slice(1) };
}

export function outroSteps(line: string[], side: Side, summary: Summary | undefined): OutroStep[] {
  if (!summary) return [];
  const steps: OutroStep[] = [];
  const ideas = (title: string, raw: string[]) => {
    const notes = raw.map(parseNotes);
    if (notes.length) steps.push({ title, lead: notes.map((n) => n.text).join(' · '), shapes: notes.flatMap((n) => n.shapes), sans: [] });
  };
  ideas('Das will der Gegner', summary.opponent_ideas);
  ideas('Dein Plan', summary.my_ideas);

  const text = parseNotes(summary.continuation).text;
  const cont = playable(line, text);
  if (!cont) {
    if (text) steps.push({ title: 'So geht es weiter', lead: text, shapes: [], sans: [] });
    return steps;
  }
  cont.sans.forEach((_, i) => {
    const own = ((line.length + i) % 2 === 0 ? 'w' : 'b') === side;
    const last = i === cont.sans.length - 1;
    steps.push({
      title: `So geht es weiter: ${cont.labels[i]}`,
      lead: last && cont.verdict ? cont.verdict : own ? 'Dein Zug.' : 'Zug des Gegners.',
      shapes: [],
      sans: cont.sans.slice(0, i + 1),
    });
  });
  return steps;
}

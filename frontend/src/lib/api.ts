// Typen und Aufrufe der Backend-API (siehe backend/opening_trainer/app.py)

export type Side = 'w' | 'b';
export type ArrowKind = 'plan' | 'threat' | 'key' | 'engine';

export interface Alternative {
  san: string;
  uci: string;
  verdict: 'ok' | 'bad';
  comment: string;
}

export interface Move {
  ply: number;
  san: string;
  uci: string;
  color: Side;
  fen_before: string;
  comment: string;
  hint: string;
  arrows: [string, string, ArrowKind][];
  marks: string[];
  alternatives: Alternative[];
}

export interface Summary {
  why: string;
  my_ideas: string[];
  opponent_ideas: string[];
  continuation: string;
}

export interface Variation {
  id: string;
  opening: string;
  title: string;
  group: string;
  side: Side;
  intro: string;
  start: number;
  moves: Move[];
  summary: Summary;
  draft: boolean;
}

export interface Group {
  id: string;
  name: string;
  description: string;
}

export interface OpeningOverview {
  id: string;
  name: string;
  side: Side;
  description: string;
  draft: boolean;
  variation_count: number;
  groups: Group[];
  /** Unter-Opening: ID und Name des Eltern-Openings (sonst leer) */
  parent: string;
  parent_name: string;
}

/** Ergebnisse nach Partien: Siege Weiß, Remis, Siege Schwarz */
export interface WDB {
  games: number;
  white: number;
  draws: number;
  black: number;
}

export interface OpeningStats extends WDB {
  source: 'masters' | 'lichess';
  date: string;
  root: string[];
  root_fen: string;
  moves: (WDB & { san: string; uci: string })[];
  lines: (WDB & { moves: string[] })[];
}

/** Block der Übersichtsseite: Markdown-Text oder ein Brett-Diagramm */
export type GuideBlock =
  | { type: 'text'; md: string }
  | { type: 'board'; fen: string; last_move: string[]; shapes: string; caption: string; orientation: Side };

/** Ein Unter-Opening, wie es auf der Seite des Eltern-Openings erscheint */
export interface ChildRef {
  id: string;
  name: string;
  side: Side;
  description: string;
  variation_count: number;
  /** Gruppe des Eltern-Openings, in der es steht (leer = eigener Abschnitt) */
  group: string;
}

export interface Opening extends Omit<OpeningOverview, 'variation_count'> {
  variations: Variation[];
  children: ChildRef[];
  /** Übersichtsseite (overview.md), leer wenn es keine gibt */
  guide: GuideBlock[];
  /** Meistgespielte Züge und Linien aus der Lichess-Datenbank (leer, wenn nicht geladen) */
  stats: Partial<OpeningStats>;
}

/** Knoten im Repertoire-Baum. Eine einzelne Variation ist ein Baum mit genau einem Pfad. */
export interface TreeNode {
  san?: string;
  uci?: string;
  color?: Side;
  comment?: string;
  hint?: string;
  arrows?: [string, string, ArrowKind][];
  marks?: string[];
  alternatives?: Alternative[];
  children: TreeNode[];
  ends: { opening: string; variation: string }[];
}

export interface VariationRef {
  title: string;
  opening: string;
  opening_name: string;
  summary: Summary;
}

export interface MixedData {
  trees: Record<Side, TreeNode>;
  counts: Record<Side, number>;
  variations: Record<string, VariationRef>;
}

async function get<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status} ${await r.text()}`);
  return r.json();
}

export const api = {
  openings: () => get<{ openings: OpeningOverview[]; errors: string[] }>('/api/openings'),
  opening: (id: string) => get<Opening>(`/api/openings/${encodeURIComponent(id)}`),
  /** Gemischter Modus: ein Opening, mehrere Openings oder einzelne Variationen (`opening/variation`); ohne Angabe alles. */
  mixed: (opening?: string, openings?: string[], variations?: string[]) => {
    const q = new URLSearchParams();
    if (opening) q.set('opening', opening);
    if (openings?.length) q.set('openings', openings.join(','));
    if (variations?.length) q.set('variations', variations.join(','));
    const qs = q.toString();
    return get<MixedData>('/api/mixed' + (qs ? `?${qs}` : ''));
  },
};

/** Macht aus einer Variation einen Baum mit einem Pfad, damit der Trainer nur ein Modell kennt. */
export function variationTree(v: Variation): TreeNode {
  const root: TreeNode = { children: [], ends: [] };
  let node = root;
  for (const m of v.moves) {
    const child: TreeNode = { ...m, children: [], ends: [] };
    node.children.push(child);
    node = child;
  }
  node.ends.push({ opening: v.opening, variation: v.id });
  return root;
}

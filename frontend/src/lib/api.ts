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
}

export interface Opening extends Omit<OpeningOverview, 'variation_count'> {
  variations: Variation[];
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
  mixed: (opening?: string) =>
    get<MixedData>('/api/mixed' + (opening ? `?opening=${encodeURIComponent(opening)}` : '')),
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

// Abschnitte der Opening-Seite in der Liste: Variationen nach Gruppen. Unter-Openings (z. B. Alapin unter Sizilianisch)
// stehen in ihrer Gruppe als eigene Einträge, die eine Ebene tiefer führen.
import type { ChildRef, Opening, Variation } from './api';
import { de } from './chess';
import { matches } from './motion';

export interface Section {
  id: string;
  name: string;
  description: string;
  variations: Variation[];
  children: ChildRef[];
}

export function sectionsOf(o: Pick<Opening, 'groups' | 'variations' | 'children'>): Section[] {
  if (!o.groups.length)
    return [
      { id: '', name: 'Variationen', description: '', variations: o.variations, children: [] },
      { id: '_sub', name: 'Eigene Systeme', description: '', variations: [], children: o.children },
    ].filter(filled);
  const known = new Set(o.groups.map((g) => g.id));
  return [
    ...o.groups.map((g) => ({
      ...g,
      variations: o.variations.filter((v) => v.group === g.id),
      children: o.children.filter((c) => c.group === g.id),
    })),
    { id: '_', name: 'Weitere', description: '', variations: o.variations.filter((v) => !known.has(v.group)), children: [] },
    { id: '_sub', name: 'Eigene Systeme', description: '', variations: [], children: o.children.filter((c) => !known.has(c.group)) },
  ].filter(filled);
}

const filled = (s: Section) => s.variations.length > 0 || s.children.length > 0;

/** Suche über Titel, Einleitung, Gruppe und Züge, deutsch und englisch („Sf3“ oder „Nf3“). */
export const searchSections = (sections: Section[], query: string): Section[] =>
  sections
    .map((s) => ({
      ...s,
      variations: s.variations.filter((v) =>
        matches(query, v.title, v.intro, s.name, v.moves.map((m) => `${de(m.san)} ${m.san}`).join(' ')),
      ),
      children: s.children.filter((c) => matches(query, c.name, c.description, s.name)),
    }))
    .filter(filled);

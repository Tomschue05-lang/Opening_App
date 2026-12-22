// Seitenfilter (Alle, Weiß, Schwarz): gilt für Baum und Liste zugleich, bis die App neu geladen wird.
import type { SideFilter } from './repertoire-tree';

export const treeView = $state<{ side: SideFilter }>({ side: 'all' });

export const SIDES: { value: SideFilter; label: string }[] = [
  { value: 'all', label: 'Alle' },
  { value: 'w', label: 'Weiß' },
  { value: 'b', label: 'Schwarz' },
];

export const VIEWS = [
  { value: 'tree', label: 'Baum', href: '#/' },
  { value: 'list', label: 'Liste', href: '#/liste' },
] as const;

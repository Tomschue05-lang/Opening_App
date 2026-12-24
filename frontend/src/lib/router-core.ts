// Minimaler Hash-Router: #/ (Repertoire-Baum) , #/z/e4,e5 (Stellung im Baum) , #/liste (Openings als Liste) , #/liste/pirc (Opening in der Liste) , #/o/pirc , #/o/pirc/uebersicht , #/o/pirc/v/g1 , #/o/pirc/v/g1/ab/5 , #/lernen , #/lernen/pirc (Neu lernen) , #/partien (alt, führt zu Insights) , #/analyse (Partie durchgehen) , #/analyse/chesscom%3A123 (Partie aus dem Warehouse per Kennung) , #/mixed (Auswahl) , #/mixed/s/pirc,danish-gambit (Auswahl mit Vorgabe) , #/mixed/go/pirc,danish (Training) , #/puzzles (Puzzle-Auswahl) , #/puzzles/s/pirc (Auswahl mit Vorgabe) , #/puzzles/go/pirc,caro-kann (Puzzles) , #/mixed/pirc , #/perfect/pirc,danish-gambit (Perfektionieren; ohne IDs alle Openings) , #/insights?tc=blitz (Insights) , #/insights/o/b/Pirc%20Defense (Insights je Opening)

export type Route =
  | { page: 'home'; moves?: string[] }
  | { page: 'list' }
  | { page: 'list-opening'; opening: string }
  | { page: 'opening'; opening: string }
  | { page: 'overview'; opening: string }
  | { page: 'train'; opening: string; variation: string; watch?: boolean; ab?: number }
  | { page: 'mixed'; opening?: string; openings?: string[] }
  | { page: 'pick'; ids?: string[] }
  | { page: 'puzzles'; ids?: string[]; go?: boolean }
  | { page: 'learn'; opening?: string }
  | { page: 'play' }
  | { page: 'rating' }
  | { page: 'analyse'; key?: string }
  | { page: 'licenses' }
  | { page: 'perfect'; openings: string[] }
  | { page: 'insights'; query: string }
  | { page: 'insight'; color: 'w' | 'b'; opening: string; query: string };

const ids = (s?: string) => (s ?? '').split(',').filter(Boolean);

/** Insights (L9): #/insights?<Filter> und #/insights/o/<w|b>/<Opening-Name>?<Filter>; sonst undefined. */
function parseInsights(hash: string): Route | undefined {
  const m = /^#?\/?insights(\/[^?]*)?(?:\?(.*))?$/.exec(hash);
  if (!m) return undefined;
  const query = m[2] ?? '';
  const p = (m[1] ?? '').split('/').filter(Boolean);
  if (p[0] === 'o' && (p[1] === 'w' || p[1] === 'b') && p[2])
    return { page: 'insight', color: p[1], opening: decodeURIComponent(p.slice(2).join('/')), query };
  return { page: 'insights', query };
}

/** Ansicht, in der man die Openings durchgeht: Baum oder Liste. Jede hat ihre eigene Opening-Seite. */
export type View = 'tree' | 'list';
const VIEW: Partial<Record<Route['page'], View>> = { home: 'tree', opening: 'tree', list: 'list', 'list-opening': 'list' };

/** Ansicht nach einem Seitenwechsel. Training, Insights usw. behalten die letzte: Von dort geht es dahin zurück. */
export const viewAfter = (route: Route, before: View): View => VIEW[route.page] ?? before;

/** Neue Adresse für eine abgeschaffte Seite, sonst null. */
export const legacyHash = (hash: string): string | null => (/^#?\/?partien(?=$|[/?])/.test(hash) ? '#/insights' : null);

// eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
export function parse(hash: string): Route {
  try {
    const ins = parseInsights(hash);
    if (ins) return ins;
  } catch {
    return { page: 'home' };
  }
  let parts: string[];
  try {
    parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return { page: 'home' }; // kaputte Prozent-Kodierung: Startseite statt Absturz
  }
  if (parts[0] === 'o' && parts[1] && parts[2] === 'v' && parts[3] && parts[4] === 'ab' && /^\d+$/.test(parts[5] ?? ''))
    return { page: 'train', opening: parts[1], variation: parts[3], ab: Number(parts[5]) };
  if (parts[0] === 'o' && parts[1] && parts[2] === 'v' && parts[3])
    return parts[4] === 'ansehen'
      ? { page: 'train', opening: parts[1], variation: parts[3], watch: true }
      : { page: 'train', opening: parts[1], variation: parts[3] };
  if (parts[0] === 'o' && parts[1] && parts[2] === 'uebersicht') return { page: 'overview', opening: parts[1] };
  if (parts[0] === 'o' && parts[1]) return { page: 'opening', opening: parts[1] };
  if (parts[0] === 'z' && parts[1]) return { page: 'home', moves: ids(parts[1]) };
  if (parts[0] === 'liste') return parts[1] ? { page: 'list-opening', opening: parts[1] } : { page: 'list' };
  if (parts[0] === 'review') return { page: 'perfect', openings: [] }; // alte Adresse: Wiederholen entfiel
  if (parts[0] === 'lernen') return parts[1] ? { page: 'learn', opening: parts[1] } : { page: 'learn' };
  if (parts[0] === 'partien') return { page: 'insights', query: '' }; // „Meine Partien“ ging in Insights auf
  if (parts[0] === 'play') return { page: 'play' };
  if (parts[0] === 'analyse') return parts[1] ? { page: 'analyse', key: parts[1] } : { page: 'analyse' };
  if (parts[0] === 'lizenzen') return { page: 'licenses' };
  if (parts[0] === 'rating') return { page: 'rating' };
  if (parts[0] === 'mixed' && !parts[1]) return { page: 'pick' };
  if (parts[0] === 'mixed' && parts[1] === 's') return { page: 'pick', ids: ids(parts[2]) };
  if (parts[0] === 'mixed' && parts[1] === 'go') return { page: 'mixed', openings: ids(parts[2]) };
  if (parts[0] === 'mixed') return { page: 'mixed', opening: parts[1] };
  if (parts[0] === 'puzzles' && parts[1] === 'go') return { page: 'puzzles', ids: ids(parts[2]), go: true };
  if (parts[0] === 'puzzles' && parts[1] === 's') return { page: 'puzzles', ids: ids(parts[2]) };
  if (parts[0] === 'puzzles') return { page: 'puzzles' };
  if (parts[0] === 'perfect') return parts[1] ? { page: 'perfect', openings: ids(parts[1]) } : { page: 'perfect', openings: [] };
  return { page: 'home' };
}

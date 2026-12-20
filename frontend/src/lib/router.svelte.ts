// Minimaler Hash-Router: #/ , #/o/pirc , #/o/pirc/uebersicht , #/o/pirc/v/g1 , #/o/pirc/v/g1/ab/5 , #/lernen , #/lernen/pirc (Neu lernen) , #/partien (Meine Partien) , #/analyse (Partie durchgehen) , #/mixed (Auswahl) , #/mixed/s/pirc,danish-gambit (Auswahl mit Vorgabe) , #/mixed/go/pirc,danish (Training) , #/mixed/pirc , #/perfect/pirc,danish-gambit (Perfektionieren; ohne IDs alle Openings)

export type Route =
  | { page: 'home' }
  | { page: 'opening'; opening: string }
  | { page: 'overview'; opening: string }
  | { page: 'train'; opening: string; variation: string; watch?: boolean; ab?: number }
  | { page: 'mixed'; opening?: string; openings?: string[] }
  | { page: 'pick'; ids?: string[] }
  | { page: 'review' }
  | { page: 'learn'; opening?: string }
  | { page: 'partien' }
  | { page: 'play' }
  | { page: 'rating' }
  | { page: 'analyse' }
  | { page: 'perfect'; openings: string[] };

const ids = (s?: string) => (s ?? '').split(',').filter(Boolean);

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'o' && parts[1] && parts[2] === 'v' && parts[3] && parts[4] === 'ab' && /^\d+$/.test(parts[5] ?? '')) return { page: 'train', opening: parts[1], variation: parts[3], ab: Number(parts[5]) };
  if (parts[0] === 'o' && parts[1] && parts[2] === 'v' && parts[3]) return parts[4] === 'ansehen' ? { page: 'train', opening: parts[1], variation: parts[3], watch: true } :  { page: 'train', opening: parts[1], variation: parts[3] };
  if (parts[0] === 'o' && parts[1] && parts[2] === 'uebersicht') return { page: 'overview', opening: parts[1] };
  if (parts[0] === 'o' && parts[1]) return { page: 'opening', opening: parts[1] };
  if (parts[0] === 'review') return { page: 'review' };
  if (parts[0] === 'lernen') return parts[1] ? { page: 'learn', opening: parts[1] } : { page: 'learn' };
  if (parts[0] === 'partien') return { page: 'partien' };
  if (parts[0] === 'play') return { page: 'play' };
  if (parts[0] === 'analyse') return { page: 'analyse' };
  if (parts[0] === 'rating') return { page: 'rating' };
  if (parts[0] === 'mixed' && !parts[1]) return { page: 'pick' };
  if (parts[0] === 'mixed' && parts[1] === 's') return { page: 'pick', ids: ids(parts[2]) };
  if (parts[0] === 'mixed' && parts[1] === 'go') return { page: 'mixed', openings: ids(parts[2]) };
  if (parts[0] === 'mixed') return { page: 'mixed', opening: parts[1] };
  if (parts[0] === 'perfect') return parts[1] ? { page: 'perfect', openings: ids(parts[1]) } : { page: 'perfect', openings: [] };
  return { page: 'home' };
}

export const router = $state({ route: parse(location.hash) });

addEventListener('hashchange', () => {
  router.route = parse(location.hash);
  scrollTo(0, 0);
  document.querySelector('.main')?.scrollTo(0, 0);
});

export function navigate(path: string) {
  location.hash = '#' + path;
}

/** Ändert die Adresse, ohne die Seite neu aufzubauen (kein hashchange). */
export function replaceHash(path: string) {
  history.replaceState(null, '', '#' + path);
}

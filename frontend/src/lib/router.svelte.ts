// Minimaler Hash-Router: #/ , #/o/pirc , #/o/pirc/uebersicht , #/o/pirc/v/g1 , #/mixed , #/mixed/pirc

export type Route =
  | { page: 'home' }
  | { page: 'opening'; opening: string }
  | { page: 'overview'; opening: string }
  | { page: 'train'; opening: string; variation: string }
  | { page: 'mixed'; opening?: string };

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'o' && parts[1] && parts[2] === 'v' && parts[3]) return { page: 'train', opening: parts[1], variation: parts[3] };
  if (parts[0] === 'o' && parts[1] && parts[2] === 'uebersicht') return { page: 'overview', opening: parts[1] };
  if (parts[0] === 'o' && parts[1]) return { page: 'opening', opening: parts[1] };
  if (parts[0] === 'mixed') return { page: 'mixed', opening: parts[1] };
  return { page: 'home' };
}

export const router = $state({ route: parse(location.hash) });

addEventListener('hashchange', () => {
  router.route = parse(location.hash);
  scrollTo(0, 0);
});

export function navigate(path: string) {
  location.hash = '#' + path;
}

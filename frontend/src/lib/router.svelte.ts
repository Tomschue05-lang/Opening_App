// Hash-Router (Routen und parse() stehen in router-core.ts, damit vitest sie ohne Browser testet).
import { parse, type Route } from './router-core';
import { transitionPage } from './page-transition';

export type { Route };

export const router = $state({ route: parse(location.hash) });

addEventListener('hashchange', () => {
  const to = parse(location.hash);
  transitionPage(router.route, to, () => {
    router.route = to;
    scrollTo(0, 0);
    document.querySelector('.main')?.scrollTo(0, 0);
  });
});

export function navigate(path: string) {
  location.hash = '#' + path;
}

/** Ändert die Adresse, ohne die Seite neu aufzubauen (kein hashchange). */
export function replaceHash(path: string) {
  history.replaceState(null, '', '#' + path);
}

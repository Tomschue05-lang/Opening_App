// Hash-Router (Routen und parse() stehen in router-core.ts, damit vitest sie ohne Browser testet).
import { legacyHash, parse, type Route } from './router-core';
import { transitionPage } from './page-transition';

/** Alte Adressen in der Leiste ersetzen (ohne neuen Verlaufseintrag). */
function replaceLegacy() {
  const to = legacyHash(location.hash);
  if (to) history.replaceState(null, '', to);
}

replaceLegacy();
/** `from`: Seite davor (nicht nach dem ersten Laden) */
export const router = $state<{ route: Route; from?: Route }>({ route: parse(location.hash) });

addEventListener('hashchange', () => {
  replaceLegacy();
  const to = parse(location.hash);
  transitionPage(router.route, to, () => {
    router.from = router.route;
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

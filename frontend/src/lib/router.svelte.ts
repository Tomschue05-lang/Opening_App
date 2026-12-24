// Hash-Router (Routen und parse() stehen in router-core.ts, damit vitest sie ohne Browser testet).
import { legacyHash, parse, viewAfter, type Route, type View } from './router-core';
import { transitionPage } from './page-transition';

/** Alte Adressen in der Leiste ersetzen (ohne neuen Verlaufseintrag). */
function replaceLegacy() {
  const to = legacyHash(location.hash);
  if (to) history.replaceState(null, '', to);
}

replaceLegacy();

// Baum oder Liste: Die Ansicht übersteht ein Neuladen, damit man auch danach aus dem Training wieder dort landet
const VIEW_KEY = 'openings-view';
const first = parse(location.hash);
/** `from`: Seite davor (nicht nach dem ersten Laden); `view`: zuletzt benutzte Ansicht der Openings */
export const router = $state<{ route: Route; from?: Route; view: View }>({
  route: first,
  view: viewAfter(first, sessionStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'tree'),
});

addEventListener('hashchange', () => {
  replaceLegacy();
  const hash = location.hash;
  const to = parse(hash);
  transitionPage(router.route, to, () => {
    if (location.hash !== hash) return; // schon weiter: Bei zwei schnellen Wechseln gilt der neuere
    router.from = router.route;
    router.route = to;
    router.view = viewAfter(to, router.view);
    sessionStorage.setItem(VIEW_KEY, router.view);
    scrollTo(0, 0);
    document.querySelector('.main')?.scrollTo(0, 0);
  });
});

export function navigate(path: string) {
  location.hash = '#' + path;
}

/** Startseite der Openings und Seite eines Openings in der zuletzt benutzten Ansicht (Pfad ohne „#“) */
export const startPath = () => (router.view === 'list' ? '/liste' : '/');
export const openingPath = (id: string) => (router.view === 'list' ? `/liste/${id}` : `/o/${id}`);

/** Ändert die Adresse, ohne die Seite neu aufzubauen (kein hashchange). */
export function replaceHash(path: string) {
  history.replaceState(null, '', '#' + path);
}

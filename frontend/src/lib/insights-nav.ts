// Filterwechsel auf der Insights-Seite (L9): neuer Verlaufseintrag (Zurück stellt den vorigen Filter her),
// aber ohne Seitenübergang. pushState löst kein hashchange aus, deshalb wird die Route hier direkt gesetzt;
// beim Zurückgehen meldet der Browser hashchange, und router.svelte.ts liest die Adresse wie gewohnt.
import { parse } from './router-core';
import { router } from './router.svelte';

export function pushInsights(path: string) {
  if (location.hash === '#' + path) return;
  history.pushState(null, '', '#' + path);
  router.route = parse(location.hash);
}

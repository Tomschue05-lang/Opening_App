// Seitenwechsel per View Transitions API (N2). Ohne API oder bei reduzierter Bewegung: sofortiger Wechsel.
import { tick } from 'svelte';
import type { Route } from './router-core';

export type Direction = 'tab' | 'forward' | 'back';

/** Hauptbereich (AppBar-Tab) und Tiefe in der Hierarchie je Seite; Tiefe 0 = Wurzel des Bereichs. */
const PLACE: Record<Route['page'], { tab: string; depth: number }> = {
  home: { tab: 'openings', depth: 0 },
  list: { tab: 'openings', depth: 0 },
  opening: { tab: 'openings', depth: 1 },
  'list-opening': { tab: 'openings', depth: 1 },
  pick: { tab: 'openings', depth: 1 },
  overview: { tab: 'openings', depth: 2 },
  train: { tab: 'openings', depth: 2 },
  mixed: { tab: 'openings', depth: 2 },
  learn: { tab: 'openings', depth: 1 },
  perfect: { tab: 'perfect', depth: 0 },
  puzzles: { tab: 'puzzles', depth: 0 },
  play: { tab: 'play', depth: 0 },
  rating: { tab: 'play', depth: 1 },
  licenses: { tab: 'licenses', depth: 0 },
  insights: { tab: 'insights', depth: 0 },
  insight: { tab: 'insights', depth: 1 },
  analyse: { tab: 'insights', depth: 2 },
};

/**
 * Richtung des Übergangs: anderer Hauptbereich = 'tab' (ruhiges Überblenden); im selben Bereich tiefer = 'forward',
 * weniger tief = 'back'; gleiche Tiefe (auch gleiche Seite mit anderem Parameter) = 'tab', außer bei
 * Browser-Zurück/-Vor (`traverse`), das als 'back' läuft.
 */
export function direction(from: Route, to: Route, traverse = false): Direction {
  const a = PLACE[from.page];
  const b = PLACE[to.page];
  if (a.tab !== b.tab) return 'tab';
  if (b.depth > a.depth) return 'forward';
  if (b.depth < a.depth) return 'back';
  return traverse ? 'back' : 'tab';
}

let lastNavType: string | undefined;
const nav = (window as unknown as { navigation?: EventTarget }).navigation;
nav?.addEventListener('navigate', (e) => (lastNavType = (e as Event & { navigationType?: string }).navigationType));

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Startseite und Opening-Seite sind derselbe Baum: Das Brett bleibt stehen, deshalb wird nicht überblendet. */
const inTree = (r: Route) => r.page === 'home' || r.page === 'opening';
export const staysInTree = (from: Route, to: Route) => inTree(from) && inTree(to);

/** Führt `apply` (Route setzen, Scrollen) aus, animiert wenn möglich. Die AppBar liegt außerhalb von `.main` und steht still. */
export function transitionPage(from: Route, to: Route, apply: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> } };
  if (!doc.startViewTransition || reduced() || document.documentElement.dataset.vt || staysInTree(from, to)) {
    apply();
    return;
  }
  const root = document.documentElement;
  root.dataset.vt = 'page';
  root.dataset.vtDir = direction(from, to, lastNavType === 'traverse');
  const clear = () => {
    delete root.dataset.vt;
    delete root.dataset.vtDir;
  };
  doc
    .startViewTransition(async () => {
      apply();
      await tick();
      // Liegen die Daten schon im Speicher, steht die neue Seite zwei Schritte später und blendet fertig ein
      await Promise.resolve();
      await tick();
    })
    .finished.then(clear, clear);
}

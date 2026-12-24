// Ein ganzes Opening üben: was gerade sinnvoll ist und wie es startet. Gleich für die Opening-Seite im Baum und in der Liste.
import type { Opening } from './api';
import { remainingToday } from './learn-core';
import { isNeverPlayed, weakQueue } from './progress-core';
import { progress, save } from './progress.svelte';
import { navigate } from './router.svelte';
import { startSession } from './weak-session';

/** Zahl der nie gespielten Linien */
export const neverPlayed = (o: Opening) => o.variations.filter((v) => isNeverPlayed(progress, o.id, v.id)).length;

/** Neu lernen (I7): nur mit neuen Linien und solange das Tageslimit nicht erreicht ist */
export const canLearnNew = (o: Opening) => neverPlayed(o) > 0 && remainingToday(progress) > 0;

/** Schwachstellen (C4): alle unsicheren Stellen dieses Openings, häufigste zuerst */
export const weakSpots = (o: Opening) => weakQueue(progress, o.id, Object.fromEntries(o.variations.map((v) => [v.id, v.moves.length])));

export function practiceWeak(o: Opening) {
  const first = startSession(o.id, weakSpots(o));
  if (first) navigate(`/o/${o.id}/v/${first.variation}/ab/${first.ply}`);
}

/** Gegen Maia mit diesem Opening: Die Maia-Seite liest die Auswahl aus den Einstellungen. */
export function playMaia(o: Opening) {
  progress.settings.playSelection = [o.id];
  save();
  navigate('/play');
}

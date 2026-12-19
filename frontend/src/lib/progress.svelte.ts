// Fortschritt im Browser (localStorage). Später ggf. über das Backend pro Nutzer.

const KEY = 'opening-trainer-v1';

interface Store {
  stars: Record<string, number>; // "opening/variation" -> 1..3
  bothSides: boolean;
  showEngine: boolean;
  sound: boolean;
}

function load(): Store {
  const base: Store = { stars: {}, bothSides: false, showEngine: true, sound: true };
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return base;
  }
}

export const progress = $state<Store>(load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* privater Modus o. ä. */
  }
}

export function recordStars(opening: string, variation: string, stars: number) {
  const k = `${opening}/${variation}`;
  progress.stars[k] = Math.max(progress.stars[k] ?? 0, stars);
  save();
}

export const starsOf = (opening: string, variation: string) => progress.stars[`${opening}/${variation}`] ?? 0;

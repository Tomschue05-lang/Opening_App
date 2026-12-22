// Design der App: Hell, Dunkel, Modern oder Neon. Ohne eigene Wahl folgt die App der Systemeinstellung (hell/dunkel).
// Die Wahl liegt im localStorage; index.html setzt sie schon vor dem ersten Zeichnen (kein Aufblitzen).

export type Theme = 'light' | 'dark' | 'modern' | 'neon';
export const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Hell' },
  { value: 'dark', label: 'Dunkel' },
  { value: 'modern', label: 'Modern' },
  { value: 'neon', label: 'Neon' },
];
const KEY = 'opening-trainer-theme';

function initial(): Theme {
  const known = THEMES.find((t) => t.value === document.documentElement.dataset.theme);
  if (known) return known.value;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const theme = $state({ current: initial() });

function apply(t: Theme) {
  theme.current = t;
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* privater Modus o. ä. */
  }
}

/**
 * Rand einer Wasserfläche als Polygon: Radius je Winkel mit überlagerten Wellen.
 * Mehrere Wellen mit zufälligen Phasen und Drehrichtungen sorgen dafür, dass es unsymmetrisch „schwappt“.
 */
function blob(cx: number, cy: number, r: number, wobble: number, t: number, waves: { k: number; a: number; ph: number; sp: number }[]) {
  const N = 72;
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    let f = 1;
    for (const w of waves) f += wobble * w.a * Math.sin(w.k * ang + w.ph + w.sp * t);
    const rr = Math.max(0, r * f);
    pts.push(`${(cx + rr * Math.cos(ang)).toFixed(1)}px ${(cy + rr * Math.sin(ang)).toFixed(1)}px`);
  }
  return `polygon(${pts.join(',')})`;
}

/** Wechselt das Design. Mit Startpunkt (Klick) breiten sich die neuen Farben wie Wasser von dort aus. */
export function setTheme(next: Theme, from?: { x: number; y: number }) {
  if (next === theme.current) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce || !from) {
    apply(next);
    return;
  }
  const { x, y } = from;
  // so groß, dass auch die Wellentäler am Ende die entfernteste Ecke abdecken
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.35;
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const waves = [
    { k: 2, a: rnd(0.1, 0.16), ph: rnd(0, 6.3), sp: rnd(2, 4) * (Math.random() < 0.5 ? -1 : 1) },
    { k: 3, a: rnd(0.07, 0.12), ph: rnd(0, 6.3), sp: rnd(3, 6) * (Math.random() < 0.5 ? -1 : 1) },
    { k: 5, a: rnd(0.04, 0.07), ph: rnd(0, 6.3), sp: rnd(5, 9) * (Math.random() < 0.5 ? -1 : 1) },
    { k: 7, a: rnd(0.02, 0.04), ph: rnd(0, 6.3), sp: rnd(6, 11) * (Math.random() < 0.5 ? -1 : 1) },
  ];
  const frames: Keyframe[] = [];
  const F = 40;
  for (let i = 0; i <= F; i++) {
    const t = i / F;
    // schneller Schwall am Anfang, dann ausrollen; leichtes Nachschwappen durch die Sinus-Delle
    const grow = 1 - Math.pow(1 - t, 2.2) + 0.04 * Math.sin(t * Math.PI * 2) * (1 - t);
    // am Anfang ein kleiner, stark gewellter Tropfen, am Ende ruhig
    const wobble = 0.35 + 0.9 * Math.sin(Math.min(t * 2.2, 1) * Math.PI * 0.5) * Math.pow(1 - t, 1.4);
    frames.push({ clipPath: blob(x, y, Math.max(2, R * grow), i === F ? 0 : wobble, t, waves) });
  }
  const vt = document.startViewTransition(() => apply(next));
  vt.ready.then(() => {
    document.documentElement.animate(frames, {
      duration: 1250,
      easing: 'linear',
      pseudoElement: '::view-transition-new(root)',
    });
  });
}

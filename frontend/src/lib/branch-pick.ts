/** Wahl eines Gegnerzugs an einer Verzweigung, gewichtet nach realer Häufigkeit. */

export const MIN_SHARE = 0.1;

/**
 * Wählt einen Eintrag. `weight` ist die Häufigkeit unter den Geschwistern; fehlt bei einem Eintrag die Angabe,
 * wird gleich verteilt. Jeder Zweig bekommt mindestens `minShare`, damit seltene Linien nicht verschwinden.
 * `rnd` (0 bis unter 1) ist einspritzbar für Tests.
 */
export function pickBranch<T extends { weight?: number }>(
  options: T[],
  rnd: () => number = Math.random,
  minShare = MIN_SHARE,
): T {
  const shares = branchShares(options, minShare);
  let r = rnd();
  for (let i = 0; i < options.length; i++) {
    r -= shares[i];
    if (r < 0) return options[i];
  }
  return options[options.length - 1];
}

/** Wahrscheinlichkeiten je Eintrag (Summe 1) mit Untergrenze. */
export function branchShares(options: { weight?: number }[], minShare = MIN_SHARE): number[] {
  const n = options.length;
  if (n === 0) return [];
  const w = options.map((o) => o.weight);
  if (w.some((x) => x === undefined || !(x > 0))) return w.map(() => 1 / n);
  const sum = (w as number[]).reduce((a, b) => a + b, 0);
  const floor = Math.min(minShare, 1 / n);
  let shares = (w as number[]).map((x) => x / sum);
  // Zu kleine Anteile auf die Untergrenze heben, den Rest von den übrigen anteilig abziehen.
  const low = shares.map((s) => s < floor);
  if (low.some(Boolean)) {
    const fixed = low.filter(Boolean).length * floor;
    const restSum = shares.reduce((a, s, i) => a + (low[i] ? 0 : s), 0);
    shares = shares.map((s, i) => (low[i] ? floor : (s / restSum) * (1 - fixed)));
  }
  return shares;
}

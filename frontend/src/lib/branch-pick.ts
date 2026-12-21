/** Wahl eines Gegnerzugs an einer Verzweigung, gewichtet nach realer Häufigkeit. */

const MIN_SHARE = 0.1;

/**
 * Wählt einen Eintrag. `weight` ist die Häufigkeit unter den Geschwistern; fehlt bei einem Eintrag die Angabe,
 * wird gleich verteilt. Jeder Zweig bekommt mindestens `minShare`, damit seltene Linien nicht verschwinden.
 * `rnd` (0 bis unter 1) ist einspritzbar für Tests.
 */
export function pickBranch<T extends { weight?: number }>(options: T[], rnd: () => number = Math.random, minShare = MIN_SHARE): T {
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
  // `!(x > 0)` mit Absicht: auch NaN zählt als ungültiges Gewicht (`x <= 0` ließe es durch)
  // eslint-disable-next-line sonarjs/no-inverted-boolean-check
  if (w.some((x) => x === undefined || !(x > 0))) return w.map(() => 1 / n);
  const sum = (w as number[]).reduce((a, b) => a + b, 0);
  // Mehr Zweige als 100 % / Untergrenze fassen: dann gleich verteilt.
  if (n * minShare >= 1) return w.map(() => 1 / n);
  let shares = (w as number[]).map((x) => x / sum);
  // Zu kleine Anteile auf die Untergrenze heben, den Rest anteilig abziehen; wiederholen, bis keiner mehr darunter liegt.
  const low = shares.map(() => false);
  for (let k = 0; k <= n; k++) {
    let changed = false;
    shares.forEach((s, i) => {
      if (!low[i] && s < minShare - 1e-12) {
        low[i] = true;
        changed = true;
      }
    });
    if (!changed) break;
    const fixed = low.filter(Boolean).length * minShare;
    const restSum = (w as number[]).reduce((a, x, i) => a + (low[i] ? 0 : x), 0);
    shares = (w as number[]).map((x, i) => (low[i] ? minShare : (x / restSum) * (1 - fixed)));
  }
  return shares;
}

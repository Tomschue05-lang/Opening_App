import { de } from './chess';

/** Länge des gemeinsamen Anfangs (in Halbzügen) aller Zugfolgen. */
export function commonPrefix(lines: string[][]): number {
  if (!lines.length) return 0;
  let n = Math.min(...lines.map((l) => l.length));
  for (const l of lines) {
    let i = 0;
    while (i < n && l[i] === lines[0][i]) i++;
    n = i;
  }
  return n;
}

/**
 * Vorschau einer Zugfolge ab Halbzug `from` mit korrekter Zugnummer,
 * z. B. "5…d5 6.Lxd5 Sf6 …". Mit `from > 0` steht "… " davor, bei `n` Halbzügen Länge folgt " …".
 */
export function previewText(sans: string[], from = 0, n = 8): string {
  const start = Math.max(0, Math.min(from, sans.length - 1));
  const part = sans.slice(start, start + n).map((san, k) => {
    const i = start + k;
    const num = i % 2 === 0 ? `${i / 2 + 1}.` : k === 0 ? `${(i + 1) / 2}…` : '';
    return num + de(san);
  });
  return (start > 0 ? '… ' : '') + part.join(' ') + (start + n < sans.length ? ' …' : '');
}

/** Ab welchem Halbzug beginnt die Vorschau? Gemeinsamer Anfang der Gruppe, bei nur einer Variation aller des Openings. */
export function deviationStart(group: string[][], all: string[][]): number {
  const set = group.length > 1 ? group : all;
  return set.length < 2 ? 0 : commonPrefix(set);
}

/**
 * Wie viele Halbzüge zeigt die Vorschau ab `start`? Mindestens `n`; gleicht die Variation einer Schwester
 * noch länger, wächst das Fenster, bis der erste Unterschied plus 2 Halbzüge sichtbar sind (höchstens `max`).
 */
export function previewLength(line: string[], start: number, group: string[][], all: string[][], n = 8, max = 16): number {
  const set = group.length > 1 ? group : all;
  let end = start + n;
  for (const other of set) {
    if (other !== line) end = Math.max(end, commonPrefix([line, other]) + 3);
  }
  return Math.min(end - start, max);
}

/**
 * Ab welchem Halbzug unterscheidet sich `line` von ihrer ähnlichsten Schwester? Dort liegt der Ausschnitt,
 * damit zwei Variationen mit langem gemeinsamem Anfang nicht gleich aussehen.
 */
export function ownDeviation(line: string[], group: string[][], all: string[][]): number {
  const set = group.length > 1 ? group : all;
  const base = deviationStart(group, all);
  let near = base;
  for (const other of set) if (other !== line) near = Math.max(near, commonPrefix([line, other]));
  near = Math.min(near, Math.max(0, line.length - 1));
  // höchstens 5 Halbzüge vor der eigenen Abweichung beginnen, damit der unterscheidende Zug im Ausschnitt (8) steht
  return Math.max(base, near - 5);
}

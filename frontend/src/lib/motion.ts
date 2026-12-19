// Helfer für die Suche.

/** Text für die Suche vergleichbar machen: klein, ohne Akzente, ß → ss. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss');

/** Treffer, wenn jedes Suchwort irgendwo im Text vorkommt. */
export function matches(query: string, ...fields: string[]) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold(fields.join(' '));
  return words.every((w) => hay.includes(w));
}

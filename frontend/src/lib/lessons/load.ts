// Kapiteltexte je Opening. Sie sind groß, deshalb kommen sie als eigene Dateien erst bei Bedarf.
import type { Lesson } from './types';

/** Lektion eines Openings, undefined = es gibt keine. */
export async function loadLesson(openingId: string): Promise<Lesson | undefined> {
  const { START } = await import('./texts/start');
  if (Object.hasOwn(START, openingId)) return START[openingId];
  const { MORE } = await import('./texts/more');
  return Object.hasOwn(MORE, openingId) ? MORE[openingId] : undefined;
}

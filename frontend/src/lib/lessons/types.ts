// Vertrag zwischen Lernseite und Opening-Seite (docs/tasks/LERNEN.md).
// Je Kapitel: wege = Zugfolgen in SAN; w = Satz zum eigenen Zug [Text, Pfeil], Schlüssel „Nf3“ oder mit Halbzug davor „14Nf3“,
// wenn derselbe Zug in der Linie zweimal vorkommt; fragen = vor diesem Halbzug, Antwort ist ein Feld;
// falsch = was ein bestimmter Fehler kostet [Text, Antwort des Gegners].
export interface LessonPart {
  titel: string;
  name: string;
  merk: string;
  wege: string[];
  w: Record<string, [string, string]>;
  fragen: Record<number, [string, string]>;
  falsch: Record<number, Record<string, [string, string?]>>;
  /** Nur bei Vertiefen: Kapitel 0–3 */
  zu?: number;
}

export interface Lesson {
  side: 'w' | 'b';
  kapitel: LessonPart[];
  vertiefen: LessonPart[];
  /** Was der Gegner in der Partie spielt: [Gewicht, Zugfolge] */
  partie: [number, string][];
  plan: string;
}

/** Eine alte Variation, unter dem passenden Kapitel gelernt. */
export interface ExtraLine {
  /** Variations-ID */
  id: string;
  /** Kapitel 0–3, null = „Seltene Antworten“ */
  zu: number | null;
  /** Einfacher Name */
  titel: string;
  /** Deutsche Notation, steht klein darunter */
  zuege: string;
  /** Zugfolge in SAN */
  weg: string;
  /** Selbst angelegt, eigene Gruppe */
  custom: boolean;
}

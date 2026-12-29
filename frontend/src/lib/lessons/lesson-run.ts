// Ablauf der Lektion ohne Svelte und DOM: zeigen, nachspielen, von vorn ohne Hilfe, jede Runde ein Stück weiter.
// Die Seite zeichnet `bild` und meldet Züge, Klicks und Tasten zurück. Eingaben sind nie gesperrt: Im Zug des Gegners zieht man
// voraus, jede andere Pause endet beim Anfassen des Bretts.
import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import { absicht, grund, rochade, strafe, type Grund } from './reason';
import type { ExtraLine, Lesson, LessonPart } from './types';

// ---------- Liste links ----------

/** Nummer der Partie in progress.lessons[id].parts: davor die Kapitel, danach die Linien zum Vertiefen. */
export const PARTIE = 4;

export interface Eintrag {
  /** Nummer in `parts`; alte Variationen haben stattdessen ihre ID in `lines` */
  id: number | string;
  art: 'kapitel' | 'partie' | 'tief' | 'extra';
  teil: LessonPart;
  /** Kapitel, unter dem der Eintrag steht; null = Seltene Antworten und eigene Linien */
  zu: number | null;
  extra?: ExtraLine;
}

const leer = { name: '', merk: '', w: {}, fragen: {}, falsch: {} };

/** Alles, was man in einem Opening lernen kann, in fester Reihenfolge. */
export function eintraege(lesson: Lesson, extra: ExtraLine[] = []): Eintrag[] {
  return [
    ...lesson.kapitel.map((teil, i): Eintrag => ({ id: i, art: 'kapitel', teil, zu: i })),
    { id: PARTIE, art: 'partie', teil: { ...leer, titel: 'Partie', wege: [] }, zu: null },
    ...lesson.vertiefen.map((teil, i): Eintrag => ({ id: PARTIE + 1 + i, art: 'tief', teil, zu: teil.zu ?? null })),
    ...extra.map((x): Eintrag => ({ id: x.id, art: 'extra', teil: { ...leer, titel: x.titel, wege: [x.weg] }, zu: x.zu, extra: x })),
  ];
}

/** Linien erscheinen, sobald ihr Kapitel sitzt; ohne Kapitel, sobald alle sitzen. Eigene Linien sind immer da. */
export const offen = (e: Eintrag, fertig: ReadonlySet<number | string>): boolean =>
  e.art === 'kapitel' ||
  e.art === 'partie' ||
  !!e.extra?.custom ||
  (e.zu === null ? [0, 1, 2, 3].every((n) => fertig.has(n)) : fertig.has(e.zu));

/** Was nach `id` dran ist: das nächste Kapitel, danach die häufigste offene Linie, sonst die Partie. */
export function danach(alle: Eintrag[], fertig: ReadonlySet<number | string>, id: number | string): number | string {
  if (typeof id === 'number' && id < PARTIE) return id + 1;
  return alle.find((e) => (e.art === 'tief' || e.art === 'extra') && e.id !== id && !fertig.has(e.id) && offen(e, fertig))?.id ?? PARTIE;
}

/** Welche Halbzüge die nächste Runde umfasst. eigene = eigene Halbzüge des Wegs, kennt(i) = schon gezeigt. Erst drei neue Züge, danach je zwei. */
export function runde(eigene: number[], kennt: (i: number) => boolean): { bis: number; neu: number[] } {
  const neu = eigene.filter((i) => !kennt(i));
  if (!neu.length) return { bis: eigene.at(-1) ?? -1, neu: [] };
  const block = neu.slice(0, neu.length === eigene.length ? 3 : 2);
  return { bis: block.at(-1)!, neu: block };
}

// ---------- Was die Seite zeigt ----------

interface Pfeil {
  von: string;
  nach: string;
  /** hint = dieser Zug, plan = was dein Zug bewirkt, threat = was der Gegner will */
  art: 'hint' | 'plan' | 'threat';
  blass?: boolean;
}
export interface Knopf {
  text: string;
  tun: () => void;
  haupt?: boolean;
}
/** Ein eigener Zug in der Kette über dem Brett. figur fehlt, solange der Zug neu ist. */
interface Glied {
  figur?: PieceSymbol;
  stand: 'da' | 'jetzt' | 'kommt';
}
export interface Bild {
  fen: string;
  /** Erhöht sich, wenn das Brett neu gesetzt werden muss, obwohl die Stellung gleich blieb. */
  version: number;
  letzter?: [Square, Square];
  /** Der Lernende ist dran. */
  dran: boolean;
  /** Vorausziehen ist erlaubt; false verwirft einen wartenden Vorauszug. */
  voraus: boolean;
  /** Eine Frage ist offen: Der Klick auf ein Feld ist die Antwort. */
  frage: boolean;
  figur?: string; // eigene Figur, die zieht
  ziel?: string; // Feld, auf das sie zieht
  vormachen: boolean; // den Zug figur → ziel einmal hin und zurück zeigen
  gefahr: string[];
  falsch: string[];
  pfeile: Pfeil[];
  satz: string;
  zusatz: string;
  knoepfe: Knopf[];
  kette: Glied[];
}

export interface Haken {
  zeige: (b: Bild) => void;
  /** Zug-Geräusch: eigener Zug oder Zug des Gegners */
  zug?: (san: string, eigen: boolean) => void;
  /** Eintrag ist geschafft. */
  fertig?: (id: number | string) => void;
  /** Startet f nach ms Millisekunden, liefert das Abbrechen. Tests geben hier eine schnelle Uhr. */
  wecker?: (f: () => void, ms: number) => () => void;
}

/** Ein eigener Zug auf einem Weg: Stellung davor, Zug, Halbzug und die Figur, die zieht (bei der Rochade der Turm). */
interface Schritt {
  key: string;
  san: string;
  i: number;
  figur: PieceSymbol;
}
interface Soll {
  m: Move;
  text: string;
  /** Was der Gegner gerade will, und seine Drohung als Pfeile */
  lage: string;
  not: string[];
  hilfe: boolean;
  fehler: number;
  falsch: Record<string, [string, string?]>;
  ok: () => void;
}

const ENDE = Symbol('abgebrochen');
const stellung = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ');
const lesen = (t: string) => 900 + t.split(' ').length * 190;
const uhr = (f: () => void, ms: number) => {
  const t = setTimeout(f, ms);
  return () => clearTimeout(t);
};
const GRUND: Bild = {
  fen: new Chess().fen(),
  version: 0,
  dran: false,
  voraus: false,
  frage: false,
  vormachen: false,
  gefahr: [],
  falsch: [],
  pfeile: [],
  satz: '',
  zusatz: '',
  knoepfe: [],
  kette: [],
};

export class LessonRun {
  bild: Bild = GRUND;
  aktuell: number | string = 0;
  alle: Eintrag[]; // die Seite nimmt gelöschte eigene Linien heraus
  readonly fertig: Set<number | string>;
  readonly ich: 'w' | 'b';
  /** Stellung auf dem Brett (ohne den falschen Zug, der gerade gezeigt wird) */
  c = new Chess();
  letzter: Move | null = null;
  /** Eigene Züge der laufenden Linie, Grundlage der Kette */
  weg: Schritt[] = [];
  private wege = new Map<string, Schritt[]>();
  private lage: Grund | null = null; // was der letzte Gegnerzug will
  private wissen = new Map<string, number>(); // Stellung → wie oft ohne Hilfe richtig
  private saetze = new Map<string, [string, string]>(); // Stellung und Zug → Satz aus den Kapiteln
  private soll: Soll | null = null;
  private frei: (() => void) | null = null;
  private antwort: ((sq: string) => void) | null = null;
  private frageZiel = '';
  private los: (() => void) | null = null;
  private denkt = false;
  private lauf = 0;
  private enter: (() => void) | null = null;
  /** Ablauf der Partie (opponent.ts), von der Seite gesetzt */
  partie: ((r: LessonRun) => Promise<void>) | null = null;

  constructor(
    readonly lesson: Lesson,
    extra: ExtraLine[],
    fertig: Iterable<number | string>,
    private haken: Haken,
  ) {
    this.ich = lesson.side;
    this.alle = eintraege(lesson, extra);
    this.fertig = new Set(fertig);
    for (const e of this.alle.filter((x) => !x.extra))
      for (const w of e.teil.wege)
        for (const { key, san, i } of this.eigene(w)) {
          const satz = e.teil.w[i + san] ?? e.teil.w[san];
          if (satz && !this.saetze.has(key + san)) this.saetze.set(key + san, satz);
        }
  }

  /** Beginnt mit dem ersten offenen Kapitel, sonst der ersten offenen Linie, sonst der Partie. */
  start() {
    this.beginne(this.alle.find((e) => e.art !== 'extra' && !this.fertig.has(e.id))?.id ?? PARTIE);
  }
  beginne(id: number | string) {
    const e = this.alle.find((x) => x.id === id);
    if (!e) return;
    this.stopp();
    this.aktuell = id;
    this.zeige({ knoepfe: [] });
    this.starte(() => (e.art === 'partie' ? (this.partie?.(this) ?? Promise.resolve()) : this.lerne(e)));
  }
  /** Hält alles an; was noch lief, ändert nichts mehr. */
  stopp() {
    this.lauf++;
    this.denkt = false;
    this.soll = this.frei = this.antwort = this.enter = null;
    this.bild = { ...this.bild, dran: false, voraus: false, frage: false };
    this.eile();
  }
  starte(f: () => Promise<void>) {
    f().catch((e) => {
      if (e !== ENDE) throw e;
    });
  }

  // ---------- Eingaben ----------

  /** Zug auf dem Brett. */
  ziehe(von: string, nach: string, figur = 'q') {
    const moeglich = this.c.moves({ square: von as Square, verbose: true }).filter((x) => x.to === nach),
      m = moeglich.find((x) => !x.promotion || x.promotion === figur);
    if (!m || !(this.soll || this.frei)) return this.zeige({ version: this.bild.version + 1 });
    if (this.frei) {
      const f = this.frei;
      this.frei = null;
      this.setze(m.san, true);
      return f();
    }
    if (m.san !== this.soll!.m.san) return this.starte(() => this.daneben(m));
    this.setze(m.san, true);
    this.soll!.ok();
  }
  /** Klick auf ein Feld, solange eine Frage offen ist. */
  klick(sq: string) {
    this.antwort?.(sq);
  }
  /** Das Brett wurde angefasst: Pausen enden, nur auf den Gegner wartet man. */
  griff() {
    if (!this.denkt) this.eile();
  }
  /** Taste gedrückt; true = verarbeitet. */
  taste(k: string): boolean {
    if (k === 'Enter' && this.enter) {
      this.enter();
      return true;
    }
    if (k === 'h' && this.soll) {
      this.hilf();
      return true;
    }
    return false;
  }
  /** Was gerade erwartet wird, für Tests und Prüfskripte. */
  get erwartet() {
    return { zug: this.soll?.m, frage: this.antwort ? this.frageZiel : undefined, frei: !!this.frei };
  }

  // ---------- Bausteine, auch für die Partie (opponent.ts) ----------

  zeige(p: Partial<Bild>) {
    this.bild = { ...this.bild, ...p };
    this.haken.zeige(this.bild);
  }
  sage(satz: string, zusatz = '', ...knoepfe: Knopf[]) {
    this.zeige({ satz, zusatz, knoepfe });
  }
  /** Zeichen auf dem Brett ersetzen; ohne Angabe ist das Brett leer. */
  male(p: Partial<Pick<Bild, 'figur' | 'ziel' | 'vormachen' | 'gefahr' | 'falsch' | 'pfeile'>> = {}) {
    this.zeige({ figur: undefined, ziel: undefined, vormachen: false, gefahr: [], falsch: [], pfeile: [], ...p });
  }
  private eile() {
    const f = this.los;
    this.los = null;
    f?.();
  }
  /** Wartet auf etwas; wurde inzwischen abgebrochen, endet der ganze Ablauf. */
  warte(anfang: (weiter: () => void) => void): Promise<void> {
    const n = this.lauf;
    return new Promise((ok, weg) => anfang(() => (n === this.lauf ? ok() : weg(ENDE))));
  }
  ruhe(ms: number): Promise<void> {
    return this.warte((weiter) => {
      const ab = (this.haken.wecker ?? uhr)(() => this.eile(), ms);
      this.los = () => {
        ab();
        weiter();
      };
    });
  }
  /** Der Gegner überlegt mindestens ms und so lange, bis sein Zug da ist. */
  async denke<T>(ms: number, zug?: Promise<T>): Promise<T | undefined> {
    const n = this.lauf;
    this.denkt = true;
    this.zeige({ dran: false, voraus: true });
    try {
      await this.ruhe(ms);
      const z = await zug;
      if (n !== this.lauf) throw ENDE;
      return z;
    } finally {
      if (n === this.lauf) this.denkt = false;
    }
  }
  /** Der Satz bleibt stehen, bis man weitergeht: Knopf, Enter oder Griff ans Brett. */
  verstanden(): Promise<void> {
    const weiter = () => this.eile();
    this.enter = weiter;
    this.zeige({ voraus: false, knoepfe: [{ text: 'Verstanden', tun: weiter, haupt: true }] });
    return this.warte((fertig) => {
      this.los = () => {
        this.enter = null;
        this.zeige({ knoepfe: [] });
        fertig();
      };
    });
  }
  /** Zug ausführen und zeigen. */
  setze(san: string, eigen: boolean): Move {
    const m = this.c.move(san);
    this.letzter = m;
    this.lage = eigen ? null : absicht(this.c, m);
    this.zeige({ fen: this.c.fen(), letzter: [m.from, m.to], dran: false });
    this.haken.zug?.(m.san, eigen);
    return m;
  }
  /** Frei ziehen: wartet auf irgendeinen legalen Zug. */
  freierZug(): Promise<void> {
    return this.warte((weiter) => {
      this.frei = weiter;
      this.zeige({ dran: true, voraus: true });
    });
  }
  /** Eintrag als geschafft merken und melden. */
  hakeAb(id: number | string) {
    this.fertig.add(id);
    this.haken.fertig?.(id);
  }
  /** Brett auf den Anfang oder auf fen setzen. */
  async vonVorn(fen?: string) {
    const war = this.bild.fen;
    this.c = new Chess(fen);
    this.letzter = this.lage = null;
    this.male();
    this.zeige({ fen: this.c.fen(), letzter: undefined, dran: false, voraus: false, version: this.bild.version + 1 });
    await this.ruhe(war === this.c.fen() ? 0 : 500);
  }
  /** Die eigenen Züge als Kette: gespielt, dran, kommt noch. Bekannte Züge zeigen ihre Figur. */
  kette(jetzt: number) {
    this.zeige({
      kette: this.weg.map(({ key, figur }, i) => ({
        figur: this.wissen.has(key) || i < jetzt ? figur : undefined,
        stand: i < jetzt ? 'da' : i === jetzt ? 'jetzt' : 'kommt',
      })),
    });
  }
  /** Ein eigener Zug, bis er richtig ist. neu = wird zum ersten Mal gezeigt, ende = danach spielt man das Häppchen allein.
   *  Liefert, ob er ohne Hilfe und Fehler kam. */
  async eigener(san: string, teil: LessonPart | undefined, ply: number, o: { neu?: boolean; ende?: boolean; nummer?: number } = {}) {
    const { neu = false, ende = false, nummer = 0 } = o,
      key = stellung(this.c),
      m = this.c.move(san),
      hand = this.satz(teil, ply, key, san);
    this.c.undo(); // nur nachgesehen, ziehen muss der Lernende
    const g = hand ? { text: hand[0], a: hand[1] ? [hand[1]] : [] } : grund(this.c, san, this.letzter),
      lage = this.lage ?? { text: 'Du beginnst', a: [], art: 'ruhig' };
    this.kette(nummer);
    const frage = teil?.fragen[ply];
    if (!neu && !this.wissen.get(key) && frage) await this.frage(...frage);
    const soll: Soll = {
      m,
      text: g.text,
      lage: lage.text,
      not: lage.art === 'droht' || lage.art === 'schach' ? lage.a : [],
      hilfe: neu,
      fehler: 0,
      falsch: teil?.falsch[ply] ?? {},
      ok: () => {},
    };
    await this.warte((weiter) => {
      soll.ok = weiter;
      this.soll = soll;
      if (!neu) return this.abfrage(soll);
      this.male({ figur: m.from, ziel: m.to, vormachen: true, pfeile: [{ von: m.from, nach: m.to, art: 'hint' }] });
      this.sage(g.text, nummer ? (lage.art === 'ruhig' ? '' : lage.text) : 'Zieh die markierte Figur auf das markierte Feld.');
      this.zeige({ dran: true, voraus: false }); // Neues wird erst gezeigt, ein Vorauszug verfällt
    });
    this.soll = null;
    const allein = !soll.hilfe && !soll.fehler;
    this.wissen.set(key, (this.wissen.get(key) ?? 0) + (allein ? 1 : 0));
    this.kette(nummer + 1);
    // Deckt der Zug etwas Eigenes, ist der Pfeil blass
    this.male({
      pfeile: g.a.map((x) => ({
        von: x.slice(0, 2),
        nach: x.slice(2),
        art: 'plan',
        blass: this.c.get(x.slice(2) as Square)?.color === this.ich,
      })),
    });
    this.sage(neu ? g.text : 'Richtig', ende ? 'Gleich spielst du das allein.' : '');
    this.zeige({ voraus: true });
    await (ende ? this.verstanden() : this.ruhe(neu ? lesen(g.text) : 550));
    return allein;
  }

  // ---------- innen ----------

  /** Die Züge des Lernenden auf einem Weg. Das Ergebnis bleibt im Speicher, chess.js ist dafür zu langsam. */
  private eigene(weg: string): Schritt[] {
    const da = this.wege.get(weg);
    if (da) return da;
    const d = new Chess(),
      out: Schritt[] = [];
    weg.split(' ').forEach((san, i) => {
      const key = stellung(d),
        dran = d.turn() === this.ich,
        m = d.move(san);
      if (dran) out.push({ key, san, i, figur: rochade(m) ? 'r' : m.piece });
    });
    this.wege.set(weg, out);
    return out;
  }
  /** Satz zum Zug: aus dem Teil selbst, sonst aus einem anderen Kapitel. Alte Variationen übernehmen ihn nur bei gleicher Stellung. */
  private satz(teil: LessonPart | undefined, ply: number, key: string, san: string): [string, string] | undefined {
    const gleich = teil?.w[ply + san] ?? teil?.w[san] ?? this.saetze.get(key + san);
    if (gleich || this.alle.some((e) => e.extra && e.teil === teil)) return gleich;
    return this.alle.find((e) => e.teil.w[san])?.teil.w[san];
  }
  private abfrage(s: Soll) {
    this.male({
      gefahr: s.not.map((x) => x.slice(2)),
      pfeile: s.not.map((x) => ({ von: x.slice(0, 2), nach: x.slice(2), art: 'threat' })),
    });
    this.sage(s.lage, s.fehler ? 'Noch ein Versuch.' : 'Was spielst du?', { text: 'Zeig’s mir', tun: () => this.hilf() });
    this.zeige({ dran: true, voraus: true });
  }
  /** Figur, Pfeil und Ziel: auf Wunsch oder nach zwei Fehlern. Geholfen heißt: Dieser Zug zählt noch nicht als gekonnt. */
  private hilf() {
    const s = this.soll;
    if (!s) return;
    s.hilfe = true;
    this.male({ figur: s.m.from, ziel: s.m.to, pfeile: [{ von: s.m.from, nach: s.m.to, art: 'hint' }] });
    this.sage(s.text);
    this.zeige({ dran: true });
  }
  private async frage(text: string, ziel: string) {
    let falsch = false;
    this.frageZiel = ziel;
    this.male();
    this.zeige({ frage: true, voraus: false });
    this.sage(text, 'Klick sie auf dem Brett an.');
    await this.warte((weiter) => {
      this.antwort = (sq) => {
        if (sq === ziel || falsch) return weiter();
        falsch = true;
        this.zeige({ falsch: [sq], zusatz: 'Nicht diese. Noch ein Versuch.' });
      };
    });
    this.antwort = null;
    this.zeige({ frage: false });
    const auf = ziel as Square,
      wem = this.c.get(auf)?.color === this.ich,
      er = this.ich === 'w' ? 'b' : 'w',
      von = this.c.attackers(auf, wem ? er : this.ich)[0]; // wer die Figur angreift, nicht wer sie deckt
    this.male({ gefahr: [ziel], pfeile: von ? [{ von, nach: ziel, art: wem ? 'threat' : 'plan' }] : [] });
    this.sage('Genau hier');
    await this.ruhe(1100);
  }
  /** Falscher Zug: Er bleibt stehen, der Gegner zeigt die Folge, dann geht es zurück. */
  private async daneben(m: Move) {
    const s = this.soll!,
      vor = this.c.fen(),
      hand = s.falsch[m.san],
      davor = this.letzter;
    this.soll = null;
    s.fehler++;
    const nach = new Chess(vor);
    nach.move(m.san);
    this.male();
    this.zeige({ fen: nach.fen(), letzter: [m.from, m.to], dran: false, voraus: false });
    this.haken.zug?.(m.san, true);
    const st = strafe(new Chess(vor), m.san),
      zug = hand ? (hand[1] ?? st?.zug.san) : st?.zug.san;
    const verschenkt = davor?.captured && s.m.to === davor.to && m.to !== davor.to ? 'Dann behält er, was er geschlagen hat' : undefined;
    this.sage(hand?.[0] ?? st?.text ?? verschenkt ?? 'Hier üben wir einen anderen Zug');
    await this.ruhe(600);
    if (zug) {
      const z = nach.move(zug);
      this.zeige({ fen: nach.fen(), letzter: [z.from, z.to] });
      this.haken.zug?.(z.san, false);
    }
    await this.verstanden();
    this.zeige({ fen: vor, letzter: davor ? [davor.from, davor.to] : undefined, version: this.bild.version + 1 });
    this.soll = s;
    if (s.hilfe || s.fehler > 1) this.hilf();
    else this.abfrage(s);
  }

  /** Ein Weg bis Halbzug bis. Liefert, ob alles ohne Hilfe ging. */
  private async spiele(teil: LessonPart, zuege: string[], bis: number, neu: number[]) {
    let gut = true,
      nummer = 0;
    await this.vonVorn();
    for (let i = 0; i <= bis; i++) {
      if (this.c.turn() === this.ich) {
        const o = { neu: neu.includes(i), ende: i === neu.at(-1), nummer: nummer++ };
        gut = (await this.eigener(zuege[i], teil, i, o)) && gut;
        continue;
      }
      await this.denke(i ? 350 : 250);
      this.setze(zuege[i], false);
      const zeigt = neu.includes(i + 1);
      this.male();
      if (!zeigt || i < neu[0]) this.sage(this.lage!.text); // zwischen zwei neuen Zügen bleibt der Satz stehen
      await this.ruhe(zeigt ? 1100 : 300);
    }
    return gut;
  }
  /** Bekanntes wird in Linien nicht noch einmal gezeigt: das eigene Kapitel und alles, was schon sitzt. */
  private merkeBekanntes(e: Eintrag) {
    for (const x of this.alle) {
      if (x === e || !(this.fertig.has(x.id) || (x.art === 'kapitel' && x.zu === e.zu))) continue;
      for (const { key } of x.teil.wege.flatMap((w) => this.eigene(w))) if (!this.wissen.has(key)) this.wissen.set(key, 1);
    }
  }
  /** Runden auf einem Weg, bis er einmal allein klappt (höchstens drei volle Versuche). Liefert die Zahl neuer Züge. */
  private async lerneWeg(teil: LessonPart, w: string) {
    this.weg = this.eigene(w);
    const zuege = w.split(' '),
      keys = new Map(this.weg.map(({ i, key }) => [i, key]));
    let gelernt = 0,
      voll = 0;
    for (let erste = true; ; erste = false) {
      const r = runde([...keys.keys()], (i) => this.wissen.has(keys.get(i)!));
      if (!erste) {
        const s = r.neu.length ? 'Von vorn, und ein Stück weiter' : voll ? 'Noch einmal, gleich sitzt es' : 'Jetzt alles allein';
        this.male();
        this.sage(s);
        await this.ruhe(lesen(s));
      }
      gelernt += r.neu.length;
      const gut = await this.spiele(teil, zuege, r.bis, r.neu);
      if (!r.neu.length && (gut || ++voll > 2)) return gelernt;
    }
  }
  /** Ein Kapitel oder eine Linie. */
  private async lerne(e: Eintrag) {
    if (e.art !== 'kapitel') {
      this.merkeBekanntes(e);
      this.male();
      this.sage('Erst wie gewohnt, dann spielt er anders');
      await this.ruhe(2000);
    }
    let gelernt = 0;
    for (const w of e.teil.wege) gelernt += await this.lerneWeg(e.teil, w);
    if (e.art === 'kapitel') this.geschafft(e, `${this.weg.length} Züge in diesem Kapitel.`);
    else this.geschafft(e, gelernt ? `${gelernt} ${gelernt === 1 ? 'neuer Zug' : 'neue Züge'} in dieser Linie.` : '');
  }
  private geschafft(e: Eintrag, zusatz: string) {
    this.hakeAb(e.id);
    const n = danach(this.alle, this.fertig, e.id),
      weiter = () => this.beginne(n);
    this.male();
    this.zeige({ letzter: undefined, voraus: false });
    this.sage(
      e.teil.merk || 'Diese Züge sitzen',
      zusatz,
      { text: n === PARTIE ? 'Jetzt die Partie' : `Weiter: ${this.alle.find((x) => x.id === n)!.teil.titel}`, tun: weiter, haupt: true },
      ...(n === PARTIE ? [] : [{ text: 'Gleich eine Partie', tun: () => this.beginne(PARTIE) }]),
    );
    this.enter = weiter;
  }
}

// Geladene Openings kurz im Speicher halten: Die Liste lädt beim Überfahren vor, die Opening-Seite steht dann ohne Wartezeit,
// und beim Zurückgehen steht die Liste sofort da. Nach ein paar Minuten (oder einem Neuladen) kommt der Stand frisch vom Server.
import { api, type Opening, type OverviewData } from './api';

const FRESH_MS = 5 * 60_000;

interface Hit<T> {
  at: number;
  value?: T;
  load: Promise<T>;
}

/** Je Schlüssel nur eine Anfrage, frisch gehalten für `ttl` ms; Fehler werden nicht gemerkt. */
export class Shelf<T> {
  private hits = new Map<string, Hit<T>>();
  constructor(
    private fetcher: (key: string) => Promise<T>,
    private ttl = FRESH_MS,
    private now: () => number = Date.now,
  ) {}

  private fresh(key: string): Hit<T> | undefined {
    const hit = this.hits.get(key);
    return hit && this.now() - hit.at < this.ttl ? hit : undefined;
  }

  get(key: string): Promise<T> {
    const old = this.fresh(key);
    if (old) return old.load;
    const hit: Hit<T> = { at: this.now(), load: this.fetcher(key) };
    this.hits.set(key, hit);
    hit.load.then(
      (v) => (hit.value = v),
      () => this.hits.get(key) === hit && this.hits.delete(key),
    );
    return hit.load;
  }

  /** Schon geladener Wert, ohne zu warten. */
  peek(key: string): T | undefined {
    return this.fresh(key)?.value;
  }

  clear() {
    this.hits.clear();
  }
}

const openings = new Shelf<Opening>((id) => api.opening(id));
const overview = new Shelf<OverviewData>(() => api.openings());

export const loadOpening = (id: string) => openings.get(id);
export const peekOpening = (id: string) => openings.peek(id);
export const loadOverview = () => overview.get('');
export const peekOverview = () => overview.peek('');

/** Im Hintergrund vorladen; Fehler zeigt erst die Seite, die das Opening wirklich braucht. */
export const prefetchOpening = (id: string) => void openings.get(id).catch(() => undefined);

/** Nach einer Änderung an den Linien (eigene Linie angelegt oder gelöscht). */
export function forgetOpenings() {
  openings.clear();
  overview.clear();
}

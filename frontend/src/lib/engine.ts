// Stockfish im Web Worker. Es läuft immer nur eine Suche: Eine neue Anfrage bricht die alte ab.

import { Chess } from 'chess.js';

export type Score = { cp: number } | { mate: number };

export interface Line {
  score: Score; // aus Sicht von Weiß
  pv: string[]; // UCI-Züge
  depth: number;
}

export interface Analysis {
  fen: string;
  lines: Line[];
  depth: number;
  done: boolean;
  /** Suche verdrängt oder gestoppt: done=true ohne Ergebnis, nicht im Cache */
  aborted?: boolean;
}

interface Job {
  fen: string;
  multipv: number;
  depth: number;
  movetime: number;
  /** vor der Suche Hash und Verlauf leeren: Ergebnis hängt nicht von früheren Suchen ab (Genauigkeit, I1) */
  fresh: boolean;
  onUpdate: (a: Analysis) => void;
  lines: Line[];
  depth_: number;
  stopped: boolean;
}

/** So lange darf das Laden der Engine dauern, bevor sie als nicht verfügbar gilt */
const LOAD_TIMEOUT_MS = 15000;
const ENGINE_URL = '/engine/stockfish-19-lite-single.js';

export class Engine {
  private worker: Worker | null = null;
  private ready = false;
  private current: Job | null = null;
  private next: Job | null = null;
  private cache = new Map<string, Analysis>();
  failed = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private listeners = new Set<() => void>();

  private start() {
    if (this.worker || this.failed) return;
    try {
      this.worker = new Worker(ENGINE_URL);
    } catch {
      this.fail();
      return;
    }
    this.worker.onmessage = (e) => this.onLine(String(e.data));
    this.worker.onerror = () => this.fail();
    this.send('uci');
    // Lädt die Engine nicht (Datei fehlt, WASM blockiert), gilt sie nach kurzer Zeit als nicht verfügbar
    this.timer = setTimeout(() => {
      if (!this.ready) this.fail();
    }, LOAD_TIMEOUT_MS);
  }

  private fail() {
    clearTimeout(this.timer);
    this.failed = true;
    this.worker?.terminate();
    this.worker = null;
    this.listeners.forEach((f) => f());
  }

  onStatus(f: () => void) {
    this.listeners.add(f);
    return () => this.listeners.delete(f);
  }

  get isReady() {
    return this.ready;
  }

  private send(cmd: string) {
    this.worker?.postMessage(cmd);
  }

  // eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
  private onLine(line: string) {
    if (line === 'uciok') {
      this.send('setoption name Hash value 32');
      this.send('isready');
      return;
    }
    if (line === 'readyok' && !this.ready) {
      this.ready = true;
      clearTimeout(this.timer);
      this.listeners.forEach((f) => f());
      this.kick();
      return;
    }
    const job = this.current;
    if (!job) return;
    if (line.startsWith('info') && line.includes(' pv ')) {
      const t = line.split(' ');
      const val = (k: string) => t[t.indexOf(k) + 1];
      const si = t.indexOf('score');
      if (t[si + 3] === 'lowerbound' || t[si + 3] === 'upperbound') return;
      const mp = t.includes('multipv') ? +val('multipv') : 1;
      const depth = +val('depth');
      const sign = job.fen.split(' ')[1] === 'b' ? -1 : 1; // Stockfish bewertet aus Sicht der Seite am Zug
      const score: Score = t[si + 1] === 'cp' ? { cp: sign * +t[si + 2] } : { mate: sign * +t[si + 2] };
      job.lines[mp - 1] = { score, pv: t.slice(t.indexOf('pv') + 1), depth };
      if (mp === 1) job.depth_ = depth;
      if (!job.stopped) this.emit(job, false);
    } else if (line.startsWith('bestmove')) {
      this.current = null;
      if (!job.stopped) this.emit(job, true);
      else this.abort(job);
      this.kick();
    }
  }

  /** Verdrängten oder gestoppten Auftrag sauber beenden, damit wartende Aufrufer nicht hängen */
  private abort(job: Job) {
    job.stopped = true;
    job.onUpdate({ fen: job.fen, lines: [], depth: 0, done: true, aborted: true });
  }

  private emit(job: Job, done: boolean) {
    const a: Analysis = { fen: job.fen, lines: job.lines.filter(Boolean), depth: job.depth_, done };
    if (done) this.cache.set(`${job.multipv}|${job.fen}`, a);
    job.onUpdate(a);
  }

  private kick() {
    if (!this.ready || this.current || !this.next) return;
    const job = (this.current = this.next);
    this.next = null;
    const legal = new Chess(job.fen).moves().length;
    if (legal === 0) {
      this.current = null;
      job.onUpdate({ fen: job.fen, lines: [], depth: 0, done: true });
      this.kick();
      return;
    }
    this.send(`setoption name MultiPV value ${Math.min(job.multipv, legal)}`);
    if (job.fresh) this.send('ucinewgame');
    this.send(`position fen ${job.fen}`);
    this.send(`go depth ${job.depth} movetime ${job.movetime}`);
  }

  /** Stellung analysieren. onUpdate wird mit Zwischenständen und am Ende mit done=true aufgerufen. */
  analyse(fen: string, opts: { multipv?: number; depth?: number; movetime?: number; fresh?: boolean }, onUpdate: (a: Analysis) => void) {
    this.start();
    const multipv = opts.multipv ?? 1;
    const cached = this.cache.get(`${multipv}|${fen}`);
    if (cached) {
      onUpdate(cached);
      return;
    }
    if (this.next) this.abort(this.next);
    this.next = {
      fen,
      multipv,
      depth: opts.depth ?? 18,
      movetime: opts.movetime ?? 3000,
      fresh: opts.fresh ?? false,
      onUpdate,
      lines: [],
      depth_: 0,
      stopped: false,
    };
    if (this.current) {
      this.current.stopped = true;
      this.send('stop');
    } else this.kick();
  }

  stop() {
    if (this.next) this.abort(this.next);
    this.next = null;
    if (this.current) {
      this.current.stopped = true;
      this.send('stop');
    }
  }

  cached(fen: string, multipv = 1) {
    return this.cache.get(`${multipv}|${fen}`) ?? (multipv === 1 ? this.cache.get(`4|${fen}`) : undefined);
  }
}

export const engine = new Engine();

/** Bewertung als Zahl (Centipawns, Weiß), Matt als großer Wert. */
export const scoreNum = (s: Score) => ('cp' in s ? s.cp : s.mate > 0 ? 10000 - s.mate : -10000 - s.mate);

export function fmtScore(s?: Score): string {
  if (!s) return '…';
  if ('mate' in s) return (s.mate > 0 ? '+' : s.mate < 0 ? '−' : '') + 'M' + Math.abs(s.mate);
  const v = s.cp / 100;
  return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2).replace('.', ',');
}

/** Anteil Weiß in der Bewertungsleiste, 3 bis 97 Prozent. */
export function whiteShare(s: Score | undefined, turn: 'w' | 'b'): number {
  if (!s) return 50;
  let p: number;
  if ('mate' in s) p = s.mate > 0 ? 100 : s.mate < 0 ? 0 : turn === 'w' ? 0 : 100;
  else p = 50 + 50 * (2 / (1 + Math.exp(-0.0045 * s.cp)) - 1);
  return Math.max(3, Math.min(97, p));
}

<script lang="ts">
  // Partie durchgehen (Task I9): Zugliste, Stockfish-Bewertung je Stellung, Fehler markiert, Theorie-Ende.
  import { onDestroy, onMount } from 'svelte';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import EvalBar from '../components/EvalBar.svelte';
  import OpeningName from '../components/OpeningName.svelte';
  import { ANALYSIS_EVENT, loadAnalysisGame, type AnalysisGame } from '../lib/analysis-game';
  import { de, moveNo, pvToSan, lineText } from '../lib/chess';
  import { engine, fmtScore, type Analysis } from '../lib/engine';
  import { fetchLine } from '../lib/opening-name';
  import { KIND_LABEL, positionsOf, reviewMoves, summarize, theoryJumpPly, whiteWin, type MoveKind } from '../lib/game-analysis';
  import type { Shape } from '../lib/shapes';
  import { nullFen, requestThreat, type ThreatResult } from '../lib/threat';

  let game = $state<AnalysisGame | null>(loadAnalysisGame());
  const pos = $derived(game ? positionsOf(game.moves) : { fens: [], sans: [], ucis: [] });
  const n = $derived(pos.sans.length);

  let cur = $state(0);
  let flipped = $state(false);
  let theoryEnd = $state<number | null>(null);
  let results = $state<(Analysis | undefined)[]>([]);
  let engineFailed = $state(false);
  let progress = $state(0);
  let runId = 0;

  function reset() {
    game = loadAnalysisGame();
    cur = Math.min(game?.startPly ?? positionsOf(game?.moves ?? []).sans.length, positionsOf(game?.moves ?? []).sans.length);
    results = [];
    theoryEnd = null;
    progress = 0;
    flipped = false;
    void start();
  }

  /** Alle Stellungen nacheinander bewerten; die angezeigte zuerst. */
  async function start() {
    const id = ++runId;
    engine.stop();
    if (!game) return;
    const p = pos;
    fetchLine(p.sans).then((l) => {
      if (id === runId) theoryEnd = l?.theory_end ?? null;
    });
    const order = [...p.fens.keys()].sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur));
    let done = 0;
    for (const i of order) {
      if (id !== runId) return;
      const a = await analyseOne(p.fens[i]);
      if (id !== runId) return;
      if (!a) {
        engineFailed = true;
        return;
      }
      results[i] = a;
      progress = ++done;
    }
  }

  function analyseOne(fen: string): Promise<Analysis | null> {
    return new Promise((resolve) => {
      if (engine.failed) return resolve(null);
      let last: Analysis | undefined;
      let finished = false;
      const finish = (a: Analysis | null) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        off();
        resolve(a);
      };
      const off = engine.onStatus(() => engine.failed && finish(null));
      const timer = setTimeout(() => finish(last ?? null), 8000);
      engine.analyse(fen, { multipv: 2, depth: 16, movetime: 700 }, (a) => {
        last = a;
        if (a.done) finish(a);
      });
    });
  }

  const wins = $derived(pos.fens.map((f, i) => whiteWin(f, results[i]?.lines[0]?.score)));
  const bests = $derived(pos.fens.map((_, i) => results[i]?.lines[0]?.pv[0]));
  const reviews = $derived(reviewMoves(pos.ucis, wins, bests));
  const summary = $derived(summarize(reviews));
  const analysed = $derived(results.filter(Boolean).length);

  const fen = $derived(pos.fens[cur] ?? '');
  const turn = $derived((fen.split(' ')[1] ?? 'w') as 'w' | 'b');
  const here = $derived(results[cur]);
  const score = $derived(here?.lines[0]?.score);
  const last = $derived.by<[Key, Key] | undefined>(() => {
    const u = pos.ucis[cur - 1];
    return u ? [u.slice(0, 2) as Key, u.slice(2, 4) as Key] : undefined;
  });
  const review = $derived(cur > 0 ? reviews[cur - 1] : undefined);
  const bad = $derived(review && (review.kind === 'inacc' || review.kind === 'mistake' || review.kind === 'blunder'));
  const betterSan = $derived.by(() => {
    if (!review?.better || !bad) return '';
    const m = pvToSan(pos.fens[cur - 1], [review.better], 1)[0];
    return m ? de(m.san) : '';
  });

  const shapes = $derived.by<Shape[]>(() => {
    const out: Shape[] = [];
    const b = here?.lines[0]?.pv[0];
    if (b) out.push({ orig: b.slice(0, 2), dest: b.slice(2, 4), color: 'blue' });
    if (bad && review?.better) {
      const u = review.better;
      out.push({ orig: u.slice(0, 2), dest: u.slice(2, 4), color: 'green' });
    }
    const t = threat?.arrow;
    if (t) out.push({ orig: t.from, dest: t.to, color: 'red' });
    return out;
  });
  const badge = $derived(bad && last ? { square: last[1], kind: 'bad' as const } : undefined);
  const pv = $derived.by(() => {
    const l = here?.lines[0];
    if (!l) return '';
    const ms = pvToSan(fen, l.pv, 6);
    return ms.length ? lineText(fen, ms) : '';
  });
  const jump = $derived(theoryJumpPly(theoryEnd, n));

  const orientation = $derived((flipped ? (game?.side === 'w' ? 'b' : 'w') : (game?.side ?? 'w')) === 'w' ? 'white' : 'black');
  const noDests = new Map<Key, Key[]>();

  const rows = $derived.by(() => {
    const out: { no: number; w?: number; b?: number }[] = [];
    for (let i = 0; i < n; i += 2) out.push({ no: i / 2 + 1, w: i, b: i + 1 < n ? i + 1 : undefined });
    return out;
  });

  let threat = $state<ThreatResult | null>(null);
  let threatBusy = $state(false);
  const allDone = $derived(!engineFailed && pos.fens.length > 0 && analysed >= pos.fens.length);
  const canThreat = $derived(allDone && !!here?.lines[0] && nullFen(fen) !== null);
  async function showThreat() {
    if (!canThreat || threatBusy) return;
    const f = fen;
    threatBusy = true;
    const r = await requestThreat(f, score);
    if (fen !== f) return;
    threatBusy = false;
    threat = r;
  }
  $effect(() => {
    void fen;
    threat = null;
    threatBusy = false;
  });

  function go(k: number) {
    cur = Math.max(0, Math.min(n, k));
  }
  function onkey(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    const k = e.key;
    if (k === 'ArrowLeft') go(cur - 1);
    else if (k === 'ArrowRight') go(cur + 1);
    else if (k === 'Home') go(0);
    else if (k === 'End') go(n);
    else return;
    e.preventDefault();
  }
  const mark: Record<MoveKind, string> = { best: '', good: '', inacc: '?!', mistake: '?', blunder: '??' };

  $effect(() => {
    // aktuelle Zeile im Blick halten
    void cur;
    document.querySelector('.ana .mv.on')?.scrollIntoView({ block: 'nearest' });
  });

  onMount(() => {
    addEventListener(ANALYSIS_EVENT, reset);
    reset();
  });
  onDestroy(() => {
    removeEventListener(ANALYSIS_EVENT, reset);
    runId++;
    engine.stop();
  });
</script>

<svelte:window onkeydown={onkey} />

{#if !game || !n}
  <section class="empty">
    <h1>Keine Partie zum Analysieren</h1>
    <p>Spiele eine Partie gegen Maia oder öffne eine aus „Meine Partien“.</p>
    <p><a href="#/play">Gegen Maia spielen</a> · <a href="#/partien">Meine Partien</a></p>
  </section>
{:else}
  <div class="ana">
    <nav class="crumbs"><a href="#/">Openings</a> › <span>Analyse</span></nav>
    <div class="grid">
      <div class="boardcol">
        <div class="head">
          <h2>{game.title}</h2>
          <span class="muted">{progress < pos.fens.length && !engineFailed ? `Stockfish rechnet … ${analysed}/${pos.fens.length}` : engineFailed ? 'Engine nicht verfügbar' : 'Alle Stellungen bewertet'}</span>
        </div>
        <div class="bw">
          <div class="evcol"><EvalBar {score} {turn} flipped={orientation === 'black'} /></div>
          <div class="b">
            <Board {fen} {orientation} turnColor={turn === 'w' ? 'white' : 'black'} dests={noDests} lastMove={last} {shapes} {badge} onmove={() => {}} />
          </div>
        </div>
        <div class="ctl">
          <button onclick={() => go(0)} disabled={cur === 0} aria-label="Zum Anfang">⏮</button>
          <button onclick={() => go(cur - 1)} disabled={cur === 0} aria-label="Ein Zug zurück">←</button>
          <button onclick={() => go(cur + 1)} disabled={cur === n} aria-label="Ein Zug vor">→</button>
          <button onclick={() => go(n)} disabled={cur === n} aria-label="Zum Ende">⏭</button>
          <button onclick={() => (flipped = !flipped)}>Brett drehen</button>
        </div>
      </div>

      <section class="side">
        <OpeningName moves={pos.sans} ply={cur} />
        <div class="verdict" class:warn={bad}>
          {#if review}
            <b class="k {review.kind}">{de(pos.sans[cur - 1])}: {KIND_LABEL[review.kind]}</b>
            {#if betterSan}<span class="muted">Besser war {betterSan}.</span>{/if}
          {:else if cur === 0}
            <span class="muted">Grundstellung. Mit ← und → durch die Partie gehen.</span>
          {:else}
            <span class="muted">Bewertung folgt …</span>
          {/if}
        </div>
        <div class="evh">
          <span class="evn">{fmtScore(score)}</span>
          <span class="muted">{pv}</span>
        </div>

        <div class="thr">
          <button class="pillbtn" onclick={showThreat} disabled={!canThreat || threatBusy}>{threatBusy ? 'Rechnet …' : 'Was droht?'}</button>
          {#if threat}<span class="muted" class:real={threat.real}>{threat.text}</span>{/if}
        </div>

        <div class="moves" aria-label="Zugliste">
          {#each rows as r}
            <div class="row">
              <span class="no">{r.no}.</span>
              {#each [r.w, r.b] as i}
                {#if i !== undefined}
                  {@const rv = reviews[i]}
                  <button class="mv" class:on={cur === i + 1} onclick={() => go(i + 1)} aria-current={cur === i + 1 ? 'true' : undefined}>
                    {de(pos.sans[i])}
                    {#if rv && mark[rv.kind]}<i class="m {rv.kind}" title={KIND_LABEL[rv.kind]}>{mark[rv.kind]}</i>{/if}
                    {#if theoryEnd === i}<i class="m th" title="Hier endet die Theorie">⎯</i>{/if}
                  </button>
                {:else}<span></span>{/if}
              {/each}
            </div>
          {/each}
        </div>

        {#if jump !== null}
          <button class="th-btn" onclick={() => go(jump)}>Zum Theorie-Ende ({moveNo(jump)}{jump < n ? ` ${de(pos.sans[jump])} verlässt` : ''})</button>
        {/if}

        <dl class="sum">
          <div><dt>Weiß</dt><dd>{summary.w.moves ? `${Math.round(summary.w.accuracy)} %` : '–'}</dd><dd class="muted">{summary.w.inacc} ungenau · {summary.w.mistake} Fehler · {summary.w.blunder} Patzer</dd></div>
          <div><dt>Schwarz</dt><dd>{summary.b.moves ? `${Math.round(summary.b.accuracy)} %` : '–'}</dd><dd class="muted">{summary.b.inacc} ungenau · {summary.b.mistake} Fehler · {summary.b.blunder} Patzer</dd></div>
        </dl>
      </section>
    </div>
  </div>
{/if}

<style>
  .empty { max-width: 32rem; margin: var(--sp-7) auto; text-align: center; }
  .crumbs { color: var(--mute); font-size: var(--fs-md); margin-bottom: var(--sp-3); }
  .grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem); gap: var(--sp-5); align-items: start; }
  .boardcol { min-width: 0; max-width: min(100%, calc(100vh - 11rem)); margin: 0 auto; width: 100%; }
  .head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--sp-3); flex-wrap: wrap; }
  .head h2 { margin: 0; }
  .muted { color: var(--mute); font-size: var(--fs-md); }
  .bw { display: grid; grid-template-columns: 1.25rem minmax(0, 1fr); gap: var(--sp-2); margin-top: var(--sp-2); }
  .b { aspect-ratio: 1; min-width: 0; }
  .evcol { position: relative; }
  .evcol :global(.evbar) { position: absolute; inset: 0; }
  .ctl { display: flex; gap: var(--sp-2); flex-wrap: wrap; margin-top: var(--sp-3); }
  .side { background: var(--panel); border-radius: var(--r-md); padding: var(--sp-3); box-shadow: var(--ring-line); display: flex; flex-direction: column; gap: var(--sp-3); min-width: 0; }
  .verdict { min-height: 2.5rem; display: flex; flex-direction: column; gap: 0.125rem; }
  .k { font-size: var(--fs-base); }
  .k.best, .k.good { color: var(--good); }
  .k.inacc { color: var(--warn); }
  .k.mistake, .k.blunder { color: var(--bad); }
  .evh { display: flex; align-items: baseline; gap: var(--sp-3); flex-wrap: wrap; }
  .evn { font: 700 1.5rem var(--font-head); font-variant-numeric: tabular-nums; }
  .moves { max-height: 22rem; overflow-y: auto; font-variant-numeric: tabular-nums; }
  .row { display: grid; grid-template-columns: 2.25rem 1fr 1fr; align-items: center; }
  .no { color: var(--mute); padding-left: var(--sp-1); }
  .mv { all: unset; box-sizing: border-box; cursor: pointer; padding: 0.1875rem var(--sp-2); border-radius: var(--r-sm); display: flex; align-items: baseline; gap: 0.25rem; }
  .mv:hover { background: var(--accbg); }
  .mv:focus-visible { outline: 2px solid var(--acc); outline-offset: 1px; }
  .mv.on { background: var(--acc); color: var(--bg); }
  .m { font-style: normal; font-weight: 700; font-size: var(--fs-sm); }
  .m.inacc { color: var(--warn); }
  .m.mistake, .m.blunder { color: var(--bad); }
  .m.th { color: var(--acc); }
  .mv.on .m { color: inherit; }
  .thr { display: flex; align-items: center; gap: var(--sp-2); flex-wrap: wrap; }
  .pillbtn { border-radius: 999px; }
  .thr .real { color: var(--bad); font-weight: 600; }
  .th-btn { align-self: flex-start; }
  .sum { margin: 0; display: grid; gap: var(--sp-2); border-top: 1px solid var(--line); padding-top: var(--sp-3); }
  .sum div { display: grid; grid-template-columns: 4.5rem auto 1fr; gap: var(--sp-2); align-items: baseline; }
  .sum dt { font-weight: 600; }
  .sum dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
  .sum dd.muted { font-weight: 400; text-align: right; }
  @media (max-width: 56rem) {
    .grid { grid-template-columns: minmax(0, 1fr); }
  }
</style>

<script lang="ts">
  // Training einer Variation oder gemischt, danach Zusammenfassung und Analyse.
  import { onDestroy, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import EvalBar from '../components/EvalBar.svelte';
  import AnalysisPanel from '../components/AnalysisPanel.svelte';
  import SummaryPanel from '../components/SummaryPanel.svelte';
  import CheckDraw from '../components/CheckDraw.svelte';
  import { api, variationTree, type MixedData, type Opening, type Side, type Summary, type Variation } from '../lib/api';
  import { de, dests, moveNo } from '../lib/chess';
  import { engine, type Score } from '../lib/engine';
  import { Trainer } from '../lib/trainer.svelte';
  import { AnalysisBoard } from '../lib/analysis.svelte';
  import { progress, recordStars, save } from '../lib/progress.svelte';
  import { navigate } from '../lib/router.svelte';

  let { openingId, variationId, mixed = false }: { openingId?: string; variationId?: string; mixed?: boolean } = $props();

  let error = $state('');
  let opening = $state<Opening | null>(null);
  let mixedData = $state<MixedData | null>(null);
  let variation = $state<Variation | null>(null);
  let trainer = $state<Trainer | null>(null);
  let ana = $state<AnalysisBoard | null>(null);
  let mode = $state<'train' | 'analysis'>('train');
  let flipped = $state(false);
  let score = $state<Score | undefined>();
  let engineReady = $state(engine.isReady);
  let engineFailed = $state(engine.failed);

  const offStatus = engine.onStatus(() => {
    engineReady = engine.isReady;
    engineFailed = engine.failed;
  });

  onDestroy(() => {
    offStatus();
    trainer?.destroy();
    engine.stop();
  });

  // Daten laden, sobald sich die Route ändert
  $effect(() => {
    const [oid, vid, mx] = [openingId, variationId, mixed];
    error = '';
    (async () => {
      try {
        if (mx) {
          mixedData = await api.mixed(oid);
          opening = oid ? await api.opening(oid) : null;
          newMixedRound();
        } else if (oid && vid) {
          opening = await api.opening(oid);
          const v = opening.variations.find((x) => x.id === vid);
          if (!v) throw new Error(`Variation ${vid} nicht gefunden`);
          startVariation(v);
        }
      } catch (e) {
        error = String(e);
      }
    })();
  });

  function startTrainer(t: Trainer) {
    trainer?.destroy();
    engine.stop();
    trainer = t;
    ana = null;
    mode = 'train';
    flipped = t.side === 'b';
    score = undefined;
  }

  function startVariation(v: Variation) {
    variation = v;
    startTrainer(new Trainer(variationTree(v), { side: v.side, mixed: false, start: v.start, bothSides: () => progress.bothSides }));
  }

  function newMixedRound() {
    if (!mixedData) return;
    const { w, b } = mixedData.counts;
    if (w + b === 0) {
      error = 'Keine Variationen vorhanden.';
      return;
    }
    const side: Side = Math.random() * (w + b) < w ? 'w' : 'b';
    variation = null;
    startTrainer(new Trainer(mixedData.trees[side], { side, mixed: true, bothSides: () => progress.bothSides }));
  }

  // Bewertungsleiste im Training
  $effect(() => {
    if (!trainer || mode !== 'train') return;
    const fen = trainer.fen;
    const c = engine.cached(fen);
    if (c?.lines[0]) score = c.lines[0].score;
    engine.analyse(fen, { multipv: 1, depth: 16, movetime: 1200 }, (r) => {
      if (trainer?.fen === fen && mode === 'train' && r.lines[0]) score = r.lines[0].score;
    });
  });

  // Bewertungsleiste in der Analyse
  $effect(() => {
    if (mode === 'analysis' && ana?.result?.lines[0]) score = ana.result.lines[0].score;
  });

  // Sterne speichern, sobald eine Zugfolge geschafft ist
  $effect(() => {
    if (trainer?.phase !== 'done') return;
    const t = trainer;
    untrack(() => t.ends.forEach((e) => recordStars(e.opening, e.variation, t.stars)));
  });

  // Was am Ende gezeigt wird
  const finished = $derived.by((): { title: string; summary: Summary } | null => {
    if (!trainer || trainer.phase !== 'done') return null;
    if (variation) return { title: variation.title, summary: variation.summary };
    const ref = trainer.ends[0] && mixedData?.variations[`${trainer.ends[0].opening}/${trainer.ends[0].variation}`];
    return ref ? { title: `${ref.opening_name}: ${ref.title}`, summary: ref.summary } : null;
  });

  function toAnalysis() {
    if (!trainer) return;
    ana = new AnalysisBoard(trainer.sanHistory);
    mode = 'analysis';
  }

  function next() {
    if (mixed) return newMixedRound();
    if (!opening || !variation) return;
    const i = opening.variations.findIndex((v) => v.id === variation!.id);
    const n = opening.variations[(i + 1) % opening.variations.length];
    navigate(`/o/${opening.id}/v/${n.id}`);
  }

  function restart() {
    if (variation) startVariation(variation);
    else newMixedRound();
  }

  // Brett-Props je nach Modus
  const board = $derived.by(() => {
    if (mode === 'analysis' && ana) {
      const g = new Chess(ana.fen);
      return {
        fen: ana.fen,
        turnColor: (g.turn() === 'w' ? 'white' : 'black') as 'white' | 'black',
        movable: 'both' as const,
        dests: dests(g),
        lastMove: ana.lastMove,
        check: g.isCheck(),
        shapes: progress.showEngine ? ana.engineShapes() : [],
        version: 0,
        premove: false,
      };
    }
    if (!trainer) return null;
    const g = new Chess(trainer.fen);
    const sideColor: 'white' | 'black' = trainer.side === 'w' ? 'white' : 'black';
    return {
      fen: trainer.fen,
      turnColor: (g.turn() === 'w' ? 'white' : 'black') as 'white' | 'black',
      movable: trainer.phase !== 'play' ? undefined : progress.bothSides ? ('both' as const) : sideColor,
      dests: dests(g),
      lastMove: trainer.lastMove,
      check: g.isCheck(),
      shapes: trainer.shapes,
      version: trainer.version,
      premove: !progress.bothSides,
    };
  });

  function onmove(from: Key, to: Key) {
    if (mode === 'analysis') ana?.move(from, to);
    else trainer?.userMove(from, to);
  }

  function onkey(e: KeyboardEvent) {
    if (mode !== 'analysis' || !ana || (e.target as HTMLElement).tagName === 'INPUT') return;
    if (e.key === 'ArrowLeft') ana.goto(ana.cur - 1);
    if (e.key === 'ArrowRight') ana.goto(ana.cur + 1);
    if (e.key === 'Home') ana.goto(0);
    if (e.key === 'End') ana.goto(ana.hist.length);
  }

  const crumb = $derived(mixed ? (opening ? `${opening.name} · gemischt` : 'Alle Openings · gemischt') : (opening?.name ?? ''));
</script>

<svelte:window onkeydown={onkey} />

<nav class="crumbs">
  <a href="#/">Openings</a>
  {#if opening}› <a href="#/o/{opening.id}">{opening.name}</a>{/if}
  {#if mixed}› <span>Gemischt</span>{/if}
</nav>

{#if error}
  <p class="fb bad">{error}</p>
{:else if trainer && board}
  <div class="wrap">
    <div>
      <div class="brow">
        <EvalBar {score} turn={board.turnColor === 'white' ? 'w' : 'b'} {flipped} />
        <Board {...board} orientation={flipped ? 'black' : 'white'} {onmove} />
      </div>
      <div class="ctrl">
        {#if mode === 'analysis' && ana}
          <button aria-label="Zum Anfang" onclick={() => ana!.goto(0)}>⏮</button>
          <button aria-label="Zug zurück" onclick={() => ana!.goto(ana!.cur - 1)}>◀</button>
          <button aria-label="Zug vor" class="pri" onclick={() => ana!.goto(ana!.cur + 1)}>▶</button>
          <button aria-label="Zum Ende" onclick={() => ana!.goto(ana!.hist.length)}>⏭</button>
        {/if}
        <button onclick={() => (flipped = !flipped)}>Brett drehen</button>
      </div>
    </div>

    <section class="panel">
      <span class="tag">{crumb} · du spielst {trainer.side === 'w' ? 'Weiß' : 'Schwarz'}</span>

      {#if mode === 'train'}
        <h2>{variation ? variation.title : 'Welche Linie ist es?'}</h2>
        <p class="intro">
          {variation ? variation.intro : 'Du weißt nicht, welche Variation kommt. Reagiere auf die Züge des Gegners mit deinem Repertoire.'}
        </p>

        <div class="moves">
          {#each trainer.played as p, i}
            {#if p.color === 'w' || i === 0}<b>{moveNo(i)}</b>{/if}
            <span class:pre={p.pre} class:on={i === trainer.played.length - 1}>{de(p.san)}</span>
          {/each}
          {#if trainer.phase === 'play'}<span class="q">?</span>{/if}
        </div>

        {#if trainer.phase === 'play'}
          <p class="msg">
            {#if progress.bothSides}Du ziehst für beide Seiten.{:else}Dein Zug {Math.min(trainer.myMovesDone + 1, trainer.myMovesTotal)} von {trainer.myMovesTotal}.{/if}
            {#if trainer.opponentThinking}Der Gegner zieht …{/if}
          </p>
          {#if trainer.feedback}
            <div class="fb {trainer.feedback.kind}">
              {#if trainer.feedback.title}<p><b>{trainer.feedback.title}</b></p>{/if}
              {#if trainer.feedback.text}<p>{trainer.feedback.text}</p>{/if}
            </div>
          {:else}
            <div class="fb info"><p>Zieh eine Figur oder klick Figur und Zielfeld an. Während der Gegner zieht, kannst du schon vorausziehen.</p></div>
          {/if}
          <div class="ctrl">
            <button onclick={() => trainer!.hint()} disabled={!trainer.userTurn}>Tipp</button>
            <button onclick={() => trainer!.showMove()} disabled={!trainer.userTurn}>Zug zeigen</button>
            <button onclick={restart}>Neu starten</button>
          </div>
          <label class="sw">
            <input type="checkbox" bind:checked={progress.bothSides} onchange={() => { save(); trainer!.resume(); }} />
            Auch die Züge des Gegners selbst ziehen
          </label>
        {:else}
          {#if trainer.feedback?.kind === 'good' && trainer.feedback.text}
            <div class="fb good"><p><b>{trainer.feedback.title}</b></p><p>{trainer.feedback.text}</p></div>
          {/if}
          <div class="fb good result done">
            <CheckDraw />
            <p>
              <b>Zugfolge geschafft!</b>
              <span class="stars" aria-label="{trainer.stars} von 3 Sternen">{'★'.repeat(trainer.stars)}{'☆'.repeat(3 - trainer.stars)}</span>
              · {trainer.errors} Fehler, {trainer.hints} Tipps
            </p>
          </div>
          {#if finished}<SummaryPanel title={finished.title} summary={finished.summary} side={trainer.side} />{/if}
          <div class="ctrl">
            <button class="pri" onclick={toAnalysis}>Zur Analyse</button>
            <button onclick={restart}>Nochmal</button>
            <button onclick={next}>{mixed ? 'Nächste Runde' : 'Nächste Variation'}</button>
          </div>
        {/if}
      {:else if ana}
        <h2>Analyse{variation ? `: ${variation.title}` : finished ? `: ${finished.title}` : ''}</h2>
        <AnalysisPanel {ana} {engineReady} {engineFailed} />
        <div class="ctrl">
          <button onclick={() => ana!.goto(ana!.reference.length)}>Zur Endstellung</button>
          <button onclick={restart}>Nochmal trainieren</button>
          <button class="pri" onclick={next}>{mixed ? 'Nächste Runde' : 'Nächste Variation'}</button>
        </div>
        {#if finished}
          <details>
            <summary>Zusammenfassung</summary>
            <SummaryPanel title={finished.title} summary={finished.summary} side={trainer.side} />
          </details>
        {/if}
      {/if}
    </section>
  </div>
{:else}
  <p class="msg">Lädt …</p>
{/if}

<style>
  .done {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .crumbs {
    color: var(--mute);
    margin-bottom: 0.875rem;
    font-size: 0.875rem;
  }
  .crumbs a {
    color: var(--acc);
  }
  .wrap {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: clamp(1rem, 3vw, 2rem);
    align-items: start;
  }
  @media (max-width: 820px) {
    .wrap {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .brow {
    display: grid;
    grid-template-columns: 1.75rem minmax(0, 1fr);
    gap: 0.5rem;
  }
  .intro {
    margin: 0 0 0.375rem;
  }
  .moves {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 3px;
    margin: 0.5rem 0 0.625rem;
    font-variant-numeric: tabular-nums;
  }
  .moves span {
    padding: 1px 0.375rem;
    border-radius: 0.375rem;
  }
  .moves span.on {
    background: var(--acc);
    color: var(--bg);
  }
  .moves .pre,
  .moves .q {
    color: var(--mute);
  }
  .moves b {
    color: var(--mute);
    font-weight: 500;
    padding: 1px 0 1px 0.25rem;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
    margin-left: 0.25rem;
  }
  details {
    margin-top: 1rem;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
</style>

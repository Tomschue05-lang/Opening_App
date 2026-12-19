<script lang="ts">
  // Training einer Variation oder gemischt, danach Zusammenfassung und Analyse.
  import { onDestroy, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import EvalBar from '../components/EvalBar.svelte';
  import AnalysisPanel from '../components/AnalysisPanel.svelte';
  import ConceptPanel from '../components/ConceptPanel.svelte';
  import { api, variationTree, type MixedData, type Opening, type Side, type Summary, type Variation } from '../lib/api';
  import { de, dests } from '../lib/chess';
  import { engine, type Score } from '../lib/engine';
  import { Trainer } from '../lib/trainer.svelte';
  import { AnalysisBoard } from '../lib/analysis.svelte';
  import { progress, recordStars, save } from '../lib/progress.svelte';
  import { navigate } from '../lib/router.svelte';
  import { concise, type Shape } from '../lib/shapes';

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

  // Am Ende klappt die Übersicht links auf
  $effect(() => {
    if (trainer?.phase === 'done') untrack(() => (conceptOpen = true));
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
        shapes: ideaShapes ?? (progress.showEngine ? ana.engineShapes() : []),
        badge: undefined,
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
      shapes: ideaShapes ?? trainer.shapes,
      badge: trainer.badge,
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

  // Sprechblase über dem Brett: kurz und prägnant, Rest auf Wunsch
  let more = $state(false);
  const coach = $derived.by(() => {
    if (!trainer || mode !== 'train') return null;
    const f = trainer.feedback;
    if (trainer.phase === 'done') {
      return { kind: 'done' as const, title: 'Zugfolge geschafft!', ...concise(f?.kind === 'good' ? f.text : '') };
    }
    // Zum Start: die Aufgabe in einem Satz
    if (!f && variation && trainer.myMovesDone === 0 && !trainer.opponentThinking) {
      return { kind: 'info' as const, title: 'Deine Aufgabe', ...concise(variation.intro) };
    }
    if (!f) {
      return { kind: 'info' as const, title: trainer.opponentThinking ? 'Der Gegner zieht …' : 'Du bist am Zug', lead: trainer.opponentThinking ? '' : 'Zieh eine Figur oder klick Figur und Zielfeld an.', rest: '' };
    }
    return { kind: f.kind, title: f.title ?? '', ...concise(f.text) };
  });
  $effect(() => {
    void coach?.lead;
    more = false;
  });
  // Symbole der Sprechblase als SVG-Pfade (gleiche Formen wie die Symbole auf dem Brett)
  const ICON: Record<string, string> = {
    good: 'M4.5 8.2l2.3 2.3 4.7-4.9',
    bad: 'M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4',
    info: 'M8 7.4v4M8 4.9v.1',
    inacc: 'M8 4.6v4.2M8 11.2v.1',
    done: 'M8 3.6l1.3 2.8 3 .4-2.2 2.1.6 3L8 10.4l-2.7 1.5.6-3-2.2-2.1 3-.4z',
  };

  // Linke Spalte: Titel als Aufklapp-Menü mit Kernidee, Plänen und Fortsetzung
  let conceptOpen = $state(false);
  let ideaShapes = $state<Shape[] | null>(null);
  const conceptSummary = $derived(variation?.summary ?? finished?.summary);
  const heading = $derived(
    mode === 'analysis'
      ? `Analyse${variation ? `: ${variation.title}` : finished ? `: ${finished.title}` : ''}`
      : variation
        ? variation.title
        : finished
          ? finished.title
          : 'Welche Linie ist es?',
  );
  const canExplain = $derived(!!variation || !!finished);

  // Rechte Spalte: Züge als Tabelle (Nummer, Weiß, Schwarz)
  const rows = $derived.by(() => {
    const out: { no: number; w?: { san: string; pre: boolean; i: number }; b?: { san: string; pre: boolean; i: number } }[] = [];
    (trainer?.played ?? []).forEach((p, i) => {
      const no = Math.floor(i / 2) + 1;
      if (p.color === 'w' || !out.length) out.push({ no });
      out[out.length - 1][p.color] = { san: de(p.san), pre: p.pre, i };
    });
    return out;
  });

  const crumb = $derived(mixed ? (opening ? `${opening.name} · gemischt` : 'Alle Openings · gemischt') : (opening?.name ?? ''));
</script>

<svelte:window onkeydown={onkey} />

<nav class="crumbs">
  <a href="#/">Openings</a>
  {#if opening?.parent}› <a href="#/o/{opening.parent}">{opening.parent_name}</a>{/if}
  {#if opening}› <a href="#/o/{opening.id}">{opening.name}</a>{/if}
  {#if mixed}› <span>Gemischt</span>{/if}
</nav>

{#if error}
  <p class="fb bad">{error}</p>
{:else if trainer && board}
  <div class="wrap">
    <!-- links: worum es geht -->
    <aside class="side left">
      <p class="who">
        <span class="piece" aria-hidden="true">{trainer.side === 'w' ? '♔' : '♚'}</span>
        {crumb}, du spielst {trainer.side === 'w' ? 'Weiß' : 'Schwarz'}
      </p>
      {#if canExplain}
        <ConceptPanel
          title={heading}
          intro={variation?.intro}
          summary={conceptSummary}
          side={trainer.side}
          bind:open={conceptOpen}
          arrows={mode === 'analysis' || trainer.phase === 'done'}
          onshow={(sh) => (ideaShapes = sh)}
        />
      {:else}
        <h2 class="title">{heading}</h2>
        <p class="intro">Du weißt nicht, welche Variation kommt. Reagiere einfach auf den Gegner.</p>
      {/if}
    </aside>

    <!-- Mitte: Sprechblase und Brett -->
    <div class="center">
      {#if coach}
        <div class="coach {coach.kind}" aria-live="polite">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON[coach.kind]} pathLength="1" /></svg></span>
          <div class="txt">
            <p>
              {#if coach.title}<b>{coach.title}</b>{/if}
              {#if coach.kind === 'done'}
                <span class="stars" aria-label="{trainer.stars} von 3 Sternen">{'★'.repeat(trainer.stars)}{'☆'.repeat(3 - trainer.stars)}</span>
                <span class="mute">{trainer.errors} Fehler · {trainer.hints} Tipps</span>
              {/if}
              {#if coach.lead}<span class="lead">{coach.lead}</span>{/if}
              {#if coach.rest && !more}<button class="more" onclick={() => (more = true)}>mehr</button>{/if}
            </p>
            {#if more}<p class="rest">{coach.rest}</p>{/if}
          </div>
        </div>
      {:else if ana?.classification}
        <div class="coach {ana.classification.kind === 'bad' ? 'bad' : ana.classification.kind === 'inacc' ? 'info' : 'good'}">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON[ana.classification.kind === 'bad' ? 'bad' : ana.classification.kind === 'inacc' ? 'inacc' : 'good']} /></svg></span>
          <div class="txt">
            <p>
              <b>{de(ana.classification.san)}: {ana.classification.label}</b>
              {#if ana.classification.best}<span class="lead">Besser war {de(ana.classification.best)}.</span>{/if}
            </p>
          </div>
        </div>
      {:else}
        <div class="coach info"><span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON.info} /></svg></span><div class="txt"><p><b>Analyse</b> <span class="lead">Zieh frei für beide Seiten weiter.</span></p></div></div>
      {/if}

      <div class="brow">
        <EvalBar {score} turn={board.turnColor === 'white' ? 'w' : 'b'} {flipped} />
        <Board {...board} orientation={flipped ? 'black' : 'white'} {onmove} />
      </div>

      <div class="ctrl under">
        {#if mode === 'analysis' && ana}
          <button aria-label="Zum Anfang" onclick={() => ana!.goto(0)}>⏮</button>
          <button aria-label="Zug zurück" onclick={() => ana!.goto(ana!.cur - 1)}>◀</button>
          <button aria-label="Zug vor" class="pri" onclick={() => ana!.goto(ana!.cur + 1)}>▶</button>
          <button aria-label="Zum Ende" onclick={() => ana!.goto(ana!.hist.length)}>⏭</button>
        {:else if trainer.phase === 'play'}
          <button onclick={() => trainer!.hint()} disabled={!trainer.userTurn}>Tipp</button>
          <button onclick={() => trainer!.showMove()} disabled={!trainer.userTurn}>Zug zeigen</button>
        {/if}
        <button onclick={() => (flipped = !flipped)}>Brett drehen</button>
      </div>
    </div>

    <!-- rechts: Züge und wie es weitergeht -->
    <section class="side right">
      {#if mode === 'train'}
        <div class="progress">
          <span>{#if progress.bothSides}Du ziehst für beide Seiten{:else}Zug {Math.min(trainer.myMovesDone + (trainer.phase === 'play' ? 1 : 0), trainer.myMovesTotal)} von {trainer.myMovesTotal}{/if}</span>
          <div class="bar"><i style:width="{(trainer.myMovesDone / Math.max(1, trainer.myMovesTotal)) * 100}%"></i></div>
        </div>
        <ol class="mtable" aria-label="Gespielte Züge">
          {#each rows as r}
            <li>
              <span class="no">{r.no}.</span>
              {#each [r.w, r.b] as m}
                <span class="mv" class:pre={m?.pre} class:on={m && m.i === trainer.played.length - 1}>{m?.san ?? (r === rows[0] && !r.w ? '…' : '')}</span>
              {/each}
            </li>
          {/each}
        </ol>

        {#if trainer.phase === 'play'}
          <div class="ctrl">
            <button class="ghost" onclick={restart}>Neu starten</button>
          </div>
          <label class="sw">
            <input type="checkbox" bind:checked={progress.bothSides} onchange={() => { save(); trainer!.resume(); }} />
            Auch die Züge des Gegners selbst ziehen
          </label>
          <p class="msg small rc-hint">Rechtsklick zeichnet Pfeile (Shift grün, Strg rot, Alt blau).</p>
        {:else}
          <div class="ctrl col">
            <button class="pri" onclick={toAnalysis}>Zur Analyse</button>
            <button onclick={restart}>Nochmal</button>
            <button onclick={next}>{mixed ? 'Nächste Runde' : 'Nächste Variation'}</button>
          </div>
        {/if}
      {:else if ana}
        <AnalysisPanel {ana} {engineReady} {engineFailed} />
        <div class="ctrl">
          <button onclick={() => ana!.goto(ana!.reference.length)}>Zur Endstellung</button>
          <button onclick={restart}>Nochmal trainieren</button>
          <button class="pri" onclick={next}>{mixed ? 'Nächste Runde' : 'Nächste Variation'}</button>
        </div>
      {/if}
    </section>
  </div>
{:else}
  <p class="msg">Lädt …</p>
{/if}

<style>
  .crumbs {
    color: var(--mute);
    margin-bottom: 0.75rem;
    font-size: 0.875rem;
  }
  .crumbs a {
    color: var(--acc);
  }
  /* Brettgröße: so groß wie die Höhe des Fensters erlaubt (abzüglich Kopf, Sprechblase, Buttons)
     und so breit, dass links und rechts noch die Spalten Platz haben. */
  .wrap {
    --side: clamp(13rem, 20vw, 21rem);
    --gap: clamp(1rem, 2vw, 2rem);
    --bs: max(18rem, min(calc(100dvh - 15rem), calc(100vw - 2 * var(--side) - 2 * var(--gap) - 6rem)));
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    grid-template-areas: 'left center right';
    gap: var(--gap);
    align-items: start;
  }
  /* links bündig unter „Openings“ */
  .left {
    grid-area: left;
    justify-self: start;
    width: 100%;
    max-width: var(--side);
  }
  .center {
    grid-area: center;
    width: calc(var(--bs) + 2.5rem);
  }
  .right {
    grid-area: right;
    justify-self: end;
    width: 100%;
    max-width: var(--side);
  }
  /* mittlere Breite: Brett links, beide Spalten rechts untereinander */
  @media (max-width: 1100px) {
    .wrap {
      --bs: max(18rem, min(calc(100dvh - 15rem), calc(100vw - var(--side) - var(--gap) - 6rem)));
      grid-template-columns: auto minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      grid-template-areas: 'center right' 'center left';
    }
    .left,
    .right {
      justify-self: stretch;
      max-width: none;
    }
  }
  /* schmal: alles untereinander, Brett volle Breite */
  @media (max-width: 760px) {
    .wrap {
      --bs: calc(100vw - 2rem - 2.5rem - 1.25rem); /* Puffer für die Scrollleiste */
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'center' 'right' 'left';
    }
  }
  .brow {
    display: grid;
    grid-template-columns: 1.75rem minmax(0, 1fr);
    gap: 0.5rem;
    width: calc(var(--bs) + 2.5rem);
  }
  .ctrl.under {
    justify-content: center;
    padding-left: 2.25rem;
  }
  .ctrl.col {
    flex-direction: column;
    align-items: stretch;
  }

  /* Sprechblase über dem Brett (wie bei Chessigma) */
  .coach {
    display: flex;
    gap: 0.625rem;
    align-items: flex-start;
    margin: 0 0 0.625rem 2.25rem;
    padding: 0.5rem 0.75rem;
    min-height: 3.25rem;
    border-radius: 0.75rem;
    background: var(--panel);
    border: 1px solid var(--line);
    font-size: 0.9375rem;
    line-height: 1.4;
    position: relative;
  }
  /* kleine Spitze nach unten zum Brett */
  .coach::after {
    content: '';
    position: absolute;
    left: 1.5rem;
    bottom: -0.4rem;
    width: 0.75rem;
    height: 0.75rem;
    background: inherit;
    border-right: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
    transform: rotate(45deg);
  }
  .coach.good,
  .coach.done {
    border-color: #5fb54a;
    background: color-mix(in srgb, #5fb54a 14%, var(--bg));
  }
  .coach.good::after,
  .coach.done::after {
    border-color: #5fb54a;
  }
  .coach.bad {
    border-color: #ef4444;
    background: color-mix(in srgb, #ef4444 12%, var(--bg));
  }
  .coach.bad::after {
    border-color: #ef4444;
  }
  .ico {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    font-weight: 700;
    font-size: 0.875rem;
    color: #fff;
    background: var(--mute);
    margin-top: 0.125rem;
  }
  .ico svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: #fff;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .done .ico svg path {
    fill: #fff;
    stroke-width: 1.2;
    /* Abschluss: der Stern zeichnet sich ein und füllt sich dann („Checkmark draw“ aus dem Design von toms-branch) */
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    fill-opacity: 0;
    animation:
      star-draw 0.55s cubic-bezier(0.65, 0, 0.35, 1) 0.2s forwards,
      star-fill 0.3s ease 0.65s forwards;
  }
  .done .ico {
    animation: ico-pop 0.45s var(--spring) both;
  }
  @keyframes star-draw {
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes star-fill {
    to {
      fill-opacity: 1;
    }
  }
  @keyframes ico-pop {
    from {
      scale: 0.4;
      opacity: 0;
    }
  }
  .good .ico,
  .done .ico {
    background: #5fb54a;
  }
  .bad .ico {
    background: #ef4444;
  }
  .txt p {
    margin: 0;
  }
  .txt b {
    margin-right: 0.375rem;
  }
  .txt .lead {
    margin-right: 0.375rem;
  }
  .txt .rest {
    margin-top: 0.25rem;
    color: var(--mute);
  }
  .txt .mute {
    color: var(--mute);
    margin-right: 0.375rem;
  }
  button.more {
    min-height: 0;
    padding: 0 0.375rem;
    font-size: 0.8125rem;
    border-radius: 0.375rem;
    color: var(--acc);
    background: none;
  }

  .who {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0 0.5rem;
    font-size: 0.875rem;
    color: var(--mute);
  }
  .piece {
    font-size: 1.25rem;
    line-height: 1;
    color: var(--ink);
  }
  .title {
    font-size: clamp(1.375rem, 1.6vw, 1.75rem);
    line-height: 1.15;
    margin: 0 0 0.625rem;
  }
  .intro {
    margin: 0 0 0.375rem;
    color: var(--mute);
    font-size: 0.9375rem;
  }
  .progress {
    display: grid;
    gap: 0.375rem;
    margin-bottom: 0.875rem;
    font-size: 0.8125rem;
    color: var(--mute);
    font-variant-numeric: tabular-nums;
  }
  .mtable {
    list-style: none;
    margin: 0 0 0.75rem;
    padding: 0;
    max-height: 40vh;
    overflow-y: auto;
    font-variant-numeric: tabular-nums;
  }
  .mtable li {
    display: grid;
    grid-template-columns: 2.25rem 1fr 1fr;
    align-items: center;
    padding: 0.125rem 0;
  }
  .mtable li:nth-child(odd) {
    background: color-mix(in srgb, var(--line) 35%, transparent);
    border-radius: 0.375rem;
  }
  .mtable .no {
    color: var(--mute);
    padding-left: 0.5rem;
    font-size: 0.875rem;
  }
  .mtable .mv {
    padding: 0.125rem 0.5rem;
    border-radius: 0.375rem;
    font-weight: 500;
    justify-self: start;
  }
  .mtable .mv.pre {
    color: var(--mute);
    font-weight: 400;
  }
  .mtable .mv.on {
    background: var(--acc);
    color: var(--bg);
  }
  button.ghost {
    background: none;
  }
  /* Touch-Geräte haben keinen Rechtsklick */
  @media (hover: none) {
    .rc-hint {
      display: none;
    }
  }
  .small {
    font-size: 0.8125rem;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
    margin-right: 0.375rem;
  }
</style>

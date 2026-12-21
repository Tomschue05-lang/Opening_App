<script lang="ts">
  import type { AnalysisBoard } from '../lib/analysis.svelte';
  import { de, lineText, pvToSan } from '../lib/chess';
  import { fmtScore } from '../lib/engine';
  import { progress, save } from '../lib/progress.svelte';

  let { ana, engineReady, engineFailed }: { ana: AnalysisBoard; engineReady: boolean; engineFailed: boolean } = $props();

  const turnName = $derived(ana.fen.split(' ')[1] === 'w' ? 'Weiß' : 'Schwarz');
  const startNo = $derived(+ana.baseFen.split(' ')[5]);
  const whiteFirst = $derived(ana.baseFen.split(' ')[1] === 'w');

  function label(i: number) {
    const ply = i + (whiteFirst ? 0 : 1);
    const no = startNo + Math.floor(ply / 2);
    if (ply % 2 === 0) return `${no}.`;
    return i === 0 ? `${no}...` : '';
  }
</script>

<div class="moves" aria-label="Zugliste">
  {#each ana.hist as san, i (i)}
    {#if label(i)}<b>{label(i)}</b>{/if}
    <button class="plain mv" class:on={i + 1 === ana.cur} class:side={ana.isOffLine(i)} onclick={() => ana.goto(i + 1)}>{de(san)}</button>
  {/each}
</div>

{#if engineFailed}
  <p class="msg">Keine Bewertung verfügbar: Die Engine startet in diesem Browser nicht. Brett und Züge funktionieren trotzdem.</p>
{:else}
  {@const r = ana.result}
  <div class="evh">
    <span class="evn">{fmtScore(r?.lines[0]?.score)}</span>
    <span class="msg">{!engineReady ? 'Stockfish lädt …' : r ? `Tiefe ${r.depth}${r.done ? '' : ', rechnet …'}` : 'rechnet …'}</span>
    {#if ana.classification}
      <span class="cls {ana.classification.kind}">{de(ana.classification.san)}: {ana.classification.label}</span>
    {/if}
  </div>
  {#if ana.classification?.best}
    <p class="msg">
      Stockfish hätte {de(ana.classification.best)} gespielt ({(ana.classification.loss / 100).toFixed(1).replace('.', ',')} Bauern Verlust).
    </p>
  {/if}

  <div class="thr">
    <button class="sm" onclick={() => ana.showThreat()} disabled={!ana.canThreat || ana.threatBusy}>
      {ana.threatBusy ? 'Rechnet …' : 'Was droht?'}
    </button>
    {#if ana.threat}<span class="tt" class:real={ana.threat.real}>{ana.threat.text}</span>{/if}
  </div>

  <label class="sw">
    <input type="checkbox" bind:checked={progress.settings.showEngine} onchange={save} /> Top-4-Züge von Stockfish anzeigen
  </label>

  {#if progress.settings.showEngine && r?.lines.length}
    <h3>Beste Züge für {turnName}</h3>
    <ol class="lines">
      {#each r.lines.slice(0, 4) as l, li (li)}
        {@const ms = pvToSan(ana.fen, l.pv, 8)}
        {#if ms.length}
          <li>
            <button class="plain" onclick={() => ana.playUci(l.pv[0])}>
              <span class="sc">{fmtScore(l.score)}</span>
              <span class="mv1">{de(ms[0].san)}</span>
              <span class="pv">{lineText(ana.fen, ms)}</span>
            </button>
          </li>
        {/if}
      {/each}
    </ol>
  {/if}
{/if}

<style>
  .thr {
    display: flex;
    align-items: center;
    gap: var(--s-2h);
    flex-wrap: wrap;
    margin: var(--s-2) 0;
  }
  .tt {
    color: var(--mute);
  }
  .tt.real {
    color: var(--bad);
    font-weight: 600;
  }
  .moves {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-0) 0.1875rem;
    margin: var(--s-2) 0 var(--s-3);
    font-variant-numeric: tabular-nums;
  }
  .moves b {
    color: var(--mute);
    font-weight: 500;
    padding: var(--s-0) 0 var(--s-0) var(--s-1);
  }
  .mv {
    padding: var(--s-0) var(--s-1h);
    border-radius: var(--r-s);
  }
  .mv:hover {
    background: var(--accbg);
  }
  .mv.on {
    background: var(--acc);
    color: var(--bg);
  }
  .mv.side {
    font-style: italic;
    color: var(--plan);
  }
  .evh {
    display: flex;
    align-items: baseline;
    gap: var(--s-2h);
    flex-wrap: wrap;
  }
  .evn {
    font: 700 var(--t-2xl) var(--font-head);
    font-variant-numeric: tabular-nums;
  }
  .cls {
    font-weight: 600;
    border-radius: var(--r-s);
    padding: var(--s-0) var(--s-2);
    font-size: var(--t-s);
  }
  .cls.best {
    background: color-mix(in srgb, var(--good) 18%, var(--bg));
    color: var(--good);
  }
  .cls.ok {
    background: var(--accbg);
    color: var(--acc);
  }
  .cls.inacc {
    background: color-mix(in srgb, var(--warn) 18%, var(--bg));
    color: var(--warn);
  }
  .cls.bad {
    background: color-mix(in srgb, var(--bad) 15%, var(--bg));
    color: var(--bad);
  }
  .lines {
    list-style: none;
    margin: var(--s-1h) 0;
    padding: 0;
    display: grid;
    gap: var(--s-1h);
  }
  .lines button {
    width: 100%;
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: var(--s-1) var(--s-2h);
    align-items: baseline;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    padding: var(--s-2) var(--s-2h);
    cursor: pointer;
  }
  .lines button:hover,
  .lines button:focus-visible {
    border-color: var(--acc);
  }
  .sc {
    font: 600 var(--t-s) var(--font);
    font-variant-numeric: tabular-nums;
    min-width: 3.25rem;
    text-align: center;
    border-radius: var(--r-s);
    padding: 0.0625rem var(--s-1h);
    background: var(--panel);
  }
  .mv1 {
    font-weight: 600;
  }
  .pv {
    grid-column: 1 / -1;
    color: var(--mute);
    font-size: var(--t-s);
    overflow-wrap: anywhere;
  }
</style>

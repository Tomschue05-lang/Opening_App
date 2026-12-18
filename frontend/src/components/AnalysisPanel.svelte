<script lang="ts">
  import type { AnalysisBoard } from '../lib/analysis.svelte';
  import { de, lineText, pvToSan } from '../lib/chess';
  import { engine, fmtScore } from '../lib/engine';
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
  {#each ana.hist as san, i}
    {#if label(i)}<b>{label(i)}</b>{/if}
    <button class="mv" class:on={i + 1 === ana.cur} class:side={ana.isOffLine(i)} onclick={() => ana.goto(i + 1)}>{de(san)}</button>
  {/each}
</div>

{#if engineFailed}
  <p class="msg">Die Engine konnte in diesem Browser nicht starten. Brett und Züge funktionieren trotzdem.</p>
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
    <p class="msg">Stockfish hätte {de(ana.classification.best)} gespielt ({(ana.classification.loss / 100).toFixed(1).replace('.', ',')} Bauern Verlust).</p>
  {/if}

  <label class="sw"><input type="checkbox" bind:checked={progress.showEngine} onchange={save} /> Top-4-Züge von Stockfish anzeigen</label>

  {#if progress.showEngine && r?.lines.length}
    <h3>Beste Züge für {turnName}</h3>
    <ol class="lines">
      {#each r.lines.slice(0, 4) as l}
        {@const ms = pvToSan(ana.fen, l.pv, 8)}
        {#if ms.length}
          <li>
            <button onclick={() => ana.playUci(l.pv[0])}>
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
  .moves {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 3px;
    margin: 8px 0 12px;
    font-variant-numeric: tabular-nums;
  }
  .moves b {
    color: var(--mute);
    font-weight: 500;
    padding: 2px 0 2px 4px;
  }
  .mv {
    all: unset;
    cursor: pointer;
    padding: 2px 6px;
    border-radius: 6px;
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
    gap: 10px;
    flex-wrap: wrap;
  }
  .evn {
    font: 700 28px 'Inter Tight', Inter, sans-serif;
    font-variant-numeric: tabular-nums;
  }
  .cls {
    font-weight: 600;
    border-radius: 8px;
    padding: 2px 8px;
    font-size: 14px;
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
    margin: 6px 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .lines button {
    all: unset;
    box-sizing: border-box;
    width: 100%;
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: 4px 10px;
    align-items: baseline;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 8px 10px;
    cursor: pointer;
  }
  .lines button:hover,
  .lines button:focus-visible {
    border-color: var(--acc);
  }
  .sc {
    font: 600 14px Inter, sans-serif;
    font-variant-numeric: tabular-nums;
    min-width: 52px;
    text-align: center;
    border-radius: 6px;
    padding: 1px 6px;
    background: var(--panel);
  }
  .mv1 {
    font-weight: 600;
  }
  .pv {
    grid-column: 1 / -1;
    color: var(--mute);
    font-size: 14px;
    overflow-wrap: anywhere;
  }
</style>

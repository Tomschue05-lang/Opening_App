<script lang="ts">
  import type { Side, Summary } from '../lib/api';

  let { summary, side, title }: { summary: Summary; side: Side; title: string } = $props();
  const me = $derived(side === 'w' ? 'Weiß' : 'Schwarz');
  const opp = $derived(side === 'w' ? 'Schwarz' : 'Weiß');
</script>

<div class="summary">
  <h3>{title}</h3>
  {#if summary.why}
    <h4>Warum diese Züge</h4>
    <p>{summary.why}</p>
  {/if}
  {#if summary.my_ideas.length || summary.opponent_ideas.length}
    <div class="plans">
      <div class="me">
        <h4>Deine Ideen ({me})</h4>
        <ul>{#each summary.my_ideas as p}<li>{p}</li>{/each}</ul>
      </div>
      <div class="op">
        <h4>Ideen des Gegners ({opp})</h4>
        <ul>{#each summary.opponent_ideas as p}<li>{p}</li>{/each}</ul>
      </div>
    </div>
  {/if}
  {#if summary.continuation}
    <h4>So geht es weiter</h4>
    <p>{summary.continuation}</p>
  {/if}
</div>

<style>
  h3 {
    margin-top: 0;
  }
  h4 {
    margin: 0.75rem 0 0.25rem;
    font: 600 0.875rem Inter, sans-serif;
  }
  p {
    margin: 0;
  }
  .plans {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.625rem;
    margin-top: 0.5rem;
  }
  @media (max-width: 520px) {
    .plans {
      grid-template-columns: 1fr;
    }
  }
  .plans > div {
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 0.625rem;
    padding: 0.625rem 0.75rem;
    font-size: 0.875rem;
  }
  .plans h4 {
    margin-top: 0;
  }
  .me h4 {
    color: var(--plan);
  }
  .op h4 {
    color: var(--threat);
  }
  ul {
    margin: 0;
    padding-left: 1.125rem;
  }
</style>

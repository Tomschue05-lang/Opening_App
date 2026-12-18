<script lang="ts">
  import { api, type OpeningOverview } from '../lib/api';
  import { progress } from '../lib/progress.svelte';

  let openings = $state<OpeningOverview[]>([]);
  let errors = $state<string[]>([]);
  let failed = $state('');

  api
    .openings()
    .then((r) => {
      openings = r.openings;
      errors = r.errors;
    })
    .catch((e) => (failed = String(e)));

  const solved = (o: OpeningOverview) => Object.keys(progress.stars).filter((k) => k.startsWith(o.id + '/')).length;
</script>

<header class="page-head">
  <div class="row">
    <h1>Opening-Trainer</h1>
    <a class="btn pri" href="#/mixed">Alle Openings gemischt üben</a>
  </div>
  <p class="sub">Spiel die Zugfolgen deines Repertoires selbst, Zug für Zug. Danach analysierst du die Stellung mit Stockfish.</p>
</header>

{#if failed}
  <p class="fb bad">Das Backend ist nicht erreichbar ({failed}). Läuft <code>uv run trainer</code>?</p>
{/if}
{#if errors.length}
  <details class="fb bad"><summary>{errors.length} Fehler in den Inhalten</summary><ul>{#each errors as e}<li>{e}</li>{/each}</ul></details>
{/if}

<div class="grid">
  {#each openings as o}
    <a class="card" href="#/o/{o.id}">
      <span class="tag">{o.side === 'w' ? 'Weiß' : 'Schwarz'}</span>
      <h2>{o.name}</h2>
      <div class="meta">
        <span>{o.variation_count} Variationen</span>
        <span>{solved(o)} gelöst</span>
      </div>
      <div class="bar"><i style:width="{o.variation_count ? (100 * solved(o)) / o.variation_count : 0}%"></i></div>
    </a>
  {/each}
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(17.5rem, 1fr));
    gap: 1rem;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    padding: 1.125rem;
    border: 1px solid var(--line);
    border-radius: 0.875rem;
    background: var(--panel);
    color: inherit;
    text-decoration: none;
    transition: border-color 0.15s;
  }
  .card:hover,
  .card:focus-visible {
    border-color: var(--acc);
  }
  .card h2 {
    margin: 0;
  }
  .card .tag {
    align-self: start;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
    color: var(--mute);
    margin-top: 0.5rem;
  }
</style>

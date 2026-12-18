<script lang="ts">
  import { api, type Opening, type Variation } from '../lib/api';
  import { starsOf } from '../lib/progress.svelte';
  import { de } from '../lib/chess';

  let { openingId }: { openingId: string } = $props();
  let opening = $state<Opening | null>(null);
  let failed = $state('');

  $effect(() => {
    const id = openingId;
    api
      .opening(id)
      .then((o) => (opening = o))
      .catch((e) => (failed = String(e)));
  });

  const sections = $derived.by(() => {
    if (!opening) return [];
    const o = opening;
    const groups = o.groups.length ? o.groups : [{ id: '', name: 'Variationen', description: '' }];
    const out = groups.map((g) => ({ ...g, variations: o.variations.filter((v) => v.group === g.id || !o.groups.length) }));
    const rest = o.variations.filter((v) => o.groups.length && !o.groups.some((g) => g.id === v.group));
    if (rest.length) out.push({ id: '_', name: 'Weitere', description: '', variations: rest });
    return out.filter((s) => s.variations.length);
  });

  /** Die ersten Züge als Vorschau, z. B. "1.e4 d6 2.d4 Sf6 …" */
  function preview(v: Variation, n = 8) {
    return v.moves
      .slice(0, n)
      .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.` : '') + de(m.san))
      .join(' ') + (v.moves.length > n ? ' …' : '');
  }
</script>

<nav class="crumbs"><a href="#/">Openings</a> › {opening?.name ?? ''}</nav>

{#if failed}
  <p class="fb bad">{failed}</p>
{:else if opening}
  <header class="hero">
    <div>
      <h1>{opening.name}</h1>
      <p class="sub">{opening.description}</p>
    </div>
    <a class="btn pri" href="#/mixed/{opening.id}">Alle Variationen gemischt üben</a>
  </header>

  {#each sections as s}
    <section>
      <h2>{s.name}</h2>
      {#if s.description}<p class="sub">{s.description}</p>{/if}
      <ul class="list">
        {#each s.variations as v}
          {@const st = starsOf(opening.id, v.id)}
          <li>
            <a href="#/o/{opening.id}/v/{v.id}">
              <span class="title">
                {v.title}
                {#if v.side !== opening.side}<span class="tag">mit {v.side === 'w' ? 'Weiß' : 'Schwarz'}</span>{/if}
                {#if v.draft}<span class="tag">Entwurf</span>{/if}
              </span>
              <span class="stars" aria-label="{st} von 3 Sternen">{st ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span>
              <span class="line">{preview(v)}</span>
              <span class="len">{Math.ceil(v.moves.length / 2)} Züge</span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
{:else}
  <p class="msg">Lädt …</p>
{/if}

<style>
  .crumbs {
    color: var(--mute);
    margin-bottom: 14px;
    font-size: 14px;
  }
  .crumbs a {
    color: var(--acc);
  }
  .hero {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }
  section {
    margin-top: 24px;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 8px 0 0;
    display: grid;
    gap: 8px;
  }
  .list a {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 12px;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--panel);
    color: inherit;
    text-decoration: none;
  }
  .list a:hover,
  .list a:focus-visible {
    border-color: var(--acc);
  }
  .title {
    font-weight: 600;
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .title .tag {
    margin: 0;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
  }
  .line,
  .len {
    color: var(--mute);
    font-size: 14px;
  }
  .line {
    overflow-wrap: anywhere;
  }
</style>

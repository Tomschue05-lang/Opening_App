<script lang="ts">
  // Wo die Partien aus dem Repertoire fallen: ab der Stelle üben oder die Antwort lernen (I6).
  import { customLinesApi, toApiError } from '../lib/api';
  import { de } from '../lib/chess';
  import { forgetOpenings } from '../lib/opening-cache';
  import { canLearn, moveLabel, practiceHref, type Deviation } from '../lib/partien-core';

  let { devs, nameOf }: { devs: Deviation[]; nameOf: (id: string) => string } = $props();

  // „Antwort lernen“: Lücke des Gegners als eigene Übungslinie speichern
  let learn = $state<Record<string, { busy?: boolean; href?: string; error?: string }>>({});
  async function learnAnswer(d: Deviation) {
    learn[d.key] = { busy: true };
    try {
      const r = await customLinesApi.create({ opening: d.opening, variation: d.variation, moves: d.moves!, count: d.count });
      forgetOpenings(); // die neue Linie gehört sofort in Liste und Opening-Seite
      learn[d.key] = { href: `#/o/${r.opening}/v/${r.id}` };
    } catch (err) {
      learn[d.key] = { error: toApiError(err).message || 'Keine Antwort gefunden.' };
    }
  }
</script>

{#if devs.length}
  <ul class="devs">
    {#each devs as d (d.key)}
      <li>
        <span class="mv">{moveLabel(d.ply, de(d.played))}</span>
        <span class="what">statt <b>{moveLabel(d.ply, de(d.expected))}</b> in {nameOf(d.opening)}</span>
        <span class="by" class:me={d.by === 'me'}>{d.by === 'me' ? 'du' : 'Gegner'}</span>
        <span class="cnt">{d.count.toLocaleString('de-DE')}×</span>
        <span class="acts">
          {#if canLearn(d)}
            {@const st = learn[d.key]}
            {#if st?.href}
              <a class="btn sm pri" href={st.href}>Linie üben</a>
            {:else}
              <button
                class="ghost sm"
                disabled={st?.busy}
                onclick={() => learnAnswer(d)}
                title="Antwort suchen und als eigene Übungslinie speichern"
              >
                {st?.busy ? 'Suche …' : 'Antwort lernen'}
              </button>
            {/if}
          {/if}
          <a class="btn sm" href={practiceHref(d)}>Ab hier üben</a>
        </span>
        {#if learn[d.key]?.error}<p class="lerr" role="alert">{learn[d.key].error}</p>{/if}
      </li>
    {/each}
  </ul>
{:else}
  <p class="none">Keine Abweichungen vom Repertoire in diesem Zeitraum.</p>
{/if}

<style>
  .none {
    margin: 0;
    color: var(--mute);
  }
  .devs {
    flex-shrink: 0;
    list-style: none;
    margin: 0;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .devs li {
    display: grid;
    grid-template-columns: 6rem minmax(0, 1fr) 4.5rem 3rem 16.5rem;
    align-items: center;
    gap: var(--s-3);
    padding: var(--s-3) var(--s-4);
    border-bottom: 1px solid var(--line);
  }
  .devs li:last-child {
    border-bottom: 0;
  }
  .mv {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .by {
    color: var(--mute);
  }
  .by.me {
    color: var(--threat);
    font-weight: 600;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    justify-content: flex-end;
  }
  .lerr {
    grid-column: 1 / -1;
    margin: 0;
    color: var(--bad);
    font-size: var(--t-xs);
  }
  .cnt {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 760px) {
    .devs li {
      grid-template-columns: auto 1fr auto;
    }
    .devs .what {
      grid-column: 1 / -1;
      order: 5;
    }
    .devs .acts {
      grid-column: 1 / -1;
      order: 6;
      justify-content: flex-start;
    }
    .devs .lerr {
      order: 7;
    }
  }
</style>

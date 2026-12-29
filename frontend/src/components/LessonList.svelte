<script lang="ts">
  // Links auf der Lernseite: Kapitel und Partie, darunter die Linien des Kapitels, in dem man gerade ist. Danach die seltenen
  // Antworten und die eigenen Linien. Ein Klick beginnt den Eintrag von vorn.
  import { offen, type Eintrag } from '../lib/lessons/lesson-run';
  import type { ExtraLine } from '../lib/lessons/types';

  let {
    alle,
    fertig,
    aktuell,
    onwahl,
    onloesche,
  }: {
    alle: Eintrag[];
    fertig: ReadonlySet<number | string>;
    aktuell: number | string;
    onwahl: (id: number | string) => void;
    onloesche: (x: ExtraLine) => void;
  } = $props();

  const kapitel = $derived(alle.filter((e) => e.art === 'kapitel' || e.art === 'partie'));
  /** Alles außer Kapiteln und Partie, soweit es schon zu sehen ist */
  const linien = $derived(alle.filter((e) => !kapitel.includes(e) && (offen(e, fertig) || e.id === aktuell)));
  const eigen = (e: Eintrag) => !!e.extra?.custom;
  const hier = $derived(alle.find((e) => e.id === aktuell));
  const unter = (k: Eintrag) => (k.id === hier?.zu && !eigen(hier) ? linien.filter((e) => e.zu === k.id && !eigen(e)) : []);
  const gruppen = $derived(
    [
      { name: 'Seltene Antworten', liste: linien.filter((e) => e.zu === null && !eigen(e)) },
      { name: 'Eigene Linien', liste: linien.filter(eigen) },
    ].filter((g) => g.liste.length),
  );
  const spaeter = $derived(linien.some((e) => e.art === 'tief') ? 0 : alle.filter((e) => e.art === 'tief').length);

  let nav: HTMLElement;
  // Auf niedrigen Bildschirmen scrollt die Liste mit; scrollIntoView würde auf dem Handy die ganze Seite bewegen
  $effect(() => {
    void aktuell;
    const li = nav.querySelector<HTMLElement>('[aria-current]')?.parentElement;
    if (li && li.offsetTop + li.offsetHeight > nav.scrollTop + nav.clientHeight)
      nav.scrollTop = li.offsetTop + li.offsetHeight - nav.clientHeight;
    else if (li && li.offsetTop < nav.scrollTop) nav.scrollTop = li.offsetTop;
  });
</script>

{#snippet zeile(e: Eintrag, nr: string)}
  {@const sitzt = fertig.has(e.id)}
  {@const klein = e.extra?.zuege ?? e.teil.name}
  <li class={{ tief: !nr, sitzt, jetzt: e.id === aktuell }}>
    <button class="plain" aria-current={e.id === aktuell ? 'step' : undefined} onclick={() => onwahl(e.id)}>
      <b>
        {#if nr}<span class="nr">{nr}</span>{/if}
        {#if sitzt}<svg viewBox="0 0 16 16" role="img" aria-label="Gelernt"><path d="M3.5 8.5l3 3 6-7" /></svg>{/if}
      </b>
      <span class="text">
        {sitzt && e.art === 'kapitel' ? e.teil.merk : e.teil.titel}
        {#if klein}<small>{klein}</small>{/if}
      </span>
    </button>
    {#if e.extra?.custom}
      <button class="ib sm" onclick={() => onloesche(e.extra!)} aria-label="{e.teil.titel} löschen" title="Löschen">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" /></svg>
      </button>
    {/if}
  </li>
{/snippet}

<nav bind:this={nav} aria-label="Kapitel und Linien">
  <ol class="kapitel">
    {#each kapitel as k (k.id)}
      {@render zeile(k, String(+k.id + 1))}
      {#each unter(k) as e (e.id)}{@render zeile(e, '')}{/each}
    {/each}
  </ol>
  {#if spaeter}<p>Danach: {spaeter} Linien zum Vertiefen</p>{/if}
  {#each gruppen as g (g.name)}
    <details open={!!hier && g.liste.includes(hier)}>
      <summary>{g.name} <small>{g.liste.length}</small></summary>
      <ol>
        {#each g.liste as e (e.id)}{@render zeile(e, '')}{/each}
      </ol>
    </details>
  {/each}
</nav>

<style>
  nav {
    position: relative;
    max-height: 100%;
    overflow-y: auto;
    scrollbar-width: thin;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    border-bottom: 1px solid var(--line);
    color: var(--mute);
  }
  button.plain {
    flex: 1;
    min-width: 0;
    min-height: var(--ctl-l);
    padding: var(--s-2) var(--s-3);
    display: grid;
    grid-template-columns: 1.5rem 1fr;
    align-items: baseline;
    align-content: center;
    font-size: var(--t-m);
    line-height: 1.375rem;
  }
  button.plain:focus-visible {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: calc(-1 * var(--focus-w));
  }
  b {
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .sitzt .nr {
    display: none;
  }
  b svg {
    width: 1rem;
    height: 1rem;
    vertical-align: -0.125rem;
    fill: none;
    stroke: var(--acc);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  small {
    display: block;
    font-size: var(--t-s);
    font-weight: 400;
    line-height: 1.125rem;
    color: var(--mute);
  }
  .sitzt,
  .jetzt {
    color: var(--ink);
  }
  .jetzt {
    background: var(--panel);
    font-weight: 600;
  }
  .tief .plain {
    min-height: var(--ctl-m);
    padding-left: var(--s-6);
    font-size: var(--t-base);
    line-height: 1.25rem;
  }
  p {
    margin: 0;
    padding: var(--s-4) var(--s-3) var(--s-2);
    color: var(--mute);
    font-size: var(--t-base);
  }
  /* Der Winkel steht in der Spalte der Nummern */
  summary {
    display: grid;
    grid-template-columns: 1.5rem auto 1fr;
    align-items: center;
    min-height: var(--ctl-m);
    margin-top: var(--s-2);
    padding: 0 var(--s-3);
    color: var(--mute);
    font-size: var(--t-base);
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary::before {
    content: '';
    width: 0.4375rem;
    height: 0.4375rem;
    border: solid currentColor;
    border-width: 0 0.09375rem 0.09375rem 0;
    rotate: -45deg;
    transition: rotate var(--dur-1) var(--ease-out);
  }
  details[open] > summary::before {
    rotate: 45deg;
    translate: 0 -0.125rem;
  }
  summary small {
    padding-left: var(--s-2);
    font-variant-numeric: tabular-nums;
  }
  summary:focus-visible {
    outline-offset: calc(-1 * var(--focus-w));
  }
  details .tief .plain {
    padding-left: var(--s-3);
  }
  @media (hover: hover) {
    button.plain:hover,
    summary:hover {
      color: var(--ink);
    }
  }
  /* Schmal: Kapitel als Zahlenreihe, nur das laufende mit Text; seine Linien darunter */
  @media (max-width: 1023px) {
    nav {
      max-height: none;
      overflow: visible;
    }
    .kapitel {
      display: flex;
      flex-wrap: wrap;
    }
    .kapitel > li:not(.tief) {
      flex: none;
    }
    .kapitel > li:not(.tief):not(.jetzt) .text {
      position: absolute;
      clip-path: inset(50%);
      width: 1px;
      height: 1px;
      overflow: hidden;
      white-space: nowrap;
    }
    .kapitel > li:not(.tief) .plain {
      grid-template-columns: auto 1fr;
      min-width: var(--ctl-m);
      padding-inline: var(--s-2);
      column-gap: var(--s-2);
    }
    /* Ohne Text braucht auch ein gelerntes Kapitel seine Nummer */
    .sitzt .nr {
      display: inline;
    }
    .kapitel > li:not(.tief) svg {
      width: 0.75rem;
      height: 0.75rem;
      vertical-align: 0;
    }
    .kapitel > li.jetzt:not(.tief) {
      flex: 1 1 8rem;
    }
    .kapitel > .tief {
      order: 1;
      flex: 1 1 100%;
    }
    .tief .plain {
      padding-left: var(--s-3);
    }
  }
</style>

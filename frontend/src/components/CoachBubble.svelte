<script lang="ts" module>
  export type CoachKind = 'good' | 'bad' | 'info' | 'inacc' | 'done';
</script>

<script lang="ts">
  // Sprechblase über dem Brett (wie bei Chessigma), gemeinsam für Training, Analyse und „Gegen Maia“.
  // Feste Höhe, damit das Brett bei wechselnden Texten nie springt; „mehr“ klappt als Overlay auf.
  import type { Snippet } from 'svelte';

  let {
    kind,
    title = '',
    lead = '',
    rest = '',
    live = false,
    extra,
    action,
  }: {
    kind: CoachKind;
    title?: string;
    lead?: string;
    /** Weiterer Text, auf Wunsch über den Pfeil am Satzende aufklappbar */
    rest?: string;
    /** Änderungen ansagen (aria-live) */
    live?: boolean;
    /** Zusätzliche Angaben zwischen Titel und Text (z. B. Sterne, „Noch unsicher“) */
    extra?: Snippet;
    /** Button rechts in der Blase (z. B. „Nochmal versuchen“) */
    action?: Snippet;
  } = $props();

  // Aufgeklappt gilt nur für den Text, zu dem es geöffnet wurde: neuer Text, wieder zu
  let openFor = $state<string | null>(null);
  const more = $derived(openFor !== null && openFor === lead);

  // Symbole als SVG-Pfade (gleiche Formen wie die Symbole auf dem Brett)
  const ICON: Record<CoachKind, string> = {
    good: 'M4.5 8.2l2.3 2.3 4.7-4.9',
    bad: 'M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4',
    info: 'M8 7.4v4M8 4.9v.1',
    inacc: 'M8 4.6v4.2M8 11.2v.1',
    done: 'M8 3.6l1.3 2.8 3 .4-2.2 2.1.6 3L8 10.4l-2.7 1.5.6-3-2.2-2.1 3-.4z',
  };
  // Ungenau zeigt das Ausrufezeichen auf neutraler Fläche
  const tone = $derived(kind === 'inacc' ? 'info' : kind);
</script>

<div class="coach {tone}" class:open={more} aria-live={live ? 'polite' : undefined}>
  <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON[kind]} pathLength="1" /></svg></span>
  <div class="txt">
    <p>
      {#if title}<b>{title}</b>{/if}
      {@render extra?.()}
      {#if lead}<span class="lead">{lead}</span>{/if}
      {#if rest}
        <button
          class="ib more"
          class:open={more}
          aria-expanded={more}
          aria-label={more ? 'Weniger anzeigen' : 'Mehr anzeigen'}
          onclick={() => (openFor = more ? null : lead)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 6.5l3 3 3-3" /></svg>
        </button>
      {/if}
    </p>
    {#if more}<p class="rest" role="note">{rest}</p>{/if}
  </div>
  {#if action}<div class="act">{@render action()}</div>{/if}
</div>

<style>
  .coach {
    position: relative;
    display: flex;
    gap: var(--s-3);
    align-items: center;
    height: var(--coach-h, var(--s-7));
    padding: 0 var(--s-3);
    border-radius: var(--r-m) var(--r-m) 0 0;
    background: var(--panel);
    font-size: var(--t-s);
    line-height: 1.3;
    transition: background-color var(--dur-2) var(--ease-out);
  }
  .txt {
    min-width: 0;
    flex: 1;
  }
  .txt > p:first-child {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--coach-lines, 2);
    line-clamp: var(--coach-lines, 2);
    overflow: hidden;
  }
  .coach.good,
  .coach.done {
    background: color-mix(in srgb, var(--badge-good) 22%, var(--bg));
  }
  .coach.bad {
    background: color-mix(in srgb, var(--badge-bad) 16%, var(--bg));
  }
  .rest {
    position: absolute;
    z-index: 5;
    left: 0;
    right: 0;
    top: 100%;
    max-height: 9rem;
    overflow-y: auto;
    padding: var(--s-2) var(--s-3);
    border-radius: 0 0 var(--r-m) var(--r-m);
    background: var(--surface-2);
    box-shadow: var(--e-2);
    color: var(--ink);
  }
  .ico {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    color: var(--badge-ink);
    background: var(--mute);
  }
  .ico svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: var(--badge-ink);
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* Abschluss: der Stern zeichnet sich ein und füllt sich dann („Checkmark draw“, 10.5) */
  .done .ico svg path {
    fill: var(--badge-ink);
    stroke-width: 1.2;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    fill-opacity: 0;
    animation:
      star-draw var(--dur-4) var(--ease-in-out) var(--dur-2) forwards,
      star-fill var(--dur-2) var(--ease-out) calc(var(--dur-4) + var(--dur-1)) forwards;
  }
  .done .ico {
    animation: ico-pop var(--dur-3) var(--spring) both;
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
    background: var(--badge-good);
  }
  .bad .ico {
    background: var(--badge-bad);
  }
  .txt p {
    margin: 0;
  }
  .txt b,
  .txt .lead {
    margin-right: var(--s-1h);
  }
  .act {
    flex: none;
    margin-left: auto;
  }
  /* „mehr“: Icon-Button der Basis (.ib), klein am Ende des Satzes; der Pfeil dreht sich beim Aufklappen */
  .more {
    --btn-h: var(--s-5);
    display: inline-grid;
    vertical-align: middle;
    color: var(--mute);
  }
  .more:hover {
    color: var(--ink);
  }
  .more svg {
    width: 1rem;
    height: 1rem;
    stroke-width: 1.8;
    transition: transform var(--dur-1) var(--ease-out);
  }
  .more.open svg {
    transform: rotate(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .coach,
    .more svg,
    .done .ico,
    .done .ico svg path {
      transition: none;
      animation: none;
    }
    .done .ico svg path {
      stroke-dashoffset: 0;
      fill-opacity: 1;
    }
  }
</style>

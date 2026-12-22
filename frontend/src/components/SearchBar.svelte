<script lang="ts">
  // „Search expand“: schmale Pille, die sich beim Fokus verbreitert und anhebt. ⌘K / Strg+K oder / springt hinein.
  let {
    value = $bindable(''),
    placeholder = 'Suchen …',
    label = 'Suchen',
    hotkey = true,
  }: {
    value?: string;
    placeholder?: string;
    label?: string;
    /** ⌘K und / springen hierher; aus bei einem zweiten Suchfeld auf der Seite */
    hotkey?: boolean;
  } = $props();

  let input: HTMLInputElement;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);

  function onkeydown(e: KeyboardEvent) {
    if (!hotkey) return;
    const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  }
</script>

<svelte:window {onkeydown} />

<label class="search" class:filled={value}>
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
  <input
    bind:this={input}
    bind:value
    type="search"
    {placeholder}
    aria-label={label}
    autocomplete="off"
    spellcheck="false"
    onkeydown={(e) => {
      if (e.key !== 'Escape') return;
      if (value) value = '';
      else input.blur();
    }}
  />
  {#if value}
    <button
      type="button"
      class="ib sm round clear"
      aria-label="Suche leeren"
      onclick={() => {
        value = '';
        input.focus();
      }}
    >
      ×
    </button>
  {:else if hotkey}
    <kbd aria-hidden="true">{mac ? '⌘K' : 'Strg K'}</kbd>
  {/if}
</label>

<style>
  .search {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    width: min(100%, 17rem);
    height: var(--ctl-m);
    padding: 0 var(--s-2) 0 var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--panel);
    color: var(--mute);
    cursor: text;
    transition:
      width var(--dur-3) var(--ease-out),
      box-shadow var(--dur-2) var(--ease-out),
      border-color var(--dur-1) var(--ease-out),
      background-color var(--dur-1) var(--ease-out);
  }
  .search:focus-within,
  .search.filled {
    width: min(100%, 26rem);
  }
  .search:focus-within {
    background: var(--bg);
    border-color: var(--acc);
    box-shadow: var(--ring-acc);
  }
  svg {
    flex: none;
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }
  input {
    flex: 1;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 var(--t-base) var(--font);
    outline: none;
    height: 100%;
  }
  input::placeholder {
    color: var(--mute);
  }
  input::-webkit-search-cancel-button {
    display: none;
  }
  /* Fokus zeigt der weiche Ring der ganzen Pille (siehe :focus-within), kein eckiger Rahmen im Feld */
  input:focus-visible {
    outline: none;
  }
  kbd {
    font: 600 0.6875rem var(--font);
    color: var(--mute);
    border: 1px solid var(--line);
    border-radius: var(--r-s);
    padding: var(--s-0) var(--s-1h);
    background: var(--bg);
  }
  @media (pointer: coarse) {
    kbd {
      display: none;
    }
  }
  .clear {
    font-size: var(--t-l);
    line-height: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .search {
      transition: none;
    }
  }
</style>

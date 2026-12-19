<script lang="ts">
  // „Search expand“: schmale Pille, die sich beim Fokus verbreitert und anhebt. ⌘K / Strg+K oder / springt hinein.
  let { value = $bindable(''), placeholder = 'Suchen …', label = 'Suchen' }: { value?: string; placeholder?: string; label?: string } = $props();

  let input: HTMLInputElement;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);

  function onkeydown(e: KeyboardEvent) {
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
    onkeydown={(e) => e.key === 'Escape' && (value ? (value = '') : input.blur())}
  />
  {#if value}
    <button type="button" class="clear" aria-label="Suche leeren" onclick={() => { value = ''; input.focus(); }}>×</button>
  {:else}
    <kbd aria-hidden="true">{mac ? '⌘K' : 'Strg K'}</kbd>
  {/if}
</label>

<style>
  .search {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: min(100%, 17rem);
    height: 2.5rem;
    padding: 0 0.5rem 0 0.875rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--panel);
    color: var(--mute);
    cursor: text;
    transition:
      width 0.35s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.25s,
      border-color 0.2s,
      background 0.2s;
  }
  .search:focus-within,
  .search.filled {
    width: min(100%, 26rem);
  }
  .search:focus-within {
    background: var(--bg);
    border-color: var(--acc);
    box-shadow:
      0 0.5rem 1.5rem -0.5rem rgb(0 0 0 / 0.18),
      0 0 0 0.25rem color-mix(in srgb, var(--acc) 22%, transparent);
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
    font: 500 0.9375rem Inter, system-ui, sans-serif;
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
    font: 600 0.6875rem Inter, system-ui, sans-serif;
    color: var(--mute);
    border: 1px solid var(--line);
    border-radius: 0.375rem;
    padding: 0.125rem 0.375rem;
    background: var(--bg);
  }
  .clear {
    min-height: 0;
    width: 1.625rem;
    height: 1.625rem;
    padding: 0;
    justify-content: center;
    border-radius: 999px;
    border: 0;
    background: color-mix(in srgb, var(--ink) 8%, transparent);
    color: var(--ink);
    font-size: 1rem;
    line-height: 1;
    box-shadow: none;
  }
</style>

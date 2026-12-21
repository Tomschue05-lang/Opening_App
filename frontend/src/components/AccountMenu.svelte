<script lang="ts">
  // Konto-Symbol oben rechts: chess.com-Profilbild, dahinter Name speichern und (nur mit Anmeldung) Abmelden.
  import { tick, untrack } from 'svelte';
  import { auth, logout } from '../lib/auth.svelte';
  import { router } from '../lib/router.svelte';
  import { progress, save } from '../lib/progress.svelte';
  import { loadProfile, profile, removeChesscom, saveChesscom } from '../lib/profile.svelte';
  import { runWeakBooking } from '../lib/partien-weak-sync';
  import { importBox } from '../lib/partien-store.svelte';

  let open = $state(false);
  let editing = $state(false);
  let input = $state('');
  let error = $state('');
  let busy = $state(false);
  /** Name, dessen Bild sich nicht laden ließ */
  let broken = $state('');
  let root: HTMLElement | undefined = $state();
  let btn: HTMLButtonElement | undefined = $state();
  let panel: HTMLElement | undefined = $state();

  const name = $derived(profile.chesscom);
  const form = $derived(!name || editing);

  // erst laden, wenn klar ist, wer angemeldet ist
  $effect(() => {
    // beim Abmelden verschwindet das Menü (AppBar), nach der Anmeldung lädt es neu
    if (auth.status === 'local' || auth.status === 'authed') untrack(() => loadProfile());
  });
  // Seitenwechsel schließt das Menü
  $effect(() => {
    if (router.route) open = false;
  });

  /** Nach dem Öffnen und nach jedem Wechsel der Ansicht: aufs Eingabefeld, sonst auf das erste Element. */
  async function focusFirst() {
    await tick();
    (panel?.querySelector<HTMLElement>('input[type="text"]') ?? panel?.querySelector<HTMLElement>('a, input, button'))?.focus();
  }
  function toggle() {
    open = !open;
    if (!open) return;
    editing = false;
    input = '';
    error = '';
    focusFirst();
  }
  function edit(on: boolean) {
    editing = on;
    input = on ? (name ?? '') : '';
    error = '';
    focusFirst();
  }

  async function submit(e: Event) {
    e.preventDefault();
    if (busy || !input.trim()) return;
    busy = true;
    error = '';
    try {
      await saveChesscom(input);
      editing = false;
      if (open) focusFirst();
    } catch (err) {
      error = err instanceof Error ? err.message : 'Das hat nicht geklappt.';
    } finally {
      busy = false;
    }
  }
  async function remove() {
    busy = true;
    error = '';
    try {
      await removeChesscom();
        input = '';
      if (open) focusFirst();
    } catch (err) {
      error = err instanceof Error ? err.message : 'Das hat nicht geklappt.';
    } finally {
      busy = false;
    }
  }
  /** Lichess, PGN-Datei und chess.com: der Kasten dazu steht auf Insights. */
  function load() {
    importBox.open = true;
    open = false;
    location.hash = '#/insights';
  }
  function weakChanged() {
    save();
    if (progress.settings.partienWeak && name) runWeakBooking(name).catch(() => {});
  }

  function onKey(e: KeyboardEvent) {
    if (!open || e.key !== 'Escape') return;
    e.stopPropagation();
    open = false;
    btn?.focus();
  }
  function onPointer(e: PointerEvent) {
    if (open && !root?.contains(e.target as Node)) open = false;
  }
  function onFocusOut(e: FocusEvent) {
    if (open && e.relatedTarget && !root?.contains(e.relatedTarget as Node)) open = false;
  }
</script>

<svelte:window onkeydown={onKey} onpointerdown={onPointer} />

{#snippet face(n: string, large: boolean)}
  {#if broken === n}
    <span class="face ini" class:large aria-hidden="true">{n[0].toUpperCase()}</span>
  {:else}
    <img class="face" class:large src="/api/chesscom/{encodeURIComponent(n)}/avatar" alt="" onerror={() => (broken = n)} />
  {/if}
{/snippet}

<div class="acct" bind:this={root} onfocusout={onFocusOut}>
  <button
    bind:this={btn}
    class="ib sm konto"
    aria-label="Konto"
    title={name ?? auth.user?.email ?? 'Konto'}
    aria-expanded={open}
    aria-controls="acct-menu"
    onclick={toggle}
  >
    {#if name}
      {@render face(name, false)}
    {:else}
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="5.25" r="2.75" /><path d="M2.75 13.75c.5-2.7 2.6-4.25 5.25-4.25s4.75 1.55 5.25 4.25" />
      </svg>
    {/if}
  </button>

  {#if open}
    <div id="acct-menu" class="acct-panel" role="group" aria-label="Konto" bind:this={panel}>
      {#if form}
        <form onsubmit={submit}>
          <label for="acct-name">chess.com-Name</label>
          <input
            id="acct-name"
            type="text"
            placeholder="Benutzername"
            bind:value={input}
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            aria-invalid={!!error}
            aria-describedby="acct-hint"
          />
          <div class="actions">
            <button class="pri sm" disabled={busy || !input.trim()}>{busy ? 'Prüfe …' : 'Speichern'}</button>
            {#if editing}<button type="button" class="ghost sm" onclick={() => edit(false)}>Abbrechen</button>{/if}
          </div>
          <p id="acct-hint" class="hint">Nur der Name, kein Passwort.</p>
        </form>
      {:else if name}
        <div class="who">
          {@render face(name, true)}
          <div>
            <b>{name}</b>
            <a href="https://www.chess.com/member/{encodeURIComponent(name)}" target="_blank" rel="noopener noreferrer">
              Profil bei chess.com
            </a>
          </div>
        </div>
        <div class="block">
          <label class="sw">
            <input type="checkbox" bind:checked={progress.settings.partienWeak} onchange={weakChanged} />Fehler aus meinen Partien üben
          </label>
          <div class="actions">
            <button class="sm" onclick={() => edit(true)}>Ändern</button>
            <button class="ghost sm" disabled={busy} onclick={remove}>Entfernen</button>
          </div>
        </div>
      {/if}
      {#if error}<p class="err" role="alert">{error}</p>{/if}

      <div class="block">
        <button class="ghost sm" onclick={load}>Partien laden (Lichess, PGN)</button>
      </div>

      {#if auth.status === 'authed'}
        <div class="block session">
          {#if auth.user?.email}<p class="mail">{auth.user.email}</p>{/if}
          <button class="ghost sm" onclick={() => logout()}>Abmelden</button>
          <button class="ghost sm" onclick={() => logout(true)}>Überall abmelden</button>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .acct {
    position: relative;
  }
  .konto svg {
    width: 1.25rem;
    height: 1.25rem;
    stroke-width: 1.5;
  }
  .face {
    display: block;
    flex: none;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    border: 1px solid var(--line);
    object-fit: cover;
  }
  .face.large {
    width: 2.5rem;
    height: 2.5rem;
  }
  .ini {
    display: grid;
    place-items: center;
    background: var(--accbg);
    color: var(--acc);
    font: 700 var(--t-s) / 1 var(--font);
  }
  .ini.large {
    font-size: var(--t-l);
  }
  .acct-panel {
    position: absolute;
    z-index: 30;
    top: calc(100% + 0.25rem);
    right: 0;
    width: min(18rem, 100vw - 2rem);
    padding: var(--s-3);
    border-radius: var(--r-l);
    background: var(--bg);
    border: 1px solid var(--line);
    box-shadow: var(--e-2);
    animation: pop var(--dur-1) var(--ease-out) both;
  }
  @keyframes pop {
    from {
      opacity: 0;
      translate: 0 -0.25rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .acct-panel {
      animation: none;
    }
  }
  form {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }
  form label {
    font: 600 var(--t-s) var(--font);
  }
  input[type='text'] {
    width: 100%;
    height: var(--ctl-s);
    padding: 0 var(--s-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--bg);
    color: var(--ink);
    font: 500 var(--t-base) var(--font);
  }
  .actions {
    display: flex;
    gap: var(--s-2);
  }
  .hint,
  .err,
  .mail {
    margin: 0;
    font-size: var(--t-xs);
    color: var(--mute);
  }
  .err {
    color: var(--bad);
    margin-top: var(--s-2);
  }
  .who {
    display: flex;
    align-items: center;
    gap: var(--s-3);
  }
  .who b {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  a {
    color: var(--acc);
    font-size: var(--t-s);
    text-underline-offset: 0.15em;
    border-radius: var(--r-xs);
  }
  .block {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    margin-top: var(--s-3);
    padding-top: var(--s-3);
    border-top: 1px solid var(--line);
  }
  .session {
    align-items: stretch;
    gap: var(--s-0);
  }
  .session button {
    justify-content: flex-start;
  }
  .mail {
    padding: 0 var(--s-3) var(--s-1);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>

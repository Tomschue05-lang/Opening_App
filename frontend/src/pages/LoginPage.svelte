<script lang="ts">
  // Anmelden (M2, Entwurf A „Ruhig und vertraut“): schlanke Karte mit E-Mail und Passwort. Nur im Server-Modus;
  // nach der Anmeldung leitet App.svelte zurück zur vorherigen Seite. Passkey (M4) und „Passwort vergessen“ (M5) folgen.
  import PillTabs from '../components/PillTabs.svelte';
  import { ApiError } from '../lib/api';
  import { auth, login } from '../lib/auth.svelte';

  const MIN = 12;
  let mode = $state<'login' | 'reg'>('login');
  let email = $state('');
  let password = $state('');
  let remember = $state(true);
  let show = $state(false);
  let busy = $state(false);
  let error = $state('');
  let emailInput: HTMLInputElement;

  const reg = $derived(mode === 'reg' && auth.registration);
  const pwDescribedBy = $derived.by(() => {
    if (reg) return 'login-pw-hint';
    return error ? 'login-err' : undefined;
  });
  const label = $derived.by(() => {
    if (busy) return reg ? 'Konto wird erstellt …' : 'Anmelden …';
    return reg ? 'Konto erstellen' : 'Anmelden';
  });

  $effect(() => emailInput?.focus());

  function message(e: unknown): string {
    if (!(e instanceof ApiError)) return 'Keine Verbindung. Bitte erneut versuchen.';
    if (e.status === 401) return 'E-Mail oder Passwort stimmt nicht.';
    if (e.status === 422 && reg && password.length < MIN) return `Das Passwort braucht mindestens ${MIN} Zeichen.`;
    return e.message || 'Das hat nicht geklappt. Bitte erneut versuchen.';
  }

  async function submit(ev: SubmitEvent) {
    ev.preventDefault();
    if (busy) return;
    error = '';
    if (!email.trim() || !password) {
      error = 'Bitte E-Mail und Passwort eingeben.';
      return;
    }
    busy = true;
    try {
      await login(email.trim(), password, remember, reg);
      password = '';
    } catch (e) {
      error = message(e);
    } finally {
      busy = false;
    }
  }
</script>

<div class="stage">
  <section class="card" aria-labelledby="login-h">
    <h1 id="login-h">{reg ? 'Konto erstellen' : 'Anmelden'}</h1>
    {#if auth.registration}
      <div class="modes">
        <PillTabs
          full
          label="Anmelden oder registrieren"
          bind:value={mode}
          options={[
            { value: 'login', label: 'Anmelden' },
            { value: 'reg', label: 'Registrieren' },
          ]}
        />
      </div>
    {/if}
    <div aria-live="polite" aria-atomic="true">
      {#if error}<p class="fb bad" id="login-err" role="alert">{error}</p>{/if}
    </div>
    <form onsubmit={submit} novalidate>
      <div class="field">
        <label for="login-email">E-Mail</label>
        <input
          bind:this={emailInput}
          bind:value={email}
          class="input"
          id="login-email"
          name="email"
          type="email"
          inputmode="email"
          autocomplete={reg ? 'email' : 'username'}
          placeholder="name@beispiel.de"
          required
          disabled={busy}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'login-err' : undefined}
        />
      </div>
      <div class="field">
        <label for="login-pw">Passwort</label>
        <div class="pw">
          <input
            bind:value={password}
            class="input"
            id="login-pw"
            name="password"
            type={show ? 'text' : 'password'}
            autocomplete={reg ? 'new-password' : 'current-password'}
            required
            minlength={reg ? MIN : undefined}
            disabled={busy}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={pwDescribedBy}
          />
          <button type="button" class="ghost sm show" aria-pressed={show} onclick={() => (show = !show)}>
            {show ? 'Verbergen' : 'Anzeigen'}
          </button>
        </div>
        {#if reg}<p class="hint" id="login-pw-hint">Mindestens {MIN} Zeichen.</p>{/if}
      </div>
      <label class="sw"><input type="checkbox" bind:checked={remember} disabled={busy} /> Angemeldet bleiben</label>
      <button class="pri lg full" type="submit" disabled={busy} aria-busy={busy}>
        {label}
      </button>
    </form>
  </section>
</div>

<style>
  .stage {
    display: flex;
    justify-content: center;
    padding: clamp(1rem, 6vh, 4rem) 0 var(--s-6);
  }
  .card {
    width: 100%;
    max-width: 26rem;
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    padding: var(--s-6);
  }
  h1 {
    font-size: var(--t-2xl);
    line-height: 1.15;
    margin: 0 0 var(--s-5);
  }
  .modes {
    margin: calc(var(--s-2) * -1) 0 var(--s-5);
  }
  .fb {
    margin: 0 0 var(--s-4);
    font-size: var(--t-s);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--s-1);
    margin-bottom: var(--s-4);
  }
  .field label {
    font: 600 var(--t-s) var(--font);
  }
  .hint {
    color: var(--mute);
    font-size: var(--t-xs);
    margin: 0;
  }
  .input {
    width: 100%;
    min-height: var(--ctl-m);
    padding: 0 var(--s-3);
    border: 1px solid var(--line);
    border-radius: var(--r-m);
    background: var(--bg);
    color: var(--ink);
    font: 400 var(--t-m) var(--font);
    transition:
      border-color var(--dur-2) var(--ease-out),
      box-shadow var(--dur-2) var(--ease-out);
  }
  .input::placeholder {
    color: var(--mute);
  }
  .input:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--ink) 28%, var(--line));
  }
  .input:focus {
    outline: none;
    border-color: var(--acc);
    box-shadow: var(--ring-acc-sm);
  }
  .input[aria-invalid='true'] {
    border-color: var(--bad);
  }
  .input:disabled {
    opacity: 0.55;
  }
  .pw {
    position: relative;
  }
  .pw .input {
    padding-right: 6rem;
  }
  .show {
    position: absolute;
    right: var(--s-1);
    top: 50%;
    translate: 0 -50%;
    color: var(--mute);
  }
  .show:hover:not(:disabled) {
    color: var(--ink);
  }
  .sw {
    margin: 0 0 var(--s-4);
  }
  .full {
    width: 100%;
  }
  @media (max-width: 599px) {
    .card {
      padding: var(--s-5);
    }
  }
</style>

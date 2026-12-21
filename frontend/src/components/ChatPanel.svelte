<script lang="ts">
  // KI-Chat zur Stellung auf dem Brett (Tab „KI-Chat“ der rechten Karte, Task F1).
  // Lokal mit Qwen (Ollama) oder mit Claude (API). Stockfish rechnet beim Absenden, das Modell erklärt.
  import { onDestroy, tick, untrack } from 'svelte';
  import { chatApi, type ChatProvider, type ChatStatus } from '../lib/api';
  import type { Analysis } from '../lib/engine';
  import {
    engineFacts,
    loadStatus,
    pickProvider,
    providerLabel,
    renderAnswer,
    saveProvider,
    savedProvider,
    spoilerFree,
    SUGGESTIONS,
    warmLocal,
    type ChatContext,
    type ChatMsg,
  } from '../lib/chat';

  interface Props {
    /** Stellung auf dem Brett und Lernsituation (ohne Stockfish) */
    ctx: ChatContext;
    /** Tab sichtbar: erst dann wird der Status geprüft */
    active: boolean;
    /** Analysemodus: die dort laufende Stockfish-Suche, damit sie nicht abgebrochen wird */
    reuse?: () => Analysis | null;
  }
  let { ctx, active, reuse }: Props = $props();

  let status = $state<ChatStatus | null>(null);
  let failed = $state(false);
  let checking = $state(false);
  let provider = $state<ChatProvider | null>(null);
  let msgs = $state<ChatMsg[]>([]);
  let input = $state('');
  let busy = $state<'' | 'engine' | 'llm'>('');
  let ctrl: AbortController | null = null;
  let log: HTMLElement | undefined = $state();

  const PROVIDERS: ChatProvider[] = ['ollama', 'claude'];
  const any = $derived(!!status && PROVIDERS.some((p) => status!.providers[p]?.available));
  const missing = $derived(status ? PROVIDERS.filter((p) => !status!.providers[p]?.available) : []);
  const hide = $derived(spoilerFree(ctx));

  async function check(force = false) {
    checking = true;
    failed = false;
    try {
      status = await loadStatus(force);
      provider = pickProvider(status, provider ?? savedProvider());
    } catch {
      failed = true;
    } finally {
      checking = false;
    }
  }

  $effect(() => {
    if (active && !status && !checking && !failed) untrack(() => check());
  });
  $effect(() => {
    if (active && provider === 'ollama') warmLocal();
  });

  onDestroy(() => ctrl?.abort());

  const nearBottom = () => !log || log.scrollHeight - log.scrollTop - log.clientHeight < 48;
  async function scrollDown(force = false) {
    const stick = force || nearBottom();
    await tick();
    if (stick && log) log.scrollTop = log.scrollHeight;
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy || !provider) return;
    const c = { ...ctx };
    const p = provider;
    const history = msgs.filter((m) => m.content.trim()).map((m) => ({ role: m.role, content: m.content, label: m.label }));
    msgs.push({ role: 'user', content: q, label: c.label });
    msgs.push({ role: 'assistant', content: '', provider: p });
    const a = msgs[msgs.length - 1];
    input = '';
    scrollDown(true);
    ctrl = new AbortController();
    const signal = ctrl.signal;
    busy = 'engine';
    try {
      // Im Training (Linie läuft) keine Züge für den Lernenden: nur Bewertung, Drohung nur vom Gegner
      const learnerToMove = c.fen.split(' ')[1] === c.side;
      const engine = await engineFacts(c.fen, { moves: !spoilerFree(c), threat: !spoilerFree(c) || learnerToMove, reuse, signal });
      if (signal.aborted) throw new DOMException('abgebrochen', 'AbortError');
      busy = 'llm';
      await chatApi.ask(
        { messages: [...history, { role: 'user', content: q, label: c.label }], context: { ...c, engine }, provider: p },
        signal,
        (e) => {
          if (e.delta) {
            const stick = nearBottom();
            a.content += e.delta;
            if (stick) scrollDown(true);
          }
          if (e.error) a.error = e.error;
        },
      );
    } catch (e) {
      if ((e as Error).name === 'AbortError') a.stopped = true;
      else a.error = `Die KI hat nicht geantwortet: ${(e as Error).message}`;
    } finally {
      busy = '';
      ctrl = null;
      scrollDown();
    }
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      send(input);
    }
  }

  function choose(p: ChatProvider) {
    provider = p;
    saveProvider(p);
  }

  const pending = (m: ChatMsg) => !m.content && !m.error && !m.stopped;
</script>

<div class="chat">
  {#if any && status && provider}
    <div class="head">
      <label class="pick">
        <span class="vh">Modell</span>
        <select value={provider} onchange={(e) => choose(e.currentTarget.value as ChatProvider)} disabled={!!busy}>
          {#each PROVIDERS as p (p)}
            <option value={p} disabled={!status.providers[p]?.available}>
              {providerLabel(p, status.providers[p]?.model ?? '')}{status.providers[p]?.available ? '' : ' (nicht eingerichtet)'}
            </option>
          {/each}
        </select>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5" /></svg>
      </label>
    </div>
  {/if}

  <div class="log" bind:this={log} role="log" aria-label="Verlauf des KI-Chats" aria-busy={!!busy}>
    {#if failed}
      <div class="calm">
        <p>Der Status der KI ließ sich nicht abfragen. Läuft das Backend?</p>
        <button onclick={() => check(true)}>Erneut prüfen</button>
      </div>
    {:else if !status}
      <p class="note">Prüfe, ob die KI bereit ist …</p>
    {:else if !any}
      <div class="calm">
        <p class="lead">Der KI-Chat braucht ein Sprachmodell.</p>
        {#each PROVIDERS as p (p)}
          {@const s = status.providers[p]}
          <div class="setup">
            <p><b>{providerLabel(p, s.model)}</b><br /><span class="mute">{s.reason}</span></p>
            {#if s.install.length}
              <ul class="cmds">
                {#each s.install as c (c)}<li>
                    {#if c.startsWith('oder ')}<span class="mute">oder</span> <code>{c.slice(5)}</code>{:else}<code>{c}</code>{/if}
                  </li>{/each}
              </ul>
            {/if}
          </div>
        {/each}
        <button onclick={() => check(true)} disabled={checking}>{checking ? 'Prüfe …' : 'Erneut prüfen'}</button>
      </div>
    {:else if !msgs.length}
      <div class="empty">
        <p class="lead">Frag zur Stellung auf dem Brett.</p>
        <p class="note">Stockfish rechnet, die KI erklärt.{hide ? ' Solange du die Linie spielst, verrät sie deine Züge nicht.' : ''}</p>
        <div class="sugg">
          {#each SUGGESTIONS as s (s)}<button class="sm" onclick={() => send(s)}>{s}</button>{/each}
        </div>
        {#each missing as p (p)}
          {@const s = status.providers[p]}
          <p class="note small">
            {providerLabel(p, s.model)}: {s.reason}
            {#each s.install as c, i (i)}{i ? ' ' : ''}{#if c.startsWith('oder ')}oder <code>{c.slice(5)}</code>{:else}<code>
                  {c}
                </code>{/if}{/each}
          </p>
        {/each}
      </div>
    {:else}
      {#each msgs as m, mi (mi)}
        {#if m.role === 'user'}
          <div class="q">
            <span class="pos">{m.label}</span>
            <p>{m.content}</p>
          </div>
        {:else}
          <div class="a">
            <!-- renderAnswer maskiert alles HTML (chat.test.ts prüft das), nur eigene Tags bleiben -->
            <!-- eslint-disable-next-line svelte/no-at-html-tags -->
            {#if m.content}<div class="md">{@html renderAnswer(m.content)}</div>{/if}
            {#if pending(m)}
              <p class="note wait">
                <span class="dot" aria-hidden="true"></span>{busy === 'engine' ? 'Stockfish rechnet …' : 'Die KI schreibt …'}
              </p>
            {/if}
            {#if m.stopped}<p class="note">Abgebrochen.</p>{/if}
            {#if m.error}<p class="note">{m.error}</p>{/if}
          </div>
        {/if}
      {/each}
    {/if}
  </div>

  {#if any && provider}
    <form
      class="ask"
      onsubmit={(e) => {
        e.preventDefault();
        send(input);
      }}
    >
      <p class="pos">{ctx.label}</p>
      <div class="row">
        <textarea bind:value={input} rows="1" placeholder="Deine Frage …" aria-label="Frage an die KI" {onkeydown}></textarea>
        {#if busy}
          <button type="button" class="stop" onclick={() => ctrl?.abort()}>Stopp</button>
        {:else}
          <button type="submit" class="pri" disabled={!input.trim()}>Senden</button>
        {/if}
      </div>
    </form>
  {/if}
</div>

<style>
  .chat {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  .head {
    padding: var(--s-2h) var(--s-3) 0;
  }
  .pick {
    position: relative;
    display: inline-flex;
    align-items: center;
  }
  .pick select {
    appearance: none;
    font: 600 var(--t-xs) var(--font);
    color: var(--ink);
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    padding: 0.3125rem 1.875rem 0.3125rem var(--s-3);
    cursor: pointer;
    transition: border-color var(--dur-2) var(--ease-out);
  }
  .pick select:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--ink) 28%, var(--line));
  }
  .pick svg {
    position: absolute;
    right: 0.625rem;
    width: 0.875rem;
    height: 0.875rem;
    fill: none;
    stroke: var(--mute);
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }
  .vh {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: var(--s-3) var(--s-4);
    font-size: var(--t-base);
    line-height: 1.5;
    overscroll-behavior: contain;
  }
  .lead {
    margin: 0 0 var(--s-1);
    font-weight: 600;
  }
  .note {
    margin: var(--s-1) 0 0;
    color: var(--mute);
    font-size: var(--t-s);
  }
  .note.small {
    font-size: var(--t-xs);
    margin-top: var(--s-3h);
  }
  .mute {
    color: var(--mute);
  }
  .sugg {
    display: grid;
    gap: var(--s-2);
    margin-top: var(--s-4);
  }
  .sugg button {
    justify-content: flex-start;
    text-align: left;
  }
  .calm p {
    margin: 0 0 var(--s-2);
  }
  .setup {
    margin: var(--s-3) 0;
    font-size: var(--t-s);
  }
  .cmds {
    list-style: none;
    margin: var(--s-1h) 0 0;
    padding: 0;
    display: grid;
    gap: var(--s-1);
  }
  code {
    font: 500 var(--t-xs) var(--font-mono);
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: var(--r-s);
    padding: 0.0625rem var(--s-1h);
    user-select: all;
  }
  /* Frage: rechts, schlicht abgesetzt */
  .q {
    display: grid;
    justify-items: end;
    margin: var(--s-1) 0 var(--s-3h);
  }
  .q p {
    margin: 0;
    max-width: 88%;
    padding: var(--s-2) var(--s-3);
    border-radius: var(--r-l) var(--r-l) var(--r-xs) var(--r-l);
    background: var(--bg);
    border: 1px solid var(--line);
    white-space: pre-wrap;
  }
  .pos {
    display: block;
    color: var(--mute);
    font-size: var(--t-xs);
    margin-bottom: var(--s-1);
  }
  /* Antwort: ohne Kasten, volle Breite, gut lesbar */
  .a {
    margin: 0 0 1.125rem;
  }
  .md :global(p) {
    margin: 0 0 var(--s-2h);
  }
  .md :global(ul) {
    margin: 0 0 var(--s-2h);
    padding-left: 1.125rem;
  }
  .md :global(li) {
    margin: 0.1875rem 0;
  }
  .md :global(h3) {
    font: 600 var(--t-base) var(--font);
    margin: var(--s-3h) 0 var(--s-1h);
  }
  .md :global(h3:first-child) {
    margin-top: 0;
  }
  .md :global(strong) {
    font-weight: 650;
  }
  .md :global(.key) {
    padding-left: var(--s-2h);
    border-left: 0.125rem solid var(--acc);
  }
  .wait {
    display: flex;
    align-items: center;
    gap: var(--s-2);
  }
  .dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: var(--acc);
    animation: pulse 1.1s var(--ease-in-out) infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.25;
      scale: 0.7;
    }
  }
  .ask {
    padding: var(--s-2) var(--s-3) var(--s-3);
    border-top: 1px solid var(--line);
  }
  .ask .pos {
    margin: 0 0 var(--s-1h) var(--s-1);
  }
  .row {
    display: flex;
    gap: var(--s-2);
    align-items: flex-end;
  }
  textarea {
    flex: 1;
    resize: none;
    field-sizing: content;
    min-height: var(--ctl-m);
    max-height: 9rem;
    padding: var(--s-2h) var(--s-3h);
    font: var(--t-base)/1.4 var(--font);
    color: var(--ink);
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    transition:
      border-color var(--dur-2) var(--ease-out),
      box-shadow var(--dur-2) var(--ease-out);
  }
  textarea::placeholder {
    color: var(--mute);
  }
  textarea:focus {
    outline: none;
    border-color: var(--acc);
    box-shadow: var(--ring-acc-sm), var(--e-1);
  }
  .row button {
    flex: none;
  }
  @media (max-width: 1100px) {
    .log {
      max-height: 45vh;
      min-height: 12rem;
    }
  }
</style>

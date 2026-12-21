<script lang="ts">
  import { api, type About } from '../lib/api';
  import { PARTS, PIECES, shortCommit } from '../lib/licenses';

  let about = $state<About | null>(null);
  let failed = $state(false);
  api
    .about()
    .then((a) => (about = a))
    .catch(() => (failed = true));
  const repo = $derived(about?.repo_url ?? 'https://github.com/Tomschue05-lang/Opening_App');
</script>

<article class="lic">
  <h1>Lizenzen</h1>

  <section>
    <h2>Dieser Trainer</h2>
    <p>
      Der Opening-Trainer steht unter der <a href="{repo}/blob/main/LICENSE" target="_blank" rel="noopener">GPLv3</a>. Den Quellcode dieser
      Version gibt es hier:
      {#if about?.commit}
        <a href={about.source_url} target="_blank" rel="noopener">Commit <code>{shortCommit(about.commit)}</code></a>{#if about.version},
          Version {about.version}{/if}.
      {:else if about}
        <a href={about.source_url} target="_blank" rel="noopener">{repo.replace('https://', '')}</a> (der genaue Commit ist hier nicht bekannt).
      {:else if failed}
        <a href={repo} target="_blank" rel="noopener">{repo.replace('https://', '')}</a> (die Version konnte nicht geladen werden).
      {:else}
        …
      {/if}
    </p>
  </section>

  <section>
    <h2>Figuren</h2>
    <p>
      <a href={PIECES.href} target="_blank" rel="noopener">{PIECES.name}</a>, {PIECES.license}: nur nicht kommerziell, Share-Alike. Die App
      darf damit nicht kommerziell vertrieben werden, sonst müssen die Figuren ersetzt werden.
    </p>
  </section>

  <section>
    <h2>Sounds</h2>
    <p>Die Zug-Sounds stammen von chess.com. Ihre Lizenz ist ungeklärt.</p>
  </section>

  <section>
    <h2>Weitere Bestandteile</h2>
    <ul class="parts">
      {#each PARTS as p (p.name)}
        <li>
          <a href={p.href} target="_blank" rel="noopener">{p.name}</a>
          <span class="use">{p.use}</span>
          <span class="lic-id">{p.license}</span>
        </li>
      {/each}
    </ul>
    <p class="note">
      Maßgeblich sind die Lockfiles im Quellcode; vollständige Liste in <a
        href="{repo}/blob/main/THIRD_PARTY.md"
        target="_blank"
        rel="noopener"
      >
        THIRD_PARTY.md
      </a>.
    </p>
  </section>
</article>

<style>
  .lic {
    max-width: 44rem;
    margin: 0 auto;
    padding: var(--s-5) var(--s-4) var(--s-6);
  }
  h1 {
    margin: 0 0 var(--s-4);
  }
  section {
    margin-top: var(--s-5);
  }
  h2 {
    margin: 0 0 var(--s-2);
  }
  p {
    margin: 0;
    line-height: 1.5;
  }
  a {
    color: var(--acc);
    text-underline-offset: 0.15em;
  }
  a:focus-visible {
    outline: 0.125rem solid var(--acc);
    outline-offset: 0.125rem;
    border-radius: var(--r-xs);
  }
  code {
    font-size: var(--t-s);
  }
  .parts {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .parts li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0 var(--s-3);
    padding: var(--s-2) 0;
    border-top: 1px solid var(--line);
  }
  .use {
    grid-column: 1;
    color: var(--mute);
    font-size: var(--t-s);
  }
  .lic-id {
    grid-column: 2;
    grid-row: 1 / span 2;
    align-self: center;
    font-size: var(--t-s);
    text-align: right;
  }
  .note {
    margin-top: var(--s-3);
    color: var(--mute);
    font-size: var(--t-s);
  }
</style>

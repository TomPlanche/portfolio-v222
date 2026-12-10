<script lang="ts">
  import { SOCIALS } from '$lib/socials';

  // `lastCommit` comes from the layout's `load`: the home page has no footer to show it.
  let { data } = $props();

  // Calculate years since 6 March 2002
  const age = Math.floor(
    (Date.now() - new Date(2002, 2, 6).getTime()) / (1000 * 60 * 60 * 24 * 365.25)
  );
</script>

<!-- A single screen: the sky, and a short note anchored to the bottom left. -->
<section id="about">
  <!-- The logo is a white drawing: a CSS mask paints it in the text color. -->
  <a
    class="logo"
    href="https://www.instagram.com/heliotropegingembre/"
    target="_blank"
    rel="noopener noreferrer"
    title="Made by Nora Gabillé"
  >
    <span class="logo-image" role="img" aria-label="Logo made by Nora Gabillé"></span>
    <span class="credit">by Nora Gabillé</span>
  </a>

  <div class="note">
    <h1>Hi, I'm Tom.</h1>

    <p>
      {age} years old French software engineer and CS student at
      <a href="https://www.cnam.fr/" target="_blank" rel="noopener noreferrer">CNAM</a>, in Paris.
    </p>
    <p>
      Currently @
      <a href="https://affluences.com" target="_blank" rel="noopener noreferrer">Affluences</a>,
      before that
      <a href="https://www.crealo.app/" target="_blank" rel="noopener noreferrer">Créalo</a>.
    </p>
    <p>
      <a
        href="https://github.com/TomPlanche?tab=repositories&q&type&language=rust&sort"
        target="_blank"
        rel="noopener noreferrer">Rust enthusiast</a
      >,
      <a href="https://atproto.com/" target="_blank" rel="noopener noreferrer">AT Protocol</a>
      enjoyer, self-hosting things, including this website,
      <a href="https://git.tomplanche.com/" target="_blank" rel="noopener noreferrer"
        >my own Git forge</a
      > and more on my Lenovo Thincenter 50q.
    </p>

    <p class="socials">
      {#each SOCIALS as { href, title }, i (href)}
        {#if i > 0}<span class="sep">/</span>{/if}
        <a {href} target="_blank" rel="noopener noreferrer">{title}</a>
      {/each}
    </p>

    {#if data.lastCommit}
      <a
        class="commit"
        href={data.lastCommit.url}
        target="_blank"
        rel="noopener noreferrer"
        title="Last commit of this website"
      >
        <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <line x1="0" y1="8" x2="4" y2="8" stroke="currentColor" stroke-width="1.5" />
          <circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5" />
          <line x1="12" y1="8" x2="16" y2="8" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <span class="sha">{data.lastCommit.sha}</span>
      </a>
    {/if}
  </div>
</section>

<style lang="scss">
  @use '$lib/styles/frosted';

  #about {
    @include frosted.frosted;

    // Pushed to the bottom of the screen by the layout's home `main`.
    margin-top: auto;
    align-self: flex-start;
    max-width: min(50rem, 50vw);

    display: flex;
    flex-direction: column;
    gap: 2rem;

    padding: 1.5rem 2rem;

    font-family: 'Supply Mono', monospace;
    font-size: 1rem;

    // The site centres every element (`* { text-align: center }` in the reset).
    &,
    :global(*) {
      text-align: left;
    }
  }

  .logo {
    align-self: flex-start;

    display: flex;
    align-items: flex-end;
    gap: 0.75rem;

    text-decoration: none;

    .logo-image {
      display: block;
      height: 4rem;
      // Ratio of the SVG viewBox (1911 x 1956).
      aspect-ratio: 1911 / 1956;

      background-color: currentColor;
      mask: url('/logo.svg') center / contain no-repeat;
    }

    .credit {
      font-size: 0.75rem;
      opacity: 0.4;
      transition: opacity 0.15s ease;
    }

    &:hover .credit,
    &:focus-visible .credit {
      opacity: 1;
    }
  }

  .note {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    line-height: 1.6;
    text-wrap: pretty;
  }

  h1 {
    font-family: inherit;
    font-size: inherit;
    font-weight: 600;
  }

  a {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
    text-decoration-thickness: 1px;
    text-underline-offset: 5px;
    transition: text-decoration-color 0.15s ease;

    &:hover,
    &:focus-visible {
      text-decoration-color: currentColor;
    }
  }

  .socials {
    margin-top: 0.75rem;

    // Flex drops the markup's whitespace, so each `/` gets the same gap on both sides.
    display: flex;
    flex-wrap: wrap;
    gap: 0 0.6em;

    a {
      opacity: 0.6;
      transition: opacity 0.15s ease;

      &:hover,
      &:focus-visible {
        opacity: 1;
      }
    }

    .sep {
      opacity: 0.4;
    }
  }

  .commit {
    align-self: flex-start;

    display: flex;
    align-items: center;
    gap: 0.5em;

    font-size: 0.75rem;
    text-decoration: none;
    opacity: 0.4;
    transition: opacity 0.15s ease;

    &:hover,
    &:focus-visible {
      opacity: 1;
    }

    svg {
      width: 1em;
      height: 1em;
      flex-shrink: 0;
    }

    .sha {
      font-family: 'monocraft', monospace;
    }
  }

  // On a phone, `50vw` leaves about 12 characters a line: the note takes the full width instead.
  @media (max-width: 767px) {
    #about {
      align-self: stretch;
      max-width: none;
      gap: 1.5rem;

      padding: 1.25rem;
      font-size: 0.9rem;
    }

    .logo .logo-image {
      height: 3rem;
    }
  }
</style>

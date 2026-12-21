<script lang="ts">
  // Imports
  import NowPlaying from '$lib/components/NowPlaying.svelte';

  // Variables

  // Functions
</script>

<section id="now" class="section">
  <h2>What I'm up to.</h2>

  <p class="section__intro">
    A snapshot of what has my attention at the moment, in the spirit of
    <a href="https://nownownow.com/about" target="_blank" rel="noopener noreferrer">nownownow</a>.
  </p>

  <article class="featured">
    <p class="featured__label">Main focus</p>

    <h3>Changing the engines in mid-flight.</h3>

    <p class="featured__subtitle">
      My engineering thesis (PFE) at
      <a href="https://www.cnam.fr/" target="_blank" rel="noopener noreferrer">CNAM</a>: taking over
      the Lineberty platform and migrating its backend to TypeScript, step by step, without any
      service interruption.
    </p>

    <p>
      I do it as a backend apprentice at
      <a href="https://affluences.com" target="_blank" rel="noopener noreferrer">Affluences</a>,
      which acquired Lineberty, a virtual queue platform, in early 2026. The stabilisation phase is
      done. The modernisation phase runs until May 2027, and I write the thesis next to it.
    </p>

    <dl class="featured__dates">
      <div>
        <dt>Modernisation</dt>
        <dd>Nov 2026 to May 2027</dd>
      </div>
      <div>
        <dt>Thesis submission</dt>
        <dd>4 June 2027</dd>
      </div>
      <div>
        <dt>Defence</dt>
        <dd>14 June to 2 July 2027</dd>
      </div>
    </dl>
  </article>

  <h3 class="aside-title">On the side</h3>

  <ul>
    <li>
      My (<a href="/">this</a>) website, which I host on a VPS running on SvelteKit and Rust for the
      backend.
    </li>
    <li>
      Self-hosting <a href="https://git.tomplanche.com/" target="_blank" rel="noopener noreferrer">
        my own Git forge
      </a> on a Lenovo ThinkCentre.
    </li>
    <li>
      Learning, playing with <a
        href="https://atproto.com/"
        target="_blank"
        rel="noopener noreferrer">AT Protocol</a
      >.
    </li>
    <li>
      Building
      <a href="https://atkuzu.tomplanche.com/" target="_blank" rel="noopener noreferrer">atkuzu</a>,
      a daily Takuzu you play with your own handle using
      <a href="https://atproto.com/" target="_blank" rel="noopener noreferrer">AT Protocol</a>.
    </li>
    <li>
      Building
      <a href="https://diapason.tomplanche.com/" target="_blank" rel="noopener noreferrer"
        >diapason</a
      >, an ear trainer for absolute and relative pitch. It works offline, and the microphone grades
      the singing exercises.
    </li>
  </ul>

  <NowPlaying reserve={false} />
</section>

<style lang="scss">
  @use '$lib/styles/sections';

  .section {
    @include sections.section-shell;

    h2 {
      @include sections.section-heading;
    }

    * {
      font-family: 'Supply Mono', monospace;
    }

    &__intro {
      font-size: 1.25rem;
      line-height: 1.6;
      text-align: left;
      text-wrap: pretty;

      padding: 0 2rem;
    }
  }

  .featured {
    width: 100%;
    box-sizing: border-box;
    padding: 2.5rem 2rem 0;

    font-size: 1.25rem;
    line-height: 1.6;
    text-align: left;
    text-wrap: pretty;

    p,
    h3 {
      margin: 0;
      text-align: left;
    }

    p + p,
    h3 + p,
    p + h3 {
      margin-top: 1rem;
    }

    h3 {
      font-size: 1.75rem;
      line-height: 1.25;
      font-weight: 700;
    }

    &__label {
      font-size: 0.9rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      opacity: 0.5;
    }

    &__subtitle {
      opacity: 0.95;
    }

    &__dates {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
      gap: 1rem 2rem;

      margin: 2rem 0 0;
      padding-top: 1.25rem;
      border-top: 1px dotted currentColor;

      // `_base.scss` centres every element, so each part of the list needs its own alignment.
      div,
      dt,
      dd {
        text-align: left;
      }

      dt {
        font-size: 0.9rem;
        opacity: 0.5;
      }

      dd {
        margin: 0.15rem 0 0;
      }
    }

    a {
      color: inherit;
      text-decoration: none;
      border-bottom: 1px dotted currentColor;
      opacity: 0.8;
      transition:
        opacity 0.15s ease,
        border-bottom-color 0.15s ease;

      &:hover {
        opacity: 1;
        border-bottom-style: solid;
        cursor: help;
      }
    }
  }

  .aside-title {
    align-self: flex-start;
    margin: 3rem 0 0;
    padding: 0 2rem;

    font-size: 0.9rem;
    font-weight: 400;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    text-align: left;
    opacity: 0.5;
  }

  ul {
    font-size: 1.25rem;
    line-height: 1.6;
    text-align: left;
    text-wrap: pretty;

    // The section stacks its children with `align-items: flex-start`, so
    // without this the list is only as wide as its longest line and the rules
    // below stop short of the heading's.
    width: 100%;

    list-style: none;
    padding: 2.5rem 2rem 0;
    margin: 0;

    li {
      // Not a flex container: the links sit inline in the sentence, and flex
      // would make every run of text around them its own item, spaced by `gap`.
      position: relative;

      // `_base.scss` centres every element, which beats the alignment the list
      // passes down. The rule has to land on the item itself.
      text-align: left;

      padding: 1rem 0 1rem 2rem;
      border-bottom: 1px dotted currentColor;

      opacity: 0.85;
      transition: opacity 0.15s ease;

      // The same separator the header and the footer put between their links,
      // hung in the margin so a wrapped line keeps its indent.
      &::before {
        content: '/';
        position: absolute;
        top: 1rem;
        left: 0;
        opacity: 0.4;
      }

      &:first-child {
        padding-top: 0;

        &::before {
          top: 0;
        }
      }

      &:last-child {
        padding-bottom: 0;
        border-bottom: none;
      }
    }

    // Reading one line pushes the others back, the way the nav and the card lists do.
    &:has(a:hover) li:not(:has(a:hover)) {
      opacity: 0.45;
    }

    a {
      color: inherit;
      text-decoration: none;
      border-bottom: 1px dotted currentColor;
      opacity: 0.8;
      transition:
        opacity 0.15s ease,
        border-bottom-color 0.15s ease;

      &:hover {
        opacity: 1;
        border-bottom-style: solid;
        cursor: help;
      }
    }
  }

  @media (max-width: 767px) {
    .featured {
      padding: 2rem 0 0;
    }

    .aside-title {
      padding: 0;
    }

    ul {
      padding: 1.5rem 0 2rem;
    }
  }
</style>

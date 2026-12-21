<script lang="ts">
  import { LASTFM_SOURCE, sourceColor } from '$lib/activityCalendar';
  import type { NowPlayingState, NowPlayingTrack } from '$lib/nowPlaying';

  type Props = {
    /**
     * Keeps the height of the badge when nothing plays, so the content below does
     * not jump at each track. Turn it off at the end of a page, where there is no content below.
     */
    reserve?: boolean;
  };

  let { reserve = true }: Props = $props();

  /** hairball writes the file every 5 seconds: asking more often finds nothing new. */
  const POLL_MS = 5000;

  /** The track that plays now, or `null`: the badge shows only when something plays. */
  let track = $state<NowPlayingTrack | null>(null);

  const color = sourceColor(LASTFM_SOURCE);

  /** A failed read hides the badge: a stale track is worse than none. */
  const read = async (signal: AbortSignal): Promise<void> => {
    try {
      const response = await fetch('/activity/now-playing', { cache: 'no-store', signal });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const state = (await response.json()) as NowPlayingState;

      track = state.playing ? state.track : null;
    } catch {
      if (!signal.aborted) {
        track = null;
      }
    }
  };

  // Reads at once, then every 5 seconds while the tab is visible. A hidden tab
  // asks nothing, and a tab that comes back reads again without waiting.
  $effect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async (): Promise<void> => {
      if (!document.hidden) {
        await read(controller.signal);
      }

      if (!controller.signal.aborted) {
        timer = setTimeout(tick, POLL_MS);
      }
    };

    const onVisible = (): void => {
      if (!document.hidden) {
        void read(controller.signal);
      }
    };

    document.addEventListener('visibilitychange', onVisible);
    void tick();

    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });
</script>

<div class="now" class:now--reserve={reserve} style:--color={color} aria-live="polite">
  {#if track}
    <div class="now__card">
      {#if track.cover}
        <img class="now__cover" src={track.cover} alt="" width="48" height="48" />
      {/if}

      <span class="now__bars" aria-hidden="true"><i></i><i></i><i></i></span>

      <div class="now__text">
        <span class="now__label">Listening now</span>

        {#if track.url}
          <a class="now__title" href={track.url} target="_blank" rel="noopener noreferrer">
            {track.title}
          </a>
        {:else}
          <span class="now__title">{track.title}</span>
        {/if}

        <span class="now__artist">{track.artist}</span>
      </div>
    </div>
  {/if}
</div>

<style lang="scss">
  .now {
    padding: 0 2rem;
    margin-top: 1.5rem;

    // The space stays when the badge hides, so the calendar does not jump at
    // each track.
    &--reserve {
      min-height: 4.5rem;
    }

    &__card {
      display: inline-flex;
      align-items: center;
      gap: 0.9rem;

      max-width: 100%;
      padding: 0.6rem 1rem 0.6rem 0.6rem;

      border: 1px dotted var(--color);
      background: color-mix(in srgb, var(--color) 10%, transparent);
      color: var(--color);
    }

    &__cover {
      flex: none;
      width: 3rem;
      height: 3rem;
      object-fit: cover;
    }

    // Three bars that move, like an equalizer.
    &__bars {
      display: flex;
      flex: none;
      align-items: flex-end;
      gap: 2px;
      height: 1.1rem;

      i {
        display: block;
        width: 3px;
        height: 100%;
        background: currentColor;
        transform-origin: bottom;
        animation: now-bar 1s ease-in-out infinite;

        &:nth-child(2) {
          animation-delay: -0.4s;
        }

        &:nth-child(3) {
          animation-delay: -0.7s;
        }
      }
    }

    &__text {
      display: flex;
      flex-direction: column;
      min-width: 0;

      font-family: 'Supply Mono', monospace;
      line-height: 1.35;

      // The reset centers the text of every element, so the lines say it each.
      > * {
        text-align: left;
      }
    }

    &__label {
      font-size: 0.8rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      opacity: 0.8;
    }

    &__title {
      overflow: hidden;

      font-size: 1.1rem;
      color: var(--text-color);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__artist {
      overflow: hidden;

      font-size: 0.95rem;
      color: var(--text-color);
      opacity: 0.75;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    a.now__title:hover {
      text-decoration: underline;
    }
  }

  @keyframes now-bar {
    0%,
    100% {
      transform: scaleY(0.25);
    }

    50% {
      transform: scaleY(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .now__bars i {
      animation: none;
      transform: scaleY(0.6);
    }
  }

  @media (max-width: 767px) {
    .now {
      padding: 0;
    }
  }
</style>

// Reads the track that I play now from disk. Server-only, like `lastfmDetail`:
// the filesystem access stays off the client.
//
// hairball writes `nowplaying.json` next to `calendar.json` (`nowplaying_out`
// in the `[export]` section of its config). The file weighs a few hundred
// bytes, so each request reads it again: a cache would only add a delay.
//
// `ACTIVITY_NOWPLAYING_FILE` points at the file. Without it, the file is the
// `nowplaying.json` of the directory of `ACTIVITY_CALENDAR_FILE`, because
// hairball writes both there.

import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { env } from '$env/dynamic/private';

import { type NowPlayingState, parseNowPlaying } from '$lib/nowPlaying';

/** The last warning. Each visitor asks every 5 seconds: a failure logs once, not at each request. */
let lastWarning = '';

const warnOnce = (message: string, error?: unknown): void => {
  if (message === lastWarning) {
    return;
  }

  lastWarning = message;
  console.warn(message, error ?? '');
};

const filePath = (): string | undefined => {
  if (env.ACTIVITY_NOWPLAYING_FILE) {
    return env.ACTIVITY_NOWPLAYING_FILE;
  }

  return env.ACTIVITY_CALENDAR_FILE
    ? join(dirname(env.ACTIVITY_CALENDAR_FILE), 'nowplaying.json')
    : undefined;
};

/**
 * What I play now.
 *
 * Never throws. A missing, broken or old file gives `{ playing: false }`: the
 * badge hides itself.
 */
export const loadNowPlaying = async (): Promise<NowPlayingState> => {
  const path = filePath();

  if (!path) {
    warnOnce(
      '[now-playing] neither ACTIVITY_NOWPLAYING_FILE nor ACTIVITY_CALENDAR_FILE is set, nothing plays.'
    );
    return { playing: false };
  }

  try {
    const value: unknown = JSON.parse(await readFile(path, 'utf8'));

    lastWarning = '';

    return parseNowPlaying(value, Math.floor(Date.now() / 1000));
  } catch (error) {
    warnOnce(`[now-playing] cannot read the file at ${path}:`, error);
    return { playing: false };
  }
};

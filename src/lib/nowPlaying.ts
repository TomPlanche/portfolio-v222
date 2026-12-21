// The track that I play now, as the badge of the page of the activity shows it.
//
// hairball writes `nowplaying.json` every 5 seconds (`hairball now-playing
// --watch`). The server reads it and sends this small shape to the browser.
// This module has no filesystem access, so the server and the tests share it.

/** The track that plays now. Only the title and the artist are always there. */
export type NowPlayingTrack = {
  title: string;
  artist: string;
  album?: string;
  /** An `https` URL. */
  cover?: string;
  /** The page of the track on Last.fm, an `https` URL. */
  url?: string;
};

export type NowPlayingState = { playing: false } | { playing: true; track: NowPlayingTrack };

/**
 * The age after which the file is old, in seconds. hairball writes it every 5
 * seconds, so an older file means that the loop stopped: the track is hidden.
 */
export const STALE_AFTER_SECONDS = 120;

const NOT_PLAYING: NowPlayingState = { playing: false };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

/** Only `https` URLs reach the page: the file is data, never markup. */
const secureUrl = (value: unknown): string | undefined => {
  const url = text(value);

  return url?.startsWith('https://') ? url : undefined;
};

/**
 * The state that the badge shows, from the content of `nowplaying.json`.
 *
 * Never throws. A file that is broken, old or without a track gives
 * `{ playing: false }`, so the badge hides itself. `nowSeconds` is the time now,
 * in unix seconds.
 */
export const parseNowPlaying = (value: unknown, nowSeconds: number): NowPlayingState => {
  if (!isRecord(value) || value.playing !== true) {
    return NOT_PLAYING;
  }

  const { updated_at: updatedAt, track } = value;

  if (typeof updatedAt !== 'number' || !Number.isFinite(updatedAt)) {
    return NOT_PLAYING;
  }

  if (Math.abs(nowSeconds - updatedAt) > STALE_AFTER_SECONDS) {
    return NOT_PLAYING;
  }

  if (!isRecord(track)) {
    return NOT_PLAYING;
  }

  const title = text(track.title);
  const artist = text(track.artist);

  if (!title || !artist) {
    return NOT_PLAYING;
  }

  return {
    playing: true,
    track: {
      title,
      artist,
      album: text(track.album),
      cover: secureUrl(track.cover),
      url: secureUrl(track.url)
    }
  };
};

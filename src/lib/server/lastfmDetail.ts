// Reads the Last.fm detail of hairball from disk. Server-only, like
// `activityCalendar`: the filesystem access and the cache stay off the client.
//
// hairball writes `lastfm.json` next to `calendar.json` (`lastfm_out` in the
// `[export]` section of its config). The file lists the tracks of each day and
// weighs a few hundred kilobytes, so the browser never receives it: the
// endpoint `/activity/lastfm/[date]` serves one day of it.
//
// `ACTIVITY_LASTFM_FILE` points at the file. Without it, the file is the
// `lastfm.json` of the directory of `ACTIVITY_CALENDAR_FILE`, because hairball
// writes both there.

import { readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { env } from '$env/dynamic/private';

import type { LastfmDay, LastfmDayTrack } from '$lib/activityCalendar';

type Cache = { days: Map<string, LastfmDay>; signature: string };

/** hairball renames a temporary file over the export, so size and mtime change with it. */
let cache: Cache | null = null;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

/** Only `https` URLs reach the page: the file is data, never markup. */
const secureUrl = (value: unknown): string | undefined => {
  const url = text(value);

  return url?.startsWith('https://') ? url : undefined;
};

const filePath = (): string | undefined => {
  if (env.ACTIVITY_LASTFM_FILE) {
    return env.ACTIVITY_LASTFM_FILE;
  }

  return env.ACTIVITY_CALENDAR_FILE
    ? join(dirname(env.ACTIVITY_CALENDAR_FILE), 'lastfm.json')
    : undefined;
};

/** The track of a day, or `null` when the key does not point at a valid track. */
const toDayTrack = (entry: unknown, tracks: Record<string, unknown>): LastfmDayTrack | null => {
  if (!isRecord(entry) || typeof entry.track !== 'string' || !isCount(entry.plays)) {
    return null;
  }

  const track = tracks[entry.track];

  if (!isRecord(track) || !text(track.title) || !isCount(track.plays_total)) {
    return null;
  }

  return {
    title: String(track.title),
    artist: text(track.artist) ?? '',
    album: text(track.album),
    cover: secureUrl(track.cover),
    url: secureUrl(track.url),
    plays: entry.plays,
    plays_total: track.plays_total
  };
};

/** Joins the days with their tracks. A broken export is an error, a broken entry is skipped. */
const parse = (value: unknown): Map<string, LastfmDay> => {
  if (!isRecord(value) || !isRecord(value.tracks) || !Array.isArray(value.days)) {
    throw new Error('the file is not a hairball Last.fm export');
  }

  const days = new Map<string, LastfmDay>();

  for (const day of value.days) {
    if (
      !isRecord(day) ||
      typeof day.date !== 'string' ||
      !isCount(day.plays) ||
      !isCount(day.unique_tracks) ||
      !Array.isArray(day.top)
    ) {
      continue;
    }

    days.set(day.date, {
      date: day.date,
      plays: day.plays,
      unique_tracks: day.unique_tracks,
      top: day.top
        .map((entry) => toDayTrack(entry, value.tracks as Record<string, unknown>))
        .filter((track): track is LastfmDayTrack => track !== null)
    });
  }

  return days;
};

/**
 * What I played on `date`.
 *
 * Never throws: an export that cannot be read falls back to the last one
 * parsed. `available` is false when there has not been one yet, and `day` is
 * `null` for a date without scrobbles.
 */
export const loadLastfmDay = async (
  date: string
): Promise<{ available: boolean; day: LastfmDay | null }> => {
  const path = filePath();

  if (!path) {
    console.warn(
      '[lastfm] neither ACTIVITY_LASTFM_FILE nor ACTIVITY_CALENDAR_FILE is set, the tracks stay empty.'
    );
    return { available: false, day: null };
  }

  try {
    const stats = await stat(path);
    const signature = `${stats.mtimeMs}:${stats.size}`;

    if (cache?.signature !== signature) {
      cache = { days: parse(JSON.parse(await readFile(path, 'utf8'))), signature };
    }
  } catch (error) {
    console.warn(`[lastfm] cannot read the export at ${path}:`, error);
  }

  return { available: cache !== null, day: cache?.days.get(date) ?? null };
};

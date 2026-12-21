import { describe, expect, it } from 'vite-plus/test';

import { parseNowPlaying, STALE_AFTER_SECONDS } from './nowPlaying';

const NOW = 1_800_000_000;

const file = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  updated_at: NOW - 3,
  playing: true,
  track: {
    title: 'Same Songs',
    artist: 'Jeshi',
    album: 'BAD TASTE',
    cover: 'https://lastfm-img.freetls.fastly.net/i/u/300x300/cover.jpg',
    url: 'https://www.last.fm/music/Jeshi/_/Same+Songs'
  },
  ...overrides
});

describe('parseNowPlaying', () => {
  it('gives the track that plays now', () => {
    expect(parseNowPlaying(file(), NOW)).toEqual({
      playing: true,
      track: {
        title: 'Same Songs',
        artist: 'Jeshi',
        album: 'BAD TASTE',
        cover: 'https://lastfm-img.freetls.fastly.net/i/u/300x300/cover.jpg',
        url: 'https://www.last.fm/music/Jeshi/_/Same+Songs'
      }
    });
  });

  it('keeps a track that has only a title and an artist', () => {
    const state = parseNowPlaying(file({ track: { title: 'T', artist: 'A' } }), NOW);

    expect(state).toEqual({
      playing: true,
      track: { title: 'T', artist: 'A', album: undefined, cover: undefined, url: undefined }
    });
  });

  it('hides the track when nothing plays', () => {
    expect(parseNowPlaying({ updated_at: NOW, playing: false }, NOW)).toEqual({ playing: false });
  });

  it('hides the track when the file is old', () => {
    const old = file({ updated_at: NOW - STALE_AFTER_SECONDS - 1 });

    expect(parseNowPlaying(old, NOW)).toEqual({ playing: false });
  });

  it('shows the track when the file has the limit age', () => {
    const edge = file({ updated_at: NOW - STALE_AFTER_SECONDS });

    expect(parseNowPlaying(edge, NOW).playing).toBe(true);
  });

  it('hides the track when the time of the file is far in the future', () => {
    const future = file({ updated_at: NOW + STALE_AFTER_SECONDS + 1 });

    expect(parseNowPlaying(future, NOW)).toEqual({ playing: false });
  });

  it('drops a cover and a link that are not https', () => {
    const state = parseNowPlaying(
      file({
        track: {
          title: 'T',
          artist: 'A',
          cover: 'http://example.com/cover.jpg',
          url: 'javascript:alert(1)'
        }
      }),
      NOW
    );

    expect(state).toMatchObject({ playing: true, track: { cover: undefined, url: undefined } });
  });

  it.each([
    ['a missing time', file({ updated_at: undefined })],
    ['a time that is a string', file({ updated_at: String(NOW) })],
    ['no track', file({ track: undefined })],
    ['a track that is a list', file({ track: ['T', 'A'] })],
    ['a blank title', file({ track: { title: '  ', artist: 'A' } })],
    ['a missing artist', file({ track: { title: 'T' } })]
  ])('hides the track for %s', (_name, value) => {
    expect(parseNowPlaying(value, NOW)).toEqual({ playing: false });
  });

  it.each([null, undefined, 'text', 12, []])('hides the track for %j', (value) => {
    expect(parseNowPlaying(value, NOW)).toEqual({ playing: false });
  });
});

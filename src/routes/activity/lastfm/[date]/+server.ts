// What I played on one day, for the page of the calendar.
//
// A route of its own, apart from `/activity`: the page loads the calendar with
// its HTML, and fetches the tracks of a day here only when a visitor picks it.

import { error, json } from '@sveltejs/kit';

import { loadLastfmDay } from '$lib/server/lastfmDetail';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, setHeaders }) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
    error(400, 'The date must look like 2026-11-13.');
  }

  const { available, day } = await loadLastfmDay(params.date);

  if (!available) {
    error(503, 'The Last.fm detail is offline.');
  }

  if (!day) {
    error(404, 'No scrobble on this day.');
  }

  // hairball refreshes the file every minute, so a browser keeps a day for 1 minute.
  setHeaders({ 'cache-control': 'public, max-age=60' });

  return json(day);
};

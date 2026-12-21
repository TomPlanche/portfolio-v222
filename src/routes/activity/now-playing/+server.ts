// The track that I play now, for the badge of the page of the activity.
//
// A route of its own: the badge asks it every 5 seconds, so the answer is small
// and no browser or proxy keeps it.

import { json } from '@sveltejs/kit';

import { loadNowPlaying } from '$lib/server/nowPlaying';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ setHeaders }) => {
  setHeaders({ 'cache-control': 'no-store' });

  return json(await loadNowPlaying());
};

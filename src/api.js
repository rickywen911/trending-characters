/**
 * API layer — reads from Supabase only.
 * External API calls are handled by the Edge Function `fetch-trending`.
 */

import { createClient } from '@supabase/supabase-js';
import { SAMPLE_CHARACTERS } from './sample-data.js';

// Supabase config
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const EDGE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/fetch-trending`;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Fetch trending characters from Supabase using the RPC function.
 * Falls back to sample data if the table is empty.
 */
export async function fetchCharacters(category = 'all') {
  try {
    const { data, error } = await supabase.rpc('get_trending', {
      category,
      page_size: 100,
      page_offset: 0,
    });

    if (!error && data && data.length > 0) {
      return data;
    }

    // If RPC doesn't work, try direct query
    let query = supabase
      .from('trending_characters')
      .select('*')
      .order('popularity', { ascending: false })
      .limit(100);

    if (category !== 'all') {
      query = query.eq('media_type', category);
    }

    const { data: directData, error: directError } = await query;

    if (!directError && directData && directData.length > 0) {
      return directData;
    }
  } catch (e) {
    console.warn('Supabase fetch failed:', e);
  }

  // Fallback to sample data
  if (category === 'all') return SAMPLE_CHARACTERS;
  return SAMPLE_CHARACTERS.filter(c => c.media_type === category);
}

/**
 * Trigger the Edge Function to refresh data from all sources.
 * Returns the result from the Edge Function.
 */
export async function refreshCharacters() {
  try {
    const res = await fetch(EDGE_FUNCTION_URL);
    const result = await res.json();
    return result;
  } catch (e) {
    console.error('Refresh failed:', e);
    return { success: false, error: String(e) };
  }
}

import { createClient } from '@supabase/supabase-js';

// Supabase credentials are pre-populated in .env by the host.
// If you fork this project, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Auth and data features will not work until .env is configured.'
  );
}

export const supabase = createClient(url ?? '', anonKey ?? '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Storage bucket name for user uploads (avatars, match screenshots, tournament banners).
// Create this bucket in the Supabase dashboard under Storage if it does not exist.
export const STORAGE_BUCKET = 'uploads';

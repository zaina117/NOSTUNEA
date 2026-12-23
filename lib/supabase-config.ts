export const authUnavailable = 'Sign-in is temporarily unavailable. Please try again later.';

export function getSupabaseConfig() {
  // Read at request time so deployment credentials are never bundled.
  const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key } = process.env;
  if (!url || !key) return null;

  try {
    const endpoint = new URL(url);
    if (endpoint.protocol !== 'https:' && endpoint.protocol !== 'http:') return null;
    return { url: endpoint.origin, key };
  } catch {
    return null;
  }
}

'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase-server';
import { authUnavailable } from '@/lib/supabase-config';

export async function signIn(email: string, password: string) {
  const supabase = await createClient();
  if (!supabase) return authUnavailable;

  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error?.message ?? null;
}

export async function signInWithGoogle() {
  const supabase = await createClient();
  if (!supabase) return { error: authUnavailable, url: null };

  const requestHeaders = await headers();
  const origin = requestHeaders.get('origin');
  if (!origin) return { error: 'Could not determine the site address. Please refresh and try again.', url: null };

  const redirectTo = new URL('/auth/callback', origin).toString();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });

  if (error) return { error: error.message, url: null };
  return { error: null, url: data.url };
}

export async function signUp(email: string, password: string, displayName: string) {
  const supabase = await createClient();
  if (!supabase) return { error: authUnavailable, signedIn: false };

  const name = displayName.trim();
  if (!name || password.length < 8) {
    return { error: 'Enter a display name and a password of at least 8 characters.', signedIn: false };
  }

  const origin = (await headers()).get('origin');
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: name },
      emailRedirectTo: origin ? new URL('/auth/callback', origin).href : undefined,
    },
  });

  return { error: error?.message ?? null, signedIn: Boolean(data.session) };
}

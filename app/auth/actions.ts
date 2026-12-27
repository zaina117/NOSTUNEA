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

export async function signUp(email: string, password: string, displayName: string) {
  const supabase = await createClient();
  if (!supabase) return { error: authUnavailable, signedIn: false };

  const name = displayName.trim();
  if (!name || password.length < 8) {
    return { error: 'Enter a display name and a password of at least 8 characters.', signedIn: false };
  }

  // Next.js checks the request origin against the host for Server Actions.
  const origin = (await headers()).get('origin');
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: name },
      emailRedirectTo: origin ? new URL('/', origin).href : undefined,
    },
  });

  return { error: error?.message ?? null, signedIn: Boolean(data.session) };
}

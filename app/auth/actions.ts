'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase-server';
import { authUnavailable } from '@/lib/supabase-config';

async function getRedirectTo() {
  const origin = (await headers()).get('origin');
  return origin ? new URL('/auth/callback', origin).toString() : null;
}

export async function signIn(email: string, password: string) {
  const supabase = await createClient();
  if (!supabase) return authUnavailable;
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error?.message ?? null;
}

export async function signInWithProvider(provider: 'google' | 'spotify' | 'twitter') {
  const supabase = await createClient();
  if (!supabase) return { error: authUnavailable, url: null };
  const redirectTo = await getRedirectTo();
  if (!redirectTo) return { error: 'Could not determine the site address. Refresh and try again.', url: null };
  const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo } });
  if (error) return { error: error.message, url: null };
  return { error: null, url: data.url };
}

export async function signUp(email: string, password: string, displayName: string) {
  const supabase = await createClient();
  if (!supabase) return { error: authUnavailable, signedIn: false };
  const name = displayName.trim();
  if (!name || password.length < 8) return { error: 'Enter a display name and a password of at least 8 characters.', signedIn: false };
  const redirectTo = await getRedirectTo();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(), password,
    options: { data: { display_name: name }, emailRedirectTo: redirectTo ?? undefined },
  });
  return { error: error?.message ?? null, signedIn: Boolean(data.session) };
}

export async function sendPhoneCode(phone: string) {
  const supabase = await createClient();
  if (!supabase) return authUnavailable;
  if (!/^\+[1-9]\d{7,14}$/.test(phone.replace(/[\s()-]/g, ''))) return 'Enter a valid phone number with its country code, such as +9665XXXXXXXX.';
  const normalized = phone.replace(/[\s()-]/g, '');
  const { error } = await supabase.auth.signInWithOtp({ phone: normalized });
  return error?.message ?? null;
}

export async function verifyPhoneCode(phone: string, token: string) {
  const supabase = await createClient();
  if (!supabase) return authUnavailable;
  const normalized = phone.replace(/[\s()-]/g, '');
  const { error } = await supabase.auth.verifyOtp({ phone: normalized, token, type: 'sms' });
  return error?.message ?? null;
}

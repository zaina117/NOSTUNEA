'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect('/?mode=in');

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/?mode=in');

  const displayName = String(formData.get('display_name') ?? '').trim();
  const rawUsername = String(formData.get('username') ?? '').trim();
  const username = rawUsername || null;
  const bio = String(formData.get('bio') ?? '').trim();
  const isPrivate = formData.get('is_private') === 'true';

  if (!displayName || displayName.length > 40 || bio.length > 180 ||
      (username !== null && !/^[a-zA-Z0-9_.]{3,24}$/.test(username))) {
    redirect('/account?profile=error#edit-profile');
  }

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    display_name: displayName,
    username,
    bio,
    is_private: isPrivate,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' });

  if (error) redirect('/account?profile=error#edit-profile');

  revalidatePath('/account');
  redirect('/account?profile=saved');
}

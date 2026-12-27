'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';

async function signedInClient() {
  const supabase = await createClient();
  if (!supabase) redirect('/?mode=in');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/?mode=in');
  return { supabase, user };
}

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await signedInClient();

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

export async function addMusicToShelf(formData: FormData) {
  const { supabase, user } = await signedInClient();
  const title = String(formData.get('music_title') ?? '').trim();
  const artist = String(formData.get('artist_name') ?? '').trim();
  const type = String(formData.get('music_type') ?? 'song');
  if (!title || !artist || title.length > 120 || artist.length > 120 ||
      !['song', 'album', 'artist'].includes(type)) {
    redirect('/account?music=error#music-shelf');
  }

  let { data: collection } = await supabase.from('collections')
    .select('id')
    .eq('user_id', user.id)
    .eq('title', 'My favorites')
    .maybeSingle();

  if (!collection) {
    const { data, error } = await supabase.from('collections')
      .insert({ user_id: user.id, title: 'My favorites', description: 'The music I keep close.', is_public: true })
      .select('id')
      .single();
    if (error || !data) redirect('/account?music=error#music-shelf');
    collection = data;
  }

  const { error } = await supabase.from('collection_items').insert({
    collection_id: collection.id,
    music_title: title,
    artist_name: artist,
    music_type: type,
  });
  if (error) redirect('/account?music=error#music-shelf');

  revalidatePath('/account');
  redirect('/account?music=saved#music-shelf');
}

export async function addListeningEntry(formData: FormData) {
  const { supabase, user } = await signedInClient();
  const title = String(formData.get('music_title') ?? '').trim();
  const artist = String(formData.get('artist_name') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const type = String(formData.get('music_type') ?? 'song');
  const rawRating = String(formData.get('rating') ?? '');
  const rating = rawRating ? Number(rawRating) : null;

  if (!title || !artist || title.length > 120 || artist.length > 120 || body.length > 1000 ||
      !['song', 'album'].includes(type) ||
      (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 5))) {
    redirect('/account?entry=error#listening-diary');
  }

  const { error } = await supabase.from('posts').insert({
    user_id: user.id,
    music_title: title,
    artist_name: artist,
    music_type: type,
    body,
    rating,
  });
  if (error) redirect('/account?entry=error#listening-diary');

  revalidatePath('/account');
  redirect('/account?entry=saved#listening-diary');
}

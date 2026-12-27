'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase-server';

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export async function uploadAvatar(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect('/?mode=in');

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/?mode=in');

  const file = formData.get('avatar');
  if (!(file instanceof File) || file.size === 0 || !ALLOWED_TYPES[file.type]) {
    redirect('/account?avatar=type');
  }
  if (file.size > MAX_AVATAR_SIZE) redirect('/account?avatar=size');

  const extension = ALLOWED_TYPES[file.type];
  const filePath = `${user.id}/avatar.${extension}`;
  const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: true,
  });
  if (uploadError) redirect('/account?avatar=upload');

  const { data: publicUrl } = supabase.storage.from('avatars').getPublicUrl(filePath);
  const metadataName = user.user_metadata.display_name;
  const displayName = typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : user.email?.split('@')[0] || 'Listener';

  const { error: profileError } = await supabase.from('profiles').upsert({
    id: user.id,
    display_name: displayName,
    avatar_url: publicUrl.publicUrl,
  }, { onConflict: 'id' });

  if (profileError) redirect('/account?avatar=upload');

  revalidatePath('/account');
  redirect('/account?avatar=updated');
}

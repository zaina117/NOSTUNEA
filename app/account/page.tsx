import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import { uploadAvatar } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your profile | NOSTUNEA' };

type AccountPageProps = {
  searchParams: Promise<{ avatar?: string; signout?: string }>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const supabase = await createClient({ readOnly: true });
  if (!supabase) redirect('/?mode=in');

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/?mode=in');

  const [{ data: profile }, params] = await Promise.all([
    supabase.from('profiles').select('display_name, username, bio, avatar_url').eq('id', user.id).maybeSingle(),
    searchParams,
  ]);

  const metadataName = user.user_metadata.display_name;
  const displayName = profile?.display_name?.trim() ||
    (typeof metadataName === 'string' ? metadataName.trim() : '') ||
    user.email?.split('@')[0] || 'Listener';
  const avatarUrl = profile?.avatar_url ||
    (typeof user.user_metadata.avatar_url === 'string' ? user.user_metadata.avatar_url : '') ||
    (typeof user.user_metadata.picture === 'string' ? user.user_metadata.picture : '');
  const initial = displayName.charAt(0).toUpperCase();
  const avatarError = params.avatar === 'type' ? 'Please choose a JPG, PNG, WEBP or GIF image.' :
    params.avatar === 'size' ? 'Your image must be 5 MB or smaller.' :
    params.avatar === 'upload' ? 'We could not upload your photo. Please try again.' : '';

  return (
    <main className="min-h-screen bg-[#f8f6f0] px-5 py-12 text-[#263b31]">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-[#8a7770] hover:text-[#263b31]">← NOSTUNEA</Link>
        <section className="mt-8 rounded-3xl border border-[#e8e1d6] bg-white p-7 shadow-sm md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a58b7d]">Your listening space</p>
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#f1ece3] bg-[#e9e3d8] text-4xl font-semibold text-[#52695a]"
              style={avatarUrl ? { backgroundImage: `url("${avatarUrl}")`, backgroundPosition: 'center', backgroundSize: 'cover' } : undefined}>
              {!avatarUrl && initial}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-3xl">{displayName}</h1>
              {user.email && <p className="mt-2 break-words text-sm text-[#7d857d]">{user.email}</p>}
              {profile?.username && <p className="mt-1 text-sm text-[#9b8d80]">@{profile.username}</p>}
              <p className="mt-3 text-sm text-[#7d857d]">Your music identity starts here.</p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-[#f8f6f0] p-5">
            <h2 className="text-base font-semibold">Profile photo</h2>
            <p className="mt-1 text-sm leading-6 text-[#7d857d]">Choose a photo from your device or photo library. JPG, PNG, WEBP or GIF, up to 5 MB.</p>
            <form action={uploadAvatar} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input type="file" name="avatar" accept="image/jpeg,image/png,image/webp,image/gif" required
                className="block w-full text-sm text-[#52695a] file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#263b31]" />
              <button type="submit" className="shrink-0 rounded-full bg-[#263b31] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3b5547]">
                Upload photo
              </button>
            </form>
            {params.avatar === 'updated' && <p role="status" className="mt-3 text-sm text-[#39704d]">Your profile photo has been updated.</p>}
            {avatarError && <p role="alert" className="mt-3 text-sm text-[#a34f4f]">{avatarError}</p>}
          </div>

          {params.signout === 'failed' && <p role="alert" className="mt-5 text-sm text-[#a34f4f]">Sign-out failed. Please try again.</p>}
          <div className="mt-8 flex justify-end border-t border-[#eee9e1] pt-6">
            <form action="/auth/signout" method="post">
              <button className="rounded-full border border-[#d9d2c7] px-5 py-2.5 text-sm font-semibold text-[#52695a] hover:bg-[#f8f6f0]">Sign out</button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import AvatarUpload from './avatar-upload';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your profile | NOSTUNEA' };

export default async function AccountPage() {
  const supabase = await createClient({ readOnly: true });
  if (!supabase) redirect('/login');
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('display_name, username, bio, avatar_url').eq('id', user.id).maybeSingle();
  const metadataName = user.user_metadata.display_name;
  const displayName = profile?.display_name?.trim() || (typeof metadataName === 'string' ? metadataName.trim() : '') || user.email?.split('@')[0] || 'Listener';
  const avatarUrl = profile?.avatar_url || (typeof user.user_metadata.avatar_url === 'string' ? user.user_metadata.avatar_url : '') || (typeof user.user_metadata.picture === 'string' ? user.user_metadata.picture : '');

  return (
    <main className="min-h-screen bg-[#f8f6f0] px-5 py-12 text-[#263b31]">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between"><Link href="/" className="font-display text-xl tracking-[.16em]">NOSTUNEA.</Link><Link href="/" className="text-sm text-[#8a7770]">Home</Link></div>
        <section className="mt-8 rounded-3xl border border-[#e8e1d6] bg-white p-7 shadow-sm md:p-10">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#a58b7d]">Your listening space</p>
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center">
            <AvatarUpload avatarUrl={avatarUrl} initial={displayName.charAt(0).toUpperCase()} />
            <div className="min-w-0"><h1 className="font-display text-3xl">{displayName}</h1>{user.email && <p className="mt-2 break-words text-sm text-[#7d857d]">{user.email}</p>}{profile?.username && <p className="mt-1 text-sm text-[#9b8d80]">@{profile.username}</p>}<p className="mt-3 text-sm text-[#7d857d]">Your music identity starts here.</p><p className="mt-2 text-xs text-[#a0a39b]">Click your photo to change it.</p></div>
          </div>
          <div className="mt-8 rounded-2xl bg-[#f8f6f0] p-5"><h2 className="text-base font-semibold">About your profile</h2><p className="mt-1 text-sm leading-6 text-[#7d857d]">Your photo is optional. You can add or change it whenever you like by selecting your profile picture.</p></div>
          <div className="mt-8 flex justify-between border-t border-[#eee9e1] pt-6"><Link href="/" className="rounded-full border border-[#d9d2c7] px-5 py-2.5 text-sm font-semibold text-[#52695a]">Back to home</Link><form action="/auth/signout" method="post"><button className="rounded-full border border-[#d9d2c7] px-5 py-2.5 text-sm font-semibold text-[#52695a]">Sign out</button></form></div>
        </section>
      </div>
    </main>
  );
}

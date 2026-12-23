import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your account | NOSTUNEA' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ signout?: string }> }) {
  const supabase = await createClient({ readOnly: true });
  if (!supabase) redirect('/?mode=in');

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/?mode=in');
  }

  const { signout } = await searchParams;
  const name = user.user_metadata.display_name;
  const displayName = typeof name === 'string' ? name.trim() : '';

  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-5 py-10">
      <section className="w-full rounded-3xl border border-[#e8e1d6] bg-paper p-8 shadow-sm md:p-12">
        <h1 className="font-display text-3xl">Your account</h1>
        {displayName && <p className="mt-4">Welcome, {displayName}.</p>}
        {user.email && <p className="mt-2 break-words">Signed in as {user.email}</p>}
        {signout === 'failed' && <p role="alert" className="mt-4">Sign-out failed. Please try again.</p>}
        <form action="/auth/signout" method="post" className="mt-6">
          <button className="rounded-full bg-forest px-5 py-3 text-sm font-bold text-cream">
            Sign out
          </button>
        </form>
      </section>
    </main>
  );
}

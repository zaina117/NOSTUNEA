import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'NOSTUNEA — Your music, your memories' };

const moods = [
  { name: 'Need a little calm', note: 'Soft sounds for slower moments', tone: 'from-[#d9e2d4] to-[#f0eee4]' },
  { name: 'Main character energy', note: 'The soundtrack to your next chapter', tone: 'from-[#e9c9c1] to-[#f4e6d9]' },
  { name: 'Late night thoughts', note: 'For everything you cannot put into words', tone: 'from-[#c9c9d9] to-[#e7e2ed]' },
  { name: 'A little nostalgia', note: 'Songs that feel like old photographs', tone: 'from-[#e8d9b9] to-[#f3eadb]' },
];

export default async function Home() {
  const supabase = await createClient({ readOnly: true });
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return (
    <main className="min-h-screen bg-[#f8f6f0] text-[#263b31]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="font-display text-2xl tracking-[.18em]">NOSTUNEA<span className="text-[#b77d79]">.</span></Link>
        <nav className="flex items-center gap-5 text-sm">
          <a href="#discover" className="hidden text-[#718075] hover:text-[#263b31] sm:inline">Discover</a>
          <a href="#moods" className="hidden text-[#718075] hover:text-[#263b31] sm:inline">Moods</a>
          {user ? <Link href="/account" className="rounded-full bg-[#263b31] px-5 py-2.5 font-semibold text-white">My profile</Link> : <Link href="/login" className="rounded-full bg-[#263b31] px-5 py-2.5 font-semibold text-white">Sign in</Link>}
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-12 md:grid-cols-[1.1fr_.9fr] md:items-center md:pt-20">
        <div>
          <p className="text-[10px] font-bold tracking-[.25em] text-[#a77c73]">A PLACE WHERE MUSIC BECOMES MEMORY</p>
          <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[1.12] sm:text-6xl">Every song has a story. <span className="text-[#a77c73]">What’s yours?</span></h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-[#788278]">Keep the albums you love, rate the songs that stay with you, and find people who hear music the way you do.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={user ? '/account' : '/login'} className="rounded-full bg-[#263b31] px-7 py-3.5 text-sm font-semibold text-white">{user ? 'Go to your profile' : 'Join NOSTUNEA'}</Link>
            <a href="#discover" className="rounded-full border border-[#d9d2c7] px-7 py-3.5 text-sm font-semibold text-[#52695a]">Explore the space</a>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="rounded-[2rem] bg-[#e8e3d8] p-5 shadow-sm">
            <div className="rounded-[1.5rem] bg-[#34483c] p-8 text-[#f8f6f0]">
              <p className="text-[10px] tracking-[.22em] text-[#d9b5aa]">YOUR PERSONAL SOUNDTRACK</p>
              <p className="mt-8 font-display text-4xl leading-tight">Some feelings sound better.</p>
              <div className="mt-12 flex items-end gap-2" aria-hidden="true">
                {Array.from({ length: 24 }, (_, i) => <span key={i} className="flex-1 rounded-full bg-[#d9b5aa]" style={{ height: (14 + ((i * 17) % 48)) + 'px', opacity: .45 + ((i % 4) * .12) }} />)}
              </div>
            </div>
            <p className="px-3 pb-2 pt-5 text-xs tracking-wide text-[#718075]">COLLECT • RATE • REMEMBER</p>
          </div>
        </div>
      </section>

      <section id="moods" className="border-y border-[#e9e3d9] bg-white/60">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-[10px] font-bold tracking-[.22em] text-[#a77c73]">FOLLOW THE FEELING</p><h2 className="mt-2 font-display text-3xl">What’s your mood?</h2></div>
            <span className="hidden text-xs text-[#92998f] sm:inline">A little music for every version of you</span>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {moods.map((mood) => <article key={mood.name} className={`rounded-2xl bg-gradient-to-br ${mood.tone} p-5`}><div className="flex h-24 items-end"><span className="font-display text-4xl text-[#536457]/50">♫</span></div><h3 className="mt-4 font-semibold">{mood.name}</h3><p className="mt-1 text-xs leading-5 text-[#657267]">{mood.note}</p></article>)}
          </div>
        </div>
      </section>

      <section id="discover" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-[10px] font-bold tracking-[.22em] text-[#a77c73]">A WORLD OF SOUND</p><h2 className="mt-2 font-display text-3xl">Discover something new</h2></div>
          <Link href="/login" className="text-xs font-semibold text-[#8b6c68] underline underline-offset-4">Build your music space</Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <article className="rounded-2xl border border-[#e8e1d6] bg-white p-6"><span className="text-2xl">✦</span><h3 className="mt-5 font-display text-2xl">Latest albums</h3><p className="mt-2 text-sm leading-6 text-[#7d857d]">A place for new releases and albums worth spending time with.</p></article>
          <article className="rounded-2xl border border-[#e8e1d6] bg-white p-6"><span className="text-2xl">♫</span><h3 className="mt-5 font-display text-2xl">Songs to keep</h3><p className="mt-2 text-sm leading-6 text-[#7d857d]">Save the tracks you love and give every favorite its own place.</p></article>
          <article className="rounded-2xl border border-[#e8e1d6] bg-white p-6"><span className="text-2xl">♡</span><h3 className="mt-5 font-display text-2xl">Listener stories</h3><p className="mt-2 text-sm leading-6 text-[#7d857d]">Find listeners, explore their collections, and share your taste.</p></article>
        </div>
      </section>
      <footer className="border-t border-[#e9e3d9] px-6 py-8 text-center text-xs tracking-wide text-[#92998f]">NOSTUNEA — YOUR MUSIC, YOUR MEMORIES.</footer>
    </main>
  );
}

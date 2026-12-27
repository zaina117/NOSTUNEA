import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import { addListeningEntry, addMusicToShelf, updateProfile } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your profile | NOSTUNEA' };

type CollectionItem = {
  id: string;
  music_title: string;
  artist_name: string;
  music_type: string;
  cover_url: string | null;
};

type Collection = {
  id: string;
  title: string;
  description: string;
  collection_items: CollectionItem[] | null;
};

type ListeningPost = {
  id: string;
  body: string;
  music_title: string;
  artist_name: string;
  music_type: string;
  rating: number | null;
  created_at: string;
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ profile?: string; music?: string; entry?: string }>;
}) {
  const supabase = await createClient();
  if (!supabase) redirect('/?mode=in');

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect('/?mode=in');

  const metadataName = user.user_metadata?.display_name
    || user.user_metadata?.full_name
    || user.user_metadata?.name
    || user.email?.split('@')[0]
    || 'Listener';

  let { data: profile } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio, avatar_url, is_private')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    const { data: createdProfile } = await supabase
      .from('profiles')
      .upsert({ id: user.id, display_name: String(metadataName) }, { onConflict: 'id' })
      .select('id, username, display_name, bio, avatar_url, is_private')
      .maybeSingle();
    profile = createdProfile;
  }

  const [collectionsResult, postsResult, followersResult, followingResult] = await Promise.all([
    supabase.from('collections')
      .select('id, title, description, collection_items(id, music_title, artist_name, music_type, cover_url)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('posts')
      .select('id, body, music_title, artist_name, music_type, rating, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase.from('follows').select('follower_id', { count: 'exact', head: true })
      .eq('followed_id', user.id).eq('status', 'accepted'),
    supabase.from('follows').select('followed_id', { count: 'exact', head: true })
      .eq('follower_id', user.id).eq('status', 'accepted'),
  ]);

  const collections = (collectionsResult.data ?? []) as Collection[];
  const posts = (postsResult.data ?? []) as ListeningPost[];
  const items = collections.flatMap((collection) => collection.collection_items ?? []);
  const albums = items.filter((item) => item.music_type === 'album');
  const songs = items.filter((item) => item.music_type === 'song');
  const artists = items.filter((item) => item.music_type === 'artist');
  const displayName = profile?.display_name || String(metadataName);
  const initials = displayName.trim().slice(0, 1).toUpperCase() || 'N';
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#f5f0e7] text-[#20372f]">
      <header className="border-b border-[#e6dfd3] bg-[#f9f6f0]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="font-display text-xl tracking-[.18em]">NOSTUNEA<span className="text-[#b77e79]">.</span></Link>
          <nav className="flex items-center gap-5 text-xs font-semibold">
            <Link href="/" className="text-[#6f7b70] hover:text-[#20372f]">Discover</Link>
            <span className="text-[#20372f]">My profile</span>
            <form action="/auth/signout" method="post">
              <button className="rounded-full border border-[#d9d2c7] px-4 py-2 hover:bg-white">Sign out</button>
            </form>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
        <section className="rounded-[2rem] border border-[#e7dfd3] bg-[#fbf9f4] p-7 shadow-sm md:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#29463b] font-display text-4xl text-[#f5eee3]">{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#ad7772]">Your listening space</p>
              <h1 className="mt-2 font-display text-4xl">{displayName}</h1>
              {profile?.username && <p className="mt-1 text-sm text-[#788278]">@{profile.username}</p>}
              <p className="mt-3 break-words text-sm text-[#788278]">{user.email}</p>
              {profile?.bio && <p className="mt-4 max-w-2xl text-sm leading-7">{profile.bio}</p>}
            </div>
            <a href="#edit-profile" className="rounded-full border border-[#d9d2c7] px-5 py-3 text-center text-xs font-bold hover:bg-white">Edit profile</a>
          </div>
          <div className="mt-8 grid grid-cols-3 border-t border-[#e9e2d8] pt-6 text-center">
            <div><p className="font-display text-2xl">{posts.length}</p><p className="mt-1 text-[10px] uppercase tracking-[.16em] text-[#899087]">Entries</p></div>
            <div><p className="font-display text-2xl">{followersResult.count ?? 0}</p><p className="mt-1 text-[10px] uppercase tracking-[.16em] text-[#899087]">Followers</p></div>
            <div><p className="font-display text-2xl">{followingResult.count ?? 0}</p><p className="mt-1 text-[10px] uppercase tracking-[.16em] text-[#899087]">Following</p></div>
          </div>
        </section>

        {params.profile === 'saved' && <p role="status" className="mt-5 rounded-xl bg-[#e8efe7] p-4 text-sm">Your profile changes have been saved.</p>}
        {params.profile === 'error' && <p role="alert" className="mt-5 rounded-xl bg-[#f7e9e5] p-4 text-sm">We could not save those changes. Check your username (3–24 letters, numbers, dots or underscores) and try again.</p>}
        {params.music === 'saved' && <p role="status" className="mt-5 rounded-xl bg-[#e8efe7] p-4 text-sm">Added to your music shelf.</p>}
        {params.music === 'error' && <p role="alert" className="mt-5 rounded-xl bg-[#f7e9e5] p-4 text-sm">Could not add that music. Please check the details and try again.</p>}
        {params.entry === 'saved' && <p role="status" className="mt-5 rounded-xl bg-[#e8efe7] p-4 text-sm">Your listening entry has been added.</p>}
        {params.entry === 'error' && <p role="alert" className="mt-5 rounded-xl bg-[#f7e9e5] p-4 text-sm">Could not save that entry. Please check the details and try again.</p>}

        <section id="edit-profile" className="mt-8 rounded-[1.5rem] border border-[#e7dfd3] bg-[#fbf9f4] p-6 md:p-8">
          <details>
            <summary className="cursor-pointer list-none font-display text-2xl">Edit your profile <span className="ml-2 text-sm text-[#ad7772]">＋</span></summary>
            <form action={updateProfile} className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="text-xs font-semibold">Display name
                <input name="display_name" required maxLength={40} defaultValue={profile?.display_name ?? String(metadataName)} className="mt-2 w-full rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
              </label>
              <label className="text-xs font-semibold">Username
                <input name="username" minLength={3} maxLength={24} pattern="[A-Za-z0-9_.]{3,24}" defaultValue={profile?.username ?? ''} placeholder="your.username" className="mt-2 w-full rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
              </label>
              <label className="text-xs font-semibold md:col-span-2">Bio
                <textarea name="bio" maxLength={180} rows={3} defaultValue={profile?.bio ?? ''} placeholder="A little about your relationship with music…" className="mt-2 w-full rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
              </label>
              <label className="flex items-center gap-3 text-sm md:col-span-2">
                <input type="checkbox" name="is_private" value="true" defaultChecked={profile?.is_private ?? false} className="h-4 w-4 accent-[#29463b]" />
                Make my profile private
              </label>
              <div className="md:col-span-2"><button className="rounded-full bg-[#29463b] px-6 py-3 text-xs font-bold text-[#f8f3e9] hover:bg-[#20372f]">Save changes</button></div>
            </form>
          </details>
        </section>

        <section id="music-shelf" className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#ad7772]">Collected with feeling</p><h2 className="mt-2 font-display text-3xl">Your music shelf</h2></div>
            <span className="text-xs text-[#899087]">{items.length} saved items</span>
          </div>
          <form action={addMusicToShelf} className="mt-5 grid gap-3 rounded-2xl border border-[#e7dfd3] bg-[#fbf9f4] p-5 md:grid-cols-4">
            <input name="music_title" required maxLength={120} placeholder="Song, album or artist" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
            <input name="artist_name" required maxLength={120} placeholder="Artist name" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
            <select name="music_type" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]">
              <option value="song">Song</option><option value="album">Album</option><option value="artist">Favorite artist</option>
            </select>
            <button className="rounded-full bg-[#29463b] px-5 py-3 text-xs font-bold text-[#f8f3e9]">Add to favorites</button>
          </form>
          {collections.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#d8d0c4] p-8 text-center text-sm text-[#899087]">Your music shelf is waiting for its first song or album.</div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {collections.map((collection) => (
                <article key={collection.id} className="rounded-2xl border border-[#e7dfd3] bg-[#fbf9f4] p-6">
                  <h3 className="font-display text-xl">{collection.title}</h3>
                  {collection.description && <p className="mt-1 text-xs text-[#899087]">{collection.description}</p>}
                  <ul className="mt-4 space-y-3">
                    {(collection.collection_items ?? []).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 border-t border-[#eee8df] pt-3">
                        <div className="min-w-0"><p className="truncate text-sm font-semibold">{item.music_title}</p><p className="mt-1 truncate text-xs text-[#899087]">{item.artist_name}</p></div>
                        <span className="shrink-0 rounded-full bg-[#edf0e9] px-3 py-1 text-[9px] uppercase tracking-wider text-[#617363]">{item.music_type}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
          {(albums.length > 0 || songs.length > 0 || artists.length > 0) && <p className="mt-4 text-xs text-[#899087]">Shelf includes {albums.length} albums, {songs.length} songs and {artists.length} artists.</p>}
        </section>

        <section id="listening-diary" className="mt-12">
          <p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#ad7772]">Your listening diary</p>
          <h2 className="mt-2 font-display text-3xl">Recent entries</h2>
          <form action={addListeningEntry} className="mt-5 grid gap-3 rounded-2xl border border-[#e7dfd3] bg-[#fbf9f4] p-5 md:grid-cols-2">
            <input name="music_title" required maxLength={120} placeholder="What did you listen to?" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
            <input name="artist_name" required maxLength={120} placeholder="Artist name" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm outline-none focus:border-[#29463b]" />
            <select name="music_type" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm"><option value="song">Song</option><option value="album">Album</option></select>
            <select name="rating" defaultValue="" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm"><option value="">No rating</option><option value="5">5 — Loved it</option><option value="4.5">4.5</option><option value="4">4</option><option value="3.5">3.5</option><option value="3">3</option><option value="2.5">2.5</option><option value="2">2</option><option value="1.5">1.5</option><option value="1">1</option><option value="0.5">0.5</option><option value="0">0</option></select>
            <textarea name="body" maxLength={1000} rows={3} placeholder="Add a note or caption (optional)" className="rounded-xl border border-[#e3dbcf] bg-white p-3 text-sm md:col-span-2" />
            <div className="md:col-span-2"><button className="rounded-full bg-[#29463b] px-6 py-3 text-xs font-bold text-[#f8f3e9]">Publish entry</button></div>
          </form>
          {posts.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#d8d0c4] p-8 text-center text-sm text-[#899087]">Your reviews and listening notes will appear here.</div>
          ) : (
            <div className="mt-5 space-y-4">
              {posts.map((post) => (
                <article key={post.id} className="rounded-2xl border border-[#e7dfd3] bg-[#fbf9f4] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#ad7772]">{post.music_type}</p><h3 className="mt-2 font-display text-xl">{post.music_title}</h3><p className="mt-1 text-xs text-[#899087]">{post.artist_name}</p></div>
                    {post.rating !== null && <span className="rounded-full bg-[#edf0e9] px-3 py-2 text-xs font-bold">{post.rating.toFixed(1)} / 5</span>}
                  </div>
                  {post.body && <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#59685d]">{post.body}</p>}
                  <p className="mt-4 text-[10px] text-[#a09e94]">{new Date(post.created_at).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

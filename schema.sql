-- NOSTUNEA initial relational schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'Listener',
  bio text not null default '',
  avatar_url text,
  is_private boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (username is null or username ~ '^[a-zA-Z0-9_.]{3,24}$')
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null default '',
  music_title text not null,
  artist_name text not null,
  music_type text not null default 'song' check (music_type in ('song','album','artist','playlist')),
  cover_url text,
  rating numeric(2,1) check (rating is null or (rating >= 0 and rating <= 5)),
  visibility text not null default 'public' check (visibility in ('public','followers','private')),
  created_at timestamptz not null default now()
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followed_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'accepted' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);

create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text not null default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections(id) on delete cascade,
  music_title text not null,
  artist_name text not null,
  music_type text not null default 'song' check (music_type in ('song','album','artist','playlist')),
  cover_url text,
  position integer not null default 0,
  added_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists posts_user_id_idx on public.posts(user_id);
create index if not exists comments_post_id_idx on public.comments(post_id, created_at);
create index if not exists collections_user_id_idx on public.collections(user_id);

-- Automatically create a profile for every new auth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', 'Listener'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;

-- Profiles: public profile fields readable; owners can edit their own.
create policy "Profiles are readable" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Posts: public posts readable; owner can manage their own.
create policy "Public posts readable" on public.posts for select using (
  visibility = 'public' or user_id = auth.uid() or
  (visibility = 'followers' and exists (
    select 1 from public.follows f where f.follower_id = auth.uid() and f.followed_id = posts.user_id and f.status = 'accepted'
  ))
);
create policy "Users create own posts" on public.posts for insert with check (auth.uid() = user_id);
create policy "Users update own posts" on public.posts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own posts" on public.posts for delete using (auth.uid() = user_id);

create policy "Follow relationships visible to participants" on public.follows for select using (auth.uid() = follower_id or auth.uid() = followed_id);
create policy "Users request follows" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Participants update follows" on public.follows for update using (auth.uid() = followed_id or auth.uid() = follower_id);
create policy "Followers can unfollow" on public.follows for delete using (auth.uid() = follower_id or auth.uid() = followed_id);

create policy "Likes readable" on public.likes for select using (true);
create policy "Users like as themselves" on public.likes for insert with check (auth.uid() = user_id);
create policy "Users unlike as themselves" on public.likes for delete using (auth.uid() = user_id);

create policy "Comments readable when post readable" on public.comments for select using (
  exists (select 1 from public.posts p where p.id = comments.post_id)
);
create policy "Users comment as themselves" on public.comments for insert with check (auth.uid() = user_id);
create policy "Users delete own comments" on public.comments for delete using (auth.uid() = user_id);

create policy "Public collections readable or owner" on public.collections for select using (is_public = true or auth.uid() = user_id);
create policy "Users create collections" on public.collections for insert with check (auth.uid() = user_id);
create policy "Users manage own collections" on public.collections for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own collections" on public.collections for delete using (auth.uid() = user_id);

create policy "Items readable through collection" on public.collection_items for select using (
  exists (select 1 from public.collections c where c.id = collection_items.collection_id and (c.is_public = true or c.user_id = auth.uid()))
);
create policy "Owners add collection items" on public.collection_items for insert with check (
  exists (select 1 from public.collections c where c.id = collection_items.collection_id and c.user_id = auth.uid())
);
create policy "Owners update collection items" on public.collection_items for update using (
  exists (select 1 from public.collections c where c.id = collection_items.collection_id and c.user_id = auth.uid())
);
create policy "Owners delete collection items" on public.collection_items for delete using (
  exists (select 1 from public.collections c where c.id = collection_items.collection_id and c.user_id = auth.uid())
);

-- Mokuroku Supabase Schema, Indexes, RLS Policies, Storage & Starter Seed
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Shared Catalogue (Books & Podcasts)
create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('book', 'podcast')),
  title text not null,
  creator text not null default 'Unknown',
  year integer,
  category text,
  isbn text,
  cover_url text,
  source text,
  description text,
  links jsonb default '[]'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

-- 2. User Item State (Read/Listened, Like, Queue, Rating)
create table if not exists public.user_item_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  is_read boolean default false,
  is_liked boolean default false,
  in_queue boolean default false,
  rating numeric(2,1) default 0 check (rating >= 0 and rating <= 5),
  updated_at timestamptz default now(),
  unique(user_id, item_id)
);

-- 3. Diary Logs & Reviews
create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  log_date date not null default current_date,
  rating numeric(2,1) default 0 check (rating >= 0 and rating <= 5),
  review_text text,
  is_reread boolean default false,
  is_liked boolean default false,
  created_at timestamptz default now()
);

-- 4. Custom Lists
create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  item_ids uuid[] default '{}',
  created_at timestamptz default now()
);

-- Performance Indexes
create index if not exists idx_catalog_items_type on public.catalog_items(type);
create index if not exists idx_user_item_states_user_item on public.user_item_states(user_id, item_id);
create index if not exists idx_diary_entries_user_date on public.diary_entries(user_id, log_date desc);
create index if not exists idx_diary_entries_item on public.diary_entries(item_id);
create index if not exists idx_lists_user on public.lists(user_id);

-- Enable Row Level Security (RLS)
alter table public.catalog_items enable row level security;
alter table public.user_item_states enable row level security;
alter table public.diary_entries enable row level security;
alter table public.lists enable row level security;

-- Policies: catalog_items (anyone can read, logged-in users can add)
drop policy if exists "Public read catalog" on public.catalog_items;
create policy "Public read catalog" on public.catalog_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users insert catalog" on public.catalog_items;
create policy "Authenticated users insert catalog" on public.catalog_items
  for insert
  to authenticated
  with check ((select auth.uid()) is not null);

-- Policies: user_item_states (users manage only their own)
drop policy if exists "Users manage own item states" on public.user_item_states;
create policy "Users manage own item states" on public.user_item_states
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Policies: diary_entries (users manage only their own)
drop policy if exists "Users manage own diary" on public.diary_entries;
create policy "Users manage own diary" on public.diary_entries
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Policies: lists (users manage only their own)
drop policy if exists "Users manage own lists" on public.lists;
create policy "Users manage own lists" on public.lists
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Storage Bucket for Custom Cover Uploads ('covers')
insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read covers" on storage.objects;
create policy "Public read covers" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'covers');

drop policy if exists "Authenticated upload covers" on storage.objects;
create policy "Authenticated upload covers" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'covers' and (select auth.uid()) is not null);

drop policy if exists "Authenticated update covers" on storage.objects;
create policy "Authenticated update covers" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'covers' and (select auth.uid()) = owner)
  with check (bucket_id = 'covers' and (select auth.uid()) = owner);

-- 5. User Profiles (Unique Username, Avatar, Bio, Featured Books)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text,
  bio text,
  avatar_url text,
  featured_item_ids uuid[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,24}$')
);

create unique index if not exists idx_profiles_username_lower
  on public.profiles (lower(username));

-- 6. Friendships & Friend Requests
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint friendships_no_self check (requester_id <> addressee_id)
);

create unique index if not exists idx_friendships_unique_pair
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

create index if not exists idx_friendships_requester on public.friendships(requester_id);
create index if not exists idx_friendships_addressee on public.friendships(addressee_id);

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;

drop policy if exists "Public read profiles" on public.profiles;
create policy "Public read profiles" on public.profiles
  for select to anon, authenticated using (true);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Read accepted or own friendships" on public.friendships;
create policy "Read accepted or own friendships" on public.friendships
  for select to anon, authenticated
  using (
    status = 'accepted'
    or (select auth.uid()) = requester_id
    or (select auth.uid()) = addressee_id
  );

drop policy if exists "Users send friend requests" on public.friendships;
create policy "Users send friend requests" on public.friendships
  for insert to authenticated
  with check ((select auth.uid()) = requester_id and status = 'pending');

drop policy if exists "Addressee responds to friend requests" on public.friendships;
create policy "Addressee responds to friend requests" on public.friendships
  for update to authenticated
  using ((select auth.uid()) = addressee_id)
  with check ((select auth.uid()) = addressee_id and status in ('accepted', 'declined'));

drop policy if exists "Participants remove friendship" on public.friendships;
create policy "Participants remove friendship" on public.friendships
  for delete to authenticated
  using ((select auth.uid()) = requester_id or (select auth.uid()) = addressee_id);

-- Public read policies for shared profile links (?u=username)
drop policy if exists "Public read user item states" on public.user_item_states;
create policy "Public read user item states" on public.user_item_states
  for select to anon, authenticated using (true);

drop policy if exists "Public read diary entries" on public.diary_entries;
create policy "Public read diary entries" on public.diary_entries
  for select to anon, authenticated using (true);

drop policy if exists "Public read lists" on public.lists;
create policy "Public read lists" on public.lists
  for select to anon, authenticated using (true);

-- Storage Bucket for Profile Avatars ('avatars')
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars" on storage.objects
  for select to anon, authenticated using (bucket_id = 'avatars');

drop policy if exists "Authenticated upload avatars" on storage.objects;
create policy "Authenticated upload avatars" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (select auth.uid()) is not null);

drop policy if exists "Authenticated update avatars" on storage.objects;
create policy "Authenticated update avatars" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (select auth.uid()) = owner)
  with check (bucket_id = 'avatars' and (select auth.uid()) = owner);

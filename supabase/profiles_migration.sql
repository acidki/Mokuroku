-- Mokuroku Profiles, Featured Books, Friend Requests & Public Profile Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

-- 1. User Profiles (Unique Username, Avatar, Bio, Featured Books)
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

-- 2. Friendships & Friend Requests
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

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;

-- Profiles RLS: anyone can view public profiles; users insert/update only their own
drop policy if exists "Public read profiles" on public.profiles;
create policy "Public read profiles" on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Friendships RLS: accepted friendships are public for counts; pending/declined visible to participants
drop policy if exists "Read accepted or own friendships" on public.friendships;
create policy "Read accepted or own friendships" on public.friendships
  for select
  to anon, authenticated
  using (
    status = 'accepted'
    or (select auth.uid()) = requester_id
    or (select auth.uid()) = addressee_id
  );

drop policy if exists "Users send friend requests" on public.friendships;
create policy "Users send friend requests" on public.friendships
  for insert
  to authenticated
  with check ((select auth.uid()) = requester_id and status = 'pending');

drop policy if exists "Addressee responds to friend requests" on public.friendships;
create policy "Addressee responds to friend requests" on public.friendships
  for update
  to authenticated
  using ((select auth.uid()) = addressee_id)
  with check ((select auth.uid()) = addressee_id and status in ('accepted', 'declined'));

drop policy if exists "Participants remove friendship" on public.friendships;
create policy "Participants remove friendship" on public.friendships
  for delete
  to authenticated
  using ((select auth.uid()) = requester_id or (select auth.uid()) = addressee_id);

-- Allow public read on user_item_states, diary_entries, and lists so shared profile links (?u=username) work
drop policy if exists "Public read user item states" on public.user_item_states;
create policy "Public read user item states" on public.user_item_states
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read diary entries" on public.diary_entries;
create policy "Public read diary entries" on public.diary_entries
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read lists" on public.lists;
create policy "Public read lists" on public.lists
  for select
  to anon, authenticated
  using (true);

-- Storage Bucket for Profile Avatars ('avatars')
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated upload avatars" on storage.objects;
create policy "Authenticated upload avatars" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'avatars' and (select auth.uid()) is not null);

drop policy if exists "Authenticated update avatars" on storage.objects;
create policy "Authenticated update avatars" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'avatars' and (select auth.uid()) = owner)
  with check (bucket_id = 'avatars' and (select auth.uid()) = owner);

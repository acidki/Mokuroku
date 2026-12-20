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

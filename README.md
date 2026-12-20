# Mokuroku

A Letterboxd-inspired dark-themed web application for discovering, tracking, reviewing, and cataloging **Books** and **Podcasts**, powered by React, Tailwind CSS, and Supabase.

## Features
- **Discover View**: Hero stats (`Books Read`, `Podcasts Listened`, `Likes`), 2:3 portrait book posters with real Open Library Covers API artwork (`covers.openlibrary.org`) + loading shimmers & styled CSS fallbacks, and 16:9 podcast cards with YouTube badges.
- **Instant Predictive Search & YouTube Podcast Fallback**: Filter pills (`All | Books | Podcasts`), live search filtering, YouTube-style `"Is this your podcast?"` one-click `"Yes, add & select"`, and `"+ Can't find it? Add to catalogue"`.
- **Add Missing Book / Podcast Modal**: Auto-fetches & previews Open Library covers from ISBN-10/13, uploads custom cover images to Supabase Storage (`covers` bucket), and supports dynamic `"Where to find it"` links.
- **Item Detail & Logging Modal**: Read/Listened, Like, and Queue toggles, interactive half-star ratings (`0.5`–`5.0`), `"Log to Diary"` form, and per-item Logs & Reviews feed.
- **Diary, Lists & Queue Views**: Chronological diary table, curated + custom user lists with `"New List"` picker modal, and filterable Queue shelf.
- **Read-Only Fallback**: Works smoothly while logged out (or before Supabase credentials are added) and prompts to sign in when saving logs or ratings.

## Supabase Setup
1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (found in **Project Settings → API**).
3. Open **SQL Editor → New Query** in Supabase and run [`supabase/schema.sql`](./supabase/schema.sql). This creates `catalog_items`, `user_item_states`, `diary_entries`, `lists`, RLS policies, indexes, and the public `covers` Storage bucket + policies.
4. Ensure **Authentication → Providers → Email** is enabled.

## Local Development
```bash
npm install
npm run dev
```

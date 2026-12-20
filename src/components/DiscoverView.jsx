import React from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Check,
  Headphones,
  Heart,
  LogIn,
  Plus,
  Sparkles,
} from 'lucide-react';
import { YouTubeIcon } from './YouTubeIcon';
import { CoverArt } from './CoverArt';
import { StarDisplay } from './StarRating';

export function DiscoverView({
  books,
  podcasts,
  itemStates,
  stats,
  user,
  catalogLoading,
  onSelectItem,
  onQuickToggle,
  onOpenAuth,
  onOpenAddModal,
}) {
  return (
    <div className="space-y-10">
      {/* Hero Banner with User Stats */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1e2329] via-[#181c22] to-[#14181c] p-6 sm:p-8 shadow-2xl">
        {/* Decorative subtle color orbs */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#00e054]/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#40bcf4]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#14181c]/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#00e054]">
              <Sparkles className="h-3.5 w-3.5" />
              Personal Books &amp; Podcasts Journal
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
              Track every page turned and every episode heard.
            </h1>

            <p className="text-sm text-[#9ab] leading-relaxed">
              Log your reading &amp; listening diary, rate with half-stars, curate custom lists, and queue up what comes next.
            </p>

            {!user && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#00e054] px-4 py-2 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] transition-colors cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In to Save Logs
                </button>
                <span className="text-xs text-[#678]">
                  Browsing public catalogue in read-only mode
                </span>
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-xl border border-white/10 bg-[#14181c]/80 px-4 py-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[#00e054] mb-1">
                <BookOpen className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.booksRead}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9ab]">
                Books Read
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#14181c]/80 px-4 py-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[#40bcf4] mb-1">
                <Headphones className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.podcastsListened}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9ab]">
                Podcasts Listened
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#14181c]/80 px-4 py-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[#ff8000] mb-1">
                <Heart className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.likes}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9ab]">
                Likes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Books Grid (2:3 Portrait Poster Cards) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#00e054]" />
              Popular Books
            </h2>
            <p className="text-xs text-[#678]">
              {books.length} titles · Click any poster to rate, log, or review
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAddModal('', 'book')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00e054] hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Book
          </button>
        </div>

        {catalogLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[2/3] rounded-xl cover-shimmer border border-white/10"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {books.map((book) => {
              const state = itemStates[book.id];
              const isRead = Boolean(state?.is_read);
              const isLiked = Boolean(state?.is_liked);
              const inQueue = Boolean(state?.in_queue);
              const rating = Number(state?.rating || 0);

              return (
                <div key={book.id} className="group flex flex-col">
                  <div
                    onClick={() => onSelectItem(book)}
                    className="poster-card relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#2c3440] cursor-pointer"
                  >
                    <CoverArt item={book} />

                    {/* Top Status Badges */}
                    {(isRead || isLiked || inQueue) && (
                      <div className="absolute left-2 top-2 z-20 flex items-center gap-1 rounded-full bg-[#14181c]/85 px-2 py-1 backdrop-blur-sm border border-white/10">
                        {isRead && <Check className="h-3 w-3 text-[#00e054]" strokeWidth={3} />}
                        {isLiked && (
                          <Heart className="h-3 w-3 text-[#ff8000]" fill="currentColor" />
                        )}
                        {inQueue && <BookmarkPlus className="h-3 w-3 text-[#40bcf4]" />}
                      </div>
                    )}

                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/35 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <div className="flex items-center justify-center gap-1.5 pb-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickToggle(book, 'is_read');
                          }}
                          title={isRead ? 'Read' : 'Mark Read'}
                          className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                            isRead
                              ? 'bg-[#00e054] text-[#14181c]'
                              : 'bg-[#1e2329]/90 text-white hover:bg-[#00e054] hover:text-[#14181c]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickToggle(book, 'is_liked');
                          }}
                          title={isLiked ? 'Liked' : 'Like'}
                          className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                            isLiked
                              ? 'bg-[#ff8000] text-[#14181c]'
                              : 'bg-[#1e2329]/90 text-white hover:bg-[#ff8000] hover:text-[#14181c]'
                          }`}
                        >
                          <Heart
                            className="h-3.5 w-3.5"
                            fill={isLiked ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickToggle(book, 'in_queue');
                          }}
                          title={inQueue ? 'In Queue' : 'Add to Queue'}
                          className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                            inQueue
                              ? 'bg-[#40bcf4] text-[#14181c]'
                              : 'bg-[#1e2329]/90 text-white hover:bg-[#40bcf4] hover:text-[#14181c]'
                          }`}
                        >
                          <BookmarkPlus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-2 px-0.5">
                    <button
                      type="button"
                      onClick={() => onSelectItem(book)}
                      className="block w-full truncate text-left text-xs font-semibold text-white hover:text-[#00e054] transition-colors cursor-pointer"
                    >
                      {book.title}
                    </button>
                    <div className="mt-0.5 flex items-center justify-between gap-1">
                      <span className="truncate text-[11px] text-[#9ab]">{book.creator}</span>
                      {rating > 0 && <StarDisplay rating={rating} size={10} />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Popular Podcasts Grid (16:9 Landscape Cards with YouTube Badges) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Headphones className="h-4 w-4 text-[#40bcf4]" />
              Popular Podcasts
            </h2>
            <p className="text-xs text-[#678]">
              {podcasts.length} shows · Video &amp; audio podcasts tracked alongside your reading
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAddModal('', 'podcast')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#40bcf4] hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Podcast
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {podcasts.map((podcast) => {
            const state = itemStates[podcast.id];
            const isListened = Boolean(state?.is_read);
            const isLiked = Boolean(state?.is_liked);
            const inQueue = Boolean(state?.in_queue);
            const rating = Number(state?.rating || 0);

            return (
              <div key={podcast.id} className="group flex flex-col">
                <div
                  onClick={() => onSelectItem(podcast)}
                  className="podcast-card relative aspect-video w-full overflow-hidden rounded-xl bg-[#2c3440] cursor-pointer"
                >
                  <CoverArt item={podcast} />

                  {/* YouTube Badge */}
                  <div className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-bold text-white border border-white/10 backdrop-blur-sm">
                    <YouTubeIcon className="h-3 w-3 text-red-500" />
                    YouTube
                  </div>

                  {/* Top-left user state pills */}
                  {(isListened || isLiked || inQueue) && (
                    <div className="absolute left-2.5 top-2.5 z-20 flex items-center gap-1 rounded-full bg-[#14181c]/85 px-2 py-1 backdrop-blur-sm border border-white/10">
                      {isListened && (
                        <Check className="h-3 w-3 text-[#00e054]" strokeWidth={3} />
                      )}
                      {isLiked && (
                        <Heart className="h-3 w-3 text-[#ff8000]" fill="currentColor" />
                      )}
                      {inQueue && <BookmarkPlus className="h-3 w-3 text-[#40bcf4]" />}
                    </div>
                  )}

                  {/* Hover Action Bar */}
                  <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-end gap-1.5 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickToggle(podcast, 'is_read');
                      }}
                      title={isListened ? 'Listened' : 'Mark Listened'}
                      className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                        isListened
                          ? 'bg-[#00e054] text-[#14181c]'
                          : 'bg-[#1e2329]/90 text-white hover:bg-[#00e054] hover:text-[#14181c]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickToggle(podcast, 'is_liked');
                      }}
                      title={isLiked ? 'Liked' : 'Like'}
                      className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                        isLiked
                          ? 'bg-[#ff8000] text-[#14181c]'
                          : 'bg-[#1e2329]/90 text-white hover:bg-[#ff8000] hover:text-[#14181c]'
                      }`}
                    >
                      <Heart
                        className="h-3.5 w-3.5"
                        fill={isLiked ? 'currentColor' : 'none'}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickToggle(podcast, 'in_queue');
                      }}
                      title={inQueue ? 'In Queue' : 'Add to Queue'}
                      className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                        inQueue
                          ? 'bg-[#40bcf4] text-[#14181c]'
                          : 'bg-[#1e2329]/90 text-white hover:bg-[#40bcf4] hover:text-[#14181c]'
                      }`}
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="mt-2 px-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectItem(podcast)}
                      className="truncate text-left text-sm font-semibold text-white hover:text-[#40bcf4] transition-colors cursor-pointer"
                    >
                      {podcast.title}
                    </button>
                    {rating > 0 && <StarDisplay rating={rating} size={11} />}
                  </div>
                  <p className="truncate text-xs text-[#9ab]">
                    {podcast.creator} · {podcast.category}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

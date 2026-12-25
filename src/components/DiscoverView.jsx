import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronDown,
  Headphones,
  Heart,
  LogIn,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { YouTubeIcon } from './YouTubeIcon';
import { CoverArt } from './CoverArt';
import { StarDisplay } from './StarRating';

const BOOKS_PAGE_SIZE = 24;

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
  onOpenStatShelf,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookSearch, setBookSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular'); // 'popular' | 'newest' | 'title'
  const [visibleCount, setVisibleCount] = useState(BOOKS_PAGE_SIZE);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const book of books) {
      if (!book.category) continue;
      counts.set(book.category, (counts.get(book.category) || 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
    return ['All', ...sorted];
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    let list = books.filter((book) => {
      if (selectedCategory !== 'All' && book.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        (book.creator || '').toLowerCase().includes(q) ||
        (book.isbn || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'newest') {
      list = [...list].sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
    } else if (sortBy === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [books, selectedCategory, bookSearch, sortBy]);

  const visibleBooks = useMemo(
    () => filteredBooks.slice(0, visibleCount),
    [filteredBooks, visibleCount]
  );

  const regularPodcasts = useMemo(
    () => podcasts.filter((p) => p.source !== 'TED Talks'),
    [podcasts]
  );

  const tedTalks = useMemo(
    () => podcasts.filter((p) => p.source === 'TED Talks'),
    [podcasts]
  );

  const hasMoreBooks = visibleCount < filteredBooks.length;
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

          {/* Clickable Stats Cards -> directly open Read Books / Listened / Likes lists */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpenStatShelf('read_books')}
              className="group rounded-xl border border-white/10 bg-[#14181c]/80 px-4 py-3.5 text-center transition-all hover:border-[#00e054]/60 hover:bg-[#192027] cursor-pointer"
              title="View every book you've read"
            >
              <div className="flex items-center justify-center gap-1.5 text-[#00e054] mb-1">
                <BookOpen className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.booksRead}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9ab]">
                Books Read
              </p>
              <p className="mt-1 text-[10px] font-semibold text-[#00e054] opacity-80 group-hover:opacity-100">
                View list →
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenStatShelf('listened')}
              className="group rounded-xl border border-white/10 bg-[#14181c]/80 px-4 py-3.5 text-center transition-all hover:border-[#40bcf4]/60 hover:bg-[#192027] cursor-pointer"
              title="View podcasts & TED Talks you've listened to"
            >
              <div className="flex items-center justify-center gap-1.5 text-[#40bcf4] mb-1">
                <Headphones className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.podcastsListened}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9ab]">
                Podcasts Listened
              </p>
              <p className="mt-1 text-[10px] font-semibold text-[#40bcf4] opacity-80 group-hover:opacity-100">
                View list →
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenStatShelf('likes')}
              className="group rounded-xl border border-white/10 bg-[#14181c]/80 px-4 py-3.5 text-center transition-all hover:border-[#ff8000]/60 hover:bg-[#192027] cursor-pointer"
              title="View all your likes"
            >
              <div className="flex items-center justify-center gap-1.5 text-[#ff8000] mb-1">
                <Heart className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.likes}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#9ab]">
                Likes
              </p>
              <p className="mt-1 text-[10px] font-semibold text-[#ff8000] opacity-80 group-hover:opacity-100">
                View list →
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Popular Books Grid (2:3 Portrait Poster Cards) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#00e054]" />
              Popular Books
            </h2>
            <p className="text-xs text-[#678]">
              Showing {visibleBooks.length} of {filteredBooks.length.toLocaleString()} titles · Click any poster to rate, log, or review
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#678]" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => {
                  setBookSearch(e.target.value);
                  setVisibleCount(BOOKS_PAGE_SIZE);
                }}
                placeholder="Filter books..."
                className="w-40 sm:w-48 rounded-lg border border-white/10 bg-[#1e2329] py-1.5 pl-8 pr-7 text-xs text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
              />
              {bookSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setBookSearch('');
                    setVisibleCount(BOOKS_PAGE_SIZE);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#678] hover:text-white cursor-pointer"
                  aria-label="Clear book filter"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setVisibleCount(BOOKS_PAGE_SIZE);
              }}
              aria-label="Sort books"
              className="rounded-lg border border-white/10 bg-[#1e2329] px-2.5 py-1.5 text-xs font-medium text-[#e1e6ea] focus:border-[#00e054] focus:outline-none cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Year</option>
              <option value="title">Title A–Z</option>
            </select>

            <button
              type="button"
              onClick={() => onOpenAddModal('', 'book')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00e054] hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Book
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setVisibleCount(BOOKS_PAGE_SIZE);
                }}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#00e054] text-[#14181c]'
                    : 'border border-white/10 bg-[#1e2329] text-[#9ab] hover:text-white hover:border-white/25'
                }`}
              >
                {cat}
              </button>
            );
          })}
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
        ) : visibleBooks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#1e2329]/50 p-8 text-center text-xs text-[#9ab]">
            No books match your current filter. Try clearing the search or choosing another category.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {visibleBooks.map((book) => {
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

            {hasMoreBooks && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + BOOKS_PAGE_SIZE)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#1e2329] px-5 py-2.5 text-xs font-bold text-white hover:border-[#00e054]/60 hover:bg-[#2c3440] transition-colors cursor-pointer"
                >
                  <ChevronDown className="h-4 w-4 text-[#00e054]" />
                  Load More Books ({filteredBooks.length - visibleBooks.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Popular Podcasts Area (Shows + TED Talks Segment) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Headphones className="h-4 w-4 text-[#40bcf4]" />
              Popular Podcasts
            </h2>
            <p className="text-xs text-[#678]">
              {regularPodcasts.length} shows · Video &amp; audio podcasts tracked alongside your reading
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAddModal('', 'podcast', 'YouTube')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#40bcf4] hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Podcast
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {regularPodcasts.map((podcast) => {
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

        {/* Dedicated Impactful TED Talks Segment inside the Podcast Area */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#181d23] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center rounded bg-[#eb0028] px-2 py-0.5 font-display text-xs font-extrabold tracking-tight text-white">
                  TED
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold uppercase tracking-wider text-white">
                  Impactful &amp; Life-Changing TED Talks
                </h3>
              </div>
              <p className="mt-1 text-xs text-[#9ab]">
                {tedTalks.length} essential talks on creativity, vulnerability, leadership, grit, and happiness
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAddModal('', 'podcast', 'TED Talks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff8000] hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add TED Talk
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {tedTalks.map((talk) => {
              const state = itemStates[talk.id];
              const isListened = Boolean(state?.is_read);
              const isLiked = Boolean(state?.is_liked);
              const inQueue = Boolean(state?.in_queue);
              const rating = Number(state?.rating || 0);

              return (
                <div key={talk.id} className="group flex flex-col">
                  <div
                    onClick={() => onSelectItem(talk)}
                    className="podcast-card relative aspect-video w-full overflow-hidden rounded-xl bg-[#2c3440] cursor-pointer"
                  >
                    <CoverArt item={talk} />

                    {/* TED + YouTube Badge */}
                    <div className="absolute right-2 top-2 z-20 inline-flex items-center gap-1 rounded-md bg-black/85 px-1.5 py-0.5 text-[10px] font-bold text-white border border-white/10 backdrop-blur-sm">
                      <span className="text-[#eb0028] font-extrabold">TED</span>
                      <YouTubeIcon className="h-2.5 w-2.5 text-red-500" />
                    </div>

                    {/* Top-left user state pills */}
                    {(isListened || isLiked || inQueue) && (
                      <div className="absolute left-2 top-2 z-20 flex items-center gap-1 rounded-full bg-[#14181c]/85 px-2 py-0.5 backdrop-blur-sm border border-white/10">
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
                    <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-end gap-1.5 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickToggle(talk, 'is_read');
                        }}
                        title={isListened ? 'Watched / Listened' : 'Mark Watched'}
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
                          onQuickToggle(talk, 'is_liked');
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
                          onQuickToggle(talk, 'in_queue');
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
                        onClick={() => onSelectItem(talk)}
                        className="line-clamp-1 text-left text-xs font-semibold text-white hover:text-[#ff8000] transition-colors cursor-pointer"
                      >
                        {talk.title}
                      </button>
                      {rating > 0 && <StarDisplay rating={rating} size={10} />}
                    </div>
                    <p className="truncate text-[11px] text-[#9ab]">
                      {talk.creator}
                      {talk.year ? ` · ${talk.year}` : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

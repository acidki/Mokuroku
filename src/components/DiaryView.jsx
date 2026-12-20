import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Headphones,
  Heart,
  LogIn,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { CoverArt } from './CoverArt';
import { StarDisplay } from './StarRating';

export function DiaryView({
  diaryEntries,
  catalogItems,
  user,
  loading,
  onSelectItem,
  onDeleteEntry,
  onOpenAuth,
  onBrowseDiscover,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'book' | 'podcast'

  const itemMap = useMemo(() => {
    const map = new Map();
    for (const item of catalogItems) {
      map.set(item.id, item);
    }
    return map;
  }, [catalogItems]);

  const filteredEntries = useMemo(() => {
    return diaryEntries.filter((entry) => {
      const item = itemMap.get(entry.item_id);
      if (!item) return false;
      if (filter !== 'all' && item.type !== filter) return false;
      return true;
    });
  }, [diaryEntries, filter, itemMap]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-10 text-center">
        <Calendar className="mx-auto h-10 w-10 text-[#00e054] mb-3" />
        <h2 className="font-display text-xl font-bold text-white">Your Reading &amp; Listening Diary</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9ab]">
          Sign in to keep a chronological timeline of every book and podcast you finish, complete with dates, half-star ratings, and reviews.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#00e054] px-5 py-2.5 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          Sign In to View Diary
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-[#00e054]" />
            Diary
          </h1>
          <p className="text-xs text-[#9ab] mt-0.5">
            Chronological log of every book and podcast you&apos;ve recorded
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg bg-[#1e2329] p-1 border border-white/10">
          {[
            { id: 'all', label: 'All' },
            { id: 'book', label: 'Books' },
            { id: 'podcast', label: 'Podcasts' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filter === pill.id
                  ? 'bg-[#00e054] text-[#14181c]'
                  : 'text-[#9ab] hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl cover-shimmer border border-white/10" />
          ))}
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center">
          <p className="text-sm text-[#9ab]">
            You haven&apos;t logged any {filter === 'all' ? 'entries' : `${filter}s`} to your diary yet.
          </p>
          <button
            type="button"
            onClick={onBrowseDiscover}
            className="mt-4 rounded-lg bg-[#2c3440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#374150] cursor-pointer"
          >
            Browse Discover Catalogue
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1e2329]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-[#181c22] text-[11px] font-semibold uppercase tracking-wider text-[#678]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4 text-center">Like</th>
                  <th className="py-3 px-4 text-center">Re-read</th>
                  <th className="py-3 px-4">Review</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredEntries.map((entry) => {
                  const item = itemMap.get(entry.item_id);
                  if (!item) return null;
                  const isPodcast = item.type === 'podcast';

                  return (
                    <tr
                      key={entry.id}
                      onClick={() => onSelectItem(item)}
                      className="hover:bg-[#2c3440]/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#9ab]">
                        {entry.log_date}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`shrink-0 overflow-hidden rounded border border-white/10 ${
                              isPodcast ? 'h-9 w-16' : 'h-12 w-8'
                            }`}
                          >
                            <CoverArt item={item} showTypeFallbackBadge={false} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate max-w-[200px]">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#9ab] truncate max-w-[200px]">
                              {item.creator}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isPodcast
                              ? 'bg-[#40bcf4]/15 text-[#40bcf4]'
                              : 'bg-[#00e054]/15 text-[#00e054]'
                          }`}
                        >
                          {isPodcast ? (
                            <Headphones className="h-3 w-3" />
                          ) : (
                            <BookOpen className="h-3 w-3" />
                          )}
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {Number(entry.rating) > 0 ? (
                          <StarDisplay rating={entry.rating} size={13} />
                        ) : (
                          <span className="text-xs text-[#678]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {entry.is_liked ? (
                          <Heart
                            className="mx-auto h-4 w-4 text-[#ff8000]"
                            fill="currentColor"
                          />
                        ) : (
                          <span className="text-xs text-[#678]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {entry.is_reread ? (
                          <RotateCcw
                            className="mx-auto h-4 w-4 text-[#40bcf4]"
                            title={isPodcast ? 'Re-listen' : 'Re-read'}
                          />
                        ) : (
                          <span className="text-xs text-[#678]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        {entry.review_text ? (
                          <p className="line-clamp-2 text-xs text-[#d3dce4]">
                            {entry.review_text}
                          </p>
                        ) : (
                          <span className="text-xs italic text-[#678]">No review text</span>
                        )}
                      </td>
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          className="rounded p-1.5 text-[#678] hover:bg-[#14181c] hover:text-red-400 cursor-pointer"
                          title="Delete diary log"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

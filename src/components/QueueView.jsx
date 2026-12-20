import React, { useMemo, useState } from 'react';
import { Bookmark, Check, LogIn, Trash2 } from 'lucide-react';
import { CoverArt } from './CoverArt';

export function QueueView({
  catalogItems,
  itemStates,
  user,
  onSelectItem,
  onQuickToggle,
  onOpenAuth,
  onBrowseDiscover,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'book' | 'podcast'

  const queuedItems = useMemo(() => {
    return catalogItems.filter((item) => {
      const state = itemStates[item.id];
      if (!state?.in_queue) return false;
      if (filter !== 'all' && item.type !== filter) return false;
      return true;
    });
  }, [catalogItems, filter, itemStates]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-10 text-center">
        <Bookmark className="mx-auto h-10 w-10 text-[#40bcf4] mb-3" />
        <h2 className="font-display text-xl font-bold text-white">Your Up-Next Queue</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9ab]">
          Sign in to save books to read later and podcast episodes to listen to on your next commute.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#40bcf4] px-5 py-2.5 text-xs font-bold text-[#14181c] hover:bg-[#2daee8] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          Sign In to View Queue
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
            <Bookmark className="h-5 w-5 text-[#40bcf4]" />
            Queue
          </h1>
          <p className="text-xs text-[#9ab] mt-0.5">
            Saved books &amp; podcasts waiting for you ({queuedItems.length})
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
                  ? 'bg-[#40bcf4] text-[#14181c]'
                  : 'text-[#9ab] hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {queuedItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center">
          <p className="text-sm text-[#9ab]">
            Your queue is empty{filter !== 'all' ? ` for ${filter}s` : ''}.
          </p>
          <button
            type="button"
            onClick={onBrowseDiscover}
            className="mt-4 rounded-lg bg-[#2c3440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#374150] cursor-pointer"
          >
            Discover Something New
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {queuedItems.map((item) => {
            const isPodcast = item.type === 'podcast';
            const isRead = Boolean(itemStates[item.id]?.is_read);

            return (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="flex gap-3.5 rounded-xl border border-white/10 bg-[#1e2329] p-3.5 hover:border-[#40bcf4]/50 transition-colors cursor-pointer"
              >
                <div
                  className={`shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#2c3440] ${
                    isPodcast ? 'h-20 w-32' : 'h-28 w-20'
                  }`}
                >
                  <CoverArt item={item} />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        isPodcast
                          ? 'bg-[#40bcf4]/15 text-[#40bcf4]'
                          : 'bg-[#00e054]/15 text-[#00e054]'
                      }`}
                    >
                      {item.type}
                    </span>
                    <h3 className="mt-1 truncate font-display text-sm font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="truncate text-xs text-[#9ab]">{item.creator}</p>
                  </div>

                  <div
                    className="flex items-center gap-2 pt-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onQuickToggle(item, 'is_read')}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        isRead
                          ? 'bg-[#00e054] text-[#14181c]'
                          : 'bg-[#2c3440] text-white hover:bg-[#00e054] hover:text-[#14181c]'
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      {isPodcast ? (isRead ? 'Listened' : 'Mark Listened') : isRead ? 'Read' : 'Mark Read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickToggle(item, 'in_queue')}
                      className="rounded-md bg-[#14181c] p-1.5 text-[#9ab] hover:text-red-400 cursor-pointer"
                      title="Remove from Queue"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

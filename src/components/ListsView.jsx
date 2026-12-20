import React, { useMemo, useState } from 'react';
import { ArrowLeft, Layers, Plus, Sparkles, Trash2 } from 'lucide-react';
import { CoverArt } from './CoverArt';

export function ListsView({
  allLists,
  catalogItems,
  user,
  onSelectItem,
  onOpenNewListModal,
  onDeleteList,
}) {
  const [selectedListId, setSelectedListId] = useState(null);

  const itemMap = useMemo(() => {
    const map = new Map();
    for (const item of catalogItems) {
      map.set(item.id, item);
    }
    return map;
  }, [catalogItems]);

  const activeList = useMemo(
    () => allLists.find((l) => l.id === selectedListId) || null,
    [allLists, selectedListId]
  );

  if (activeList) {
    const items = (activeList.item_ids || [])
      .map((id) => itemMap.get(id))
      .filter(Boolean);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedListId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#40bcf4] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All Lists
            </button>
            <div className="flex items-center gap-2.5 pt-1">
              <h1 className="font-display text-2xl font-bold text-white">{activeList.name}</h1>
              {activeList.isCurated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ff8000]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff8000]">
                  <Sparkles className="h-3 w-3" />
                  Curated
                </span>
              )}
            </div>
            {activeList.description && (
              <p className="text-sm text-[#9ab]">{activeList.description}</p>
            )}
          </div>

          {!activeList.isCurated && user && (
            <button
              type="button"
              onClick={() => {
                onDeleteList(activeList.id);
                setSelectedListId(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete List
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-[#1e2329]/50 p-8 text-center text-sm text-[#9ab]">
            This list doesn&apos;t have any items yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="group cursor-pointer space-y-2"
              >
                <div
                  className={`poster-card overflow-hidden rounded-xl bg-[#2c3440] ${
                    item.type === 'podcast' ? 'aspect-video' : 'aspect-[2/3]'
                  }`}
                >
                  <CoverArt item={item} />
                </div>
                <div>
                  <p className="truncate text-xs font-semibold text-white group-hover:text-[#00e054]">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-[#9ab]">{item.creator}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-[#ff8000]" />
            Lists
          </h1>
          <p className="text-xs text-[#9ab] mt-0.5">
            Curated picks and your own custom collections
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewListModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e054] px-4 py-2 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New List
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {allLists.map((list) => {
          const previewItems = (list.item_ids || [])
            .map((id) => itemMap.get(id))
            .filter(Boolean)
            .slice(0, 4);

          return (
            <div
              key={list.id}
              onClick={() => setSelectedListId(list.id)}
              className="group cursor-pointer rounded-2xl border border-white/10 bg-[#1e2329] p-5 transition-all hover:border-[#00e054]/50 hover:bg-[#232931]"
            >
              {/* Overlapping Cover Strip */}
              <div className="mb-4 flex items-center gap-2">
                {previewItems.length > 0 ? (
                  <div className="flex -space-x-3">
                    {previewItems.map((item) => (
                      <div
                        key={item.id}
                        className="h-20 w-14 overflow-hidden rounded-lg border-2 border-[#1e2329] bg-[#2c3440] shadow-md"
                      >
                        <CoverArt item={item} showTypeFallbackBadge={false} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-white/10 bg-[#14181c] text-xs text-[#678]">
                    Empty List
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-[#00e054] transition-colors">
                      {list.name}
                    </h3>
                    {list.isCurated && (
                      <span className="rounded bg-[#ff8000]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#ff8000]">
                        Curated
                      </span>
                    )}
                  </div>
                  {list.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#9ab]">
                      {list.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 rounded-full bg-[#14181c] px-2.5 py-1 text-[11px] font-mono text-[#9ab]">
                  {(list.item_ids || []).length} items
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

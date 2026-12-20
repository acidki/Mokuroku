import React, { useMemo, useState } from 'react';
import { Check, Loader2, Plus, Search, X } from 'lucide-react';
import { CoverArt } from './CoverArt';

export function NewListModal({ isOpen, catalogItems, user, onClose, onRequireAuth, onCreateList }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [pickerQuery, setPickerQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const filteredItems = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return catalogItems;
    return catalogItems.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        (i.creator || '').toLowerCase().includes(q) ||
        (i.type || '').toLowerCase().includes(q)
    );
  }, [catalogItems, pickerQuery]);

  const visibleItems = useMemo(() => filteredItems.slice(0, 60), [filteredItems]);

  if (!isOpen) return null;

  const toggleItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!name.trim()) {
      setError('Please enter a list name.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateList({
        name,
        description,
        itemIds: selectedIds,
      });
      setName('');
      setDescription('');
      setSelectedIds([]);
      setPickerQuery('');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create list.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-[#1e2329] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Create New List</h2>
            <p className="text-xs text-[#9ab]">
              Curate a collection of books &amp; podcasts around any theme.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#9ab] hover:bg-[#2c3440] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#9ab]">List Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Books That Changed How I Think"
              className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#9ab]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What makes this collection special?"
              className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
            />
          </div>

          {/* Item Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#9ab]">
                Pick Items ({selectedIds.length} selected)
              </label>
              <div className="relative w-52">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#678]" />
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Filter catalogue..."
                  className="w-full rounded-lg border border-white/10 bg-[#14181c] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-white/10 bg-[#14181c] p-2.5 sm:grid-cols-2">
              {visibleItems.map((item) => {
                const selected = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#00e054] bg-[#00e054]/10'
                        : 'border-white/5 bg-[#1e2329] hover:border-white/20'
                    }`}
                  >
                    <div
                      className={`shrink-0 overflow-hidden rounded border border-white/10 ${
                        item.type === 'podcast' ? 'h-8 w-14' : 'h-10 w-7'
                      }`}
                    >
                      <CoverArt item={item} showTypeFallbackBadge={false} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{item.title}</p>
                      <p className="truncate text-[11px] text-[#9ab]">{item.creator}</p>
                    </div>
                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-[#00e054] bg-[#00e054] text-[#14181c]'
                          : 'border-white/20 text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </div>
                  </button>
                );
              })}
            </div>
            {filteredItems.length > visibleItems.length && (
              <p className="text-[11px] text-[#678]">
                Showing {visibleItems.length} of {filteredItems.length.toLocaleString()} items — type to search the full catalogue.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-[#2c3440] px-4 py-2 text-xs font-semibold text-[#9ab] hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e054] px-5 py-2 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {user ? 'Create List' : 'Sign In to Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  Check,
  ExternalLink,
  Heart,
  Loader2,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { YouTubeIcon } from './YouTubeIcon';
import { CoverArt } from './CoverArt';
import { StarDisplay, StarRatingInput } from './StarRating';

export function ItemDetailModal({
  item,
  itemState,
  diaryEntries,
  user,
  isFeatured = false,
  onClose,
  onRequireAuth,
  onUpdateState,
  onToggleFeatured,
  onAddDiaryEntry,
  onDeleteDiaryEntry,
}) {
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isReread, setIsReread] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [diaryRating, setDiaryRating] = useState(0);
  const [savingAction, setSavingAction] = useState(false);
  const [actionError, setActionError] = useState('');
  const [savedBanner, setSavedBanner] = useState('');

  useEffect(() => {
    if (item) {
      setLogDate(new Date().toISOString().slice(0, 10));
      setIsReread(Boolean(itemState?.is_read));
      setReviewText('');
      setDiaryRating(Number(itemState?.rating || 0));
      setActionError('');
      setSavedBanner('');
    }
  }, [item, itemState?.is_read, itemState?.rating]);

  const itemLogs = useMemo(() => {
    if (!item) return [];
    return diaryEntries.filter((entry) => entry.item_id === item.id);
  }, [diaryEntries, item]);

  if (!item) return null;

  const isPodcast = item.type === 'podcast';
  const isRead = Boolean(itemState?.is_read);
  const isLiked = Boolean(itemState?.is_liked);
  const inQueue = Boolean(itemState?.in_queue);
  const currentRating = Number(itemState?.rating || 0);

  const handleToggle = async (field) => {
    setActionError('');
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await onUpdateState(item, { [field]: !itemState?.[field] });
    } catch (err) {
      setActionError(err.message || 'Could not update status.');
    }
  };

  const handleRatingChange = async (nextRating) => {
    setDiaryRating(nextRating);
    setActionError('');
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await onUpdateState(item, { rating: nextRating });
    } catch (err) {
      setActionError(err.message || 'Could not save rating.');
    }
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    setSavedBanner('');

    if (!user) {
      onRequireAuth();
      return;
    }

    setSavingAction(true);
    try {
      await onAddDiaryEntry(item, {
        logDate,
        rating: diaryRating,
        reviewText,
        isReread,
        isLiked,
      });
      setReviewText('');
      setSavedBanner('Logged to your Diary!');
    } catch (err) {
      setActionError(err.message || 'Could not save diary entry.');
    } finally {
      setSavingAction(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-8 w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#1e2329] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-[#14181c]/80 p-2 text-[#9ab] hover:bg-[#2c3440] hover:text-white cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Top Header + Cover + Quick Actions */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12 bg-gradient-to-b from-[#252c36] to-[#1e2329]">
          <div className="sm:col-span-4 flex flex-col items-center">
            <div
              className={`w-full overflow-hidden rounded-xl border border-white/15 shadow-xl ${
                isPodcast ? 'aspect-video' : 'aspect-[2/3] max-w-[200px]'
              }`}
            >
              <CoverArt item={item} />
            </div>
          </div>

          <div className="sm:col-span-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isPodcast
                      ? 'bg-[#40bcf4]/15 text-[#40bcf4]'
                      : 'bg-[#00e054]/15 text-[#00e054]'
                  }`}
                >
                  {isPodcast ? 'Podcast' : 'Book'}
                </span>
                {item.category && (
                  <span className="rounded bg-[#2c3440] px-2 py-0.5 text-[11px] text-[#9ab]">
                    {item.category}
                  </span>
                )}
                {item.source === 'TED Talks' && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#eb0028] px-2 py-0.5 text-[10px] font-extrabold text-white">
                    TED Talks
                  </span>
                )}
                {item.source === 'YouTube' && (
                  <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                    <YouTubeIcon className="h-3 w-3" />
                    YouTube
                  </span>
                )}
                {item.isbn && (
                  <span className="text-[11px] font-mono text-[#678]">ISBN {item.isbn}</span>
                )}
              </div>

              <h2 className="font-display text-2xl font-bold text-white leading-tight">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-[#9ab]">
                {isPodcast ? 'Hosted by ' : 'by '}
                <span className="font-semibold text-white">{item.creator}</span>
                {item.year ? ` · ${item.year}` : ''}
              </p>

              {item.description && (
                <p className="mt-3 text-sm leading-relaxed text-[#c6d0d9]">
                  {item.description}
                </p>
              )}

              {/* External "Where to find it" links */}
              {Array.isArray(item.links) && item.links.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#678] font-semibold">
                    Where to find it:
                  </span>
                  {item.links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#14181c] px-2.5 py-1 text-xs font-medium text-[#9ab] hover:border-[#40bcf4]/50 hover:text-white transition-colors"
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Action Toggles & Half-Star Rating */}
            <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
              {actionError && (
                <p className="text-xs text-red-400">{actionError}</p>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleToggle('is_read')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    isRead
                      ? 'bg-[#00e054] text-[#14181c]'
                      : 'border border-white/10 bg-[#2c3440] text-[#9ab] hover:text-white'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {isPodcast ? (isRead ? 'Listened' : 'Mark Listened') : isRead ? 'Read' : 'Mark Read'}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggle('is_liked')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    isLiked
                      ? 'bg-[#ff8000] text-[#14181c]'
                      : 'border border-white/10 bg-[#2c3440] text-[#9ab] hover:text-white'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" fill={isLiked ? 'currentColor' : 'none'} />
                  {isLiked ? 'Liked' : 'Like'}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggle('in_queue')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    inQueue
                      ? 'bg-[#40bcf4] text-[#14181c]'
                      : 'border border-white/10 bg-[#2c3440] text-[#9ab] hover:text-white'
                  }`}
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  {inQueue ? 'In Queue' : 'Add to Queue'}
                </button>

                {!isPodcast && onToggleFeatured && (
                  <button
                    type="button"
                    onClick={async () => {
                      setActionError('');
                      if (!user) {
                        onRequireAuth();
                        return;
                      }
                      try {
                        await onToggleFeatured(item);
                      } catch (err) {
                        setActionError(err.message || 'Could not update featured book.');
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isFeatured
                        ? 'bg-[#00e054]/20 border border-[#00e054]/50 text-[#00e054]'
                        : 'border border-white/10 bg-[#2c3440] text-[#9ab] hover:text-white'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {isFeatured ? 'Featured ★' : 'Feature on Profile'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs font-semibold text-[#9ab]">Your Rating:</span>
                <StarRatingInput value={currentRating} onChange={handleRatingChange} />
              </div>
            </div>
          </div>
        </div>

        {/* Log to Diary Form & Reviews Feed */}
        <div className="grid grid-cols-1 gap-6 border-t border-white/10 bg-[#14181c]/70 p-6 md:grid-cols-2">
          {/* Log to Diary Form */}
          <form onSubmit={handleLogSubmit} className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#00e054]" />
              Log to Diary
            </h3>

            {!user && (
              <div className="rounded-lg border border-white/10 bg-[#1e2329] p-3 text-xs text-[#9ab]">
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="font-bold text-[#00e054] hover:underline cursor-pointer"
                >
                  Sign in
                </button>{' '}
                to log dates, ratings, and reviews to your personal Diary.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-[#9ab]">
                <span>Date</span>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#1e2329] px-2.5 py-1.5 text-xs text-white focus:border-[#00e054] focus:outline-none"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-xs text-[#9ab] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isReread}
                  onChange={(e) => setIsReread(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#1e2329] accent-[#00e054]"
                />
                <RotateCcw className="h-3.5 w-3.5 text-[#40bcf4]" />
                {isPodcast ? 'Re-listen' : 'Re-read'}
              </label>
            </div>

            <div>
              <textarea
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder={`Write a review or reflection about this ${item.type}...`}
                className="w-full rounded-lg border border-white/10 bg-[#1e2329] p-3 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              {savedBanner ? (
                <span className="text-xs font-semibold text-[#00e054]">{savedBanner}</span>
              ) : (
                <span className="text-[11px] text-[#678]">
                  Rating included: {diaryRating > 0 ? `${diaryRating.toFixed(1)}★` : 'None'}
                </span>
              )}
              <button
                type="submit"
                disabled={savingAction}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e054] px-4 py-2 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] disabled:opacity-60 cursor-pointer"
              >
                {savingAction && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {user ? 'Save Diary Log' : 'Sign In to Log'}
              </button>
            </div>
          </form>

          {/* Reviews & Logs Feed */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#40bcf4]" />
              Your Logs &amp; Reviews ({itemLogs.length})
            </h3>

            {itemLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-[#1e2329]/50 p-5 text-center text-xs text-[#678]">
                No diary entries logged for this {item.type} yet.
              </div>
            ) : (
              <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {itemLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-white/10 bg-[#1e2329] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#9ab]">{entry.log_date}</span>
                        <StarDisplay rating={entry.rating} size={12} />
                        {entry.is_liked && (
                          <Heart className="h-3 w-3 text-[#ff8000]" fill="currentColor" />
                        )}
                        {entry.is_reread && (
                          <span
                            className="inline-flex items-center gap-0.5 text-[10px] text-[#40bcf4]"
                            title={isPodcast ? 'Re-listen' : 'Re-read'}
                          >
                            <RotateCcw className="h-2.5 w-2.5" />
                            {isPodcast ? 'Re-listen' : 'Re-read'}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteDiaryEntry(entry.id)}
                        className="text-[#678] hover:text-red-400 cursor-pointer"
                        title="Delete log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {entry.review_text && (
                      <p className="mt-2 leading-relaxed text-[#e1e6ea]">
                        {entry.review_text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

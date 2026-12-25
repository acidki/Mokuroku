import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { uploadAvatarToStorage } from '../lib/supabase';
import { sanitizeUsername } from '../hooks/useMokurokuData';
import { CoverArt } from './CoverArt';

export function EditProfileModal({
  isOpen,
  user,
  profile,
  books,
  onClose,
  onCheckUsername,
  onSaveProfile,
}) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [featuredIds, setFeaturedIds] = useState([]);
  const [bookQuery, setBookQuery] = useState('');

  const [usernameStatus, setUsernameStatus] = useState('idle'); // 'idle' | 'checking' | 'available' | 'taken' | 'invalid'
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setUsername(profile?.username || '');
      setDisplayName(profile?.display_name || '');
      setBio(profile?.bio || '');
      setAvatarUrl(profile?.avatar_url || '');
      setFeaturedIds(Array.isArray(profile?.featured_item_ids) ? profile.featured_item_ids : []);
      setBookQuery('');
      setError('');
      setUsernameStatus('idle');
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const clean = sanitizeUsername(username);
    if (!clean || clean.length < 3) {
      setUsernameStatus(username ? 'invalid' : 'idle');
      return undefined;
    }
    if (clean === profile?.username) {
      setUsernameStatus('available');
      return undefined;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      const ok = await onCheckUsername(clean);
      setUsernameStatus(ok ? 'available' : 'taken');
    }, 350);

    return () => clearTimeout(timer);
  }, [username, isOpen, onCheckUsername, profile?.username]);

  const bookMap = useMemo(() => {
    const map = new Map();
    for (const b of books) map.set(b.id, b);
    return map;
  }, [books]);

  const matchingBooks = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    const list = q
      ? books.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            (b.creator || '').toLowerCase().includes(q)
        )
      : books;
    return list.slice(0, 24);
  }, [books, bookQuery]);

  if (!isOpen) return null;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setError('');
    setUploadingAvatar(true);
    try {
      const url = await uploadAvatarToStorage(file, user.id);
      setAvatarUrl(url);
    } catch (err) {
      setError(err.message || 'Could not upload profile picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const toggleFeatured = (bookId) => {
    setError('');
    setFeaturedIds((prev) => {
      if (prev.includes(bookId)) {
        return prev.filter((id) => id !== bookId);
      }
      if (prev.length >= 4) {
        setError('You can select up to 4 featured books.');
        return prev;
      }
      return [...prev, bookId];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const clean = sanitizeUsername(username);
    if (!/^[a-z0-9_]{3,24}$/.test(clean)) {
      setError('Username must be 3–24 characters using letters, numbers, or underscores.');
      return;
    }
    if (usernameStatus === 'taken') {
      setError(`Username "@${clean}" is already taken.`);
      return;
    }

    setSaving(true);
    try {
      await onSaveProfile({
        username: clean,
        displayName,
        bio,
        avatarUrl,
        featuredItemIds: featuredIds,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save profile.');
    } finally {
      setSaving(false);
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
            <h2 className="font-display text-xl font-bold text-white">Edit Profile</h2>
            <p className="text-xs text-[#9ab]">
              Customize your avatar, unique @username, bio, and up to 4 featured books.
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
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar & Basic Info */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="flex flex-col items-center gap-2 shrink-0">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-white/15 bg-[#14181c] flex items-center justify-center">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-10 w-10 text-[#678]" />
                )}
                {uploadingAvatar && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <Loader2 className="h-5 w-5 animate-spin text-[#00e054]" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <label className="cursor-pointer rounded-md border border-white/10 bg-[#2c3440] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#384252] inline-flex items-center gap-1">
                  <Upload className="h-3 w-3 text-[#00e054]" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="rounded-md bg-[#14181c] p-1.5 text-[#9ab] hover:text-red-400 cursor-pointer"
                    title="Remove photo"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9ab]">
                    Unique Username *
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#678]">
                      @
                    </span>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(sanitizeUsername(e.target.value))}
                      placeholder="your_username"
                      className="w-full rounded-lg border border-white/10 bg-[#14181c] py-2 pl-7 pr-8 text-sm font-mono text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                      {usernameStatus === 'checking' && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9ab]" />
                      )}
                      {usernameStatus === 'available' && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#00e054]" />
                      )}
                      {(usernameStatus === 'taken' || usernameStatus === 'invalid') && (
                        <AlertCircle className="h-3.5 w-3.5 text-red-400" />
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-[#678]">
                    {usernameStatus === 'taken' ? (
                      <span className="text-red-400">Username is already taken</span>
                    ) : usernameStatus === 'invalid' ? (
                      <span className="text-[#ff8000]">3–24 chars: a–z, 0–9, _</span>
                    ) : usernameStatus === 'available' ? (
                      <span className="text-[#00e054]">Available — shareable at ?u={sanitizeUsername(username)}</span>
                    ) : (
                      'Letters, numbers, underscores (3–24 chars)'
                    )}
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9ab]">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#9ab]">Bio</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Favorite genres, what you're reading next..."
                  className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Featured Books Picker (up to 4) */}
          <div className="rounded-xl border border-white/10 bg-[#14181c]/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#00e054]" />
                Featured Books ({featuredIds.length}/4)
              </div>
              <div className="relative w-52">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#678]" />
                <input
                  type="text"
                  value={bookQuery}
                  onChange={(e) => setBookQuery(e.target.value)}
                  placeholder="Search books to feature..."
                  className="w-full rounded-lg border border-white/10 bg-[#1e2329] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>
            </div>

            {/* Selected 4 Slots Preview */}
            <div className="grid grid-cols-4 gap-2.5">
              {[0, 1, 2, 3].map((slotIdx) => {
                const bookId = featuredIds[slotIdx];
                const book = bookId ? bookMap.get(bookId) : null;
                return (
                  <div
                    key={slotIdx}
                    className="relative aspect-[2/3] overflow-hidden rounded-lg border border-dashed border-white/15 bg-[#1e2329] flex items-center justify-center"
                  >
                    {book ? (
                      <>
                        <CoverArt item={book} />
                        <button
                          type="button"
                          onClick={() => toggleFeatured(book.id)}
                          className="absolute right-1 top-1 z-20 rounded-full bg-black/80 p-1 text-white hover:bg-red-500 cursor-pointer"
                          title="Remove featured book"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </>
                    ) : (
                      <div className="text-center p-2 text-[10px] text-[#678]">
                        <BookOpen className="mx-auto h-4 w-4 mb-1 opacity-50" />
                        Slot {slotIdx + 1}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pick from Catalog */}
            <div className="grid max-h-40 grid-cols-1 gap-1.5 overflow-y-auto pt-1 sm:grid-cols-2">
              {matchingBooks.map((book) => {
                const selected = featuredIds.includes(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => toggleFeatured(book.id)}
                    className={`flex items-center gap-2 rounded-lg border p-1.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#00e054] bg-[#00e054]/10'
                        : 'border-white/5 bg-[#1e2329] hover:border-white/20'
                    }`}
                  >
                    <div className="h-9 w-6 shrink-0 overflow-hidden rounded border border-white/10">
                      <CoverArt item={book} showTypeFallbackBadge={false} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{book.title}</p>
                      <p className="truncate text-[10px] text-[#9ab]">{book.creator}</p>
                    </div>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#00e054]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-[#2c3440] px-4 py-2 text-xs font-semibold text-[#9ab] hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingAvatar || usernameStatus === 'taken'}
              className="inline-flex items-center gap-2 rounded-lg bg-[#00e054] px-5 py-2 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

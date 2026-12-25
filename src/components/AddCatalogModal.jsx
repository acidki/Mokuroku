import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Headphones,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { getOpenLibraryCoverUrl } from '../data/starterCatalog';
import { extractDirectImageUrl, uploadCoverToStorage } from '../lib/supabase';

const LINK_PRESETS = ['Amazon', 'Goodreads', 'Open Library', 'Spotify', 'YouTube', 'TED', 'Apple Podcasts'];

export function AddCatalogModal({
  isOpen,
  initialTitle = '',
  initialType = 'book',
  initialSource = '',
  user,
  onClose,
  onRequireAuth,
  onCreateItem,
}) {
  const [type, setType] = useState(initialType);
  const [podcastSource, setPodcastSource] = useState(initialSource || 'YouTube');
  const [title, setTitle] = useState(initialTitle);
  const [creator, setCreator] = useState('');
  const [year, setYear] = useState('');
  const [category, setCategory] = useState('');
  const [isbn, setIsbn] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');
  const [links, setLinks] = useState([
    { label: 'Amazon', url: '' },
    { label: 'Goodreads', url: '' },
  ]);

  const [uploadingCover, setUploadingCover] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [olPreviewStatus, setOlPreviewStatus] = useState('idle'); // 'idle' | 'loading' | 'loaded' | 'error'

  useEffect(() => {
    if (isOpen) {
      const nextType = initialType || 'book';
      const nextSource = initialSource || 'YouTube';
      setType(nextType);
      setPodcastSource(nextSource);
      setTitle(initialTitle || '');
      setCreator('');
      setYear('');
      setCategory('');
      setIsbn('');
      setCoverUrl('');
      setDescription('');
      setError('');
      setOlPreviewStatus('idle');
      setLinks(
        nextType === 'podcast'
          ? nextSource === 'TED Talks'
            ? [
                { label: 'YouTube', url: '' },
                { label: 'TED', url: '' },
              ]
            : [
                { label: 'YouTube', url: '' },
                { label: 'Spotify', url: '' },
              ]
          : [
              { label: 'Amazon', url: '' },
              { label: 'Goodreads', url: '' },
            ]
      );
    }
  }, [isOpen, initialTitle, initialType, initialSource]);

  // Auto-fetch and live-preview Open Library cover when typing ISBN-10/13
  // (without overwriting a manually uploaded/pasted non-OpenLibrary cover)
  useEffect(() => {
    if (type !== 'book') return;
    const clean = isbn.replace(/[^0-9Xx]/g, '');
    if (clean.length === 10 || clean.length === 13) {
      if (!coverUrl || coverUrl.includes('covers.openlibrary.org')) {
        const olUrl = getOpenLibraryCoverUrl(clean);
        setOlPreviewStatus('loading');
        setCoverUrl(olUrl);
      }
    }
  }, [isbn, type]);

  if (!isOpen) return null;

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    if (nextType === 'podcast') {
      setLinks([
        { label: 'YouTube', url: '' },
        { label: 'Spotify', url: '' },
      ]);
    } else {
      setLinks([
        { label: 'Amazon', url: '' },
        { label: 'Goodreads', url: '' },
      ]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');

    if (!user) {
      onRequireAuth();
      return;
    }

    setUploadingCover(true);
    try {
      const publicUrl = await uploadCoverToStorage(file, user.id);
      setCoverUrl(publicUrl);
      setOlPreviewStatus('loaded');
    } catch (err) {
      setError(err.message || 'Failed to upload cover image.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleAddLinkRow = () => {
    setLinks((prev) => [...prev, { label: 'YouTube', url: '' }]);
  };

  const handleRemoveLinkRow = (idx) => {
    setLinks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateLink = (idx, field, value) => {
    setLinks((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    const cleanedLinks = links
      .filter((l) => l.label.trim() && l.url.trim())
      .map((l) => ({
        label: l.label.trim(),
        url: l.url.trim().startsWith('http') ? l.url.trim() : `https://${l.url.trim()}`,
      }));

    const cleanedIsbn = type === 'book' ? isbn.replace(/[^0-9Xx]/g, '') : '';
    const resolvedCover = extractDirectImageUrl(coverUrl);

    setSubmitting(true);
    try {
      await onCreateItem({
        type,
        title,
        creator: creator || 'Unknown',
        year: year ? Number(year) : null,
        category,
        isbn: cleanedIsbn || null,
        cover_url: resolvedCover || null,
        source: type === 'book' ? (cleanedIsbn ? 'Open Library' : 'Community') : podcastSource,
        description,
        links: cleanedLinks,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save item to Supabase.');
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
            <h2 className="font-display text-xl font-bold text-white">
              Add Missing Book or Podcast
            </h2>
            <p className="text-xs text-[#9ab]">
              Add to the shared Mokuroku catalogue for instant tracking &amp; discovery.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#9ab] hover:bg-[#2c3440] hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toggle Book vs Podcast */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-[#14181c] p-1.5">
          <button
            type="button"
            onClick={() => handleTypeSwitch('book')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
              type === 'book'
                ? 'bg-[#00e054] text-[#14181c]'
                : 'text-[#9ab] hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Book
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('podcast')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
              type === 'podcast'
                ? 'bg-[#40bcf4] text-[#14181c]'
                : 'text-[#9ab] hover:text-white'
            }`}
          >
            <Headphones className="h-4 w-4" />
            Podcast / TED Talk
          </button>
        </div>

        {type === 'podcast' && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-xs font-medium text-[#9ab]">Segment:</span>
            {['YouTube', 'TED Talks'].map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setPodcastSource(seg)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  podcastSource === seg
                    ? seg === 'TED Talks'
                      ? 'bg-[#eb0028] text-white'
                      : 'bg-[#40bcf4] text-[#14181c]'
                    : 'bg-[#14181c] text-[#9ab] hover:text-white'
                }`}
              >
                {seg === 'TED Talks' ? 'TED Talks' : 'Podcast Show'}
              </button>
            ))}
          </div>
        )}

        {!user && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-[#ff8000]/30 bg-[#ff8000]/10 p-3 text-xs text-[#ffd2a6]">
            <span>Sign in to upload cover art and add books/podcasts to the catalogue.</span>
            <button
              type="button"
              onClick={onRequireAuth}
              className="shrink-0 rounded-md bg-[#00e054] px-3 py-1 font-bold text-[#14181c] hover:bg-[#00c84b] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Live Cover Preview Column */}
            <div className="sm:col-span-1 flex flex-col items-center gap-2">
              <div
                className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-[#14181c] ${
                  type === 'book' ? 'aspect-[2/3] max-w-[170px]' : 'aspect-video'
                }`}
              >
                {olPreviewStatus === 'loading' && (
                  <div className="absolute inset-0 cover-shimmer z-10" />
                )}
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt="Cover preview"
                    onLoad={() => setOlPreviewStatus('loaded')}
                    onError={() => setOlPreviewStatus('error')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-[#678]">
                    <ImagePlus className="h-7 w-7 mb-2 opacity-60" />
                    <span className="text-[11px]">
                      {type === 'book'
                        ? 'Enter ISBN or upload cover'
                        : 'Paste URL or upload artwork'}
                    </span>
                  </div>
                )}
              </div>

              {olPreviewStatus === 'error' && isbn && (
                <p className="text-[11px] text-[#ff8000] text-center">
                  No Open Library cover for this ISBN. Upload or paste URL instead.
                </p>
              )}

              {/* Local File Upload to Supabase Storage `covers` bucket */}
              <label className="w-full cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploadingCover}
                />
                <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#2c3440] px-3 py-2 text-xs font-semibold text-white hover:bg-[#374150] transition-colors">
                  {uploadingCover ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00e054]" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5 text-[#00e054]" />
                      Upload Cover
                    </>
                  )}
                </div>
              </label>
            </div>

            {/* Main Metadata Fields */}
            <div className="sm:col-span-2 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#9ab]">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={type === 'book' ? 'e.g. The Three-Body Problem' : 'e.g. Darknet Diaries'}
                  className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9ab]">
                    {type === 'book' ? 'Author' : 'Host / Creator'}
                  </label>
                  <input
                    type="text"
                    value={creator}
                    onChange={(e) => setCreator(e.target.value)}
                    placeholder={type === 'book' ? 'Cixin Liu' : 'Jack Rhysider'}
                    className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#9ab]">Year</label>
                    <input
                      type="number"
                      min="1000"
                      max="2100"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="2024"
                      className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#9ab]">Category</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder={type === 'book' ? 'Sci-Fi' : 'Tech'}
                      className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {type === 'book' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9ab]">
                    ISBN-10 or ISBN-13{' '}
                    <span className="text-[#00e054]">(auto-fetches Open Library cover)</span>
                  </label>
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="e.g. 9780765382030"
                    className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm font-mono text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#9ab]">
                  Cover Image URL (or upload on the left)
                </label>
                <input
                  type="text"
                  value={coverUrl}
                  onChange={(e) => {
                    const next = extractDirectImageUrl(e.target.value);
                    setCoverUrl(next);
                    setOlPreviewStatus(next ? 'loading' : 'idle');
                  }}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#9ab]">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief synopsis or what this podcast covers..."
                  className="w-full rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Where to find it links */}
          <div className="rounded-xl border border-white/10 bg-[#14181c]/70 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Link2 className="h-3.5 w-3.5 text-[#40bcf4]" />
                <span>Where to find it</span>
              </div>
              <button
                type="button"
                onClick={handleAddLinkRow}
                className="inline-flex items-center gap-1 rounded-md bg-[#2c3440] px-2.5 py-1 text-[11px] font-semibold text-[#00e054] hover:bg-[#384252] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add Link
              </button>
            </div>

            <div className="space-y-2">
              {links.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={LINK_PRESETS.includes(row.label) ? row.label : 'Custom'}
                    onChange={(e) =>
                      handleUpdateLink(
                        idx,
                        'label',
                        e.target.value === 'Custom' ? 'Website' : e.target.value
                      )
                    }
                    className="w-32 shrink-0 rounded-lg border border-white/10 bg-[#1e2329] px-2.5 py-1.5 text-xs text-white focus:border-[#40bcf4] focus:outline-none"
                  >
                    {LINK_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                    <option value="Custom">Custom</option>
                  </select>
                  <input
                    type="text"
                    value={row.url}
                    onChange={(e) => handleUpdateLink(idx, 'url', e.target.value)}
                    placeholder="https://..."
                    className="flex-1 rounded-lg border border-white/10 bg-[#1e2329] px-3 py-1.5 text-xs text-white placeholder-[#678] focus:border-[#40bcf4] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLinkRow(idx)}
                    className="rounded-lg p-1.5 text-[#678] hover:bg-[#2c3440] hover:text-red-400 cursor-pointer"
                    aria-label="Remove link"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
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
              disabled={submitting || uploadingCover}
              className="inline-flex items-center gap-2 rounded-lg bg-[#00e054] px-5 py-2 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {user ? 'Save to Catalogue' : 'Sign In to Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

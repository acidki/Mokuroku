import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Headphones,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import { YouTubeIcon } from './YouTubeIcon';
import { MokurokuLogo } from './MokurokuLogo';
import { CoverArt } from './CoverArt';
import { YOUTUBE_PODCAST_DIRECTORY } from '../data/starterCatalog';

const NAV_TABS = [
  { id: 'discover', label: 'Discover' },
  { id: 'profile', label: 'Profile' },
  { id: 'diary', label: 'Diary' },
  { id: 'lists', label: 'Lists' },
  { id: 'queue', label: 'Queue' },
  { id: 'about', label: 'About' },
];

export function Navbar({
  activeView,
  onNavigate,
  catalogItems,
  user,
  profile,
  pendingFriendCount = 0,
  onOpenAuth,
  onOpenOwnProfile,
  onSignOut,
  onSelectItem,
  onOpenAddModal,
  onQuickAddYoutubePodcast,
  searchInputRef,
}) {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'book' | 'podcast'
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addingSuggestionKey, setAddingSuggestionKey] = useState(null);

  const searchContainerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmedQuery = query.trim().toLowerCase();

  const matchingCatalogItems = useMemo(() => {
    const filtered = catalogItems.filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) return false;
      if (!trimmedQuery) return true;
      return (
        item.title.toLowerCase().includes(trimmedQuery) ||
        (item.creator || '').toLowerCase().includes(trimmedQuery) ||
        (item.category || '').toLowerCase().includes(trimmedQuery) ||
        (item.isbn || '').toLowerCase().includes(trimmedQuery)
      );
    });

    if (!trimmedQuery) {
      return filtered.slice(0, 5);
    }

    // Rank exact & prefix title matches first across the 1,000+ catalogue
    const ranked = [...filtered].sort((a, b) => {
      const aTitle = a.title.toLowerCase();
      const bTitle = b.title.toLowerCase();
      const aExact = aTitle === trimmedQuery ? 0 : aTitle.startsWith(trimmedQuery) ? 1 : 2;
      const bExact = bTitle === trimmedQuery ? 0 : bTitle.startsWith(trimmedQuery) ? 1 : 2;
      return aExact - bExact;
    });
    return ranked.slice(0, 8);
  }, [catalogItems, filterType, trimmedQuery]);

  // YouTube-style podcast fallback suggestions when searching for a podcast not yet in the catalogue
  const youtubeSuggestions = useMemo(() => {
    if (filterType === 'book' || trimmedQuery.length < 2) return [];

    const existingPodcastTitles = new Set(
      catalogItems
        .filter((i) => i.type === 'podcast')
        .map((i) => i.title.toLowerCase())
    );

    const exactPodcastMatch = catalogItems.some(
      (i) => i.type === 'podcast' && i.title.toLowerCase().includes(trimmedQuery)
    );

    // Search known YouTube podcast directory
    const directoryMatches = YOUTUBE_PODCAST_DIRECTORY.filter((pod) => {
      if (existingPodcastTitles.has(pod.title.toLowerCase())) return false;
      return (
        pod.title.toLowerCase().includes(trimmedQuery) ||
        pod.creator.toLowerCase().includes(trimmedQuery) ||
        pod.category.toLowerCase().includes(trimmedQuery)
      );
    }).slice(0, 3);

    if (directoryMatches.length > 0) {
      return directoryMatches;
    }

    // If user typed something not found in existing podcasts or directory, suggest a direct YouTube podcast match
    if (!exactPodcastMatch) {
      const formattedTitle = query
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return [
        {
          title: formattedTitle,
          creator: 'YouTube Podcast Channel',
          year: new Date().getFullYear(),
          category: 'Podcast',
          description: `Podcast discovered via YouTube search for "${query.trim()}".`,
          channelUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
            `${query.trim()} podcast`
          )}`,
          isDynamicFallback: true,
        },
      ];
    }

    return [];
  }, [catalogItems, filterType, query, trimmedQuery]);

  const handleSelectSuggestion = async (suggestion) => {
    setAddingSuggestionKey(suggestion.title);
    try {
      await onQuickAddYoutubePodcast(suggestion);
      setDropdownOpen(false);
      setQuery('');
    } finally {
      setAddingSuggestionKey(null);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#14181c]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Logo & Nav Links */}
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="focus:outline-none cursor-pointer"
          >
            <MokurokuLogo />
          </button>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            {NAV_TABS.map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2c3440] text-white'
                      : 'text-[#9ab] hover:text-white hover:bg-[#1e2329]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center/Right: Instant Predictive Search */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-md hidden md:block">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#678]" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder="Search books, podcasts, ISBN..."
              className="w-full rounded-full border border-white/10 bg-[#1e2329] py-2 pl-9 pr-9 text-sm text-white placeholder-[#678] transition-colors focus:border-[#00e054] focus:bg-[#242b33] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 text-[#678] hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-white/15 bg-[#1e2329] shadow-2xl z-50">
              {/* Filter Pills: All | Books | Podcasts */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#191d23] px-3 py-2">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'book', label: 'Books' },
                    { id: 'podcast', label: 'Podcasts' },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setFilterType(pill.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        filterType === pill.id
                          ? 'bg-[#00e054] text-[#14181c]'
                          : 'bg-[#2c3440] text-[#9ab] hover:text-white'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-[#678]">
                  {matchingCatalogItems.length} shown
                </span>
              </div>

              {/* Matching Catalogue Results */}
              <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                {matchingCatalogItems.length > 0 ? (
                  matchingCatalogItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectItem(item);
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-[#2c3440]/80 transition-colors cursor-pointer"
                    >
                      <div
                        className={`shrink-0 overflow-hidden rounded border border-white/10 ${
                          item.type === 'podcast' ? 'h-9 w-16' : 'h-12 w-8'
                        }`}
                      >
                        <CoverArt item={item} showTypeFallbackBadge={false} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-white">
                            {item.title}
                          </p>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                              item.source === 'TED Talks'
                                ? 'bg-[#eb0028]/20 text-[#ff4d67]'
                                : item.type === 'book'
                                ? 'bg-[#00e054]/15 text-[#00e054]'
                                : 'bg-[#40bcf4]/15 text-[#40bcf4]'
                            }`}
                          >
                            {item.source === 'TED Talks' ? 'TED Talk' : item.type}
                          </span>
                        </div>
                        <p className="truncate text-xs text-[#9ab]">
                          {item.creator}
                          {item.year ? ` · ${item.year}` : ''}
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-4 text-center text-xs text-[#9ab]">
                    No matches in catalogue for &ldquo;{query}&rdquo;.
                  </div>
                )}

                {/* YouTube Podcast Fallback Suggestions */}
                {youtubeSuggestions.length > 0 && (
                  <div className="bg-[#181c21] p-3 border-t border-white/10">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#ff8000]">
                      <YouTubeIcon className="h-3.5 w-3.5 text-red-500" />
                      <span>Is this your podcast?</span>
                    </div>
                    <div className="space-y-2">
                      {youtubeSuggestions.map((pod) => (
                        <div
                          key={pod.title}
                          className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#2c3440]/60 p-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">
                              {pod.title}
                            </p>
                            <p className="truncate text-[11px] text-[#9ab]">
                              {pod.creator} · {pod.category}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={addingSuggestionKey === pod.title}
                            onClick={() => handleSelectSuggestion(pod)}
                            className="shrink-0 inline-flex items-center gap-1 rounded-md bg-[#00e054] px-2.5 py-1.5 text-[11px] font-bold text-[#14181c] hover:bg-[#00c84b] disabled:opacity-60 transition-colors cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                            {addingSuggestionKey === pod.title
                              ? 'Adding...'
                              : 'Yes, add & select'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Button: + Can't find it? Add to catalogue */}
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenAddModal(query.trim(), filterType === 'podcast' ? 'podcast' : 'book');
                }}
                className="flex w-full items-center justify-center gap-1.5 border-t border-white/10 bg-[#14181c] px-3 py-2.5 text-xs font-semibold text-[#00e054] hover:bg-[#1e2329] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Can&apos;t find it? Add to catalogue
              </button>
            </div>
          )}
        </div>

        {/* Right: Quick Add & Auth */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenAddModal('', 'book')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#2c3440] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#00e054]/60 hover:bg-[#343d4b] transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#00e054]" />
            Add Item
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenOwnProfile}
                className="relative flex items-center gap-2 rounded-full border border-white/10 bg-[#1e2329] py-1 pl-1 pr-3 text-xs font-semibold text-white hover:border-[#00e054]/60 transition-colors cursor-pointer"
                title="Open your Profile"
              >
                <div className="h-6 w-6 overflow-hidden rounded-full bg-[#2c3440] flex items-center justify-center">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.username || 'Profile'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-3.5 w-3.5 text-[#00e054]" />
                  )}
                </div>
                <span className="hidden sm:inline max-w-[120px] truncate uppercase tracking-wider text-[11px]">
                  {profile?.username || (user.email || '').split('@')[0]}
                </span>
                {pendingFriendCount > 0 && (
                  <span
                    className="h-2 w-2 rounded-full bg-[#ff8000]"
                    title={`${pendingFriendCount} pending friend request(s)`}
                  />
                )}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1e2329] px-2.5 py-1.5 text-xs font-semibold text-[#9ab] hover:text-white hover:border-white/25 transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e054] px-3.5 py-1.5 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] transition-colors cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden rounded-lg border border-white/10 bg-[#1e2329] p-2 text-[#9ab] hover:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav + Search Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#1a1f25] px-4 py-3 space-y-3">
          {/* Mobile Search Input */}
          <div className="md:hidden space-y-2">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#678]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search books, podcasts..."
                className="w-full rounded-lg border border-white/10 bg-[#14181c] py-2 pl-9 pr-3 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
              />
            </div>
            {trimmedQuery && (
              <div className="rounded-lg border border-white/10 bg-[#14181c] divide-y divide-white/5 max-h-60 overflow-y-auto">
                {matchingCatalogItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectItem(item);
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-[#2c3440]"
                  >
                    <span className="truncate font-semibold text-white">{item.title}</span>
                    <span className="shrink-0 text-[#9ab] flex items-center gap-1">
                      {item.type === 'book' ? (
                        <BookOpen className="h-3 w-3 text-[#00e054]" />
                      ) : (
                        <Headphones className="h-3 w-3 text-[#40bcf4]" />
                      )}
                      {item.type}
                    </span>
                  </button>
                ))}
                {youtubeSuggestions.map((pod) => (
                  <button
                    key={pod.title}
                    type="button"
                    onClick={() => {
                      handleSelectSuggestion(pod);
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 bg-[#1e2329] px-3 py-2 text-left text-xs"
                  >
                    <span className="truncate text-[#ff8000]">
                      YouTube: {pod.title} — Add & select
                    </span>
                    <Plus className="h-3.5 w-3.5 text-[#00e054]" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onOpenAddModal(query.trim(), 'book');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-center text-xs font-semibold text-[#00e054]"
                >
                  + Can&apos;t find it? Add to catalogue
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {NAV_TABS.map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onNavigate(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider ${
                    active
                      ? 'bg-[#00e054] text-[#14181c]'
                      : 'bg-[#2c3440] text-[#9ab] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onOpenAddModal('', 'book');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#2c3440] text-[#00e054]"
            >
              + Add Item
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

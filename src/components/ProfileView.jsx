import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Copy,
  Edit3,
  Headphones,
  Heart,
  Loader2,
  LogIn,
  Plus,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  User,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CoverArt } from './CoverArt';
import { StarDisplay } from './StarRating';

export function ProfileView({
  user,
  ownProfile,
  viewedUsername,
  initialSubTab = 'profile',
  catalogItems,
  ownItemStates,
  ownDiaryEntries,
  friendships,
  relatedProfiles,
  profileSchemaMissing,
  onOpenAuth,
  onOpenEditProfile,
  onSelectItem,
  onLoadPublicProfile,
  onSearchProfiles,
  onSendFriendRequest,
  onRespondFriendRequest,
  onRemoveFriendship,
  onOpenUserProfile,
  onShowToast,
}) {
  const [subTab, setSubTab] = useState(initialSubTab); // 'profile' | 'read_books' | 'listened' | 'likes' | 'diary' | 'queue' | 'friends'
  const [publicState, setPublicState] = useState({
    loading: false,
    error: '',
    data: null,
  });

  // Friends search state
  const [peopleQuery, setPeopleQuery] = useState('');
  const [peopleResults, setPeopleResults] = useState([]);
  const [searchingPeople, setSearchingPeople] = useState(false);
  const [friendActionId, setFriendActionId] = useState(null);

  useEffect(() => {
    setSubTab(initialSubTab || 'profile');
  }, [initialSubTab, viewedUsername]);

  const isViewingOther = useMemo(() => {
    if (!viewedUsername) return false;
    if (!ownProfile?.username) return true;
    return viewedUsername.toLowerCase() !== ownProfile.username.toLowerCase();
  }, [viewedUsername, ownProfile?.username]);

  useEffect(() => {
    if (!isViewingOther || !viewedUsername) {
      setPublicState({ loading: false, error: '', data: null });
      return;
    }

    let cancelled = false;
    setPublicState({ loading: true, error: '', data: null });
    onLoadPublicProfile(viewedUsername).then((res) => {
      if (cancelled) return;
      if (res?.error) {
        setPublicState({ loading: false, error: res.error, data: null });
      } else {
        setPublicState({ loading: false, error: '', data: res });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isViewingOther, viewedUsername, onLoadPublicProfile]);

  // Load initial directory of people when opening Friends tab
  useEffect(() => {
    if (subTab !== 'friends' && subTab !== 'profile') return;
    let cancelled = false;
    setSearchingPeople(true);
    onSearchProfiles(peopleQuery)
      .then((rows) => {
        if (!cancelled) setPeopleResults(rows || []);
      })
      .catch(() => {
        if (!cancelled) setPeopleResults([]);
      })
      .finally(() => {
        if (!cancelled) setSearchingPeople(false);
      });
    return () => {
      cancelled = true;
    };
  }, [subTab, peopleQuery, onSearchProfiles]);

  const itemMap = useMemo(() => {
    const map = new Map();
    for (const item of catalogItems) {
      map.set(item.id, item);
    }
    return map;
  }, [catalogItems]);

  // Determine which profile's data to display (own vs public friend/user)
  const activeProfile = isViewingOther ? publicState.data?.profile : ownProfile;
  const activeItemStates = isViewingOther
    ? publicState.data?.itemStates || {}
    : ownItemStates;
  const activeDiaryEntries = isViewingOther
    ? publicState.data?.diaryEntries || []
    : ownDiaryEntries;

  // Derived lists for the active profile
  const readBooksList = useMemo(() => {
    const list = [];
    for (const item of catalogItems) {
      if (item.type !== 'book') continue;
      const st = activeItemStates[item.id];
      if (st?.is_read) {
        list.push({ item, state: st });
      }
    }
    return list.sort(
      (a, b) =>
        new Date(b.state.updated_at || 0).getTime() -
        new Date(a.state.updated_at || 0).getTime()
    );
  }, [catalogItems, activeItemStates]);

  const listenedPodcastsList = useMemo(() => {
    const list = [];
    for (const item of catalogItems) {
      if (item.type !== 'podcast') continue;
      const st = activeItemStates[item.id];
      if (st?.is_read) {
        list.push({ item, state: st });
      }
    }
    return list.sort(
      (a, b) =>
        new Date(b.state.updated_at || 0).getTime() -
        new Date(a.state.updated_at || 0).getTime()
    );
  }, [catalogItems, activeItemStates]);

  const likedItemsList = useMemo(() => {
    const list = [];
    for (const item of catalogItems) {
      const st = activeItemStates[item.id];
      if (st?.is_liked) {
        list.push({ item, state: st });
      }
    }
    return list;
  }, [catalogItems, activeItemStates]);

  const queuedItemsList = useMemo(() => {
    const list = [];
    for (const item of catalogItems) {
      const st = activeItemStates[item.id];
      if (st?.in_queue) {
        list.push({ item, state: st });
      }
    }
    return list;
  }, [catalogItems, activeItemStates]);

  const recentActivity = useMemo(() => {
    const seen = new Set();
    const result = [];
    // Prioritize diary entries first, then recently updated read/rated items
    for (const entry of activeDiaryEntries) {
      const item = itemMap.get(entry.item_id);
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        result.push({
          item,
          rating: entry.rating || activeItemStates[item.id]?.rating || 0,
          isLiked: entry.is_liked || activeItemStates[item.id]?.is_liked,
          isReread: entry.is_reread,
          hasReview: Boolean(entry.review_text),
        });
      }
      if (result.length >= 4) return result;
    }

    for (const { item, state } of [...readBooksList, ...listenedPodcastsList]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        result.push({
          item,
          rating: state.rating || 0,
          isLiked: state.is_liked,
          isReread: false,
          hasReview: false,
        });
      }
      if (result.length >= 4) break;
    }
    return result;
  }, [activeDiaryEntries, activeItemStates, itemMap, readBooksList, listenedPodcastsList]);

  const recentReviews = useMemo(
    () =>
      activeDiaryEntries
        .filter((e) => Boolean(e.review_text?.trim()))
        .slice(0, 4),
    [activeDiaryEntries]
  );

  const featuredBooks = useMemo(() => {
    const ids = Array.isArray(activeProfile?.featured_item_ids)
      ? activeProfile.featured_item_ids
      : [];
    return ids.map((id) => itemMap.get(id)).filter(Boolean).slice(0, 4);
  }, [activeProfile?.featured_item_ids, itemMap]);

  const thisYearCount = useMemo(() => {
    const yearPrefix = `${new Date().getFullYear()}-`;
    return activeDiaryEntries.filter((e) => (e.log_date || '').startsWith(yearPrefix)).length;
  }, [activeDiaryEntries]);

  // Friendships breakdown for logged-in user
  const acceptedFriends = useMemo(() => {
    if (!user) return [];
    return friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => {
        const otherId = f.requester_id === user.id ? f.addressee_id : f.requester_id;
        return { friendship: f, profile: relatedProfiles[otherId] };
      })
      .filter((x) => Boolean(x.profile));
  }, [friendships, relatedProfiles, user]);

  const incomingRequests = useMemo(() => {
    if (!user) return [];
    return friendships
      .filter((f) => f.status === 'pending' && f.addressee_id === user.id)
      .map((f) => ({ friendship: f, profile: relatedProfiles[f.requester_id] }))
      .filter((x) => Boolean(x.profile));
  }, [friendships, relatedProfiles, user]);

  const outgoingRequests = useMemo(() => {
    if (!user) return [];
    return friendships
      .filter((f) => f.status === 'pending' && f.requester_id === user.id)
      .map((f) => ({ friendship: f, profile: relatedProfiles[f.addressee_id] }))
      .filter((x) => Boolean(x.profile));
  }, [friendships, relatedProfiles, user]);

  const getRelationshipWith = (targetUserId) => {
    if (!user || !targetUserId) return null;
    return friendships.find(
      (f) =>
        (f.requester_id === user.id && f.addressee_id === targetUserId) ||
        (f.addressee_id === user.id && f.requester_id === targetUserId)
    );
  };

  const handleCopyShareLink = async () => {
    const usernameToShare = activeProfile?.username;
    if (!usernameToShare) {
      onShowToast('Set a username first in Edit Profile to share your link.', 'error');
      return;
    }
    const shareUrl = `${window.location.origin}/?u=${encodeURIComponent(usernameToShare)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      onShowToast(`Copied profile link: ?u=${usernameToShare}`);
    } catch {
      onShowToast(shareUrl);
    }
  };

  const handleFriendAction = async (fn, idKey) => {
    setFriendActionId(idKey);
    try {
      await fn();
    } catch (err) {
      onShowToast(err.message || 'Friend request action failed.', 'error');
    } finally {
      setFriendActionId(null);
    }
  };

  // Logged-out view when not inspecting a shared ?u=username link
  if (!isViewingOther && !user) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-10 text-center">
        <User className="mx-auto h-10 w-10 text-[#00e054] mb-3" />
        <h2 className="font-display text-xl font-bold text-white">Your Mokuroku Profile</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9ab]">
          Sign in to customize your profile picture, claim a unique @username, showcase 4 featured books, view your full Read List, and connect with friends.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#00e054] px-5 py-2.5 text-xs font-bold text-[#14181c] hover:bg-[#00c84b] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          Sign In / Create Account
        </button>
      </div>
    );
  }

  if (isViewingOther && publicState.loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 rounded-2xl cover-shimmer border border-white/10" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 h-72 rounded-2xl cover-shimmer border border-white/10" />
          <div className="lg:col-span-4 h-72 rounded-2xl cover-shimmer border border-white/10" />
        </div>
      </div>
    );
  }

  if (isViewingOther && publicState.error) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-10 text-center space-y-4">
        <AlertTriangle className="mx-auto h-10 w-10 text-[#ff8000]" />
        <h2 className="font-display text-xl font-bold text-white">{publicState.error}</h2>
        <button
          type="button"
          onClick={() => onOpenUserProfile(null)}
          className="rounded-lg bg-[#00e054] px-4 py-2 text-xs font-bold text-[#14181c] cursor-pointer"
        >
          {user ? 'Go to My Profile' : 'Back to Discover'}
        </button>
      </div>
    );
  }

  const displayedFriendCount = isViewingOther
    ? (publicState.data?.friendProfiles || []).length
    : acceptedFriends.length;

  const activeRelationship =
    isViewingOther && activeProfile ? getRelationshipWith(activeProfile.id) : null;

  const usernameDisplay = activeProfile?.username || (user?.email || '').split('@')[0] || 'reader';
  const titleDisplay = activeProfile?.display_name || usernameDisplay;

  return (
    <div className="space-y-6">
      {profileSchemaMissing && (
        <div className="flex items-start gap-3 rounded-xl border border-[#ff8000]/40 bg-[#ff8000]/10 p-4 text-xs text-[#ffd2a6]">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#ff8000]" />
          <div>
            <p className="font-bold text-white">Profiles &amp; Friends database tables not created yet</p>
            <p className="mt-1">
              Run <code className="font-mono text-white">supabase/profiles_migration.sql</code> in your Supabase SQL Editor to enable profile pictures, unique @usernames, featured books, shareable profile links, and friend requests. Your Read Books &amp; Listened shelves below already work right now!
            </p>
          </div>
        </div>
      )}

      {/* Letterboxd-style Profile Header */}
      <section className="rounded-2xl border border-white/10 bg-[#1b2026] p-6 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Avatar + Username + Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-white/15 bg-[#14181c] flex items-center justify-center shadow-lg">
              {activeProfile?.avatar_url ? (
                <img
                  src={activeProfile.avatar_url}
                  alt={usernameDisplay}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-3xl font-bold text-[#00e054] uppercase">
                  {usernameDisplay.slice(0, 2)}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-white">{titleDisplay}</h1>
                <span className="rounded-md bg-[#14181c] px-2 py-0.5 font-mono text-xs text-[#40bcf4] border border-white/10">
                  @{usernameDisplay}
                </span>

                {!isViewingOther ? (
                  <button
                    type="button"
                    onClick={onOpenEditProfile}
                    disabled={profileSchemaMissing}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#2c3440] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#3a4454] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit Profile
                  </button>
                ) : (
                  user &&
                  activeProfile && (
                    <div className="flex items-center gap-2">
                      {!activeRelationship ? (
                        <button
                          type="button"
                          disabled={friendActionId === activeProfile.id}
                          onClick={() =>
                            handleFriendAction(
                              () => onSendFriendRequest(activeProfile.id),
                              activeProfile.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#00e054] px-3 py-1 text-[11px] font-bold text-[#14181c] hover:bg-[#00c84b] cursor-pointer"
                        >
                          <UserPlus className="h-3 w-3" />
                          Add Friend
                        </button>
                      ) : activeRelationship.status === 'accepted' ? (
                        <button
                          type="button"
                          disabled={friendActionId === activeRelationship.id}
                          onClick={() =>
                            handleFriendAction(
                              () => onRemoveFriendship(activeRelationship.id),
                              activeRelationship.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#00e054]/15 border border-[#00e054]/40 px-3 py-1 text-[11px] font-bold text-[#00e054] hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-300 cursor-pointer"
                          title="Click to unfriend"
                        >
                          <UserCheck className="h-3 w-3" />
                          Friends
                        </button>
                      ) : activeRelationship.addressee_id === user.id ? (
                        <button
                          type="button"
                          disabled={friendActionId === activeRelationship.id}
                          onClick={() =>
                            handleFriendAction(
                              () => onRespondFriendRequest(activeRelationship.id, 'accepted'),
                              activeRelationship.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#ff8000] px-3 py-1 text-[11px] font-bold text-[#14181c] hover:bg-[#e67300] cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          Accept Friend Request
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={friendActionId === activeRelationship.id}
                          onClick={() =>
                            handleFriendAction(
                              () => onRemoveFriendship(activeRelationship.id),
                              activeRelationship.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#2c3440] px-3 py-1 text-[11px] font-bold text-[#9ab] hover:text-red-300 cursor-pointer"
                          title="Click to cancel request"
                        >
                          <Clock className="h-3 w-3" />
                          Request Sent
                        </button>
                      )}
                    </div>
                  )
                )}

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#14181c] px-2.5 py-1 text-[11px] font-semibold text-[#9ab] hover:text-white hover:border-[#40bcf4]/50 transition-colors cursor-pointer"
                >
                  <Share2 className="h-3 w-3 text-[#40bcf4]" />
                  Share Link
                </button>

                {isViewingOther && user && (
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(null)}
                    className="text-xs font-semibold text-[#00e054] hover:underline cursor-pointer"
                  >
                    ← My Profile
                  </button>
                )}
              </div>

              {activeProfile?.bio ? (
                <p className="max-w-xl text-sm text-[#c6d0d9]">{activeProfile.bio}</p>
              ) : (
                !isViewingOther && (
                  <p className="text-xs text-[#678]">
                    Add a bio, profile photo, and 4 featured books using Edit Profile.
                  </p>
                )
              )}
            </div>
          </div>

          {/* Right: Clickable Letterboxd-style Stats Strip */}
          <div className="flex items-center divide-x divide-white/10 rounded-xl border border-white/10 bg-[#14181c]/70 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSubTab('read_books')}
              className="px-4 py-2.5 text-center hover:bg-[#2c3440]/50 transition-colors cursor-pointer rounded-l-xl"
              title="View all books you've read"
            >
              <p className="font-display text-xl font-bold text-white">{readBooksList.length}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9ab]">
                Books
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('listened')}
              className="px-4 py-2.5 text-center hover:bg-[#2c3440]/50 transition-colors cursor-pointer"
              title="View podcasts & TED Talks listened"
            >
              <p className="font-display text-xl font-bold text-white">
                {listenedPodcastsList.length}
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9ab]">
                Podcasts
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('diary')}
              className="px-4 py-2.5 text-center hover:bg-[#2c3440]/50 transition-colors cursor-pointer"
              title="Logs this year"
            >
              <p className="font-display text-xl font-bold text-white">{thisYearCount}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9ab]">
                This Year
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('friends')}
              className="px-4 py-2.5 text-center hover:bg-[#2c3440]/50 transition-colors cursor-pointer rounded-r-xl"
              title="Friends & Find People"
            >
              <p className="font-display text-xl font-bold text-white">{displayedFriendCount}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9ab]">
                Friends
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Letterboxd Sub-Navigation Bar */}
      <nav
        className="flex items-center gap-1 overflow-x-auto border-b border-white/10 pb-0.5"
        aria-label="Profile sections"
      >
        {[
          { id: 'profile', label: 'Profile' },
          { id: 'read_books', label: `Read Books (${readBooksList.length})` },
          { id: 'listened', label: `Listened (${listenedPodcastsList.length})` },
          { id: 'likes', label: `Likes (${likedItemsList.length})` },
          { id: 'diary', label: `Diary (${activeDiaryEntries.length})` },
          { id: 'queue', label: `Queue (${queuedItemsList.length})` },
          {
            id: 'friends',
            label:
              !isViewingOther && incomingRequests.length > 0
                ? `Friends (${displayedFriendCount}) · ${incomingRequests.length} new`
                : `Friends (${displayedFriendCount})`,
          },
        ].map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`shrink-0 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[#00e054] text-white'
                  : 'border-transparent text-[#9ab] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: PROFILE OVERVIEW (Letterboxd 2-column layout) */}
      {subTab === 'profile' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Main Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* FEATURED BOOKS (4 poster slots) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h2 className="font-display text-xs font-bold uppercase tracking-widest text-[#9ab]">
                  Featured Books
                </h2>
                {!isViewingOther && !profileSchemaMissing && (
                  <button
                    type="button"
                    onClick={onOpenEditProfile}
                    className="text-[11px] font-semibold text-[#00e054] hover:underline cursor-pointer"
                  >
                    Customize
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const book = featuredBooks[slotIdx];
                  if (book) {
                    return (
                      <div
                        key={book.id}
                        onClick={() => onSelectItem(book)}
                        className="group cursor-pointer space-y-1.5"
                      >
                        <div className="poster-card aspect-[2/3] overflow-hidden rounded-xl bg-[#2c3440]">
                          <CoverArt item={book} />
                        </div>
                        <p className="truncate text-xs font-semibold text-white group-hover:text-[#00e054]">
                          {book.title}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`empty-${slotIdx}`}
                      type="button"
                      disabled={isViewingOther || profileSchemaMissing}
                      onClick={() => !isViewingOther && onOpenEditProfile()}
                      className="aspect-[2/3] rounded-xl border border-dashed border-white/15 bg-[#1a1f25] flex flex-col items-center justify-center p-3 text-center text-[#678] hover:border-[#00e054]/50 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-default cursor-pointer"
                    >
                      <Plus className="h-5 w-5 mb-1.5 opacity-60" />
                      <span className="text-[11px] font-medium">
                        {isViewingOther ? 'Empty slot' : 'Add Featured Book'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* RECENT ACTIVITY & READ BOOKS */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h2 className="font-display text-xs font-bold uppercase tracking-widest text-[#9ab]">
                  Recent Activity
                </h2>
                <button
                  type="button"
                  onClick={() => setSubTab('read_books')}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#9ab] hover:text-[#00e054] cursor-pointer"
                >
                  All Read ({readBooksList.length}) →
                </button>
              </div>

              {recentActivity.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-[#1a1f25] p-6 text-center text-xs text-[#678]">
                  No books or podcasts logged yet.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {recentActivity.map(({ item, rating, isLiked, isReread }) => (
                    <div
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className="group cursor-pointer space-y-1.5"
                    >
                      <div
                        className={`poster-card overflow-hidden rounded-xl bg-[#2c3440] ${
                          item.type === 'podcast' ? 'aspect-video' : 'aspect-[2/3]'
                        }`}
                      >
                        <CoverArt item={item} />
                      </div>
                      <div className="flex items-center justify-between gap-1 px-0.5">
                        <div className="flex items-center gap-1">
                          {rating > 0 && <StarDisplay rating={rating} size={11} />}
                          {isLiked && (
                            <Heart className="h-3 w-3 text-[#ff8000]" fill="currentColor" />
                          )}
                          {isReread && <RotateCcw className="h-3 w-3 text-[#40bcf4]" />}
                        </div>
                      </div>
                      <p className="truncate text-xs font-semibold text-white group-hover:text-[#00e054]">
                        {item.title}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* RECENT REVIEWS */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h2 className="font-display text-xs font-bold uppercase tracking-widest text-[#9ab]">
                  Recent Reviews
                </h2>
                <button
                  type="button"
                  onClick={() => setSubTab('diary')}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#9ab] hover:text-white cursor-pointer"
                >
                  More →
                </button>
              </div>

              {recentReviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-[#1a1f25] p-6 text-center text-xs text-[#678]">
                  No written reviews yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {recentReviews.map((entry) => {
                    const item = itemMap.get(entry.item_id);
                    if (!item) return null;
                    return (
                      <div
                        key={entry.id}
                        onClick={() => onSelectItem(item)}
                        className="flex gap-4 rounded-xl border border-white/10 bg-[#1e2329] p-4 hover:border-white/25 transition-colors cursor-pointer"
                      >
                        <div
                          className={`shrink-0 overflow-hidden rounded-lg border border-white/10 ${
                            item.type === 'podcast' ? 'h-14 w-24' : 'h-20 w-14'
                          }`}
                        >
                          <CoverArt item={item} showTypeFallbackBadge={false} />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-sm font-bold text-white">
                              {item.title}
                            </h3>
                            {item.year && (
                              <span className="text-xs text-[#678]">{item.year}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <StarDisplay rating={entry.rating} size={12} />
                            <span className="font-mono text-[11px] text-[#678]">
                              {entry.log_date}
                            </span>
                          </div>
                          <p className="line-clamp-3 text-xs leading-relaxed text-[#d3dce4]">
                            {entry.review_text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Queue / Watchlist Card */}
            <div className="rounded-xl border border-white/10 bg-[#1e2329] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-display text-xs font-bold uppercase tracking-widest text-[#9ab]">
                  Queue
                </span>
                <button
                  type="button"
                  onClick={() => setSubTab('queue')}
                  className="text-xs font-mono text-[#40bcf4] hover:underline cursor-pointer"
                >
                  {queuedItemsList.length}
                </button>
              </div>
              {queuedItemsList.length === 0 ? (
                <p className="text-xs text-[#678]">Nothing queued up yet.</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {queuedItemsList.slice(0, 4).map(({ item }) => (
                    <div
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className="aspect-[2/3] overflow-hidden rounded-md border border-white/10 bg-[#2c3440] cursor-pointer hover:border-[#40bcf4]"
                      title={item.title}
                    >
                      <CoverArt item={item} showTypeFallbackBadge={false} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Compact Diary Sidebar */}
            <div className="rounded-xl border border-white/10 bg-[#1e2329] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-display text-xs font-bold uppercase tracking-widest text-[#9ab]">
                  Diary
                </span>
                <button
                  type="button"
                  onClick={() => setSubTab('diary')}
                  className="text-xs font-mono text-[#00e054] hover:underline cursor-pointer"
                >
                  {activeDiaryEntries.length}
                </button>
              </div>
              {activeDiaryEntries.length === 0 ? (
                <p className="text-xs text-[#678]">No diary logs yet.</p>
              ) : (
                <div className="space-y-2">
                  {activeDiaryEntries.slice(0, 6).map((entry) => {
                    const item = itemMap.get(entry.item_id);
                    if (!item) return null;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="flex w-full items-center gap-2.5 text-left text-xs hover:bg-[#2c3440]/60 rounded-md p-1 transition-colors cursor-pointer"
                      >
                        <span className="shrink-0 rounded bg-[#14181c] px-1.5 py-0.5 font-mono text-[10px] text-[#9ab]">
                          {entry.log_date.slice(5)}
                        </span>
                        <span className="truncate font-medium text-white">{item.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Incoming Friend Requests / Find People Quick Card */}
            {!isViewingOther && (
              <div className="rounded-xl border border-white/10 bg-[#1e2329] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-display text-xs font-bold uppercase tracking-widest text-[#9ab]">
                    Friends &amp; People
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubTab('friends')}
                    className="text-xs font-semibold text-[#00e054] hover:underline cursor-pointer"
                  >
                    Open →
                  </button>
                </div>

                {incomingRequests.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-[#ff8000]">
                      {incomingRequests.length} Pending Friend Request
                      {incomingRequests.length > 1 ? 's' : ''}
                    </p>
                    {incomingRequests.slice(0, 2).map(({ friendship, profile: reqProf }) => (
                      <div
                        key={friendship.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#14181c] p-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenUserProfile(reqProf.username)}
                          className="truncate font-semibold text-white hover:text-[#40bcf4] cursor-pointer"
                        >
                          @{reqProf.username}
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleFriendAction(
                                () => onRespondFriendRequest(friendship.id, 'accepted'),
                                friendship.id
                              )
                            }
                            className="rounded bg-[#00e054] px-2 py-0.5 text-[10px] font-bold text-[#14181c] cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleFriendAction(
                                () => onRemoveFriendship(friendship.id),
                                friendship.id
                              )
                            }
                            className="rounded bg-[#2c3440] px-1.5 py-0.5 text-[10px] text-[#9ab] hover:text-white cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setSubTab('friends')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#14181c] py-2 text-xs font-semibold text-[#9ab] hover:text-white hover:border-[#00e054]/50 transition-colors cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5 text-[#00e054]" />
                  Find Friends by @username
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* TAB 2: READ BOOKS LIST (Solves the missing Read List bug!) */}
      {subTab === 'read_books' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#00e054]" />
                Books Read ({readBooksList.length})
              </h2>
              <p className="text-xs text-[#678]">
                Every book marked as Read — click any cover to view, rate, or edit
              </p>
            </div>
          </div>

          {readBooksList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center text-sm text-[#9ab]">
              No books marked as Read yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {readBooksList.map(({ item, state }) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="group cursor-pointer space-y-2"
                >
                  <div className="poster-card relative aspect-[2/3] overflow-hidden rounded-xl bg-[#2c3440]">
                    <CoverArt item={item} />
                    <div className="absolute left-2 top-2 z-20 flex items-center gap-1 rounded-full bg-[#14181c]/85 px-2 py-1 border border-white/10">
                      <Check className="h-3 w-3 text-[#00e054]" strokeWidth={3} />
                      {state.is_liked && (
                        <Heart className="h-3 w-3 text-[#ff8000]" fill="currentColor" />
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="truncate text-xs font-semibold text-white group-hover:text-[#00e054]">
                      {item.title}
                    </p>
                    <div className="flex items-center justify-between gap-1 mt-0.5">
                      <span className="truncate text-[11px] text-[#9ab]">{item.creator}</span>
                      {Number(state.rating) > 0 && (
                        <StarDisplay rating={state.rating} size={10} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: LISTENED PODCASTS & TED TALKS */}
      {subTab === 'listened' && (
        <section className="space-y-4">
          <div className="border-b border-white/10 pb-2.5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Headphones className="h-4 w-4 text-[#40bcf4]" />
              Podcasts &amp; TED Talks Listened ({listenedPodcastsList.length})
            </h2>
          </div>

          {listenedPodcastsList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center text-sm text-[#9ab]">
              No podcasts or TED Talks marked as Listened yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {listenedPodcastsList.map(({ item, state }) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="group cursor-pointer space-y-2"
                >
                  <div className="podcast-card relative aspect-video overflow-hidden rounded-xl bg-[#2c3440]">
                    <CoverArt item={item} />
                    {item.source === 'TED Talks' && (
                      <span className="absolute right-2 top-2 z-20 rounded bg-[#eb0028] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        TED
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-white group-hover:text-[#40bcf4]">
                        {item.title}
                      </p>
                      {Number(state.rating) > 0 && (
                        <StarDisplay rating={state.rating} size={11} />
                      )}
                    </div>
                    <p className="truncate text-xs text-[#9ab]">{item.creator}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: LIKES */}
      {subTab === 'likes' && (
        <section className="space-y-4">
          <div className="border-b border-white/10 pb-2.5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Heart className="h-4 w-4 text-[#ff8000]" fill="currentColor" />
              Likes ({likedItemsList.length})
            </h2>
          </div>

          {likedItemsList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center text-sm text-[#9ab]">
              No liked books or podcasts yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {likedItemsList.map(({ item, state }) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="group cursor-pointer space-y-2"
                >
                  <div
                    className={`poster-card relative overflow-hidden rounded-xl bg-[#2c3440] ${
                      item.type === 'podcast' ? 'aspect-video' : 'aspect-[2/3]'
                    }`}
                  >
                    <CoverArt item={item} />
                  </div>
                  <p className="truncate text-xs font-semibold text-white group-hover:text-[#ff8000]">
                    {item.title}
                  </p>
                  {Number(state.rating) > 0 && <StarDisplay rating={state.rating} size={10} />}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: PROFILE DIARY */}
      {subTab === 'diary' && (
        <section className="space-y-4">
          <div className="border-b border-white/10 pb-2.5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#00e054]" />
              Diary ({activeDiaryEntries.length})
            </h2>
          </div>

          {activeDiaryEntries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center text-sm text-[#9ab]">
              No diary logs yet.
            </div>
          ) : (
            <div className="divide-y divide-white/5 overflow-hidden rounded-xl border border-white/10 bg-[#1e2329]">
              {activeDiaryEntries.map((entry) => {
                const item = itemMap.get(entry.item_id);
                if (!item) return null;
                return (
                  <div
                    key={entry.id}
                    onClick={() => onSelectItem(item)}
                    className="flex items-center gap-4 p-3.5 hover:bg-[#2c3440]/50 transition-colors cursor-pointer"
                  >
                    <span className="shrink-0 font-mono text-xs text-[#9ab]">
                      {entry.log_date}
                    </span>
                    <div
                      className={`shrink-0 overflow-hidden rounded border border-white/10 ${
                        item.type === 'podcast' ? 'h-9 w-16' : 'h-12 w-8'
                      }`}
                    >
                      <CoverArt item={item} showTypeFallbackBadge={false} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                      {entry.review_text && (
                        <p className="truncate text-xs text-[#9ab]">{entry.review_text}</p>
                      )}
                    </div>
                    <StarDisplay rating={entry.rating} size={12} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 6: QUEUE */}
      {subTab === 'queue' && (
        <section className="space-y-4">
          <div className="border-b border-white/10 pb-2.5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#40bcf4]" />
              Queue ({queuedItemsList.length})
            </h2>
          </div>

          {queuedItemsList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#1e2329]/50 p-10 text-center text-sm text-[#9ab]">
              Nothing saved in queue yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {queuedItemsList.map(({ item }) => (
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
                  <p className="truncate text-xs font-semibold text-white group-hover:text-[#40bcf4]">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 7: FRIENDS & FIND PEOPLE */}
      {subTab === 'friends' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Search People by @username */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Search className="h-4 w-4 text-[#00e054]" />
                  Find People on Mokuroku
                </h2>
                <p className="text-xs text-[#9ab]">
                  Search by unique @username or display name to view profiles and send friend requests.
                </p>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#678]" />
                <input
                  type="text"
                  value={peopleQuery}
                  onChange={(e) => setPeopleQuery(e.target.value)}
                  placeholder="Search @username..."
                  className="w-full rounded-lg border border-white/10 bg-[#14181c] py-2.5 pl-9 pr-3 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
                />
              </div>

              {searchingPeople ? (
                <div className="flex items-center justify-center py-6 text-xs text-[#9ab] gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#00e054]" />
                  Searching readers...
                </div>
              ) : peopleResults.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/10 p-6 text-center text-xs text-[#678]">
                  No users found matching &ldquo;{peopleQuery}&rdquo;.
                </div>
              ) : (
                <div className="space-y-2">
                  {peopleResults.map((person) => {
                    const isSelf = user && person.id === user.id;
                    const rel = getRelationshipWith(person.id);

                    return (
                      <div
                        key={person.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#14181c] p-3"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenUserProfile(person.username)}
                          className="flex min-w-0 items-center gap-3 text-left cursor-pointer group"
                        >
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#2c3440] flex items-center justify-center">
                            {person.avatar_url ? (
                              <img
                                src={person.avatar_url}
                                alt={person.username}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="font-display text-xs font-bold text-[#00e054] uppercase">
                                {person.username.slice(0, 2)}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white group-hover:text-[#00e054]">
                              {person.display_name || person.username}
                            </p>
                            <p className="truncate font-mono text-xs text-[#40bcf4]">
                              @{person.username}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenUserProfile(person.username)}
                            className="rounded-md border border-white/10 bg-[#1e2329] px-2.5 py-1.5 text-[11px] font-semibold text-[#9ab] hover:text-white cursor-pointer"
                          >
                            View
                          </button>

                          {!isSelf && user && (
                            <>
                              {!rel ? (
                                <button
                                  type="button"
                                  disabled={friendActionId === person.id}
                                  onClick={() =>
                                    handleFriendAction(
                                      () => onSendFriendRequest(person.id),
                                      person.id
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md bg-[#00e054] px-2.5 py-1.5 text-[11px] font-bold text-[#14181c] hover:bg-[#00c84b] cursor-pointer"
                                >
                                  <UserPlus className="h-3 w-3" />
                                  Add
                                </button>
                              ) : rel.status === 'accepted' ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#00e054]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#00e054]">
                                  <UserCheck className="h-3 w-3" />
                                  Friends
                                </span>
                              ) : rel.addressee_id === user.id ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleFriendAction(
                                      () => onRespondFriendRequest(rel.id, 'accepted'),
                                      rel.id
                                    )
                                  }
                                  className="rounded-md bg-[#ff8000] px-2.5 py-1.5 text-[11px] font-bold text-[#14181c] cursor-pointer"
                                >
                                  Accept
                                </button>
                              ) : (
                                <span className="rounded-md bg-[#2c3440] px-2.5 py-1.5 text-[11px] text-[#9ab]">
                                  Pending
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Friends & Pending Requests Column */}
          <div className="lg:col-span-5 space-y-4">
            {!isViewingOther && (
              <>
                {/* Incoming Requests */}
                <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-5 space-y-3">
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#ff8000]" />
                    Friend Requests ({incomingRequests.length})
                  </h3>

                  {incomingRequests.length === 0 ? (
                    <p className="text-xs text-[#678]">No incoming friend requests.</p>
                  ) : (
                    <div className="space-y-2">
                      {incomingRequests.map(({ friendship, profile: reqProf }) => (
                        <div
                          key={friendship.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#14181c] p-3"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenUserProfile(reqProf.username)}
                            className="min-w-0 text-left cursor-pointer"
                          >
                            <p className="truncate text-xs font-bold text-white hover:text-[#40bcf4]">
                              {reqProf.display_name || reqProf.username}
                            </p>
                            <p className="font-mono text-[11px] text-[#9ab]">
                              @{reqProf.username}
                            </p>
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleFriendAction(
                                  () => onRespondFriendRequest(friendship.id, 'accepted'),
                                  friendship.id
                                )
                              }
                              className="rounded-md bg-[#00e054] px-2.5 py-1 text-[11px] font-bold text-[#14181c] cursor-pointer"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleFriendAction(
                                  () => onRemoveFriendship(friendship.id),
                                  friendship.id
                                )
                              }
                              className="rounded-md bg-[#2c3440] px-2 py-1 text-[11px] text-[#9ab] hover:text-white cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {outgoingRequests.length > 0 && (
                    <div className="border-t border-white/10 pt-3 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#678]">
                        Sent Requests ({outgoingRequests.length})
                      </p>
                      {outgoingRequests.map(({ friendship, profile: targetProf }) => (
                        <div
                          key={friendship.id}
                          className="flex items-center justify-between text-xs bg-[#14181c]/70 rounded-lg px-3 py-2"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenUserProfile(targetProf.username)}
                            className="font-mono text-[#9ab] hover:text-white cursor-pointer"
                          >
                            @{targetProf.username}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleFriendAction(
                                () => onRemoveFriendship(friendship.id),
                                friendship.id
                              )
                            }
                            className="text-[11px] text-[#678] hover:text-red-400 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Accepted Friends List */}
            <div className="rounded-2xl border border-white/10 bg-[#1e2329] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#00e054]" />
                  Friends ({displayedFriendCount})
                </h3>
                {activeProfile?.username && (
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#40bcf4] hover:underline cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    Copy my link
                  </button>
                )}
              </div>

              {(isViewingOther ? publicState.data?.friendProfiles || [] : acceptedFriends.map((x) => x.profile)).length === 0 ? (
                <p className="text-xs text-[#678]">No friends added yet.</p>
              ) : (
                <div className="space-y-2">
                  {(isViewingOther
                    ? (publicState.data?.friendProfiles || []).map((fp) => ({
                        profile: fp,
                        friendship: null,
                      }))
                    : acceptedFriends
                  ).map(({ profile: fp, friendship }) => (
                    <div
                      key={fp.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#14181c] p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenUserProfile(fp.username)}
                        className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
                      >
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#2c3440] flex items-center justify-center">
                          {fp.avatar_url ? (
                            <img
                              src={fp.avatar_url}
                              alt={fp.username}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-[11px] font-bold text-[#00e054] uppercase">
                              {fp.username.slice(0, 2)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white group-hover:text-[#00e054]">
                            {fp.display_name || fp.username}
                          </p>
                          <p className="truncate font-mono text-[11px] text-[#40bcf4]">
                            @{fp.username}
                          </p>
                        </div>
                      </button>

                      {!isViewingOther && friendship && (
                        <button
                          type="button"
                          onClick={() =>
                            handleFriendAction(
                              () => onRemoveFriendship(friendship.id),
                              friendship.id
                            )
                          }
                          className="rounded p-1.5 text-[#678] hover:text-red-400 cursor-pointer"
                          title="Remove friend"
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

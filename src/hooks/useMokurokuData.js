import { useCallback, useEffect, useMemo, useState } from 'react';
import { extractDirectImageUrl, isSupabaseConfigured, supabase } from '../lib/supabase';
import { CURATED_STARTER_LISTS, STARTER_CATALOG } from '../data/starterCatalog';

function buildDefaultUsername(user) {
  const emailPrefix = (user?.email || 'reader').split('@')[0];
  let clean = emailPrefix.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '');
  if (clean.length < 3) clean = `reader_${clean || 'user'}`;
  return clean.slice(0, 20);
}

export function sanitizeUsername(raw = '') {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
}

export function useMokurokuData() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [catalogLoading, setCatalogLoading] = useState(isSupabaseConfigured);
  const [userDataLoading, setUserDataLoading] = useState(false);

  const [dbCatalogItems, setDbCatalogItems] = useState([]);
  const [dbItemIdSet, setDbItemIdSet] = useState(() => new Set());
  const [itemStates, setItemStates] = useState({}); // { [itemId]: stateRow }
  const [diaryEntries, setDiaryEntries] = useState([]);
  const [userLists, setUserLists] = useState([]);

  // Profile & Friendships state
  const [profile, setProfile] = useState(null);
  const [friendships, setFriendships] = useState([]);
  const [relatedProfiles, setRelatedProfiles] = useState({}); // { [userId]: profileRow }
  const [profileSchemaMissing, setProfileSchemaMissing] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');

  // Merge DB catalog items with starter catalog:
  // Put user-uploaded / community items FIRST so newly added books appear immediately in Discover.
  const catalogItems = useMemo(() => {
    const starterById = new Map();
    for (const item of STARTER_CATALOG) {
      starterById.set(item.id, item);
    }

    const communityItems = [];
    for (const dbItem of dbCatalogItems) {
      const normalized = {
        ...dbItem,
        links: Array.isArray(dbItem.links) ? dbItem.links : [],
      };
      if (starterById.has(dbItem.id)) {
        starterById.set(dbItem.id, normalized);
      } else {
        communityItems.push(normalized);
      }
    }

    return [...communityItems, ...Array.from(starterById.values())];
  }, [dbCatalogItems]);

  const books = useMemo(
    () => catalogItems.filter((item) => item.type === 'book'),
    [catalogItems]
  );

  const podcasts = useMemo(
    () => catalogItems.filter((item) => item.type === 'podcast'),
    [catalogItems]
  );

  const stats = useMemo(() => {
    let booksRead = 0;
    let podcastsListened = 0;
    let likes = 0;

    for (const item of catalogItems) {
      const state = itemStates[item.id];
      if (!state) continue;
      if (state.is_read) {
        if (item.type === 'book') booksRead += 1;
        if (item.type === 'podcast') podcastsListened += 1;
      }
      if (state.is_liked) likes += 1;
    }

    return { booksRead, podcastsListened, likes };
  }, [catalogItems, itemStates]);

  const allLists = useMemo(() => {
    return [...userLists, ...CURATED_STARTER_LISTS];
  }, [userLists]);

  const fetchCatalog = useCallback(async () => {
    if (!supabase) {
      setCatalogLoading(false);
      return;
    }
    setCatalogLoading(true);
    try {
      const { data, error } = await supabase
        .from('catalog_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      const rows = data || [];
      setDbCatalogItems(rows);
      setDbItemIdSet(new Set(rows.map((r) => r.id)));
    } catch (err) {
      console.error('Failed to load catalog_items:', err);
      setErrorMessage(err.message || 'Could not load catalogue from Supabase.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const fetchProfileAndFriends = useCallback(async (authUser) => {
    if (!supabase || !authUser) {
      setProfile(null);
      setFriendships([]);
      setRelatedProfiles({});
      return;
    }

    try {
      let { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profErr) {
        if (profErr.code === 'PGRST205') {
          setProfileSchemaMissing(true);
          return;
        }
        throw profErr;
      }

      setProfileSchemaMissing(false);

      // Auto-create an initial profile on first login so user immediately gets a shareable username
      if (!prof) {
        const base = buildDefaultUsername(authUser);
        const displayName =
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          base;
        const avatarUrl = authUser.user_metadata?.avatar_url || null;

        let created = null;
        const firstTry = await supabase
          .from('profiles')
          .insert({
            id: authUser.id,
            username: base,
            display_name: displayName,
            avatar_url: avatarUrl,
            featured_item_ids: [],
          })
          .select()
          .single();

        if (!firstTry.error) {
          created = firstTry.data;
        } else {
          // Username taken -> append short user id suffix
          const fallbackUsername = `${base.slice(0, 18)}_${authUser.id.slice(0, 4)}`;
          const secondTry = await supabase
            .from('profiles')
            .insert({
              id: authUser.id,
              username: fallbackUsername,
              display_name: displayName,
              avatar_url: avatarUrl,
              featured_item_ids: [],
            })
            .select()
            .single();
          if (!secondTry.error) created = secondTry.data;
        }
        prof = created;
      }

      setProfile(prof || null);

      const { data: frRows, error: frErr } = await supabase
        .from('friendships')
        .select('*')
        .or(`requester_id.eq.${authUser.id},addressee_id.eq.${authUser.id}`)
        .order('updated_at', { ascending: false });

      if (frErr) {
        if (frErr.code === 'PGRST205') {
          setProfileSchemaMissing(true);
          return;
        }
        throw frErr;
      }

      const rows = frRows || [];
      setFriendships(rows);

      const otherIds = Array.from(
        new Set(
          rows
            .map((r) => (r.requester_id === authUser.id ? r.addressee_id : r.requester_id))
            .filter(Boolean)
        )
      );

      if (otherIds.length > 0) {
        const { data: otherProfiles } = await supabase
          .from('profiles')
          .select('*')
          .in('id', otherIds);
        const map = {};
        for (const p of otherProfiles || []) {
          map[p.id] = p;
        }
        setRelatedProfiles(map);
      } else {
        setRelatedProfiles({});
      }
    } catch (err) {
      console.error('Failed to load profile/friends:', err);
    }
  }, []);

  const fetchUserData = useCallback(
    async (authUser) => {
      const userId = typeof authUser === 'string' ? authUser : authUser?.id;
      if (!supabase || !userId) {
        setItemStates({});
        setDiaryEntries([]);
        setUserLists([]);
        setProfile(null);
        setFriendships([]);
        setRelatedProfiles({});
        return;
      }
      setUserDataLoading(true);
      try {
        const [statesRes, diaryRes, listsRes] = await Promise.all([
          supabase.from('user_item_states').select('*').eq('user_id', userId),
          supabase
            .from('diary_entries')
            .select('*')
            .eq('user_id', userId)
            .order('log_date', { ascending: false })
            .order('created_at', { ascending: false }),
          supabase
            .from('lists')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false }),
        ]);

        if (statesRes.error) throw statesRes.error;
        if (diaryRes.error) throw diaryRes.error;
        if (listsRes.error) throw listsRes.error;

        const stateMap = {};
        for (const row of statesRes.data || []) {
          stateMap[row.item_id] = row;
        }
        setItemStates(stateMap);
        setDiaryEntries(diaryRes.data || []);
        setUserLists(listsRes.data || []);

        if (typeof authUser === 'object') {
          await fetchProfileAndFriends(authUser);
        }
      } catch (err) {
        console.error('Failed to load user data:', err);
        setErrorMessage(err.message || 'Could not load your saved logs from Supabase.');
      } finally {
        setUserDataLoading(false);
      }
    },
    [fetchProfileAndFriends]
  );

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error_description') || params.get('error');
    if (oauthError) {
      setErrorMessage(oauthError);
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    let isMounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        const sessionUser = data?.session?.user ?? null;
        setUser(sessionUser);
        setAuthLoading(false);
        if (sessionUser) {
          fetchUserData(sessionUser);
        }
      })
      .catch((err) => {
        console.error('Auth session check failed:', err);
        if (isMounted) setAuthLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        fetchUserData(nextUser);
      } else {
        setItemStates({});
        setDiaryEntries([]);
        setUserLists([]);
        setProfile(null);
        setFriendships([]);
        setRelatedProfiles({});
      }
    });

    return () => {
      isMounted = false;
      subscription?.subscription?.unsubscribe();
    };
  }, [fetchUserData]);

  // Ensures starter catalog items exist in public.catalog_items before FK writes
  const ensureItemInDb = useCallback(
    async (item) => {
      if (!supabase || !user || !item) return;
      if (dbItemIdSet.has(item.id)) return;

      const payload = {
        id: item.id,
        type: item.type,
        title: item.title,
        creator: item.creator || 'Unknown',
        year: item.year ? Number(item.year) : null,
        category: item.category || null,
        isbn: item.isbn || null,
        cover_url: item.cover_url || null,
        source: item.source || null,
        description: item.description || null,
        links: Array.isArray(item.links) ? item.links : [],
        created_by: user.id,
      };

      const { error } = await supabase
        .from('catalog_items')
        .upsert(payload, { onConflict: 'id', ignoreDuplicates: true });

      if (!error) {
        setDbItemIdSet((prev) => {
          const next = new Set(prev);
          next.add(item.id);
          return next;
        });
      }
    },
    [dbItemIdSet, user]
  );

  const signIn = async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured yet.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUp = async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured yet.');
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  };

  const signInWithGoogle = async () => {
    if (!supabase) throw new Error('Supabase is not configured yet.');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const checkUsernameAvailable = async (rawUsername) => {
    if (!supabase) return false;
    const clean = sanitizeUsername(rawUsername);
    if (clean.length < 3) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .ilike('username', clean)
      .maybeSingle();

    if (error) return false;
    if (!data) return true;
    return user ? data.id === user.id : false;
  };

  const saveProfile = async ({ username, displayName, bio, avatarUrl, featuredItemIds }) => {
    if (!supabase || !user) {
      throw new Error('Sign in required to update your profile.');
    }
    const cleanUsername = sanitizeUsername(username);
    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      throw new Error('Username must be 3–24 characters using letters, numbers, or underscores.');
    }

    const featuredIds = Array.isArray(featuredItemIds) ? featuredItemIds.slice(0, 4) : [];
    const featuredItems = catalogItems.filter((i) => featuredIds.includes(i.id));
    await Promise.all(featuredItems.map((i) => ensureItemInDb(i)));

    const payload = {
      id: user.id,
      username: cleanUsername,
      display_name: displayName?.trim() || cleanUsername,
      bio: bio?.trim() || null,
      avatar_url: avatarUrl?.trim() || null,
      featured_item_ids: featuredIds,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Username "@${cleanUsername}" is already taken.`);
      }
      if (error.code === 'PGRST205') {
        setProfileSchemaMissing(true);
        throw new Error('Profiles table not created yet. Run supabase/profiles_migration.sql in Supabase.');
      }
      throw error;
    }

    setProfile(data);
    return data;
  };

  const toggleFeaturedBook = async (item) => {
    if (!user) throw new Error('Sign in required to feature books.');
    const currentIds = Array.isArray(profile?.featured_item_ids)
      ? profile.featured_item_ids
      : [];
    const exists = currentIds.includes(item.id);
    if (!exists && currentIds.length >= 4) {
      throw new Error('You can feature up to 4 favorite books. Remove one first in Edit Profile.');
    }
    const nextIds = exists
      ? currentIds.filter((id) => id !== item.id)
      : [...currentIds, item.id];

    return saveProfile({
      username: profile?.username || buildDefaultUsername(user),
      displayName: profile?.display_name || '',
      bio: profile?.bio || '',
      avatarUrl: profile?.avatar_url || '',
      featuredItemIds: nextIds,
    });
  };

  const loadPublicProfile = useCallback(async (rawUsername) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const clean = sanitizeUsername(rawUsername);
    if (!clean) return { error: 'Invalid username.' };

    const { data: prof, error: profErr } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', clean)
      .maybeSingle();

    if (profErr) {
      if (profErr.code === 'PGRST205') {
        return { schemaMissing: true, error: 'Profiles table not created yet.' };
      }
      return { error: profErr.message };
    }

    if (!prof) {
      return { notFound: true, error: `No Mokuroku user found with username "@${clean}".` };
    }

    const [statesRes, diaryRes, friendsRes] = await Promise.all([
      supabase.from('user_item_states').select('*').eq('user_id', prof.id),
      supabase
        .from('diary_entries')
        .select('*')
        .eq('user_id', prof.id)
        .order('log_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('friendships')
        .select('*')
        .eq('status', 'accepted')
        .or(`requester_id.eq.${prof.id},addressee_id.eq.${prof.id}`),
    ]);

    const stateMap = {};
    for (const row of statesRes.data || []) {
      stateMap[row.item_id] = row;
    }

    const friendRows = friendsRes.data || [];
    const friendIds = Array.from(
      new Set(
        friendRows.map((r) => (r.requester_id === prof.id ? r.addressee_id : r.requester_id))
      )
    );
    let friendProfiles = [];
    if (friendIds.length > 0) {
      const { data: fp } = await supabase
        .from('profiles')
        .select('*')
        .in('id', friendIds);
      friendProfiles = fp || [];
    }

    return {
      profile: prof,
      itemStates: stateMap,
      diaryEntries: diaryRes.data || [],
      friendProfiles,
    };
  }, []);

  const searchProfilesByUsername = useCallback(async (queryText) => {
    if (!supabase) return [];
    const q = queryText.trim().replace(/^@/, '');
    if (!q) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(12);
      if (error) throw error;
      return data || [];
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)
      .limit(15);

    if (error) throw error;
    return data || [];
  }, []);

  const sendFriendRequest = async (targetUserId) => {
    if (!supabase || !user) throw new Error('Sign in required to send friend requests.');
    if (targetUserId === user.id) throw new Error('You cannot send a friend request to yourself.');

    const { data, error } = await supabase
      .from('friendships')
      .insert({
        requester_id: user.id,
        addressee_id: targetUserId,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    await fetchProfileAndFriends(user);
    return data;
  };

  const respondFriendRequest = async (friendshipId, status) => {
    if (!supabase || !user) throw new Error('Sign in required.');
    const { error } = await supabase
      .from('friendships')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', friendshipId)
      .eq('addressee_id', user.id);

    if (error) throw error;
    await fetchProfileAndFriends(user);
  };

  const removeFriendship = async (friendshipId) => {
    if (!supabase || !user) throw new Error('Sign in required.');
    const { error } = await supabase
      .from('friendships')
      .delete()
      .eq('id', friendshipId);

    if (error) throw error;
    await fetchProfileAndFriends(user);
  };

  const updateItemState = async (item, patch) => {
    if (!supabase || !user) {
      throw new Error('Sign in required to save status or ratings.');
    }

    const current = itemStates[item.id] || {
      user_id: user.id,
      item_id: item.id,
      is_read: false,
      is_liked: false,
      in_queue: false,
      rating: 0,
    };

    const nextState = {
      ...current,
      ...patch,
      updated_at: new Date().toISOString(),
    };

    // Optimistic update
    setItemStates((prev) => ({
      ...prev,
      [item.id]: nextState,
    }));

    try {
      await ensureItemInDb(item);
      const { data, error } = await supabase
        .from('user_item_states')
        .upsert(
          {
            user_id: user.id,
            item_id: item.id,
            is_read: Boolean(nextState.is_read),
            is_liked: Boolean(nextState.is_liked),
            in_queue: Boolean(nextState.in_queue),
            rating: Number(nextState.rating || 0),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,item_id' }
        )
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setItemStates((prev) => ({ ...prev, [item.id]: data }));
      }
      return data;
    } catch (err) {
      // Rollback
      setItemStates((prev) => {
        const copy = { ...prev };
        if (itemStates[item.id]) copy[item.id] = itemStates[item.id];
        else delete copy[item.id];
        return copy;
      });
      throw err;
    }
  };

  const addDiaryEntry = async (item, { logDate, rating, reviewText, isReread, isLiked }) => {
    if (!supabase || !user) {
      throw new Error('Sign in required to log to your Diary.');
    }

    await ensureItemInDb(item);

    const { data, error } = await supabase
      .from('diary_entries')
      .insert({
        user_id: user.id,
        item_id: item.id,
        log_date: logDate,
        rating: Number(rating || 0),
        review_text: reviewText?.trim() || null,
        is_reread: Boolean(isReread),
        is_liked: Boolean(isLiked),
      })
      .select()
      .single();

    if (error) throw error;

    setDiaryEntries((prev) => [data, ...prev]);

    // Sync state: logging marks Read/Listened and updates rating/like if provided
    await updateItemState(item, {
      is_read: true,
      is_liked: Boolean(isLiked),
      rating: Number(rating || 0),
    });

    return data;
  };

  const deleteDiaryEntry = async (entryId) => {
    if (!supabase || !user) return;
    const prev = diaryEntries;
    setDiaryEntries((curr) => curr.filter((e) => e.id !== entryId));
    const { error } = await supabase
      .from('diary_entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', user.id);

    if (error) {
      setDiaryEntries(prev);
      throw error;
    }
  };

  const addCatalogItem = async (payload) => {
    if (!supabase || !user) {
      throw new Error('Sign in required to add items to the catalogue.');
    }

    const { data, error } = await supabase
      .from('catalog_items')
      .insert({
        type: payload.type,
        title: payload.title.trim(),
        creator: payload.creator?.trim() || 'Unknown',
        year: payload.year ? Number(payload.year) : null,
        category: payload.category?.trim() || null,
        isbn: payload.isbn?.trim() || null,
        cover_url: extractDirectImageUrl(payload.cover_url) || null,
        source: payload.source?.trim() || (payload.type === 'book' ? 'Community' : 'YouTube'),
        description: payload.description?.trim() || null,
        links: Array.isArray(payload.links) ? payload.links : [],
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    setDbCatalogItems((prev) => [data, ...prev]);
    setDbItemIdSet((prev) => {
      const next = new Set(prev);
      next.add(data.id);
      return next;
    });
    return data;
  };

  const createList = async ({ name, description, itemIds }) => {
    if (!supabase || !user) {
      throw new Error('Sign in required to create custom lists.');
    }

    // Ensure any starter items included in the list exist in catalog_items
    const selectedItems = catalogItems.filter((i) => itemIds.includes(i.id));
    await Promise.all(selectedItems.map((i) => ensureItemInDb(i)));

    const { data, error } = await supabase
      .from('lists')
      .insert({
        user_id: user.id,
        name: name.trim(),
        description: description?.trim() || null,
        item_ids: itemIds,
      })
      .select()
      .single();

    if (error) throw error;
    setUserLists((prev) => [data, ...prev]);
    return data;
  };

  const deleteList = async (listId) => {
    if (!supabase || !user) return;
    const prev = userLists;
    setUserLists((curr) => curr.filter((l) => l.id !== listId));
    const { error } = await supabase
      .from('lists')
      .delete()
      .eq('id', listId)
      .eq('user_id', user.id);

    if (error) {
      setUserLists(prev);
      throw error;
    }
  };

  return {
    user,
    authLoading,
    catalogLoading,
    userDataLoading,
    catalogItems,
    books,
    podcasts,
    itemStates,
    diaryEntries,
    userLists,
    allLists,
    stats,
    profile,
    friendships,
    relatedProfiles,
    profileSchemaMissing,
    errorMessage,
    setErrorMessage,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    checkUsernameAvailable,
    saveProfile,
    toggleFeaturedBook,
    loadPublicProfile,
    searchProfilesByUsername,
    sendFriendRequest,
    respondFriendRequest,
    removeFriendship,
    updateItemState,
    addDiaryEntry,
    deleteDiaryEntry,
    addCatalogItem,
    createList,
    deleteList,
    refreshCatalog: fetchCatalog,
  };
}

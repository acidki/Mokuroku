import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { CURATED_STARTER_LISTS, STARTER_CATALOG } from '../data/starterCatalog';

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
  const [errorMessage, setErrorMessage] = useState('');

  // Merge DB catalog items with starter catalog (DB items override starter items if same id)
  const catalogItems = useMemo(() => {
    const byId = new Map();
    for (const item of STARTER_CATALOG) {
      byId.set(item.id, item);
    }
    for (const dbItem of dbCatalogItems) {
      byId.set(dbItem.id, {
        ...dbItem,
        links: Array.isArray(dbItem.links) ? dbItem.links : [],
      });
    }
    return Array.from(byId.values());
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

  const fetchUserData = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setItemStates({});
      setDiaryEntries([]);
      setUserLists([]);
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
    } catch (err) {
      console.error('Failed to load user data:', err);
      setErrorMessage(err.message || 'Could not load your saved logs from Supabase.');
    } finally {
      setUserDataLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    // Surface OAuth redirect errors cleanly if any occur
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
          fetchUserData(sessionUser.id);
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
        fetchUserData(nextUser.id);
      } else {
        setItemStates({});
        setDiaryEntries([]);
        setUserLists([]);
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
        cover_url: payload.cover_url?.trim() || null,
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
    errorMessage,
    setErrorMessage,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    updateItemState,
    addDiaryEntry,
    deleteDiaryEntry,
    addCatalogItem,
    createList,
    deleteList,
    refreshCatalog: fetchCatalog,
  };
}

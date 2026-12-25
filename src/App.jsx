import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { isSupabaseConfigured } from './lib/supabase';
import { useMokurokuData } from './hooks/useMokurokuData';
import { Navbar } from './components/Navbar';
import { DiscoverView } from './components/DiscoverView';
import { DiaryView } from './components/DiaryView';
import { ListsView } from './components/ListsView';
import { QueueView } from './components/QueueView';
import { ProfileView } from './components/ProfileView';
import { EditProfileModal } from './components/EditProfileModal';
import { AboutSection } from './components/AboutSection';
import { ItemDetailModal } from './components/ItemDetailModal';
import { AddCatalogModal } from './components/AddCatalogModal';
import { NewListModal } from './components/NewListModal';
import { AuthModal } from './components/AuthModal';

export function App() {
  const {
    user,
    authLoading,
    catalogLoading,
    userDataLoading,
    catalogItems,
    books,
    podcasts,
    itemStates,
    diaryEntries,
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
  } = useMokurokuData();

  const initialQueryUser = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('u') || null;
  }, []);

  const [activeView, setActiveView] = useState(initialQueryUser ? 'profile' : 'discover');
  const [viewedUsername, setViewedUsername] = useState(initialQueryUser);
  const [profileSubTab, setProfileSubTab] = useState('profile');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [addModalState, setAddModalState] = useState({
    open: false,
    initialTitle: '',
    initialType: 'book',
    initialSource: 'YouTube',
  });
  const [newListModalOpen, setNewListModalOpen] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }

  const searchInputRef = useRef(null);

  const selectedItem =
    catalogItems.find((item) => item.id === selectedItemId) || null;

  const pendingFriendCount = useMemo(() => {
    if (!user) return 0;
    return friendships.filter(
      (f) => f.status === 'pending' && f.addressee_id === user.id
    ).length;
  }, [friendships, user]);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Sync browser back/forward for ?u=username shared profile links
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const u = params.get('u');
      if (u) {
        setViewedUsername(u);
        setActiveView('profile');
      } else {
        setViewedUsername(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openUserProfile = (username, subTab = 'profile') => {
    const url = new URL(window.location.href);
    if (username) {
      url.searchParams.set('u', username);
      setViewedUsername(username);
    } else {
      url.searchParams.delete('u');
      setViewedUsername(null);
    }
    window.history.pushState({}, '', url.toString());
    setProfileSubTab(subTab);
    setActiveView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (viewId) => {
    if (viewId === 'about') {
      const url = new URL(window.location.href);
      url.searchParams.delete('u');
      window.history.replaceState({}, '', url.toString());
      setViewedUsername(null);
      setActiveView('discover');
      setTimeout(() => {
        document.getElementById('about-creator')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }

    if (viewId === 'profile') {
      openUserProfile(null, 'profile');
      return;
    }

    const url = new URL(window.location.href);
    if (url.searchParams.has('u')) {
      url.searchParams.delete('u');
      window.history.replaceState({}, '', url.toString());
    }
    setViewedUsername(null);
    setActiveView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStatShelf = (shelfTab) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('Sign in to view your personal Read & Likes lists.', 'error');
      return;
    }
    openUserProfile(null, shelfTab);
  };

  const handleQuickToggle = async (item, field) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('Sign in to save your progress and ratings.', 'error');
      return;
    }
    try {
      await updateItemState(item, { [field]: !itemStates[item.id]?.[field] });
    } catch (err) {
      showToast(err.message || 'Could not update item status.', 'error');
    }
  };

  const handleQuickAddYoutubePodcast = async (suggestion) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('Sign in to add YouTube podcasts to your catalogue.', 'error');
      return;
    }
    try {
      const created = await addCatalogItem({
        type: 'podcast',
        title: suggestion.title,
        creator: suggestion.creator,
        year: suggestion.year,
        category: suggestion.category,
        cover_url: '',
        source: 'YouTube',
        description: suggestion.description,
        links: [
          { label: 'YouTube', url: suggestion.channelUrl },
          {
            label: 'Spotify',
            url: `https://open.spotify.com/search/${encodeURIComponent(suggestion.title)}`,
          },
        ],
      });
      setSelectedItemId(created.id);
      showToast(`Added "${created.title}" to catalogue!`);
    } catch (err) {
      showToast(err.message || 'Could not add podcast.', 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast('Signed out.');
    } catch (err) {
      showToast(err.message || 'Sign out failed.', 'error');
    }
  };

  const isSelectedFeatured = Boolean(
    selectedItem &&
      Array.isArray(profile?.featured_item_ids) &&
      profile.featured_item_ids.includes(selectedItem.id)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#14181c] text-[#f2f5f7]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        catalogItems={catalogItems}
        user={user}
        profile={profile}
        pendingFriendCount={pendingFriendCount}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenOwnProfile={() => openUserProfile(null, 'profile')}
        onSignOut={handleSignOut}
        onSelectItem={(item) => setSelectedItemId(item.id)}
        onOpenAddModal={(initialTitle, initialType, initialSource = 'YouTube') =>
          setAddModalState({ open: true, initialTitle, initialType, initialSource })
        }
        onQuickAddYoutubePodcast={handleQuickAddYoutubePodcast}
        searchInputRef={searchInputRef}
      />

      {!isSupabaseConfigured && (
        <div className="border-b border-[#ff8000]/25 bg-[#ff8000]/10 px-4 py-2 text-center text-xs text-[#ffd2a6]">
          Read-only preview mode: Add <code className="font-mono text-white">VITE_SUPABASE_URL</code>{' '}
          and <code className="font-mono text-white">VITE_SUPABASE_ANON_KEY</code> to{' '}
          <code className="font-mono text-white">.env</code> to enable auth, cover uploads, and cloud sync.
        </div>
      )}

      {errorMessage && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="text-red-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {authLoading ? (
          <div className="space-y-6">
            <div className="h-44 rounded-2xl cover-shimmer border border-white/10" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[2/3] rounded-xl cover-shimmer border border-white/10" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeView === 'discover' && (
              <DiscoverView
                books={books}
                podcasts={podcasts}
                itemStates={itemStates}
                stats={stats}
                user={user}
                catalogLoading={catalogLoading}
                onSelectItem={(item) => setSelectedItemId(item.id)}
                onQuickToggle={handleQuickToggle}
                onOpenAuth={() => setAuthModalOpen(true)}
                onOpenAddModal={(initialTitle, initialType, initialSource = 'YouTube') =>
                  setAddModalState({ open: true, initialTitle, initialType, initialSource })
                }
                onOpenStatShelf={handleOpenStatShelf}
              />
            )}

            {activeView === 'profile' && (
              <ProfileView
                user={user}
                ownProfile={profile}
                viewedUsername={viewedUsername}
                initialSubTab={profileSubTab}
                catalogItems={catalogItems}
                ownItemStates={itemStates}
                ownDiaryEntries={diaryEntries}
                friendships={friendships}
                relatedProfiles={relatedProfiles}
                profileSchemaMissing={profileSchemaMissing}
                onOpenAuth={() => setAuthModalOpen(true)}
                onOpenEditProfile={() => setEditProfileOpen(true)}
                onSelectItem={(item) => setSelectedItemId(item.id)}
                onLoadPublicProfile={loadPublicProfile}
                onSearchProfiles={searchProfilesByUsername}
                onSendFriendRequest={sendFriendRequest}
                onRespondFriendRequest={respondFriendRequest}
                onRemoveFriendship={removeFriendship}
                onOpenUserProfile={(uname) => openUserProfile(uname, 'profile')}
                onShowToast={showToast}
              />
            )}

            {activeView === 'diary' && (
              <DiaryView
                diaryEntries={diaryEntries}
                catalogItems={catalogItems}
                user={user}
                loading={userDataLoading}
                onSelectItem={(item) => setSelectedItemId(item.id)}
                onDeleteEntry={async (id) => {
                  try {
                    await deleteDiaryEntry(id);
                    showToast('Diary entry removed.');
                  } catch (err) {
                    showToast(err.message || 'Could not delete entry.', 'error');
                  }
                }}
                onOpenAuth={() => setAuthModalOpen(true)}
                onBrowseDiscover={() => handleNavigate('discover')}
              />
            )}

            {activeView === 'lists' && (
              <ListsView
                allLists={allLists}
                catalogItems={catalogItems}
                user={user}
                onSelectItem={(item) => setSelectedItemId(item.id)}
                onOpenNewListModal={() => {
                  if (!user) {
                    setAuthModalOpen(true);
                    showToast('Sign in to create custom lists.', 'error');
                    return;
                  }
                  setNewListModalOpen(true);
                }}
                onDeleteList={async (listId) => {
                  try {
                    await deleteList(listId);
                    showToast('List deleted.');
                  } catch (err) {
                    showToast(err.message || 'Could not delete list.', 'error');
                  }
                }}
              />
            )}

            {activeView === 'queue' && (
              <QueueView
                catalogItems={catalogItems}
                itemStates={itemStates}
                user={user}
                onSelectItem={(item) => setSelectedItemId(item.id)}
                onQuickToggle={handleQuickToggle}
                onOpenAuth={() => setAuthModalOpen(true)}
                onBrowseDiscover={() => handleNavigate('discover')}
              />
            )}
          </>
        )}
      </main>

      <AboutSection onNavigate={handleNavigate} />

      {/* Modals */}
      <ItemDetailModal
        item={selectedItem}
        itemState={selectedItem ? itemStates[selectedItem.id] : null}
        diaryEntries={diaryEntries}
        user={user}
        isFeatured={isSelectedFeatured}
        onClose={() => setSelectedItemId(null)}
        onRequireAuth={() => setAuthModalOpen(true)}
        onUpdateState={updateItemState}
        onToggleFeatured={async (item) => {
          const updated = await toggleFeaturedBook(item);
          const nowFeatured = updated.featured_item_ids?.includes(item.id);
          showToast(
            nowFeatured
              ? `Pinned "${item.title}" to your Featured Books!`
              : `Removed "${item.title}" from Featured Books.`
          );
        }}
        onAddDiaryEntry={addDiaryEntry}
        onDeleteDiaryEntry={deleteDiaryEntry}
      />

      <EditProfileModal
        isOpen={editProfileOpen}
        user={user}
        profile={profile}
        books={books}
        onClose={() => setEditProfileOpen(false)}
        onCheckUsername={checkUsernameAvailable}
        onSaveProfile={async (payload) => {
          const updated = await saveProfile(payload);
          showToast(`Saved profile @${updated.username}!`);
        }}
      />

      <AddCatalogModal
        isOpen={addModalState.open}
        initialTitle={addModalState.initialTitle}
        initialType={addModalState.initialType}
        initialSource={addModalState.initialSource}
        user={user}
        onClose={() => setAddModalState((prev) => ({ ...prev, open: false }))}
        onRequireAuth={() => setAuthModalOpen(true)}
        onCreateItem={async (payload) => {
          const created = await addCatalogItem(payload);
          showToast(`Added "${created.title}" to catalogue!`);
          setSelectedItemId(created.id);
        }}
      />

      <NewListModal
        isOpen={newListModalOpen}
        catalogItems={catalogItems}
        user={user}
        onClose={() => setNewListModalOpen(false)}
        onRequireAuth={() => setAuthModalOpen(true)}
        onCreateList={async (payload) => {
          const created = await createList(payload);
          showToast(`Created list "${created.name}"!`);
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={signIn}
        onSignUp={signUp}
        onSignInWithGoogle={signInWithGoogle}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#1e2329] px-4 py-3 text-xs font-semibold text-white shadow-2xl">
          {toast.type === 'error' ? (
            <AlertTriangle className="h-4 w-4 text-[#ff8000] shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-[#00e054] shrink-0" />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 text-[#678] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, FolderHeart, Heart, ShoppingBag } from 'lucide-react';
import { BagView } from './components/BagView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { InsightsView } from './components/InsightsView';
import { ListingView } from './components/ListingView';
import { MobileNav } from './components/MobileNav';
import { NotificationsView } from './components/NotificationsView';
import { PreferencesView } from './components/PreferencesView';
import { ProductDetailView } from './components/ProductDetailView';
import { SharedWishlistView } from './components/SharedWishlistView';
import { WishlistView } from './components/WishlistView';
import {
  ALL_SAVED_COLLECTION_ID,
  CATEGORIES,
  getProductById,
  OCCASIONS,
  PRODUCTS,
  STYLE_TAGS,
} from './data/products';
import type {
  BagItem,
  Category,
  ExplorationActivity,
  FilterCategory,
  FilterOccasion,
  FilterStyleTag,
  NotificationItem,
  Occasion,
  PriceRangeId,
  Screen,
  SharedCollectionPayload,
  UserPreferences,
  WishlistCollection,
} from './types';
import {
  addToBag,
  getBagCount,
  loadBagItems,
  loadWishlistIds,
  removeFromBag,
  removeFromWishlist,
  saveBagItems,
  saveWishlistIds,
  toggleWishlist,
  updateBagQuantity,
} from './utils/storeLogic';
import {
  createCollection,
  deleteCollection,
  getRecommendations,
  getSimilarProducts,
  getUnreadNotificationCount,
  hasAnyPreferences,
  loadActivity,
  loadCollections,
  loadNotifications,
  loadNotifyIds,
  loadPreferences,
  loadRecentlyViewed,
  markAllNotificationsRead,
  markNotificationRead,
  moveProductToCollection,
  parseSharedCollection,
  recordCategoryExploration,
  recordOccasionExploration,
  recordRecentlyViewed,
  removeProductFromAllCollections,
  renameCollection,
  saveActivity,
  saveCollections,
  saveNotificationReadIds,
  saveNotifyIds,
  savePreferences,
  saveRecentlyViewed,
  smartFilterProducts,
  toggleNotifyId,
} from './utils/v2v3Logic';

const VALID_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

function getSafeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function getInitialShareState(): { hasShareParam: boolean; data: SharedCollectionPayload | null } {
  if (typeof window === 'undefined') return { hasShareParam: false, data: null };
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('share')) return { hasShareParam: false, data: null };
    return {
      hasShareParam: true,
      data: parseSharedCollection(params.get('share'), VALID_PRODUCT_IDS),
    };
  } catch {
    return { hasShareParam: false, data: null };
  }
}

interface ActionFeedback {
  id: number;
  kind:
    | 'cart-add'
    | 'wishlist-add'
    | 'wishlist-remove'
    | 'cart-remove'
    | 'notify-add'
    | 'notify-remove'
    | 'collection';
  title: string;
  subtitle?: string;
}

export default function App() {
  const initialShare = useMemo(() => getInitialShareState(), []);

  const [activeScreen, setActiveScreen] = useState<Screen>(
    initialShare.hasShareParam ? 'shared' : 'home'
  );
  const [history, setHistory] = useState<Screen[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Shared wishlist state (local demo)
  const [sharedPayload, setSharedPayload] = useState<SharedCollectionPayload | null>(
    initialShare.data
  );

  // Smart Search & Listing filters
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [selectedOccasion, setSelectedOccasion] = useState<FilterOccasion>('All');
  const [selectedStyle, setSelectedStyle] = useState<FilterStyleTag>('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRangeId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Centered feedback overlay
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const feedbackIdRef = useRef(0);

  // V1 Core State (preserving V1 storage keys for compatibility)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadWishlistIds(getSafeStorage(), VALID_PRODUCT_IDS)
  );
  const [bagItems, setBagItems] = useState<BagItem[]>(() =>
    loadBagItems(getSafeStorage(), VALID_PRODUCT_IDS)
  );

  // V2 State
  const [collections, setCollections] = useState<WishlistCollection[]>(() =>
    loadCollections(getSafeStorage(), VALID_PRODUCT_IDS)
  );
  const [activeCollectionId, setActiveCollectionId] = useState<string>(ALL_SAVED_COLLECTION_ID);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    loadRecentlyViewed(getSafeStorage(), VALID_PRODUCT_IDS)
  );
  const [notifyIds, setNotifyIds] = useState<string[]>(() =>
    loadNotifyIds(getSafeStorage(), VALID_PRODUCT_IDS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadNotifications(getSafeStorage())
  );

  // V3 State
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadPreferences(getSafeStorage(), CATEGORIES, STYLE_TAGS, OCCASIONS)
  );
  const [activity, setActivity] = useState<ExplorationActivity>(() =>
    loadActivity(getSafeStorage())
  );

  // Refs for pure state updaters
  const activeScreenRef = useRef<Screen>(activeScreen);
  const historyRef = useRef<Screen[]>(history);
  const wishlistIdsRef = useRef<string[]>(wishlistIds);
  const collectionsRef = useRef<WishlistCollection[]>(collections);
  const notifyIdsRef = useRef<string[]>(notifyIds);

  activeScreenRef.current = activeScreen;
  historyRef.current = history;
  wishlistIdsRef.current = wishlistIds;
  collectionsRef.current = collections;
  notifyIdsRef.current = notifyIds;

  // Persist all local state
  useEffect(() => {
    saveWishlistIds(getSafeStorage(), wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    saveBagItems(getSafeStorage(), bagItems);
  }, [bagItems]);

  useEffect(() => {
    saveCollections(getSafeStorage(), collections);
  }, [collections]);

  useEffect(() => {
    saveRecentlyViewed(getSafeStorage(), recentlyViewedIds);
  }, [recentlyViewedIds]);

  useEffect(() => {
    saveNotifyIds(getSafeStorage(), notifyIds);
  }, [notifyIds]);

  useEffect(() => {
    saveNotificationReadIds(getSafeStorage(), notifications);
  }, [notifications]);

  useEffect(() => {
    savePreferences(getSafeStorage(), preferences);
  }, [preferences]);

  useEffect(() => {
    saveActivity(getSafeStorage(), activity);
  }, [activity]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showFeedback = useCallback(
    (kind: ActionFeedback['kind'], title: string, subtitle?: string) => {
      feedbackIdRef.current += 1;
      setFeedback({ id: feedbackIdRef.current, kind, title, subtitle });
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
        feedbackTimerRef.current = null;
      }, 1400);
    },
    []
  );

  const navigateTo = useCallback((screen: Screen) => {
    const current = activeScreenRef.current;
    if (screen === current) {
      window.scrollTo({ top: 0 });
      return;
    }
    if (current === 'shared' && screen !== 'shared' && typeof window !== 'undefined') {
      const cleanUrl = new URL(window.location.href);
      if (cleanUrl.searchParams.has('share')) {
        cleanUrl.searchParams.delete('share');
        window.history.replaceState({}, '', cleanUrl.toString());
      }
    }
    setHistory((prev) => [...prev.slice(-10), current]);
    setActiveScreen(screen);
    window.scrollTo({ top: 0 });
  }, []);

  const handleBack = useCallback(() => {
    const currentHistory = historyRef.current;
    if (currentHistory.length === 0) {
      setActiveScreen('home');
      setHistory([]);
    } else {
      const nextScreen = currentHistory[currentHistory.length - 1];
      setActiveScreen(nextScreen);
      setHistory(currentHistory.slice(0, -1));
    }
    window.scrollTo({ top: 0 });
  }, []);

  const handleSelectProduct = useCallback((productId: string) => {
    const current = activeScreenRef.current;
    const product = getProductById(productId);
    setSelectedProductId(productId);
    setRecentlyViewedIds((prev) => recordRecentlyViewed(prev, productId));
    if (product) {
      setActivity((prev) => recordCategoryExploration(prev, product.category));
    }
    setHistory((prev) => [...prev.slice(-10), current]);
    setActiveScreen('detail');
    window.scrollTo({ top: 0 });
  }, []);

  const handleSelectCategoryFromHome = useCallback(
    (category: Category) => {
      setSelectedCategory(category);
      setSelectedOccasion('All');
      setSelectedStyle('All');
      setSelectedPriceRange('all');
      setSearchQuery('');
      setActivity((prev) => recordCategoryExploration(prev, category));
      navigateTo('listing');
    },
    [navigateTo]
  );

  const handleSelectOccasionFromHome = useCallback(
    (occasion: Occasion) => {
      setSelectedCategory('All');
      setSelectedOccasion(occasion);
      setSelectedStyle('All');
      setSelectedPriceRange('all');
      setSearchQuery('');
      setActivity((prev) => recordOccasionExploration(prev, occasion));
      navigateTo('listing');
    },
    [navigateTo]
  );

  const handleListingCategoryChange = useCallback((category: FilterCategory) => {
    setSelectedCategory(category);
    if (category !== 'All') {
      setActivity((prev) => recordCategoryExploration(prev, category));
    }
  }, []);

  const handleListingOccasionChange = useCallback((occasion: FilterOccasion) => {
    setSelectedOccasion(occasion);
    if (occasion !== 'All') {
      setActivity((prev) => recordOccasionExploration(prev, occasion));
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedCategory('All');
    setSelectedOccasion('All');
    setSelectedStyle('All');
    setSelectedPriceRange('all');
    setSearchQuery('');
  }, []);

  const handleViewCollection = useCallback(() => {
    handleResetFilters();
    navigateTo('listing');
  }, [handleResetFilters, navigateTo]);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      const wasSaved = wishlistIdsRef.current.includes(productId);
      setWishlistIds((prev) => toggleWishlist(prev, productId));
      if (wasSaved) {
        setCollections((prev) => removeProductFromAllCollections(prev, productId));
      }
      if (product) {
        showFeedback(
          wasSaved ? 'wishlist-remove' : 'wishlist-add',
          wasSaved ? 'Removed from Wishlist' : 'Saved to Wishlist',
          product.name
        );
      }
    },
    [showFeedback]
  );

  const handleRemoveFromWishlist = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      setWishlistIds((prev) => removeFromWishlist(prev, productId));
      setCollections((prev) => removeProductFromAllCollections(prev, productId));
      showFeedback('wishlist-remove', 'Removed from Wishlist', product?.name);
    },
    [showFeedback]
  );

  const handleCreateCollection = useCallback(
    (name: string): string | undefined => {
      const result = createCollection(collectionsRef.current, name);
      if (result.error || !result.createdId) return result.error;
      setCollections(result.collections);
      setActiveCollectionId(result.createdId);
      showFeedback('collection', 'Collection Created', name.trim());
      return undefined;
    },
    [showFeedback]
  );

  const handleRenameCollection = useCallback(
    (collectionId: string, name: string): string | undefined => {
      const result = renameCollection(collectionsRef.current, collectionId, name);
      if (result.error) return result.error;
      setCollections(result.collections);
      showFeedback('collection', 'Collection Renamed', name.trim());
      return undefined;
    },
    [showFeedback]
  );

  const handleDeleteCollection = useCallback(
    (collectionId: string) => {
      const target = collectionsRef.current.find((c) => c.id === collectionId);
      setCollections((prev) => deleteCollection(prev, collectionId));
      setActiveCollectionId(ALL_SAVED_COLLECTION_ID);
      if (target) {
        showFeedback('collection', 'Collection Deleted', target.name);
      }
    },
    [showFeedback]
  );

  const handleMoveProductToCollection = useCallback(
    (productId: string, targetCollectionId: string, fromCollectionId?: string) => {
      setCollections((prev) =>
        moveProductToCollection(prev, productId, targetCollectionId, fromCollectionId)
      );
      if (!wishlistIdsRef.current.includes(productId)) {
        setWishlistIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
      }
      const targetName =
        targetCollectionId === ALL_SAVED_COLLECTION_ID
          ? 'All Saved'
          : collectionsRef.current.find((c) => c.id === targetCollectionId)?.name;
      if (targetName) {
        showFeedback('collection', `Moved to ${targetName}`, getProductById(productId)?.name);
      }
    },
    [showFeedback]
  );

  const handleOpenSharePreview = useCallback(
    (url: string) => {
      try {
        const parsedUrl = new URL(url);
        const token = parsedUrl.searchParams.get('share');
        setSharedPayload(parseSharedCollection(token, VALID_PRODUCT_IDS));
        window.history.replaceState({}, '', parsedUrl.toString());
        navigateTo('shared');
      } catch {
        setSharedPayload(null);
        navigateTo('shared');
      }
    },
    [navigateTo]
  );

  const handleAddToBag = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      if (!product || !product.inStock) {
        if (product && !product.inStock) {
          showFeedback('notify-add', 'Currently Out of Stock', 'Tap Notify Me to track it');
        }
        return;
      }
      setBagItems((prev) => addToBag(prev, productId));
      showFeedback('cart-add', 'Added to Cart', product.name);
    },
    [showFeedback]
  );

  const handleToggleNotify = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      const wasActive = notifyIdsRef.current.includes(productId);
      setNotifyIds((prev) => toggleNotifyId(prev, productId));
      showFeedback(
        wasActive ? 'notify-remove' : 'notify-add',
        wasActive ? 'Alert Cancelled' : 'Alert Requested',
        product?.name
      );
    },
    [showFeedback]
  );

  const handleUpdateBagQuantity = useCallback((productId: string, nextQuantity: number) => {
    setBagItems((prev) => updateBagQuantity(prev, productId, nextQuantity));
  }, []);

  const handleRemoveBagItem = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      setBagItems((prev) => removeFromBag(prev, productId));
      showFeedback('cart-remove', 'Removed from Cart', product?.name);
    },
    [showFeedback]
  );

  const handleMarkNotificationRead = useCallback((notificationId: string) => {
    setNotifications((prev) => markNotificationRead(prev, notificationId));
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => markAllNotificationsRead(prev));
  }, []);

  const handleSavePreferences = useCallback(
    (next: UserPreferences) => {
      setPreferences(next);
      showFeedback('collection', 'Preferences Saved');
    },
    [showFeedback]
  );

  const handleOpenWishlist = useCallback(
    (collectionId?: string) => {
      if (collectionId) setActiveCollectionId(collectionId);
      navigateTo('wishlist');
    },
    [navigateTo]
  );

  // Derived memoized data
  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);
  const notifySet = useMemo(() => new Set(notifyIds), [notifyIds]);
  const bagCount = useMemo(() => getBagCount(bagItems), [bagItems]);
  const unreadNotifications = useMemo(
    () => getUnreadNotificationCount(notifications),
    [notifications]
  );

  const homeProducts = useMemo(
    () => smartFilterProducts(PRODUCTS, { query: searchQuery }),
    [searchQuery]
  );

  const listingProducts = useMemo(
    () =>
      smartFilterProducts(PRODUCTS, {
        query: searchQuery,
        category: selectedCategory,
        occasion: selectedOccasion,
        styleTag: selectedStyle,
        priceRange: selectedPriceRange,
      }),
    [searchQuery, selectedCategory, selectedOccasion, selectedStyle, selectedPriceRange]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => getProductById(id))
        .filter((product): product is (typeof PRODUCTS)[number] => product !== undefined),
    [recentlyViewedIds]
  );

  const recommendedProducts = useMemo(
    () =>
      getRecommendations(
        PRODUCTS,
        {
          wishlistIds,
          recentlyViewedIds,
          bagProductIds: bagItems.map((i) => i.productId),
          preferences,
          activity,
        },
        4
      ),
    [wishlistIds, recentlyViewedIds, bagItems, preferences, activity]
  );

  const selectedProduct = useMemo(
    () => (selectedProductId ? getProductById(selectedProductId) : undefined),
    [selectedProductId]
  );

  const similarProducts = useMemo(
    () => (selectedProduct ? getSimilarProducts(selectedProduct, PRODUCTS, 4) : []),
    [selectedProduct]
  );

  const userHasPreferences = useMemo(() => hasAnyPreferences(preferences), [preferences]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#1E1C1A]">
      <Header
        activeScreen={activeScreen}
        wishlistCount={wishlistIds.length}
        bagCount={bagCount}
        unreadNotifications={unreadNotifications}
        onNavigate={navigateTo}
      />

      <main className="flex-1 pb-20 md:pb-12">
        {activeScreen === 'home' && (
          <HomeView
            products={homeProducts}
            recommendedProducts={recommendedProducts}
            recentlyViewedProducts={recentlyViewedProducts}
            wishlistSet={wishlistSet}
            notifySet={notifySet}
            hasPreferences={userHasPreferences}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectCategory={handleSelectCategoryFromHome}
            onSelectOccasion={handleSelectOccasionFromHome}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onToggleNotify={handleToggleNotify}
            onSelectProduct={handleSelectProduct}
            onOpenPreferences={() => navigateTo('preferences')}
            onOpenInsights={() => navigateTo('insights')}
            onViewCollection={handleViewCollection}
          />
        )}

        {activeScreen === 'listing' && (
          <ListingView
            products={listingProducts}
            wishlistSet={wishlistSet}
            notifySet={notifySet}
            selectedCategory={selectedCategory}
            selectedOccasion={selectedOccasion}
            selectedStyle={selectedStyle}
            selectedPriceRange={selectedPriceRange}
            searchQuery={searchQuery}
            onCategoryChange={handleListingCategoryChange}
            onOccasionChange={handleListingOccasionChange}
            onStyleChange={setSelectedStyle}
            onPriceRangeChange={setSelectedPriceRange}
            onSearchChange={setSearchQuery}
            onResetFilters={handleResetFilters}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onToggleNotify={handleToggleNotify}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeScreen === 'wishlist' && (
          <WishlistView
            allProducts={PRODUCTS}
            wishlistIds={wishlistIds}
            collections={collections}
            activeCollectionId={activeCollectionId}
            notifySet={notifySet}
            onSelectCollection={setActiveCollectionId}
            onCreateCollection={handleCreateCollection}
            onRenameCollection={handleRenameCollection}
            onDeleteCollection={handleDeleteCollection}
            onMoveProductToCollection={handleMoveProductToCollection}
            onRemove={handleRemoveFromWishlist}
            onAddToBag={handleAddToBag}
            onToggleNotify={handleToggleNotify}
            onSelectProduct={handleSelectProduct}
            onOpenSharePreview={handleOpenSharePreview}
            onContinueShopping={handleViewCollection}
          />
        )}

        {activeScreen === 'bag' && (
          <BagView
            bagItems={bagItems}
            products={PRODUCTS}
            onUpdateQuantity={handleUpdateBagQuantity}
            onRemoveItem={handleRemoveBagItem}
            onSelectProduct={handleSelectProduct}
            onContinueShopping={handleViewCollection}
          />
        )}

        {activeScreen === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            similarProducts={similarProducts}
            isWishlisted={wishlistSet.has(selectedProduct.id)}
            isNotifying={notifySet.has(selectedProduct.id)}
            wishlistSet={wishlistSet}
            notifySet={notifySet}
            collections={collections}
            onBack={handleBack}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onToggleNotify={handleToggleNotify}
            onMoveToCollection={handleMoveProductToCollection}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeScreen === 'detail' && !selectedProduct && (
          <div className="mx-auto max-w-5xl px-4 py-16 text-center">
            <p className="text-[15px] text-[#5F5952]">Product not found.</p>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center bg-[#1E1C1A] px-6 text-[13px] font-medium text-[#FAF8F4]"
            >
              Return Home
            </button>
          </div>
        )}

        {activeScreen === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            products={PRODUCTS}
            notifyIds={notifyIds}
            onMarkRead={handleMarkNotificationRead}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeScreen === 'preferences' && (
          <PreferencesView
            preferences={preferences}
            onSave={handleSavePreferences}
            onDone={() => navigateTo('home')}
          />
        )}

        {activeScreen === 'insights' && (
          <InsightsView
            recentlyViewedProducts={recentlyViewedProducts}
            wishlistIds={wishlistIds}
            collections={collections}
            notifyIds={notifyIds}
            activity={activity}
            wishlistSet={wishlistSet}
            notifySet={notifySet}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onToggleNotify={handleToggleNotify}
            onSelectProduct={handleSelectProduct}
            onOpenWishlist={handleOpenWishlist}
            onBrowseCollection={handleViewCollection}
          />
        )}

        {activeScreen === 'shared' && (
          <SharedWishlistView
            sharedData={sharedPayload}
            allProducts={PRODUCTS}
            onSelectProduct={handleSelectProduct}
            onBrowseCollection={handleViewCollection}
          />
        )}
      </main>

      <footer className="hidden border-t border-[#E5DFD3] bg-[#FAF8F4] md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-[13px] text-[#6B645B] lg:px-8">
          <span className="font-display text-[18px] font-semibold text-[#1E1C1A]">
            Zariyah
          </span>
          <span>Smart Wishlist &amp; Personalised Discovery Prototype</span>
        </div>
      </footer>

      <MobileNav
        activeScreen={activeScreen}
        wishlistCount={wishlistIds.length}
        bagCount={bagCount}
        onNavigate={navigateTo}
      />

      {/* Centered, prominent non-blocking confirmation overlay */}
      {feedback && (
        <div
          key={feedback.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-6"
        >
          <div className="feedback-pop flex w-full max-w-[300px] flex-col items-center border border-[#1E1C1A]/20 bg-[#FAF8F4] px-7 py-7 text-center shadow-[0_18px_45px_rgba(30,28,26,0.16)] sm:max-w-[340px] sm:px-9 sm:py-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EFE7] text-[#8C6D3F]">
              {feedback.kind === 'wishlist-add' || feedback.kind === 'wishlist-remove' ? (
                <Heart
                  className="h-7 w-7"
                  strokeWidth={1.7}
                  fill={feedback.kind === 'wishlist-add' ? '#8C6D3F' : 'none'}
                  stroke="#8C6D3F"
                />
              ) : feedback.kind === 'notify-add' || feedback.kind === 'notify-remove' ? (
                <Bell className="h-7 w-7 text-[#8C6D3F]" strokeWidth={1.7} />
              ) : feedback.kind === 'collection' ? (
                <FolderHeart className="h-7 w-7 text-[#8C6D3F]" strokeWidth={1.7} />
              ) : (
                <ShoppingBag className="h-7 w-7 text-[#1E1C1A]" strokeWidth={1.7} />
              )}
            </div>
            <p className="font-display text-[28px] leading-tight font-semibold text-[#1E1C1A] sm:text-[32px]">
              {feedback.title}
            </p>
            {feedback.subtitle && (
              <p className="mt-1.5 text-[14px] text-[#5F5952]">{feedback.subtitle}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

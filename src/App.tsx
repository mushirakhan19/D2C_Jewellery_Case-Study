import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { BagView } from './components/BagView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ListingView } from './components/ListingView';
import { MobileNav } from './components/MobileNav';
import { ProductDetailView } from './components/ProductDetailView';
import { WishlistView } from './components/WishlistView';
import { getProductById, PRODUCTS } from './data/products';
import type { BagItem, Category, FilterCategory, Screen } from './types';
import {
  addToBag,
  filterProducts,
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

const VALID_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

function getSafeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

interface ActionFeedback {
  id: number;
  kind: 'cart-add' | 'wishlist-add' | 'wishlist-remove' | 'cart-remove';
  title: string;
  subtitle?: string;
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [history, setHistory] = useState<Screen[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const feedbackIdRef = useRef(0);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadWishlistIds(getSafeStorage(), VALID_PRODUCT_IDS)
  );
  const [bagItems, setBagItems] = useState<BagItem[]>(() =>
    loadBagItems(getSafeStorage(), VALID_PRODUCT_IDS)
  );

  const activeScreenRef = useRef<Screen>(activeScreen);
  const historyRef = useRef<Screen[]>(history);
  const wishlistIdsRef = useRef<string[]>(wishlistIds);

  activeScreenRef.current = activeScreen;
  historyRef.current = history;
  wishlistIdsRef.current = wishlistIds;

  useEffect(() => {
    saveWishlistIds(getSafeStorage(), wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    saveBagItems(getSafeStorage(), bagItems);
  }, [bagItems]);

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
    setSelectedProductId(productId);
    setHistory((prev) => [...prev.slice(-10), current]);
    setActiveScreen('detail');
    window.scrollTo({ top: 0 });
  }, []);

  const handleSelectCategoryFromHome = useCallback(
    (category: Category) => {
      setSelectedCategory(category);
      setSearchQuery('');
      navigateTo('listing');
    },
    [navigateTo]
  );

  const handleViewCollection = useCallback(() => {
    setSelectedCategory('All');
    setSearchQuery('');
    navigateTo('listing');
  }, [navigateTo]);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      const wasSaved = wishlistIdsRef.current.includes(productId);
      setWishlistIds((prev) => toggleWishlist(prev, productId));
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
      showFeedback('wishlist-remove', 'Removed from Wishlist', product?.name);
    },
    [showFeedback]
  );

  const handleAddToBag = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      setBagItems((prev) => addToBag(prev, productId));
      showFeedback('cart-add', 'Added to Cart', product?.name);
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

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);
  const bagCount = useMemo(() => getBagCount(bagItems), [bagItems]);

  const homeProducts = useMemo(
    () => filterProducts(PRODUCTS, 'All', searchQuery),
    [searchQuery]
  );

  const listingProducts = useMemo(
    () => filterProducts(PRODUCTS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => getProductById(id))
        .filter((product): product is (typeof PRODUCTS)[number] => product !== undefined),
    [wishlistIds]
  );

  const selectedProduct = useMemo(
    () => (selectedProductId ? getProductById(selectedProductId) : undefined),
    [selectedProductId]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#1E1C1A]">
      <Header
        activeScreen={activeScreen}
        wishlistCount={wishlistIds.length}
        bagCount={bagCount}
        onNavigate={navigateTo}
      />

      <main className="flex-1 pb-20 md:pb-12">
        {activeScreen === 'home' && (
          <HomeView
            products={homeProducts}
            wishlistSet={wishlistSet}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectCategory={handleSelectCategoryFromHome}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onSelectProduct={handleSelectProduct}
            onViewCollection={handleViewCollection}
          />
        )}

        {activeScreen === 'listing' && (
          <ListingView
            products={listingProducts}
            wishlistSet={wishlistSet}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onCategoryChange={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeScreen === 'wishlist' && (
          <WishlistView
            products={wishlistProducts}
            onRemove={handleRemoveFromWishlist}
            onAddToBag={handleAddToBag}
            onSelectProduct={handleSelectProduct}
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
            isWishlisted={wishlistSet.has(selectedProduct.id)}
            onBack={handleBack}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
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
      </main>

      <footer className="hidden border-t border-[#E5DFD3] bg-[#FAF8F4] md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-[13px] text-[#6B645B] lg:px-8">
          <span className="font-display text-[18px] font-semibold text-[#1E1C1A]">
            Kushal&rsquo;s
          </span>
          <span>Wishlist Experience V1 Prototype</span>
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
              {(feedback.kind === 'wishlist-add' || feedback.kind === 'wishlist-remove') ? (
                <Heart
                  className="h-7 w-7"
                  strokeWidth={1.7}
                  fill={feedback.kind === 'wishlist-add' ? '#8C6D3F' : 'none'}
                  stroke="#8C6D3F"
                />
              ) : (
                <ShoppingBag className="h-7 w-7 text-[#1E1C1A]" strokeWidth={1.7} />
              )}
            </div>
            <p className="font-display text-[28px] leading-tight font-semibold text-[#1E1C1A] sm:text-[32px]">
              {feedback.title}
            </p>
            {feedback.subtitle && (
              <p className="mt-1.5 text-[14px] text-[#5F5952]">
                {feedback.subtitle}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

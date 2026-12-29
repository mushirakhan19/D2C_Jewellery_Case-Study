import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '../data/products';
import type {
  Category,
  Occasion,
  Product,
  RecommendationResult,
} from '../types';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';

interface HomeViewProps {
  products: readonly Product[];
  recommendedProducts: readonly RecommendationResult[];
  recentlyViewedProducts: readonly Product[];
  wishlistSet: ReadonlySet<string>;
  notifySet: ReadonlySet<string>;
  hasPreferences: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectCategory: (category: Category) => void;
  onSelectOccasion: (occasion: Occasion) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onToggleNotify: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenPreferences: () => void;
  onOpenInsights: () => void;
  onViewCollection: () => void;
}

export function HomeView({
  products,
  recommendedProducts,
  recentlyViewedProducts,
  wishlistSet,
  notifySet,
  hasPreferences,
  searchQuery,
  onSearchChange,
  onSelectCategory,
  onSelectOccasion,
  onToggleWishlist,
  onAddToBag,
  onToggleNotify,
  onSelectProduct,
  onOpenPreferences,
  onOpenInsights,
  onViewCollection,
}: HomeViewProps) {
  const isSearching = searchQuery.trim().length > 0;
  const heroProduct = products.find((p) => p.id === 'ksh-nck-001');

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      {/* Smart Search Bar */}
      <div className="relative mb-6 sm:mb-8">
        <label htmlFor="home-search" className="sr-only">
          Search jewellery
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B645B]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <input
          id="home-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search jewellery, styles, or occasions"
          className="h-11 w-full border border-[#DDD5C7] bg-[#FFFFFF] pr-11 pl-10 text-[14px] text-[#1E1C1A] placeholder:text-[#766E64] transition-colors duration-150 focus:border-[#8C6D3F] focus:outline-none"
        />
        {isSearching && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-[#5F5952] hover:text-[#1E1C1A] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8C6D3F]"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        )}
      </div>

      {/* Restrained Editorial Showcase (hidden during active search) */}
      {!isSearching && (
        <section
          aria-label="Featured collection"
          className="mb-8 grid grid-cols-1 items-stretch border border-[#E5DFD3] bg-[#F3EFE7] md:mb-10 md:grid-cols-12"
        >
          <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7 md:p-10">
            <h1 className="font-display text-[34px] leading-[1.08] font-semibold tracking-tight text-[#1E1C1A] sm:text-[42px] lg:text-[48px]">
              Quiet craft for festive days &amp; everyday wear
            </h1>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-[#5F5952] sm:text-[15px]">
              Hand-finished fashion jewellery in antique gold tones, uncut ivory stones, and pearl drops. Organise wishlists, track price drops, and discover pieces tailored to your taste.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onViewCollection}
                className="flex h-11 cursor-pointer items-center justify-center bg-[#1E1C1A] px-6 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
              >
                Explore Collection
              </button>
              <button
                type="button"
                onClick={onOpenPreferences}
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 border border-[#1E1C1A] bg-transparent px-5 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:bg-[#FAF8F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>{hasPreferences ? 'Update Preferences' : 'Set Preferences'}</span>
              </button>
            </div>
          </div>

          {heroProduct && (
            <div className="w-full md:col-span-5">
              <ProductImage
                src={heroProduct.image}
                alt={heroProduct.name}
                artworkVariant={heroProduct.artworkVariant}
                priority
                aspectClassName="aspect-[4/3] md:h-full md:min-h-[280px] md:aspect-auto"
                className="bg-[#ECE6DA]"
              />
            </div>
          )}
        </section>
      )}

      {/* Categories */}
      <section aria-label="Shop by category" className="mb-8 sm:mb-10">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[22px] font-semibold text-[#1E1C1A] sm:text-[24px]">
            Shop by Category
          </h2>
          <button
            type="button"
            onClick={onViewCollection}
            className="shrink-0 cursor-pointer text-[13px] font-medium whitespace-nowrap text-[#8C6D3F] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6D3F]"
          >
            View all
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className="flex h-12 cursor-pointer items-center justify-center border border-[#DDD5C7] bg-[#FFFFFF] px-4 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:border-[#8C6D3F] hover:text-[#8C6D3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] sm:text-[14px]"
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Discover by Occasion (V3) */}
      {!isSearching && (
        <section aria-label="Discover by occasion" className="mb-8 sm:mb-10">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[22px] font-semibold text-[#1E1C1A] sm:text-[24px]">
              Discover by Occasion
            </h2>
            <button
              type="button"
              onClick={onOpenInsights}
              className="shrink-0 cursor-pointer text-[13px] font-medium whitespace-nowrap text-[#8C6D3F] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6D3F]"
            >
              Your activity
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {OCCASIONS.map((occasion) => (
              <button
                key={occasion}
                type="button"
                onClick={() => onSelectOccasion(occasion)}
                className="flex h-10 shrink-0 cursor-pointer items-center justify-center border border-[#DDD5C7] bg-[#F3EFE7] px-4 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:border-[#8C6D3F] hover:bg-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
              >
                {occasion}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Personalised Recommendations (V3 - rule based) */}
      {!isSearching && recommendedProducts.length > 0 && (
        <section aria-label="Recommended for you" className="mb-10 sm:mb-12">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-3">
            <div>
              <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A] sm:text-[26px]">
                Recommended for You
              </h2>
              <p className="mt-0.5 text-[12px] text-[#6B645B]">
                Rule-based picks from your wishlist, browsing history, and style preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPreferences}
              className="shrink-0 cursor-pointer text-[13px] font-medium whitespace-nowrap text-[#8C6D3F] underline-offset-4 hover:underline"
            >
              {hasPreferences ? 'Edit preferences' : 'Personalise picks'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {recommendedProducts.map(({ product, reason }) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistSet.has(product.id)}
                isNotifying={notifySet.has(product.id)}
                reason={reason}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onToggleNotify={onToggleNotify}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed (V2 & V3) */}
      {!isSearching && recentlyViewedProducts.length > 0 && (
        <section aria-label="Recently viewed" className="mb-10 sm:mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-3">
            <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A] sm:text-[26px]">
              Recently Viewed
            </h2>
            <span className="text-[13px] text-[#5F5952] tabular-nums">
              {recentlyViewedProducts.length}{' '}
              {recentlyViewedProducts.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {recentlyViewedProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistSet.has(product.id)}
                isNotifying={notifySet.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onToggleNotify={onToggleNotify}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Full / Search Product Collection */}
      <section aria-label="Jewellery collection">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-3">
          <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A] sm:text-[26px]">
            {isSearching ? 'Search Results' : 'Curated Collection'}
          </h2>
          <span className="shrink-0 text-[13px] whitespace-nowrap text-[#5F5952] tabular-nums">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-[15px] text-[#5F5952]">
              No jewellery matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="mt-4 flex h-11 cursor-pointer items-center justify-center border border-[#1E1C1A] px-6 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:bg-[#1E1C1A] hover:text-[#FAF8F4]"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistSet.has(product.id)}
                isNotifying={notifySet.has(product.id)}
                priority={index < 4}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onToggleNotify={onToggleNotify}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { Search, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRICE_RANGES, STYLE_TAGS } from '../data/products';
import type {
  FilterCategory,
  FilterOccasion,
  FilterStyleTag,
  PriceRangeId,
  Product,
} from '../types';
import { ProductCard } from './ProductCard';

interface ListingViewProps {
  products: readonly Product[];
  wishlistSet: ReadonlySet<string>;
  notifySet: ReadonlySet<string>;
  selectedCategory: FilterCategory;
  selectedOccasion: FilterOccasion;
  selectedStyle: FilterStyleTag;
  selectedPriceRange: PriceRangeId;
  searchQuery: string;
  onCategoryChange: (category: FilterCategory) => void;
  onOccasionChange: (occasion: FilterOccasion) => void;
  onStyleChange: (style: FilterStyleTag) => void;
  onPriceRangeChange: (priceRange: PriceRangeId) => void;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onToggleNotify: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
}

const FILTER_OPTIONS: readonly FilterCategory[] = ['All', ...CATEGORIES];

export function ListingView({
  products,
  wishlistSet,
  notifySet,
  selectedCategory,
  selectedOccasion,
  selectedStyle,
  selectedPriceRange,
  searchQuery,
  onCategoryChange,
  onOccasionChange,
  onStyleChange,
  onPriceRangeChange,
  onSearchChange,
  onResetFilters,
  onToggleWishlist,
  onAddToBag,
  onToggleNotify,
  onSelectProduct,
}: ListingViewProps) {
  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedOccasion !== 'All' ||
    selectedStyle !== 'All' ||
    selectedPriceRange !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
            {selectedOccasion !== 'All'
              ? selectedOccasion
              : selectedCategory === 'All'
                ? 'All Jewellery'
                : selectedCategory}
          </h1>
          <p className="mt-1 text-[13px] text-[#5F5952] tabular-nums">
            Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="listing-search" className="sr-only">
            Search jewellery by name, type, style, or occasion
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B645B]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <input
            id="listing-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Name, pearl, kundan, wedding..."
            className="h-11 w-full border border-[#DDD5C7] bg-[#FFFFFF] pr-11 pl-10 text-[14px] text-[#1E1C1A] placeholder:text-[#766E64] transition-colors duration-150 focus:border-[#8C6D3F] focus:outline-none"
          />
          {searchQuery.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear filter"
              className="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-[#5F5952] hover:text-[#1E1C1A]"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter by category"
        className="mb-4 flex gap-2 overflow-x-auto pb-1"
      >
        {FILTER_OPTIONS.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onCategoryChange(category)}
              className={`flex h-10 shrink-0 cursor-pointer items-center justify-center border px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
                isSelected
                  ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
                  : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#5F5952] hover:border-[#8C6D3F] hover:text-[#1E1C1A]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Smart Search Secondary Filters (Occasion, Style, Price) */}
      <div className="mb-6 grid grid-cols-1 gap-3 border-y border-[#E5DFD3] py-4 sm:mb-8 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center lg:gap-4">
        <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-2">
          <label htmlFor="filter-occasion" className="text-[12px] font-medium text-[#5F5952]">
            Occasion
          </label>
          <select
            id="filter-occasion"
            value={selectedOccasion}
            onChange={(e) => onOccasionChange(e.target.value as FilterOccasion)}
            className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
          >
            <option value="All">All Occasions</option>
            {OCCASIONS.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-2">
          <label htmlFor="filter-style" className="text-[12px] font-medium text-[#5F5952]">
            Style
          </label>
          <select
            id="filter-style"
            value={selectedStyle}
            onChange={(e) => onStyleChange(e.target.value as FilterStyleTag)}
            className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
          >
            <option value="All">All Styles</option>
            {STYLE_TAGS.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-2">
          <label htmlFor="filter-price" className="text-[12px] font-medium text-[#5F5952]">
            Price
          </label>
          <select
            id="filter-price"
            value={selectedPriceRange}
            onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeId)}
            className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
          >
            {PRICE_RANGES.map((range) => (
              <option key={range.id} value={range.id}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="cursor-pointer self-start text-[12px] font-medium text-[#8C6D3F] underline-offset-4 hover:underline sm:self-end lg:ml-auto lg:self-center"
          >
            Reset all filters
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-16 text-center">
          <p className="font-display text-[24px] font-medium text-[#1E1C1A]">
            No pieces matched your search.
          </p>
          <p className="mt-2 max-w-sm text-[14px] text-[#5F5952]">
            Try clearing one of the occasion, style, or price filters to explore more jewellery.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 flex h-11 cursor-pointer items-center justify-center bg-[#1E1C1A] px-6 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B]"
          >
            Reset Filters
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
    </div>
  );
}

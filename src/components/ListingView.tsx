import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import type { FilterCategory, Product } from '../types';
import { ProductCard } from './ProductCard';

interface ListingViewProps {
  products: readonly Product[];
  wishlistSet: ReadonlySet<string>;
  selectedCategory: FilterCategory;
  searchQuery: string;
  onCategoryChange: (category: FilterCategory) => void;
  onSearchChange: (value: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
}

const FILTER_OPTIONS: readonly FilterCategory[] = ['All', ...CATEGORIES];

export function ListingView({
  products,
  wishlistSet,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onToggleWishlist,
  onAddToBag,
  onSelectProduct,
}: ListingViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-5 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
            {selectedCategory === 'All' ? 'All Jewellery' : selectedCategory}
          </h1>
          <p className="mt-1 text-[13px] text-[#5F5952] tabular-nums">
            Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="listing-search" className="sr-only">
            Filter products by keyword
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
            placeholder="Filter by name or style"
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
        className="mb-6 flex gap-2 overflow-x-auto pb-1 sm:mb-8"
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

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-16 text-center">
          <p className="text-[15px] text-[#5F5952]">
            No pieces found for the selected filter.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All');
              onSearchChange('');
            }}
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
              priority={index < 4}
              onToggleWishlist={onToggleWishlist}
              onAddToBag={onAddToBag}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo } from 'react';
import { Bell, Eye, FolderHeart, Heart } from 'lucide-react';
import type { ExplorationActivity, Product, WishlistCollection } from '../types';
import { ProductCard } from './ProductCard';

interface InsightsViewProps {
  recentlyViewedProducts: readonly Product[];
  wishlistIds: readonly string[];
  collections: readonly WishlistCollection[];
  notifyIds: readonly string[];
  activity: ExplorationActivity;
  wishlistSet: ReadonlySet<string>;
  notifySet: ReadonlySet<string>;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onToggleNotify: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenWishlist: (collectionId?: string) => void;
  onBrowseCollection: () => void;
}

export function InsightsView({
  recentlyViewedProducts,
  wishlistIds,
  collections,
  notifyIds,
  activity,
  wishlistSet,
  notifySet,
  onToggleWishlist,
  onAddToBag,
  onToggleNotify,
  onSelectProduct,
  onOpenWishlist,
  onBrowseCollection,
}: InsightsViewProps) {
  const categoryStats = useMemo(() => {
    const entries = Object.entries(activity.categoryCounts)
      .filter((entry): entry is [string, number] => typeof entry[1] === 'number' && entry[1] > 0)
      .sort((a, b) => b[1] - a[1]);
    const max = entries.length > 0 ? entries[0][1] : 1;
    return entries.map(([name, count]) => ({ name, count, percent: Math.round((count / max) * 100) }));
  }, [activity.categoryCounts]);

  const occasionStats = useMemo(() => {
    const entries = Object.entries(activity.occasionCounts)
      .filter((entry): entry is [string, number] => typeof entry[1] === 'number' && entry[1] > 0)
      .sort((a, b) => b[1] - a[1]);
    const max = entries.length > 0 ? entries[0][1] : 1;
    return entries.map(([name, count]) => ({ name, count, percent: Math.round((count / max) * 100) }));
  }, [activity.occasionCounts]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-6 border-b border-[#E5DFD3] pb-4 sm:mb-8">
        <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
          Shopping Insights
        </h1>
        <p className="mt-1 text-[13px] text-[#5F5952]">
          A snapshot of your actual browsing, saved jewellery, and collections stored locally on this device.
        </p>
      </div>

      {/* Real Local Activity Summary */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:grid-cols-4 sm:gap-4">
        <div className="border border-[#E5DFD3] bg-[#F3EFE7] p-4 sm:p-5">
          <Heart className="h-4 w-4 text-[#8C6D3F]" strokeWidth={1.7} />
          <p className="font-display mt-3 text-[34px] leading-none font-semibold text-[#1E1C1A] lining-nums tabular-nums">
            {wishlistIds.length}
          </p>
          <p className="mt-1 text-[12px] text-[#5F5952]">Saved pieces</p>
        </div>

        <div className="border border-[#E5DFD3] bg-[#F3EFE7] p-4 sm:p-5">
          <Eye className="h-4 w-4 text-[#8C6D3F]" strokeWidth={1.7} />
          <p className="font-display mt-3 text-[34px] leading-none font-semibold text-[#1E1C1A] lining-nums tabular-nums">
            {recentlyViewedProducts.length}
          </p>
          <p className="mt-1 text-[12px] text-[#5F5952]">Recently viewed</p>
        </div>

        <div className="border border-[#E5DFD3] bg-[#F3EFE7] p-4 sm:p-5">
          <FolderHeart className="h-4 w-4 text-[#8C6D3F]" strokeWidth={1.7} />
          <p className="font-display mt-3 text-[34px] leading-none font-semibold text-[#1E1C1A] lining-nums tabular-nums">
            {collections.length}
          </p>
          <p className="mt-1 text-[12px] text-[#5F5952]">Collections</p>
        </div>

        <div className="border border-[#E5DFD3] bg-[#F3EFE7] p-4 sm:p-5">
          <Bell className="h-4 w-4 text-[#8C6D3F]" strokeWidth={1.7} />
          <p className="font-display mt-3 text-[34px] leading-none font-semibold text-[#1E1C1A] lining-nums tabular-nums">
            {notifyIds.length}
          </p>
          <p className="mt-1 text-[12px] text-[#5F5952]">Restock alerts</p>
        </div>
      </div>

      {/* Explored Categories & Occasions */}
      <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="border border-[#E5DFD3] bg-[#FAF8F4] p-5 sm:p-6">
          <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A]">
            Most Explored Categories
          </h2>
          {categoryStats.length === 0 ? (
            <p className="mt-3 text-[13px] text-[#5F5952]">
              No category activity yet. Open a category or jewellery piece to track your exploration.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {categoryStats.map(({ name, count, percent }) => (
                <li key={name}>
                  <div className="mb-1 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[#1E1C1A]">{name}</span>
                    <span className="text-[#5F5952] tabular-nums">
                      {count} {count === 1 ? 'visit' : 'visits'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E5DFD3]">
                    <div
                      className="h-full bg-[#8C6D3F]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-[#E5DFD3] bg-[#FAF8F4] p-5 sm:p-6">
          <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A]">
            Explored Occasions
          </h2>
          {occasionStats.length === 0 ? (
            <p className="mt-3 text-[13px] text-[#5F5952]">
              Try filtering by Wedding, Party Wear, Office Wear, or Daily Wear to see your favourite occasions here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {occasionStats.map(({ name, count, percent }) => (
                <li key={name}>
                  <div className="mb-1 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[#1E1C1A]">{name}</span>
                    <span className="text-[#5F5952] tabular-nums">
                      {count} {count === 1 ? 'visit' : 'visits'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E5DFD3]">
                    <div
                      className="h-full bg-[#1E1C1A]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Wishlist Collections Breakdown */}
      <section className="mb-10">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-3">
          <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A]">
            Your Collections
          </h2>
          <button
            type="button"
            onClick={() => onOpenWishlist()}
            className="cursor-pointer text-[13px] font-medium text-[#8C6D3F] underline-offset-4 hover:underline"
          >
            Manage in Wishlist
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {collections.map((col) => {
            const count = col.productIds.filter((id) => wishlistIds.includes(id)).length;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onOpenWishlist(col.id)}
                className="flex cursor-pointer flex-col items-start border border-[#E5DFD3] bg-[#FFFFFF] p-4 text-left transition-colors duration-150 hover:border-[#8C6D3F]"
              >
                <span className="text-[14px] font-medium text-[#1E1C1A]">{col.name}</span>
                <span className="mt-1 text-[12px] text-[#5F5952] tabular-nums">
                  {count} {count === 1 ? 'piece' : 'pieces'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Viewed Products */}
      <section aria-label="Recently viewed products">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-3">
          <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A]">
            Recently Viewed
          </h2>
          {recentlyViewedProducts.length === 0 && (
            <button
              type="button"
              onClick={onBrowseCollection}
              className="cursor-pointer text-[13px] font-medium text-[#8C6D3F] underline-offset-4 hover:underline"
            >
              Start browsing
            </button>
          )}
        </div>

        {recentlyViewedProducts.length === 0 ? (
          <div className="border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-12 text-center">
            <p className="text-[14px] text-[#5F5952]">
              Pieces you open will appear here in the order you viewed them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {recentlyViewedProducts.map((product) => (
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
        )}
      </section>
    </div>
  );
}

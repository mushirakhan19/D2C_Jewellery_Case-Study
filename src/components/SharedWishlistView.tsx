import { AlertCircle, ArrowLeft, Share2 } from 'lucide-react';
import type { Product, SharedCollectionPayload } from '../types';
import { ProductCard } from './ProductCard';

interface SharedWishlistViewProps {
  sharedData: SharedCollectionPayload | null;
  allProducts: readonly Product[];
  onSelectProduct: (productId: string) => void;
  onBrowseCollection: () => void;
}

export function SharedWishlistView({
  sharedData,
  allProducts,
  onSelectProduct,
  onBrowseCollection,
}: SharedWishlistViewProps) {
  const productMap = new Map(allProducts.map((p) => [p.id, p]));
  const items = sharedData
    ? sharedData.productIds
        .map((id) => productMap.get(id))
        .filter((p): p is Product => p !== undefined)
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <button
        type="button"
        onClick={onBrowseCollection}
        className="mb-5 inline-flex h-11 cursor-pointer items-center gap-2 pr-3 text-[14px] font-medium text-[#5F5952] transition-colors duration-150 hover:text-[#1E1C1A]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
        <span>Explore Collection</span>
      </button>

      {!sharedData || items.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-16 text-center sm:py-24">
          <AlertCircle
            className="mb-4 h-9 w-9 text-[#9A3D28]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h1 className="font-display text-[30px] leading-tight font-semibold text-[#1E1C1A] sm:text-[34px]">
            Shared wishlist unavailable
          </h1>
          <p className="mt-2 max-w-md text-[14px] text-[#5F5952]">
            This share link is invalid, incomplete, or no longer contains available jewellery items. No private user details are stored in shared links.
          </p>
          <button
            type="button"
            onClick={onBrowseCollection}
            className="mt-7 flex h-11 cursor-pointer items-center justify-center bg-[#1E1C1A] px-7 text-[13px] font-medium text-[#FAF8F4] hover:bg-[#332F2B]"
          >
            Browse All Jewellery
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD3] pb-4">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#8C6D3F] uppercase">
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Read-only shared wishlist</span>
              </div>
              <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
                {sharedData.name}
              </h1>
              <p className="mt-1 text-[13px] text-[#5F5952] tabular-nums">
                {items.length} {items.length === 1 ? 'piece' : 'pieces'} shared
              </p>
            </div>
          </div>

          <p className="mb-6 border border-[#E5DFD3] bg-[#F3EFE7] px-4 py-3 text-[12px] leading-relaxed text-[#5F5952]">
            Local demonstration: this read-only view displays only the shared collection title and jewellery items with no private user information. Cross-device sharing requires a backend or hosted shared data.
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {items.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                readOnly
                priority={index < 4}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

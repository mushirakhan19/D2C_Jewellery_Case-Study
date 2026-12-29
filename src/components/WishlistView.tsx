import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { WishlistCard } from './WishlistCard';

interface WishlistViewProps {
  products: readonly Product[];
  onRemove: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onContinueShopping: () => void;
}

export function WishlistView({
  products,
  onRemove,
  onAddToBag,
  onSelectProduct,
  onContinueShopping,
}: WishlistViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-4 sm:mb-8">
        <div>
          <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
            My Wishlist
          </h1>
          <p
            className="mt-1 text-[13px] text-[#5F5952] tabular-nums"
            data-testid="wishlist-page-count"
          >
            {products.length} {products.length === 1 ? 'saved item' : 'saved items'}
          </p>
        </div>

        {products.length > 0 && (
          <button
            type="button"
            onClick={onContinueShopping}
            className="shrink-0 cursor-pointer text-[13px] font-medium whitespace-nowrap text-[#8C6D3F] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6D3F]"
          >
            Continue Shopping
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-16 text-center sm:py-24">
          <Heart
            className="mb-4 h-9 w-9 text-[#9A7B4F]"
            strokeWidth={1.3}
            aria-hidden="true"
          />
          <p className="font-display max-w-md text-[26px] leading-snug font-medium text-[#1E1C1A] sm:text-[30px]">
            Your wishlist is waiting for something beautiful.
          </p>
          <p className="mt-2 max-w-sm text-[14px] text-[#5F5952]">
            Tap the heart icon on any piece to save it here. Your favourites stay saved even after you close the app.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-7 flex h-11 cursor-pointer items-center justify-center bg-[#1E1C1A] px-7 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <WishlistCard
              key={product.id}
              product={product}
              onRemove={onRemove}
              onAddToBag={onAddToBag}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}

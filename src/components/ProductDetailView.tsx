import { ArrowLeft, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface ProductDetailViewProps {
  product: Product;
  isWishlisted: boolean;
  onBack: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
}

export function ProductDetailView({
  product,
  isWishlisted,
  onBack,
  onToggleWishlist,
  onAddToBag,
}: ProductDetailViewProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex h-11 cursor-pointer items-center gap-2 pr-3 text-[14px] font-medium text-[#5F5952] transition-colors duration-150 hover:text-[#1E1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] sm:mb-7"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start md:gap-10">
        <div className="md:col-span-6">
          <div className="border border-[#E5DFD3] bg-[#F3EFE7]">
            <ProductImage
              src={product.image}
              alt={product.name}
              artworkVariant={product.artworkVariant}
              priority
            />
          </div>
        </div>

        <div className="flex flex-col md:col-span-6 md:pt-2">
          <span className="text-[12px] font-medium tracking-[0.08em] text-[#6B645B] uppercase">
            {product.category}
          </span>

          <h1 className="font-display mt-2 text-[34px] leading-[1.1] font-semibold text-[#1E1C1A] sm:text-[42px]">
            {product.name}
          </h1>

          <p className="mt-4 text-[22px] font-medium text-[#1E1C1A] tabular-nums">
            {formatINR(product.price)}
          </p>

          <p className="mt-5 max-w-prose border-t border-[#E5DFD3] pt-5 text-[15px] leading-relaxed text-[#5F5952]">
            {product.description}
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onAddToBag(product.id)}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#1E1C1A] px-6 text-[14px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
              <span>Add to Bag</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-pressed={isWishlisted}
              className={`flex h-12 w-full cursor-pointer items-center justify-center gap-2 border px-6 text-[14px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
                isWishlisted
                  ? 'border-[#8C6D3F] bg-[#F3EFE7] text-[#1E1C1A]'
                  : 'border-[#1E1C1A] bg-transparent text-[#1E1C1A] hover:bg-[#F3EFE7]'
              }`}
            >
              <Heart
                className="h-4 w-4"
                strokeWidth={1.7}
                fill={isWishlisted ? '#8C6D3F' : 'none'}
                stroke={isWishlisted ? '#8C6D3F' : 'currentColor'}
              />
              <span>{isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

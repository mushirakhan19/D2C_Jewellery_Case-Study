import { memo } from 'react';
import { Heart, Plus } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  priority?: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onSelect: (productId: string) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  isWishlisted,
  priority = false,
  onToggleWishlist,
  onAddToBag,
  onSelect,
}: ProductCardProps) {
  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden bg-[#F3EFE7]">
        <button
          type="button"
          onClick={() => onSelect(product.id)}
          className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          aria-label={`View details for ${product.name}`}
        >
          <div className="transition-transform duration-200 ease-out group-hover:scale-[1.02]">
            <ProductImage
              src={product.image}
              alt={product.name}
              artworkVariant={product.artworkVariant}
              priority={priority}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute top-1.5 right-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#FAF8F4]/90 text-[#1E1C1A] transition-transform duration-150 ease-out hover:bg-[#FAF8F4] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
        >
          <Heart
            className="h-[18px] w-[18px]"
            strokeWidth={1.6}
            fill={isWishlisted ? '#8C6D3F' : 'none'}
            stroke={isWishlisted ? '#8C6D3F' : '#1E1C1A'}
          />
        </button>

        <button
          type="button"
          onClick={() => onAddToBag(product.id)}
          aria-label={`Add ${product.name} to bag`}
          title="Add to bag"
          className="absolute right-1.5 bottom-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#FAF8F4]/90 text-[#1E1C1A] transition-transform duration-150 ease-out hover:bg-[#FAF8F4] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
        >
          <Plus className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="mt-3 flex flex-1 cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
      >
        <span className="text-[11px] font-medium tracking-[0.06em] text-[#6B645B] uppercase">
          {product.category}
        </span>
        <h3 className="mt-1 line-clamp-1 text-[14px] font-medium text-[#1E1C1A] sm:text-[15px]">
          {product.name}
        </h3>
        <span className="mt-1 text-[14px] font-medium text-[#1E1C1A] tabular-nums">
          {formatINR(product.price)}
        </span>
      </button>
    </article>
  );
});

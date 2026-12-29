import { memo } from 'react';
import { ArrowDown, Bell, BellRing, Heart, Plus } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../utils/storeLogic';
import { getPriceDropAmount } from '../utils/v2v3Logic';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  isNotifying?: boolean;
  priority?: boolean;
  reason?: string;
  readOnly?: boolean;
  onToggleWishlist?: (productId: string) => void;
  onAddToBag?: (productId: string) => void;
  onToggleNotify?: (productId: string) => void;
  onSelect: (productId: string) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  isWishlisted = false,
  isNotifying = false,
  priority = false,
  reason,
  readOnly = false,
  onToggleWishlist,
  onAddToBag,
  onToggleNotify,
  onSelect,
}: ProductCardProps) {
  const dropAmount = getPriceDropAmount(product);
  const hasDrop = dropAmount > 0;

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

        {hasDrop && (
          <span
            aria-label={`Price dropped by ${formatINR(dropAmount)}`}
            title={`Price drop: save ${formatINR(dropAmount)}`}
            className="pointer-events-none absolute top-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#9A3D28] text-[#FAF8F4]"
          >
            <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        )}

        {!readOnly && onToggleWishlist && (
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
        )}

        {!readOnly && product.inStock && onAddToBag && (
          <button
            type="button"
            onClick={() => onAddToBag(product.id)}
            aria-label={`Add ${product.name} to bag`}
            title="Add to bag"
            className="absolute right-1.5 bottom-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#FAF8F4]/90 text-[#1E1C1A] transition-transform duration-150 ease-out hover:bg-[#FAF8F4] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </button>
        )}

        {!readOnly && !product.inStock && onToggleNotify && (
          <button
            type="button"
            onClick={() => onToggleNotify(product.id)}
            aria-label={
              isNotifying
                ? `Cancel restock alert for ${product.name}`
                : `Notify me when ${product.name} is back in stock`
            }
            aria-pressed={isNotifying}
            title={isNotifying ? 'Alert requested' : 'Notify me when back in stock'}
            className={`absolute right-1.5 bottom-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 ease-out active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
              isNotifying
                ? 'bg-[#1E1C1A] text-[#FAF8F4]'
                : 'bg-[#FAF8F4]/90 text-[#1E1C1A] hover:bg-[#FAF8F4]'
            }`}
          >
            {isNotifying ? (
              <BellRing className="h-[17px] w-[17px]" strokeWidth={1.7} />
            ) : (
              <Bell className="h-[17px] w-[17px]" strokeWidth={1.7} />
            )}
          </button>
        )}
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
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
          <span
            className={`text-[14px] font-medium ${
              hasDrop ? 'text-[#9A3D28]' : 'text-[#1E1C1A]'
            }`}
          >
            {formatINR(product.price)}
          </span>
          {hasDrop && product.previousPrice !== undefined && (
            <span className="text-[12px] text-[#7A7269] line-through">
              {formatINR(product.previousPrice)}
            </span>
          )}
        </div>
        {!product.inStock && (
          <span className="mt-1 text-[11px] font-medium text-[#7A5928]">
            Out of stock
          </span>
        )}
        {product.inStock && hasDrop && (
          <span className="mt-1 text-[11px] font-medium text-[#9A3D28]">
            Price drop · Save {formatINR(dropAmount)}
          </span>
        )}
        {reason && (
          <span className="mt-1 text-[11px] text-[#6B645B]">
            {reason}
          </span>
        )}
      </button>
    </article>
  );
});

import { memo } from 'react';
import { Trash2 } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface WishlistCardProps {
  product: Product;
  onRemove: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onSelect: (productId: string) => void;
}

export const WishlistCard = memo(function WishlistCard({
  product,
  onRemove,
  onAddToBag,
  onSelect,
}: WishlistCardProps) {
  return (
    <article className="flex h-full flex-col border border-[#E5DFD3] bg-[#FAF8F4]">
      <div className="relative overflow-hidden bg-[#F3EFE7]">
        <button
          type="button"
          onClick={() => onSelect(product.id)}
          className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductImage
            src={product.image}
            alt={product.name}
            artworkVariant={product.artworkVariant}
            priority
          />
        </button>

        <button
          type="button"
          onClick={() => onRemove(product.id)}
          aria-label={`Remove ${product.name} from wishlist`}
          className="absolute top-1.5 right-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#FAF8F4]/92 text-[#5F5952] transition-colors duration-150 hover:bg-[#FAF8F4] hover:text-[#1E1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <button
          type="button"
          onClick={() => onSelect(product.id)}
          className="cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
        >
          <span className="text-[11px] font-medium tracking-[0.06em] text-[#6B645B] uppercase">
            {product.category}
          </span>
          <h3 className="mt-1 line-clamp-1 text-[14px] font-medium text-[#1E1C1A] sm:text-[15px]">
            {product.name}
          </h3>
          <p className="mt-1 text-[14px] font-medium text-[#1E1C1A] tabular-nums">
            {formatINR(product.price)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onAddToBag(product.id)}
          aria-label={`Add ${product.name} to bag`}
          className="mt-auto flex h-11 w-full cursor-pointer items-center justify-center border border-[#1E1C1A] bg-[#1E1C1A] px-3 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          style={{ marginTop: '12px' }}
        >
          Add to Bag
        </button>
      </div>
    </article>
  );
});

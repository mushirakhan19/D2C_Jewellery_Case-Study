import { memo } from 'react';
import { ArrowDown, Bell, BellRing, Trash2 } from 'lucide-react';
import { ALL_SAVED_COLLECTION_ID } from '../data/products';
import type { Product, WishlistCollection } from '../types';
import { formatINR } from '../utils/storeLogic';
import { getPriceDropAmount } from '../utils/v2v3Logic';
import { ProductImage } from './ProductImage';

interface WishlistCardProps {
  product: Product;
  collections: readonly WishlistCollection[];
  currentCollectionId: string;
  isNotifying: boolean;
  onRemove: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onToggleNotify: (productId: string) => void;
  onMoveToCollection: (productId: string, targetCollectionId: string) => void;
  onSelect: (productId: string) => void;
}

export const WishlistCard = memo(function WishlistCard({
  product,
  collections,
  currentCollectionId,
  isNotifying,
  onRemove,
  onAddToBag,
  onToggleNotify,
  onMoveToCollection,
  onSelect,
}: WishlistCardProps) {
  const dropAmount = getPriceDropAmount(product);
  const hasDrop = dropAmount > 0;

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

        {hasDrop && (
          <span
            aria-label={`Price dropped by ${formatINR(dropAmount)}`}
            title={`Price drop: save ${formatINR(dropAmount)}`}
            className="pointer-events-none absolute top-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#9A3D28] text-[#FAF8F4]"
          >
            <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        )}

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
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
            <p
              className={`text-[14px] font-medium ${
                hasDrop ? 'text-[#9A3D28]' : 'text-[#1E1C1A]'
              }`}
            >
              {formatINR(product.price)}
            </p>
            {hasDrop && product.previousPrice !== undefined && (
              <span className="text-[12px] text-[#7A7269] line-through">
                {formatINR(product.previousPrice)}
              </span>
            )}
          </div>
          {!product.inStock ? (
            <p className="mt-1 text-[11px] font-medium text-[#7A5928]">
              Out of stock
            </p>
          ) : hasDrop ? (
            <p className="mt-1 text-[11px] font-medium text-[#9A3D28]">
              Save {formatINR(dropAmount)}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-[#5F5952]">
              In stock
            </p>
          )}
        </button>

        <div className="mt-3">
          <label htmlFor={`move-${product.id}`} className="sr-only">
            Move {product.name} to collection
          </label>
          <select
            id={`move-${product.id}`}
            value={currentCollectionId}
            onChange={(e) => onMoveToCollection(product.id, e.target.value)}
            className="h-9 w-full cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-2.5 text-[12px] text-[#5F5952] transition-colors duration-150 focus:border-[#8C6D3F] focus:outline-none"
          >
            <option value={ALL_SAVED_COLLECTION_ID}>All Saved</option>
            {collections.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        {product.inStock ? (
          <button
            type="button"
            onClick={() => onAddToBag(product.id)}
            aria-label={`Add ${product.name} to bag`}
            className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center border border-[#1E1C1A] bg-[#1E1C1A] px-3 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          >
            Add to Bag
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggleNotify(product.id)}
            aria-pressed={isNotifying}
            aria-label={
              isNotifying
                ? `Cancel restock alert for ${product.name}`
                : `Notify me when ${product.name} is back in stock`
            }
            className={`mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 border px-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
              isNotifying
                ? 'border-[#8C6D3F] bg-[#F3EFE7] text-[#1E1C1A]'
                : 'border-[#1E1C1A] bg-transparent text-[#1E1C1A] hover:bg-[#F3EFE7]'
            }`}
          >
            {isNotifying ? (
              <>
                <BellRing className="h-3.5 w-3.5 text-[#8C6D3F]" strokeWidth={1.8} />
                <span>Alert Requested</span>
              </>
            ) : (
              <>
                <Bell className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Notify Me</span>
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
});

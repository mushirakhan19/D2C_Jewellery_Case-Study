import { ArrowDown, ArrowLeft, Bell, BellRing, Heart, ShoppingBag } from 'lucide-react';
import { ALL_SAVED_COLLECTION_ID } from '../data/products';
import type { Product, WishlistCollection } from '../types';
import { formatINR } from '../utils/storeLogic';
import { getCollectionIdForProduct, getPriceDropAmount } from '../utils/v2v3Logic';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';

interface ProductDetailViewProps {
  product: Product;
  similarProducts: readonly Product[];
  isWishlisted: boolean;
  isNotifying: boolean;
  wishlistSet: ReadonlySet<string>;
  notifySet: ReadonlySet<string>;
  collections: readonly WishlistCollection[];
  onBack: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onToggleNotify: (productId: string) => void;
  onMoveToCollection: (
    productId: string,
    targetCollectionId: string,
    fromCollectionId?: string
  ) => void;
  onSelectProduct: (productId: string) => void;
}

export function ProductDetailView({
  product,
  similarProducts,
  isWishlisted,
  isNotifying,
  wishlistSet,
  notifySet,
  collections,
  onBack,
  onToggleWishlist,
  onAddToBag,
  onToggleNotify,
  onMoveToCollection,
  onSelectProduct,
}: ProductDetailViewProps) {
  const dropAmount = getPriceDropAmount(product);
  const hasDrop = dropAmount > 0;
  const currentCollectionId = getCollectionIdForProduct(collections, product.id);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-12 sm:px-6 sm:pt-8 lg:px-8">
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
          <div className="relative border border-[#E5DFD3] bg-[#F3EFE7]">
            <ProductImage
              src={product.image}
              alt={product.name}
              artworkVariant={product.artworkVariant}
              priority
            />
            {hasDrop && (
              <span
                aria-label={`Price dropped by ${formatINR(dropAmount)}`}
                className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#9A3D28] px-2.5 py-1 text-[11px] font-medium text-[#FAF8F4]"
              >
                <ArrowDown className="h-3 w-3" strokeWidth={2.2} />
                <span>Save {formatINR(dropAmount)}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col md:col-span-6 md:pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-medium tracking-[0.08em] text-[#6B645B] uppercase">
              {product.category}
            </span>
            <span
              className={`text-[12px] font-medium ${
                product.inStock ? 'text-[#3F5E45]' : 'text-[#7A5928]'
              }`}
            >
              {product.inStock ? 'In stock' : 'Out of stock'}
            </span>
          </div>

          <h1 className="font-display mt-2 text-[34px] leading-[1.1] font-semibold text-[#1E1C1A] sm:text-[42px]">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
            <p
              className={`text-[24px] font-medium ${
                hasDrop ? 'text-[#9A3D28]' : 'text-[#1E1C1A]'
              }`}
            >
              {formatINR(product.price)}
            </p>
            {hasDrop && product.previousPrice !== undefined && (
              <>
                <span className="text-[16px] text-[#7A7269] line-through">
                  {formatINR(product.previousPrice)}
                </span>
                <span className="text-[12px] font-medium text-[#9A3D28]">
                  Price dropped by {formatINR(dropAmount)}
                </span>
              </>
            )}
          </div>

          <p className="mt-5 max-w-prose border-t border-[#E5DFD3] pt-5 text-[15px] leading-relaxed text-[#5F5952]">
            {product.description}
          </p>

          {/* Style & Occasion metadata */}
          <dl className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E5DFD3] pt-4 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-medium tracking-[0.06em] text-[#6B645B] uppercase">
                Occasions
              </dt>
              <dd className="mt-1 text-[#1E1C1A]">{product.occasions.join(', ')}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium tracking-[0.06em] text-[#6B645B] uppercase">
                Style
              </dt>
              <dd className="mt-1 text-[#1E1C1A]">{product.styleTags.join(', ')}</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3">
            {product.inStock ? (
              <button
                type="button"
                onClick={() => onAddToBag(product.id)}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#1E1C1A] px-6 text-[14px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
                <span>Add to Bag</span>
              </button>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => onToggleNotify(product.id)}
                  aria-pressed={isNotifying}
                  className={`flex h-12 w-full cursor-pointer items-center justify-center gap-2 px-6 text-[14px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
                    isNotifying
                      ? 'border border-[#8C6D3F] bg-[#F3EFE7] text-[#1E1C1A]'
                      : 'bg-[#1E1C1A] text-[#FAF8F4] hover:bg-[#332F2B]'
                  }`}
                >
                  {isNotifying ? (
                    <>
                      <BellRing className="h-4 w-4 text-[#8C6D3F]" strokeWidth={1.7} />
                      <span>Alert Requested — Cancel</span>
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" strokeWidth={1.7} />
                      <span>Notify Me When Back in Stock</span>
                    </>
                  )}
                </button>
                <p className="mt-2 text-[12px] text-[#6B645B]">
                  Simulated locally in this prototype — real restock alerts are not sent.
                </p>
              </div>
            )}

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

            {isWishlisted && (
              <div className="flex items-center justify-between gap-3 border border-[#E5DFD3] bg-[#F3EFE7] px-4 py-2.5">
                <label
                  htmlFor="detail-collection-select"
                  className="text-[13px] font-medium text-[#5F5952]"
                >
                  Collection
                </label>
                <select
                  id="detail-collection-select"
                  value={currentCollectionId}
                  onChange={(e) =>
                    onMoveToCollection(product.id, e.target.value, currentCollectionId)
                  }
                  className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
                >
                  <option value={ALL_SAVED_COLLECTION_ID}>All Saved</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar Products (Mejuri-inspired strip) */}
      {similarProducts.length > 0 && (
        <section
          aria-label="Similar jewellery"
          className="mt-12 border-t border-[#E5DFD3] pt-8 sm:mt-16 sm:pt-10"
        >
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[26px] font-semibold text-[#1E1C1A] sm:text-[30px]">
              Similar Pieces
            </h2>
            <span className="text-[12px] tracking-[0.06em] text-[#6B645B] uppercase">
              Matched by style &amp; occasion
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {similarProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistSet.has(item.id)}
                isNotifying={notifySet.has(item.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onToggleNotify={onToggleNotify}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

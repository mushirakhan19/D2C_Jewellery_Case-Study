import { useMemo } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { BagItem, Product } from '../types';
import { calculateBagTotals, formatINR } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface BagViewProps {
  bagItems: readonly BagItem[];
  products: readonly Product[];
  onUpdateQuantity: (productId: string, nextQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onContinueShopping: () => void;
}

export function BagView({
  bagItems,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onSelectProduct,
  onContinueShopping,
}: BagViewProps) {
  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const resolvedItems = useMemo(
    () =>
      bagItems
        .map((item) => {
          const product = productMap.get(item.productId);
          return product ? { ...item, product } : null;
        })
        .filter(
          (entry): entry is { productId: string; quantity: number; product: Product } =>
            entry !== null
        ),
    [bagItems, productMap]
  );

  const totals = useMemo(
    () => calculateBagTotals(bagItems, products),
    [bagItems, products]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[#E5DFD3] pb-4 sm:mb-8">
        <div>
          <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
            Shopping Bag
          </h1>
          <p
            className="mt-1 text-[13px] text-[#5F5952] tabular-nums"
            data-testid="bag-page-count"
          >
            {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
          </p>
        </div>

        {resolvedItems.length > 0 && (
          <button
            type="button"
            onClick={onContinueShopping}
            className="shrink-0 cursor-pointer text-[13px] font-medium whitespace-nowrap text-[#8C6D3F] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6D3F]"
          >
            Continue Shopping
          </button>
        )}
      </div>

      {resolvedItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-16 text-center sm:py-24">
          <ShoppingBag
            className="mb-4 h-9 w-9 text-[#9A7B4F]"
            strokeWidth={1.3}
            aria-hidden="true"
          />
          <p className="font-display max-w-md text-[26px] leading-snug font-medium text-[#1E1C1A] sm:text-[30px]">
            Your shopping bag is empty.
          </p>
          <p className="mt-2 max-w-sm text-[14px] text-[#5F5952]">
            Add pieces from your wishlist or browse the collection to begin.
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
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Bag Items */}
          <div className="divide-y divide-[#E5DFD3] border-y border-[#E5DFD3] lg:col-span-8">
            {resolvedItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-4 py-5 sm:gap-5 sm:py-6"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  aria-label={`View details for ${product.name}`}
                  className="w-24 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] sm:w-28"
                >
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    artworkVariant={product.artworkVariant}
                    priority
                  />
                </button>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium tracking-[0.06em] text-[#6B645B] uppercase">
                        {product.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="mt-0.5 block cursor-pointer text-left text-[15px] font-medium text-[#1E1C1A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] sm:text-[16px]"
                      >
                        {product.name}
                      </button>
                      <p className="mt-1 text-[14px] text-[#5F5952] tabular-nums">
                        {formatINR(product.price)} each
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.name} from bag`}
                      className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-[#5F5952] transition-colors duration-150 hover:text-[#1E1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div
                      className="inline-flex items-center border border-[#DDD5C7] bg-[#FFFFFF]"
                      role="group"
                      aria-label={`Quantity for ${product.name}`}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1E1C1A] transition-colors duration-150 hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8C6D3F]"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                      <span
                        className="flex h-10 min-w-[36px] items-center justify-center border-x border-[#E5DFD3] px-2 text-[14px] font-medium text-[#1E1C1A] tabular-nums"
                        aria-live="polite"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1E1C1A] transition-colors duration-150 hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8C6D3F]"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                    </div>

                    <p className="text-[15px] font-medium text-[#1E1C1A] tabular-nums">
                      {formatINR(product.price * quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Panel */}
          <aside
            aria-label="Order summary"
            className="border border-[#E5DFD3] bg-[#F3EFE7] p-5 sm:p-6 lg:col-span-4"
          >
            <h2 className="font-display text-[24px] font-semibold text-[#1E1C1A]">
              Summary
            </h2>

            <dl className="mt-5 space-y-3 text-[14px]">
              <div className="flex items-center justify-between text-[#5F5952]">
                <dt>Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt>
                <dd className="font-medium text-[#1E1C1A] tabular-nums" data-testid="bag-subtotal">
                  {formatINR(totals.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#5F5952]">
                <dt>Delivery</dt>
                <dd className="text-[#1E1C1A]">Complimentary</dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#DDD5C7] pt-3.5 text-[16px] font-semibold text-[#1E1C1A]">
                <dt>Total</dt>
                <dd className="tabular-nums" data-testid="bag-total">
                  {formatINR(totals.total)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onContinueShopping}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center bg-[#1E1C1A] px-5 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
            >
              Continue Shopping
            </button>

            <p className="mt-4 text-[12px] leading-relaxed text-[#6B645B]">
              V1 prototype preview — checkout and payment processing are not enabled.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

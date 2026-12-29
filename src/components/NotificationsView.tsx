import { ArrowDown, Bell, CheckCheck, Sparkles } from 'lucide-react';
import type { NotificationItem, Product } from '../types';
import { getUnreadNotificationCount } from '../utils/v2v3Logic';
import { ProductImage } from './ProductImage';

interface NotificationsViewProps {
  notifications: readonly NotificationItem[];
  products: readonly Product[];
  notifyIds: readonly string[];
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onSelectProduct: (productId: string) => void;
}

export function NotificationsView({
  notifications,
  products,
  notifyIds,
  onMarkRead,
  onMarkAllRead,
  onSelectProduct,
}: NotificationsViewProps) {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const unreadCount = getUnreadNotificationCount(notifications);

  return (
    <div className="mx-auto max-w-4xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD3] pb-4">
        <div>
          <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
            Notifications
          </h1>
          <p className="mt-1 text-[13px] text-[#5F5952] tabular-nums">
            {unreadCount} unread {unreadCount === 1 ? 'update' : 'updates'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="flex h-10 cursor-pointer items-center gap-1.5 border border-[#1E1C1A] bg-transparent px-4 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:bg-[#F3EFE7]"
          >
            <CheckCheck className="h-4 w-4" strokeWidth={1.7} />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      <p className="mb-6 border border-[#E5DFD3] bg-[#F3EFE7] px-4 py-3 text-[12px] leading-relaxed text-[#5F5952]">
        Prototype preview: updates below use sample pricing and stock data. Real push notifications are not enabled, and your read status is stored locally in this browser.
      </p>

      {/* Active local Notify Me alerts */}
      {notifyIds.length > 0 && (
        <section aria-label="Your restock alerts" className="mb-8">
          <h2 className="font-display mb-3 text-[22px] font-semibold text-[#1E1C1A]">
            Tracked Restock Alerts ({notifyIds.length})
          </h2>
          <div className="divide-y divide-[#E5DFD3] border border-[#E5DFD3] bg-[#FAF8F4]">
            {notifyIds.map((id) => {
              const product = productMap.get(id);
              if (!product) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left transition-colors duration-150 hover:bg-[#F3EFE7]"
                >
                  <div className="flex items-center gap-3">
                    <Bell className="h-4 w-4 shrink-0 text-[#8C6D3F]" strokeWidth={1.7} />
                    <div>
                      <p className="text-[14px] font-medium text-[#1E1C1A]">{product.name}</p>
                      <p className="text-[12px] text-[#5F5952]">
                        Local restock alert saved · Currently out of stock
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[12px] font-medium text-[#8C6D3F]">View</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Sample Updates Feed */}
      <div className="space-y-3">
        {notifications.map((item) => {
          const product = productMap.get(item.productId);
          const isPriceDrop = item.type === 'price-drop';
          const isBackInStock = item.type === 'back-in-stock';

          return (
            <article
              key={item.id}
              className={`flex gap-4 border p-4 transition-colors duration-150 sm:p-5 ${
                item.read
                  ? 'border-[#E5DFD3] bg-[#FAF8F4]'
                  : 'border-[#8C6D3F]/60 bg-[#FFFFFF]'
              }`}
            >
              {product ? (
                <button
                  type="button"
                  onClick={() => {
                    onMarkRead(item.id);
                    onSelectProduct(product.id);
                  }}
                  aria-label={`View ${product.name}`}
                  className="w-16 shrink-0 cursor-pointer self-start sm:w-20"
                >
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    artworkVariant={product.artworkVariant}
                    priority
                  />
                </button>
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-[#F3EFE7] text-[#8C6D3F]">
                  {isPriceDrop ? (
                    <ArrowDown className="h-5 w-5" />
                  ) : (
                    <Sparkles className="h-5 w-5" />
                  )}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-semibold tracking-[0.08em] uppercase ${
                      isPriceDrop
                        ? 'text-[#9A3D28]'
                        : isBackInStock
                          ? 'text-[#3F5E45]'
                          : 'text-[#7A5928]'
                    }`}
                  >
                    {isPriceDrop
                      ? 'Price Drop Alert'
                      : isBackInStock
                        ? 'Availability Update'
                        : 'Stock Status'}
                  </span>
                  {!item.read && (
                    <span
                      aria-label="Unread"
                      className="h-2 w-2 rounded-full bg-[#9A3D28]"
                    />
                  )}
                </div>

                <h3 className="mt-1 text-[15px] font-semibold text-[#1E1C1A]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5F5952]">
                  {item.message}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-[#7A7269]">{item.timestampLabel}</span>
                  <div className="flex items-center gap-3">
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(item.id)}
                        className="cursor-pointer text-[12px] font-medium text-[#5F5952] underline-offset-4 hover:text-[#1E1C1A] hover:underline"
                      >
                        Mark as read
                      </button>
                    )}
                    {product && (
                      <button
                        type="button"
                        onClick={() => {
                          onMarkRead(item.id);
                          onSelectProduct(product.id);
                        }}
                        className="cursor-pointer text-[12px] font-medium text-[#8C6D3F] underline-offset-4 hover:underline"
                      >
                        View piece
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

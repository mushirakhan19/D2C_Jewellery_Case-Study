import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Heart,
  Pencil,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_SAVED_COLLECTION_ID, CATEGORIES } from '../data/products';
import type { FilterCategory, Product, WishlistCollection, WishlistSort } from '../types';
import {
  buildShareUrl,
  getCollectionIdForProduct,
  getProductsForCollection,
  sortAndFilterWishlist,
} from '../utils/v2v3Logic';
import { WishlistCard } from './WishlistCard';

interface WishlistViewProps {
  allProducts: readonly Product[];
  wishlistIds: readonly string[];
  collections: readonly WishlistCollection[];
  activeCollectionId: string;
  notifySet: ReadonlySet<string>;
  onSelectCollection: (collectionId: string) => void;
  onCreateCollection: (name: string) => string | undefined;
  onRenameCollection: (collectionId: string, name: string) => string | undefined;
  onDeleteCollection: (collectionId: string) => void;
  onMoveProductToCollection: (
    productId: string,
    targetCollectionId: string,
    fromCollectionId?: string
  ) => void;
  onRemove: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onToggleNotify: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenSharePreview: (url: string) => void;
  onContinueShopping: () => void;
}

const CATEGORY_OPTIONS: readonly FilterCategory[] = ['All', ...CATEGORIES];

export function WishlistView({
  allProducts,
  wishlistIds,
  collections,
  activeCollectionId,
  notifySet,
  onSelectCollection,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onMoveProductToCollection,
  onRemove,
  onAddToBag,
  onToggleNotify,
  onSelectProduct,
  onOpenSharePreview,
  onContinueShopping,
}: WishlistViewProps) {
  const [sortBy, setSortBy] = useState<WishlistSort>('newest');
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>('All');
  const [isCreating, setIsCreating] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeCollection = useMemo(
    () => collections.find((col) => col.id === activeCollectionId) ?? null,
    [collections, activeCollectionId]
  );

  const allSavedCount = useMemo(
    () =>
      getProductsForCollection(
        ALL_SAVED_COLLECTION_ID,
        wishlistIds,
        collections,
        allProducts
      ).length,
    [wishlistIds, collections, allProducts]
  );

  const collectionProducts = useMemo(
    () =>
      getProductsForCollection(
        activeCollectionId,
        wishlistIds,
        collections,
        allProducts
      ),
    [activeCollectionId, wishlistIds, collections, allProducts]
  );

  const displayedProducts = useMemo(
    () => sortAndFilterWishlist(collectionProducts, sortBy, categoryFilter),
    [collectionProducts, sortBy, categoryFilter]
  );

  const shareTitle = activeCollection ? activeCollection.name : 'All Saved';
  const shareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'http://localhost:3000/';
    return buildShareUrl(
      base,
      shareTitle,
      collectionProducts.map((p) => p.id)
    );
  }, [shareTitle, collectionProducts]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = onCreateCollection(newCollectionName);
    if (error) {
      setCreateError(error);
      return;
    }
    setNewCollectionName('');
    setCreateError(null);
    setIsCreating(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCollection) return;
    const error = onRenameCollection(activeCollection.id, renameValue);
    if (error) {
      setRenameError(error);
      return;
    }
    setRenameError(null);
    setIsRenaming(false);
  };

  const handleCopyShareLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      {/* Header Row */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD3] pb-4 sm:mb-6">
        <div>
          <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
            My Wishlist
          </h1>
          <p
            className="mt-1 text-[13px] text-[#5F5952] tabular-nums"
            data-testid="wishlist-page-count"
          >
            {collectionProducts.length}{' '}
            {collectionProducts.length === 1 ? 'saved item' : 'saved items'}
            {activeCollection ? ` in ${activeCollection.name}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {collectionProducts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShareOpen((prev) => !prev);
                setCopied(false);
              }}
              aria-expanded={shareOpen}
              className="flex h-10 cursor-pointer items-center justify-center gap-1.5 border border-[#1E1C1A] bg-transparent px-4 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
            >
              <Share2 className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>Share Wishlist</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsCreating((prev) => !prev);
              setCreateError(null);
            }}
            className="flex h-10 cursor-pointer items-center justify-center gap-1.5 border border-[#DDD5C7] bg-[#FFFFFF] px-4 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:border-[#8C6D3F] hover:text-[#8C6D3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>New Collection</span>
          </button>
        </div>
      </div>

      {/* Create Collection Inline Panel */}
      {isCreating && (
        <form
          onSubmit={handleCreateSubmit}
          className="mb-5 border border-[#E5DFD3] bg-[#F3EFE7] p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor="new-collection-name" className="sr-only">
              Collection name
            </label>
            <input
              id="new-collection-name"
              type="text"
              value={newCollectionName}
              onChange={(e) => {
                setNewCollectionName(e.target.value);
                if (createError) setCreateError(null);
              }}
              placeholder="e.g. Festive Gifting, Office Staples"
              maxLength={32}
              autoFocus
              className="h-10 flex-1 border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[14px] text-[#1E1C1A] placeholder:text-[#7A7269] focus:border-[#8C6D3F] focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex h-10 cursor-pointer items-center justify-center bg-[#1E1C1A] px-5 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B]"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setNewCollectionName('');
                  setCreateError(null);
                }}
                aria-label="Cancel creating collection"
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#DDD5C7] bg-[#FFFFFF] text-[#5F5952] hover:text-[#1E1C1A]"
              >
                <X className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          </div>
          {createError && (
            <p className="mt-2 text-[12px] text-[#9A3D28]">{createError}</p>
          )}
        </form>
      )}

      {/* Share Wishlist Panel */}
      {shareOpen && collectionProducts.length > 0 && (
        <div
          aria-label="Share wishlist"
          className="mb-5 border border-[#E5DFD3] bg-[#F3EFE7] p-4 sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[22px] font-semibold text-[#1E1C1A]">
                Share &ldquo;{shareTitle}&rdquo;
              </h2>
              <p className="mt-1 text-[12px] leading-relaxed text-[#5F5952]">
                Local frontend demo: this link encodes only the collection name and product IDs (no private user details). Cross-device sharing requires a backend or hosted shared data.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              aria-label="Close share panel"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-[#5F5952] hover:text-[#1E1C1A]"
            >
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Shareable wishlist URL"
              className="h-10 flex-1 border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[12px] text-[#5F5952] focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex h-10 cursor-pointer items-center justify-center gap-1.5 bg-[#1E1C1A] px-4 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenSharePreview(shareUrl)}
                className="flex h-10 cursor-pointer items-center justify-center gap-1.5 border border-[#1E1C1A] bg-[#FFFFFF] px-4 text-[13px] font-medium whitespace-nowrap text-[#1E1C1A] transition-colors duration-150 hover:bg-[#FAF8F4]"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>Open Read-Only</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collection Tabs */}
      <div
        role="tablist"
        aria-label="Wishlist collections"
        className="mb-4 flex gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCollectionId === ALL_SAVED_COLLECTION_ID}
          onClick={() => {
            onSelectCollection(ALL_SAVED_COLLECTION_ID);
            setIsRenaming(false);
            setShareOpen(false);
          }}
          className={`flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 border px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
            activeCollectionId === ALL_SAVED_COLLECTION_ID
              ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
              : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#5F5952] hover:border-[#8C6D3F] hover:text-[#1E1C1A]'
          }`}
        >
          <span>All Saved</span>
          <span className="text-[11px] opacity-80 tabular-nums">({allSavedCount})</span>
        </button>

        {collections.map((col) => {
          const isSelected = activeCollectionId === col.id;
          const count = col.productIds.filter((id) => wishlistIds.includes(id)).length;
          return (
            <button
              key={col.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                onSelectCollection(col.id);
                setIsRenaming(false);
                setRenameError(null);
                setShareOpen(false);
              }}
              className={`flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 border px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
                isSelected
                  ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
                  : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#5F5952] hover:border-[#8C6D3F] hover:text-[#1E1C1A]'
              }`}
            >
              <span>{col.name}</span>
              <span className="text-[11px] opacity-80 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Custom Collection Rename / Delete Controls */}
      {activeCollection && !activeCollection.isDefault && (
        <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[#E5DFD3] pb-4">
          {isRenaming ? (
            <form onSubmit={handleRenameSubmit} className="flex flex-1 flex-wrap items-center gap-2">
              <label htmlFor="rename-collection-input" className="sr-only">
                Rename collection
              </label>
              <input
                id="rename-collection-input"
                type="text"
                value={renameValue}
                onChange={(e) => {
                  setRenameValue(e.target.value);
                  if (renameError) setRenameError(null);
                }}
                maxLength={32}
                autoFocus
                className="h-9 min-w-[180px] border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 cursor-pointer bg-[#1E1C1A] px-3.5 text-[12px] font-medium text-[#FAF8F4]"
              >
                Save Name
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRenaming(false);
                  setRenameError(null);
                }}
                className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[12px] text-[#5F5952]"
              >
                Cancel
              </button>
              {renameError && (
                <span className="w-full text-[12px] text-[#9A3D28]">{renameError}</span>
              )}
            </form>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setRenameValue(activeCollection.name);
                  setIsRenaming(true);
                  setRenameError(null);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[12px] font-medium text-[#5F5952] hover:border-[#8C6D3F] hover:text-[#1E1C1A]"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Rename</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteCollection(activeCollection.id)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[12px] font-medium text-[#9A3D28] hover:border-[#9A3D28]"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Delete Collection</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Sort & Category Filter Bar */}
      {collectionProducts.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wishlist-sort" className="text-[13px] text-[#5F5952]">
              Sort by:
            </label>
            <select
              id="wishlist-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as WishlistSort)}
              className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] font-medium text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wishlist-category" className="text-[13px] text-[#5F5952]">
              Category:
            </label>
            <select
              id="wishlist-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as FilterCategory)}
              className="h-9 cursor-pointer border border-[#DDD5C7] bg-[#FFFFFF] px-3 text-[13px] font-medium text-[#1E1C1A] focus:border-[#8C6D3F] focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Empty States & Grid */}
      {allSavedCount === 0 && activeCollectionId === ALL_SAVED_COLLECTION_ID ? (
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
            Tap the heart icon on any piece to save it here. Organise favourites into Wedding, Daily Wear, Party Wear, or custom collections.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-7 flex h-11 cursor-pointer items-center justify-center bg-[#1E1C1A] px-7 text-[13px] font-medium whitespace-nowrap text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F]"
          >
            Continue Shopping
          </button>
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#E5DFD3] bg-[#F3EFE7] px-6 py-14 text-center">
          <p className="font-display text-[24px] font-medium text-[#1E1C1A]">
            {collectionProducts.length === 0
              ? `No pieces in ${shareTitle} yet.`
              : 'No saved pieces match this category.'}
          </p>
          <p className="mt-2 max-w-sm text-[14px] text-[#5F5952]">
            {collectionProducts.length === 0
              ? 'Move any saved piece here using its collection menu, or browse the jewellery collection.'
              : 'Try choosing All categories to view everything saved in this list.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {categoryFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('All')}
                className="flex h-10 cursor-pointer items-center justify-center border border-[#1E1C1A] px-5 text-[13px] font-medium text-[#1E1C1A]"
              >
                Show All Categories
              </button>
            )}
            <button
              type="button"
              onClick={onContinueShopping}
              className="flex h-10 cursor-pointer items-center justify-center bg-[#1E1C1A] px-5 text-[13px] font-medium text-[#FAF8F4]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {displayedProducts.map((product) => {
            const productCollectionId =
              activeCollectionId !== ALL_SAVED_COLLECTION_ID
                ? activeCollectionId
                : getCollectionIdForProduct(collections, product.id);
            return (
              <WishlistCard
                key={product.id}
                product={product}
                collections={collections}
                currentCollectionId={productCollectionId}
                isNotifying={notifySet.has(product.id)}
                onRemove={onRemove}
                onAddToBag={onAddToBag}
                onToggleNotify={onToggleNotify}
                onMoveToCollection={(productId, targetId) =>
                  onMoveProductToCollection(
                    productId,
                    targetId,
                    activeCollectionId === ALL_SAVED_COLLECTION_ID
                      ? productCollectionId
                      : activeCollectionId
                  )
                }
                onSelect={onSelectProduct}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

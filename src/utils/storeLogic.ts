import type { BagItem, FilterCategory, Product } from '../types';

export const WISHLIST_STORAGE_KEY = 'kushals_wishlist_v1';
export const BAG_STORAGE_KEY = 'kushals_bag_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${safeAmount.toLocaleString('en-IN')}`;
}

export function toggleWishlist(currentIds: readonly string[], productId: string): string[] {
  const deduped = Array.from(new Set(currentIds));
  if (deduped.includes(productId)) {
    return deduped.filter((id) => id !== productId);
  }
  return [...deduped, productId];
}

export function removeFromWishlist(currentIds: readonly string[], productId: string): string[] {
  return currentIds.filter((id) => id !== productId);
}

export function addToBag(currentBag: readonly BagItem[], productId: string): BagItem[] {
  const normalized = deduplicateBag(currentBag);
  const existingIndex = normalized.findIndex((item) => item.productId === productId);
  if (existingIndex === -1) {
    return [...normalized, { productId, quantity: 1 }];
  }
  return normalized.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
  );
}

export function updateBagQuantity(
  currentBag: readonly BagItem[],
  productId: string,
  nextQuantity: number
): BagItem[] {
  if (nextQuantity <= 0) {
    return currentBag.filter((item) => item.productId !== productId);
  }
  return currentBag.map((item) =>
    item.productId === productId ? { ...item, quantity: Math.floor(nextQuantity) } : item
  );
}

export function removeFromBag(currentBag: readonly BagItem[], productId: string): BagItem[] {
  return currentBag.filter((item) => item.productId !== productId);
}

export function deduplicateBag(items: readonly BagItem[]): BagItem[] {
  const map = new Map<string, number>();
  for (const item of items) {
    if (!item || typeof item.productId !== 'string') continue;
    const qty = Number.isFinite(item.quantity) ? Math.floor(item.quantity) : 0;
    if (qty <= 0) continue;
    map.set(item.productId, (map.get(item.productId) ?? 0) + qty);
  }
  return Array.from(map.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

export function getBagCount(bag: readonly BagItem[]): number {
  return bag.reduce((sum, item) => sum + (item.quantity > 0 ? item.quantity : 0), 0);
}

export function calculateBagTotals(
  bag: readonly BagItem[],
  products: readonly Product[]
): { subtotal: number; shipping: number; total: number; itemCount: number } {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let subtotal = 0;
  let itemCount = 0;

  for (const item of bag) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    subtotal += product.price * item.quantity;
    itemCount += item.quantity;
  }

  const shipping = 0;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    itemCount,
  };
}

export function filterProducts(
  products: readonly Product[],
  category: FilterCategory,
  searchQuery: string
): Product[] {
  const query = searchQuery.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    if (!matchesCategory) return false;
    if (!query) return true;
    return (
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query)
    );
  });
}

export function loadWishlistIds(
  storage: StorageLike | null,
  validProductIds: ReadonlySet<string>
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry === 'string' && validProductIds.has(entry)) {
        unique.add(entry);
      }
    }
    return Array.from(unique);
  } catch {
    return [];
  }
}

export function saveWishlistIds(storage: StorageLike | null, ids: readonly string[]): void {
  if (!storage) return;
  try {
    const unique = Array.from(new Set(ids));
    storage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function loadBagItems(
  storage: StorageLike | null,
  validProductIds: ReadonlySet<string>
): BagItem[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validEntries: BagItem[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as BagItem).productId === 'string' &&
        validProductIds.has((entry as BagItem).productId) &&
        typeof (entry as BagItem).quantity === 'number' &&
        Number.isFinite((entry as BagItem).quantity) &&
        (entry as BagItem).quantity > 0
      ) {
        validEntries.push({
          productId: (entry as BagItem).productId,
          quantity: Math.floor((entry as BagItem).quantity),
        });
      }
    }
    return deduplicateBag(validEntries);
  } catch {
    return [];
  }
}

export function saveBagItems(storage: StorageLike | null, items: readonly BagItem[]): void {
  if (!storage) return;
  try {
    storage.setItem(BAG_STORAGE_KEY, JSON.stringify(deduplicateBag(items)));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

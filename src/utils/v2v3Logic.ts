import {
  ALL_SAVED_COLLECTION_ID,
  DEFAULT_COLLECTIONS,
  DEFAULT_NOTIFICATIONS,
  PRICE_RANGES,
} from '../data/products';
import type {
  Category,
  ExplorationActivity,
  FilterCategory,
  FilterOccasion,
  FilterStyleTag,
  NotificationItem,
  Occasion,
  PriceRangeId,
  Product,
  RecommendationResult,
  SharedCollectionPayload,
  StyleTag,
  UserPreferences,
  WishlistCollection,
  WishlistSort,
} from '../types';
import type { StorageLike } from './storeLogic';

export const COLLECTIONS_STORAGE_KEY = 'zariyah_collections_v2';
export const RECENTLY_VIEWED_STORAGE_KEY = 'zariyah_recently_viewed_v2';
export const NOTIFY_IDS_STORAGE_KEY = 'zariyah_notify_ids_v2';
export const NOTIFICATIONS_READ_STORAGE_KEY = 'zariyah_notifications_read_v2';
export const PREFERENCES_STORAGE_KEY = 'zariyah_preferences_v3';
export const ACTIVITY_STORAGE_KEY = 'zariyah_activity_v3';

export const MAX_RECENTLY_VIEWED = 8;

export const EMPTY_PREFERENCES: UserPreferences = {
  categories: [],
  styles: [],
  occasions: [],
  priceRange: 'all',
};

export const EMPTY_ACTIVITY: ExplorationActivity = {
  categoryCounts: {},
  occasionCounts: {},
};

/* ---------------- Price Drop Helpers ---------------- */

export function getPriceDropAmount(product: Product): number {
  if (
    typeof product.previousPrice === 'number' &&
    Number.isFinite(product.previousPrice) &&
    product.previousPrice > product.price
  ) {
    return Math.round(product.previousPrice - product.price);
  }
  return 0;
}

export function hasPriceDrop(product: Product): boolean {
  return getPriceDropAmount(product) > 0;
}

/* ---------------- Collections Logic ---------------- */

function cloneDefaultCollections(): WishlistCollection[] {
  return DEFAULT_COLLECTIONS.map((col) => ({ ...col, productIds: [] }));
}

export function loadCollections(
  storage: StorageLike | null,
  validProductIds: ReadonlySet<string>
): WishlistCollection[] {
  const defaults = cloneDefaultCollections();
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(COLLECTIONS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;

    const byId = new Map<string, WishlistCollection>();
    for (const def of defaults) {
      byId.set(def.id, { ...def, productIds: [] });
    }

    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const candidate = entry as Partial<WishlistCollection>;
      if (typeof candidate.id !== 'string' || typeof candidate.name !== 'string') continue;
      const trimmedName = candidate.name.trim();
      if (!trimmedName || candidate.id === ALL_SAVED_COLLECTION_ID) continue;

      const cleanIds = Array.isArray(candidate.productIds)
        ? Array.from(
            new Set(
              candidate.productIds.filter(
                (id): id is string => typeof id === 'string' && validProductIds.has(id)
              )
            )
          )
        : [];

      const existingDefault = byId.get(candidate.id);
      if (existingDefault) {
        existingDefault.productIds = cleanIds;
      } else {
        byId.set(candidate.id, {
          id: candidate.id,
          name: trimmedName.slice(0, 40),
          productIds: cleanIds,
          isDefault: false,
          createdAt:
            typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
              ? candidate.createdAt
              : Date.now(),
        });
      }
    }

    return Array.from(byId.values());
  } catch {
    return defaults;
  }
}

export function saveCollections(
  storage: StorageLike | null,
  collections: readonly WishlistCollection[]
): void {
  if (!storage) return;
  try {
    storage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function createCollection(
  collections: readonly WishlistCollection[],
  rawName: string,
  now = Date.now()
): { collections: WishlistCollection[]; createdId: string | null; error?: string } {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (!name) {
    return { collections: [...collections], createdId: null, error: 'Please enter a collection name.' };
  }
  if (name.length > 32) {
    return {
      collections: [...collections],
      createdId: null,
      error: 'Keep the name under 32 characters.',
    };
  }
  if (name.toLowerCase() === 'all saved') {
    return {
      collections: [...collections],
      createdId: null,
      error: 'All Saved is already a default view.',
    };
  }
  const duplicate = collections.some((col) => col.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    return {
      collections: [...collections],
      createdId: null,
      error: 'A collection with that name already exists.',
    };
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = `custom-${slug || 'list'}-${now}`;

  return {
    collections: [
      ...collections,
      { id, name, productIds: [], isDefault: false, createdAt: now },
    ],
    createdId: id,
  };
}

export function renameCollection(
  collections: readonly WishlistCollection[],
  collectionId: string,
  rawName: string
): { collections: WishlistCollection[]; error?: string } {
  const target = collections.find((col) => col.id === collectionId);
  if (!target || target.isDefault) {
    return { collections: [...collections], error: 'Default collections cannot be renamed.' };
  }
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (!name) {
    return { collections: [...collections], error: 'Please enter a collection name.' };
  }
  if (name.length > 32) {
    return { collections: [...collections], error: 'Keep the name under 32 characters.' };
  }
  if (name.toLowerCase() === 'all saved') {
    return { collections: [...collections], error: 'All Saved is reserved.' };
  }
  const duplicate = collections.some(
    (col) => col.id !== collectionId && col.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return {
      collections: [...collections],
      error: 'Another collection already uses that name.',
    };
  }
  return {
    collections: collections.map((col) =>
      col.id === collectionId ? { ...col, name } : col
    ),
  };
}

export function deleteCollection(
  collections: readonly WishlistCollection[],
  collectionId: string
): WishlistCollection[] {
  return collections.filter((col) => col.id !== collectionId || col.isDefault);
}

export function addProductToCollection(
  collections: readonly WishlistCollection[],
  collectionId: string,
  productId: string
): WishlistCollection[] {
  if (collectionId === ALL_SAVED_COLLECTION_ID) return [...collections];
  return collections.map((col) => {
    if (col.id !== collectionId) return col;
    if (col.productIds.includes(productId)) return col;
    return { ...col, productIds: [productId, ...col.productIds] };
  });
}

export function removeProductFromAllCollections(
  collections: readonly WishlistCollection[],
  productId: string
): WishlistCollection[] {
  return collections.map((col) =>
    col.productIds.includes(productId)
      ? { ...col, productIds: col.productIds.filter((id) => id !== productId) }
      : col
  );
}

export function moveProductToCollection(
  collections: readonly WishlistCollection[],
  productId: string,
  targetCollectionId: string,
  fromCollectionId?: string
): WishlistCollection[] {
  return collections.map((col) => {
    if (targetCollectionId === ALL_SAVED_COLLECTION_ID) {
      if (fromCollectionId && fromCollectionId !== ALL_SAVED_COLLECTION_ID && col.id === fromCollectionId) {
        return { ...col, productIds: col.productIds.filter((id) => id !== productId) };
      }
      return col;
    }
    if (col.id === targetCollectionId) {
      if (col.productIds.includes(productId)) return col;
      return { ...col, productIds: [productId, ...col.productIds] };
    }
    if (
      fromCollectionId &&
      fromCollectionId !== ALL_SAVED_COLLECTION_ID &&
      col.id === fromCollectionId
    ) {
      return { ...col, productIds: col.productIds.filter((id) => id !== productId) };
    }
    return col;
  });
}

export function getCollectionIdForProduct(
  collections: readonly WishlistCollection[],
  productId: string
): string {
  const match = collections.find((col) => col.productIds.includes(productId));
  return match ? match.id : ALL_SAVED_COLLECTION_ID;
}

export function getProductsForCollection(
  collectionId: string,
  wishlistIds: readonly string[],
  collections: readonly WishlistCollection[],
  products: readonly Product[]
): Product[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let orderedIds: readonly string[];

  if (collectionId === ALL_SAVED_COLLECTION_ID) {
    const merged = new Set<string>();
    for (const id of wishlistIds) merged.add(id);
    for (const col of collections) {
      for (const id of col.productIds) merged.add(id);
    }
    orderedIds = Array.from(merged);
  } else {
    const col = collections.find((c) => c.id === collectionId);
    orderedIds = col ? col.productIds.filter((id) => wishlistIds.includes(id)) : [];
  }

  return orderedIds
    .map((id) => productMap.get(id))
    .filter((product): product is Product => product !== undefined);
}

/* ---------------- Wishlist Sorting & Filtering ---------------- */

export function sortAndFilterWishlist(
  products: readonly Product[],
  sort: WishlistSort,
  category: FilterCategory
): Product[] {
  const filtered =
    category === 'All'
      ? [...products]
      : products.filter((product) => product.category === category);

  if (sort === 'price-asc') {
    return filtered.sort((a, b) => a.price - b.price);
  }
  if (sort === 'price-desc') {
    return filtered.sort((a, b) => b.price - a.price);
  }
  // 'newest' preserves saved order (most recently saved / highest order index)
  return filtered;
}

/* ---------------- Recently Viewed ---------------- */

export function recordRecentlyViewed(
  currentIds: readonly string[],
  productId: string,
  limit = MAX_RECENTLY_VIEWED
): string[] {
  const filtered = currentIds.filter((id) => id !== productId);
  return [productId, ...filtered].slice(0, limit);
}

export function loadRecentlyViewed(
  storage: StorageLike | null,
  validProductIds: ReadonlySet<string>
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique: string[] = [];
    for (const entry of parsed) {
      if (typeof entry === 'string' && validProductIds.has(entry) && !unique.includes(entry)) {
        unique.push(entry);
      }
    }
    return unique.slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
}

export function saveRecentlyViewed(storage: StorageLike | null, ids: readonly string[]): void {
  if (!storage) return;
  try {
    storage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_RECENTLY_VIEWED)));
  } catch {
    // Ignore storage errors
  }
}

/* ---------------- Notify Me Local Alerts ---------------- */

export function toggleNotifyId(currentIds: readonly string[], productId: string): string[] {
  const unique = Array.from(new Set(currentIds));
  if (unique.includes(productId)) {
    return unique.filter((id) => id !== productId);
  }
  return [...unique, productId];
}

export function loadNotifyIds(
  storage: StorageLike | null,
  validProductIds: ReadonlySet<string>
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(NOTIFY_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter((entry): entry is string => typeof entry === 'string' && validProductIds.has(entry))
      )
    );
  } catch {
    return [];
  }
}

export function saveNotifyIds(storage: StorageLike | null, ids: readonly string[]): void {
  if (!storage) return;
  try {
    storage.setItem(NOTIFY_IDS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage errors
  }
}

/* ---------------- Notifications ---------------- */

export function loadNotifications(storage: StorageLike | null): NotificationItem[] {
  const defaults = DEFAULT_NOTIFICATIONS.map((item) => ({ ...item }));
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(NOTIFICATIONS_READ_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;
    const readSet = new Set(parsed.filter((id): id is string => typeof id === 'string'));
    return defaults.map((item) => ({
      ...item,
      read: item.read || readSet.has(item.id),
    }));
  } catch {
    return defaults;
  }
}

export function saveNotificationReadIds(
  storage: StorageLike | null,
  notifications: readonly NotificationItem[]
): void {
  if (!storage) return;
  try {
    const readIds = notifications.filter((n) => n.read).map((n) => n.id);
    storage.setItem(NOTIFICATIONS_READ_STORAGE_KEY, JSON.stringify(readIds));
  } catch {
    // Ignore storage errors
  }
}

export function markNotificationRead(
  notifications: readonly NotificationItem[],
  notificationId: string
): NotificationItem[] {
  return notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
}

export function markAllNotificationsRead(
  notifications: readonly NotificationItem[]
): NotificationItem[] {
  return notifications.map((n) => ({ ...n, read: true }));
}

export function getUnreadNotificationCount(notifications: readonly NotificationItem[]): number {
  return notifications.filter((n) => !n.read).length;
}

/* ---------------- Wishlist Sharing (Local Demo) ---------------- */

function encodeBase64Url(input: string): string {
  const utf8Bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const byte of utf8Bytes) {
    binary += String.fromCharCode(byte);
  }
  const base64 =
    typeof btoa === 'function' ? btoa(binary) : Buffer.from(utf8Bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(input: string): string | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + '='.repeat(padLen);
    if (typeof atob === 'function') {
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }
    return Buffer.from(base64, 'base64').toString('utf8');
  } catch {
    return null;
  }
}

export function encodeSharedCollection(name: string, productIds: readonly string[]): string {
  const payload = {
    n: name.trim().slice(0, 32) || 'Saved Wishlist',
    i: Array.from(new Set(productIds)),
  };
  return encodeBase64Url(JSON.stringify(payload));
}

export function buildShareUrl(
  baseUrl: string,
  collectionName: string,
  productIds: readonly string[]
): string {
  const token = encodeSharedCollection(collectionName, productIds);
  const url = new URL(baseUrl);
  url.searchParams.set('share', token);
  return url.toString();
}

export function parseSharedCollection(
  token: string | null,
  validProductIds: ReadonlySet<string>
): SharedCollectionPayload | null {
  if (!token || token.trim().length === 0) return null;
  const decoded = decodeBase64Url(token.trim());
  if (!decoded) return null;
  try {
    const parsed: unknown = JSON.parse(decoded);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as { n?: unknown; i?: unknown };
    if (typeof obj.n !== 'string' || !Array.isArray(obj.i)) return null;
    const name = obj.n.trim().slice(0, 32);
    if (!name) return null;
    const productIds = Array.from(
      new Set(
        obj.i.filter((id): id is string => typeof id === 'string' && validProductIds.has(id))
      )
    );
    if (productIds.length === 0) return null;
    return { name, productIds };
  } catch {
    return null;
  }
}

/* ---------------- Preferences & Activity ---------------- */

export function loadPreferences(
  storage: StorageLike | null,
  validCategories: readonly Category[],
  validStyles: readonly StyleTag[],
  validOccasions: readonly Occasion[]
): UserPreferences {
  if (!storage) return { ...EMPTY_PREFERENCES };
  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...EMPTY_PREFERENCES };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY_PREFERENCES };
    const obj = parsed as Partial<UserPreferences>;
    const catSet = new Set(validCategories);
    const styleSet = new Set(validStyles);
    const occSet = new Set(validOccasions);
    const validRanges = new Set<PriceRangeId>(PRICE_RANGES.map((r) => r.id));

    return {
      categories: Array.isArray(obj.categories)
        ? Array.from(new Set(obj.categories.filter((c): c is Category => catSet.has(c))))
        : [],
      styles: Array.isArray(obj.styles)
        ? Array.from(new Set(obj.styles.filter((s): s is StyleTag => styleSet.has(s))))
        : [],
      occasions: Array.isArray(obj.occasions)
        ? Array.from(new Set(obj.occasions.filter((o): o is Occasion => occSet.has(o))))
        : [],
      priceRange:
        obj.priceRange && validRanges.has(obj.priceRange) ? obj.priceRange : 'all',
    };
  } catch {
    return { ...EMPTY_PREFERENCES };
  }
}

export function savePreferences(storage: StorageLike | null, prefs: UserPreferences): void {
  if (!storage) return;
  try {
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function hasAnyPreferences(prefs: UserPreferences): boolean {
  return (
    prefs.categories.length > 0 ||
    prefs.styles.length > 0 ||
    prefs.occasions.length > 0 ||
    prefs.priceRange !== 'all'
  );
}

export function loadActivity(storage: StorageLike | null): ExplorationActivity {
  if (!storage) return { categoryCounts: {}, occasionCounts: {} };
  try {
    const raw = storage.getItem(ACTIVITY_STORAGE_KEY);
    if (!raw) return { categoryCounts: {}, occasionCounts: {} };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { categoryCounts: {}, occasionCounts: {} };
    const obj = parsed as Partial<ExplorationActivity>;

    const categoryCounts: Partial<Record<Category, number>> = {};
    if (obj.categoryCounts && typeof obj.categoryCounts === 'object') {
      for (const [key, value] of Object.entries(obj.categoryCounts)) {
        if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
          categoryCounts[key as Category] = Math.floor(value);
        }
      }
    }

    const occasionCounts: Partial<Record<Occasion, number>> = {};
    if (obj.occasionCounts && typeof obj.occasionCounts === 'object') {
      for (const [key, value] of Object.entries(obj.occasionCounts)) {
        if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
          occasionCounts[key as Occasion] = Math.floor(value);
        }
      }
    }

    return { categoryCounts, occasionCounts };
  } catch {
    return { categoryCounts: {}, occasionCounts: {} };
  }
}

export function saveActivity(storage: StorageLike | null, activity: ExplorationActivity): void {
  if (!storage) return;
  try {
    storage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activity));
  } catch {
    // Ignore storage errors
  }
}

export function recordCategoryExploration(
  activity: ExplorationActivity,
  category: Category
): ExplorationActivity {
  return {
    ...activity,
    categoryCounts: {
      ...activity.categoryCounts,
      [category]: (activity.categoryCounts[category] ?? 0) + 1,
    },
  };
}

export function recordOccasionExploration(
  activity: ExplorationActivity,
  occasion: Occasion
): ExplorationActivity {
  return {
    ...activity,
    occasionCounts: {
      ...activity.occasionCounts,
      [occasion]: (activity.occasionCounts[occasion] ?? 0) + 1,
    },
  };
}

/* ---------------- Smart Search (V3) ---------------- */

export function matchesPriceRange(price: number, rangeId: PriceRangeId): boolean {
  const range = PRICE_RANGES.find((r) => r.id === rangeId);
  if (!range) return true;
  return price >= range.min && price <= range.max;
}

export function smartFilterProducts(
  products: readonly Product[],
  options: {
    query?: string;
    category?: FilterCategory;
    occasion?: FilterOccasion;
    styleTag?: FilterStyleTag;
    priceRange?: PriceRangeId;
  }
): Product[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'All';
  const occasion = options.occasion ?? 'All';
  const styleTag = options.styleTag ?? 'All';
  const priceRange = options.priceRange ?? 'all';

  return products.filter((product) => {
    if (category !== 'All' && product.category !== category) return false;
    if (occasion !== 'All' && !product.occasions.includes(occasion)) return false;
    if (styleTag !== 'All' && !product.styleTags.includes(styleTag)) return false;
    if (!matchesPriceRange(product.price, priceRange)) return false;

    if (!query) return true;
    const haystack = [
      product.name,
      product.category,
      product.description,
      ...product.occasions,
      ...product.styleTags,
    ]
      .join(' ')
      .toLowerCase();

    return query.split(/\s+/).every((token) => haystack.includes(token));
  });
}

/* ---------------- Rule-Based Recommendations & Similar Products (V3) ---------------- */

export function getRecommendations(
  products: readonly Product[],
  context: {
    wishlistIds: readonly string[];
    recentlyViewedIds: readonly string[];
    bagProductIds: readonly string[];
    preferences: UserPreferences;
    activity: ExplorationActivity;
  },
  limit = 4
): RecommendationResult[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const wishlistSet = new Set(context.wishlistIds);
  const bagSet = new Set(context.bagProductIds);
  const recentSet = new Set(context.recentlyViewedIds);

  const wishlistProducts = context.wishlistIds
    .map((id) => productMap.get(id))
    .filter((p): p is Product => p !== undefined);
  const recentProducts = context.recentlyViewedIds
    .map((id) => productMap.get(id))
    .filter((p): p is Product => p !== undefined);

  const wishCategories = new Set(wishlistProducts.map((p) => p.category));
  const wishStyles = new Set(wishlistProducts.flatMap((p) => p.styleTags));
  const wishOccasions = new Set(wishlistProducts.flatMap((p) => p.occasions));

  const recentCategories = new Set(recentProducts.map((p) => p.category));
  const recentStyles = new Set(recentProducts.flatMap((p) => p.styleTags));

  const hasSignals =
    wishlistProducts.length > 0 ||
    recentProducts.length > 0 ||
    hasAnyPreferences(context.preferences) ||
    Object.keys(context.activity.categoryCounts).length > 0;

  // Exclude items currently in bag whenever enough alternatives exist
  const availablePool = products.filter((p) => !bagSet.has(p.id));
  const pool = availablePool.length >= Math.min(limit, products.length) ? availablePool : [...products];

  const scored: RecommendationResult[] = pool.map((product) => {
    let score = 0;
    let reason = 'Popular in our collection';
    let bestContribution = 0;

    const consider = (points: number, label: string) => {
      score += points;
      if (points > bestContribution) {
        bestContribution = points;
        reason = label;
      }
    };

    if (context.preferences.categories.includes(product.category)) {
      consider(5, 'Matches your preferences');
    }

    const prefOccasionMatch = product.occasions.some((occ) =>
      context.preferences.occasions.includes(occ)
    );
    if (prefOccasionMatch) {
      consider(4, 'From your preferred occasion');
    }

    const prefStyleMatches = product.styleTags.filter((tag) =>
      context.preferences.styles.includes(tag)
    ).length;
    if (prefStyleMatches > 0) {
      consider(prefStyleMatches * 2.5, 'Matches your style');
    }

    if (
      context.preferences.priceRange !== 'all' &&
      matchesPriceRange(product.price, context.preferences.priceRange)
    ) {
      consider(3, 'Within your budget');
    }

    // Wishlist affinity (favor complementary/similar pieces not already wishlisted)
    if (!wishlistSet.has(product.id)) {
      if (wishCategories.has(product.category)) {
        consider(4, 'Based on your wishlist');
      }
      const sharedWishStyles = product.styleTags.filter((t) => wishStyles.has(t)).length;
      if (sharedWishStyles > 0) {
        consider(sharedWishStyles * 1.8, 'Based on your wishlist');
      }
      const sharedWishOccasions = product.occasions.some((o) => wishOccasions.has(o));
      if (sharedWishOccasions) {
        consider(2, 'Based on your wishlist');
      }
    }

    // Recently viewed affinity
    if (!recentSet.has(product.id)) {
      if (recentCategories.has(product.category)) {
        consider(3, 'Similar to what you viewed');
      }
      if (product.styleTags.some((t) => recentStyles.has(t))) {
        consider(1.5, 'Similar to what you viewed');
      }
    }

    // Exploration activity
    const exploredCount = context.activity.categoryCounts[product.category] ?? 0;
    if (exploredCount > 0) {
      consider(Math.min(exploredCount, 4) * 1.1, `From ${product.category.toLowerCase()} you explored`);
    }

    // Slight gentle preference for in-stock and price-dropped items when scores tie
    if (product.inStock) score += 0.4;
    if (hasPriceDrop(product)) {
      score += 0.6;
      if (!hasSignals && bestContribution === 0) {
        reason = 'Featured price drop';
      }
    }

    return { product, score, reason };
  });

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.product.addedAt - a.product.addedAt;
    })
    .slice(0, limit);
}

export function getSimilarProducts(
  targetProduct: Product,
  products: readonly Product[],
  limit = 4
): Product[] {
  return products
    .filter((candidate) => candidate.id !== targetProduct.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === targetProduct.category) score += 6;
      for (const occ of candidate.occasions) {
        if (targetProduct.occasions.includes(occ)) score += 2;
      }
      for (const tag of candidate.styleTags) {
        if (targetProduct.styleTags.includes(tag)) score += 1.5;
      }
      if (Math.abs(candidate.price - targetProduct.price) <= 600) {
        score += 1;
      }
      if (candidate.inStock) score += 0.25;
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.candidate.addedAt - a.candidate.addedAt;
    })
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

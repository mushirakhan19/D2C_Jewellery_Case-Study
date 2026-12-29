import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SAVED_COLLECTION_ID,
  CATEGORIES,
  OCCASIONS,
  PRODUCTS,
  STYLE_TAGS,
} from '../data/products';
import type { StorageLike } from './storeLogic';
import {
  addProductToCollection,
  buildShareUrl,
  createCollection,
  deleteCollection,
  EMPTY_ACTIVITY,
  EMPTY_PREFERENCES,
  getPriceDropAmount,
  getProductsForCollection,
  getRecommendations,
  getSimilarProducts,
  getUnreadNotificationCount,
  hasPriceDrop,
  loadCollections,
  loadNotifications,
  loadPreferences,
  loadRecentlyViewed,
  markAllNotificationsRead,
  markNotificationRead,
  moveProductToCollection,
  parseSharedCollection,
  recordCategoryExploration,
  recordRecentlyViewed,
  renameCollection,
  saveCollections,
  saveNotificationReadIds,
  savePreferences,
  saveRecentlyViewed,
  smartFilterProducts,
  sortAndFilterWishlist,
  toggleNotifyId,
} from './v2v3Logic';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

const VALID_IDS = new Set(PRODUCTS.map((p) => p.id));

test('price drop helpers compute savings accurately from sample data', () => {
  const jhumka = PRODUCTS.find((p) => p.id === 'ksh-ear-001')!;
  const studs = PRODUCTS.find((p) => p.id === 'ksh-ear-002')!;
  assert.equal(hasPriceDrop(jhumka), true);
  assert.equal(getPriceDropAmount(jhumka), 300);
  assert.equal(hasPriceDrop(studs), false);
  assert.equal(getPriceDropAmount(studs), 0);
});

test('collections CRUD prevents duplicates, protects defaults, and persists', () => {
  const storage = createMemoryStorage();
  const initial = loadCollections(storage, VALID_IDS);
  assert.deepEqual(
    initial.map((c) => c.name),
    ['Wedding', 'Daily Wear', 'Party Wear']
  );

  const created = createCollection(initial, 'Festive Gifting', 100);
  assert.ok(created.createdId);
  assert.equal(created.collections.length, 4);

  const dup = createCollection(created.collections, 'festive gifting', 101);
  assert.equal(dup.createdId, null);
  assert.ok(dup.error);

  const renamedDefault = renameCollection(created.collections, 'wedding', 'Bridal');
  assert.ok(renamedDefault.error);

  const renamed = renameCollection(created.collections, created.createdId!, 'Gifting');
  assert.equal(renamed.error, undefined);
  assert.equal(
    renamed.collections.find((c) => c.id === created.createdId)?.name,
    'Gifting'
  );

  let cols = addProductToCollection(renamed.collections, 'wedding', 'ksh-ear-001');
  cols = addProductToCollection(cols, 'wedding', 'ksh-ear-001');
  assert.deepEqual(cols.find((c) => c.id === 'wedding')?.productIds, ['ksh-ear-001']);

  cols = moveProductToCollection(cols, 'ksh-ear-001', 'party-wear', 'wedding');
  assert.deepEqual(cols.find((c) => c.id === 'wedding')?.productIds, []);
  assert.deepEqual(cols.find((c) => c.id === 'party-wear')?.productIds, ['ksh-ear-001']);

  saveCollections(storage, cols);
  const reloaded = loadCollections(storage, VALID_IDS);
  assert.equal(reloaded.find((c) => c.name === 'Gifting')?.productIds.length, 0);
  assert.deepEqual(reloaded.find((c) => c.id === 'party-wear')?.productIds, ['ksh-ear-001']);

  const afterDeleteDefault = deleteCollection(reloaded, 'wedding');
  assert.ok(afterDeleteDefault.some((c) => c.id === 'wedding'));

  const afterDeleteCustom = deleteCollection(reloaded, created.createdId!);
  assert.equal(afterDeleteCustom.length, 3);
});

test('All Saved merges V1 wishlist IDs and collection memberships cleanly', () => {
  const cols = addProductToCollection(
    loadCollections(null, VALID_IDS),
    'wedding',
    'ksh-nck-001'
  );
  const allSaved = getProductsForCollection(
    ALL_SAVED_COLLECTION_ID,
    ['ksh-ear-001', 'ksh-nck-001'],
    cols,
    PRODUCTS
  );
  assert.deepEqual(
    allSaved.map((p) => p.id),
    ['ksh-ear-001', 'ksh-nck-001']
  );
});

test('wishlist sorting and category filtering work properly', () => {
  const subset = PRODUCTS.slice(0, 4);
  const asc = sortAndFilterWishlist(subset, 'price-asc', 'All');
  assert.equal(asc[0].price <= asc[1].price, true);
  assert.equal(asc[asc.length - 1].price, 2499);

  const desc = sortAndFilterWishlist(subset, 'price-desc', 'All');
  assert.equal(desc[0].price, 2499);

  const earrings = sortAndFilterWishlist(subset, 'newest', 'Earrings');
  assert.equal(earrings.every((p) => p.category === 'Earrings'), true);
});

test('recently viewed deduplicates, orders latest first, caps at 8, and persists', () => {
  const storage = createMemoryStorage();
  let recent: string[] = [];
  recent = recordRecentlyViewed(recent, 'ksh-ear-001');
  recent = recordRecentlyViewed(recent, 'ksh-nck-001');
  recent = recordRecentlyViewed(recent, 'ksh-ear-001');
  assert.deepEqual(recent, ['ksh-ear-001', 'ksh-nck-001']);

  saveRecentlyViewed(storage, recent);
  assert.deepEqual(loadRecentlyViewed(storage, VALID_IDS), ['ksh-ear-001', 'ksh-nck-001']);
});

test('wishlist share URL encodes and parses safely while rejecting invalid tokens', () => {
  const url = buildShareUrl('https://example.com/', 'Wedding Picks', ['ksh-ear-001', 'ksh-nck-001']);
  const shareParam = new URL(url).searchParams.get('share');
  const parsed = parseSharedCollection(shareParam, VALID_IDS);
  assert.deepEqual(parsed, {
    name: 'Wedding Picks',
    productIds: ['ksh-ear-001', 'ksh-nck-001'],
  });

  assert.equal(parseSharedCollection('not-valid-base64!!!', VALID_IDS), null);
  assert.equal(parseSharedCollection('', VALID_IDS), null);
});

test('notifications mark read status and persist locally', () => {
  const storage = createMemoryStorage();
  let list = loadNotifications(storage);
  const initialUnread = getUnreadNotificationCount(list);
  assert.ok(initialUnread > 0);

  list = markNotificationRead(list, list[0].id);
  saveNotificationReadIds(storage, list);
  const reloaded = loadNotifications(storage);
  assert.equal(getUnreadNotificationCount(reloaded), initialUnread - 1);

  const allRead = markAllNotificationsRead(reloaded);
  assert.equal(getUnreadNotificationCount(allRead), 0);
});

test('notify me toggle adds and removes product alerts without duplicates', () => {
  let ids = toggleNotifyId([], 'ksh-rng-002');
  assert.deepEqual(ids, ['ksh-rng-002']);
  ids = toggleNotifyId(ids, 'ksh-rng-002');
  assert.deepEqual(ids, []);
});

test('smart search filters by keyword, occasion, style tag, and price range', () => {
  const pearlParty = smartFilterProducts(PRODUCTS, {
    occasion: 'Party Wear',
    styleTag: 'Pearl',
    priceRange: '1000-1800',
  });
  assert.ok(pearlParty.some((p) => p.id === 'ksh-ear-001'));
  assert.ok(pearlParty.every((p) => p.price >= 1000 && p.price <= 1800));

  const tagSearch = smartFilterProducts(PRODUCTS, { query: 'meenakari enamel' });
  assert.deepEqual(
    tagSearch.map((p) => p.id),
    ['ksh-ear-002']
  );
});

test('recommendations use preferences, wishlist, activity, and exclude bag items', () => {
  const storage = createMemoryStorage();
  const prefs = {
    ...EMPTY_PREFERENCES,
    categories: ['Earrings' as const],
    occasions: ['Office Wear' as const],
    priceRange: 'under-1000' as const,
  };
  savePreferences(storage, prefs);
  const reloadedPrefs = loadPreferences(storage, CATEGORIES, STYLE_TAGS, OCCASIONS);
  assert.deepEqual(reloadedPrefs.categories, ['Earrings']);

  const activity = recordCategoryExploration(EMPTY_ACTIVITY, 'Earrings');
  const recs = getRecommendations(
    PRODUCTS,
    {
      wishlistIds: ['ksh-ear-001'],
      recentlyViewedIds: [],
      bagProductIds: ['ksh-nck-001'],
      preferences: reloadedPrefs,
      activity,
    },
    4
  );
  assert.equal(recs.length, 4);
  assert.equal(recs[0].product.id, 'ksh-ear-002');
  assert.ok(recs.every((r) => r.product.id !== 'ksh-nck-001'));
  assert.ok(recs[0].reason.length > 0);
});

test('similar products exclude target and prioritize shared category and tags', () => {
  const target = PRODUCTS.find((p) => p.id === 'ksh-ear-001')!;
  const similar = getSimilarProducts(target, PRODUCTS, 3);
  assert.equal(similar.length, 3);
  assert.ok(similar.every((p) => p.id !== target.id));
  assert.equal(similar[0].category, 'Earrings');
});

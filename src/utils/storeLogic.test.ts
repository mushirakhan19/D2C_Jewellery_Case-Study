import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToBag,
  BAG_STORAGE_KEY,
  calculateBagTotals,
  filterProducts,
  formatINR,
  getBagCount,
  loadBagItems,
  loadWishlistIds,
  removeFromBag,
  removeFromWishlist,
  saveBagItems,
  saveWishlistIds,
  toggleWishlist,
  updateBagQuantity,
  WISHLIST_STORAGE_KEY,
  type StorageLike,
} from './storeLogic';
import { PRODUCTS } from '../data/products';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return data.has(key) ? (data.get(key) as string) : null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

const VALID_IDS = new Set(PRODUCTS.map((p) => p.id));

test('formatINR formats Indian Rupee prices accurately', () => {
  assert.equal(formatINR(599), '₹599');
  assert.equal(formatINR(1299), '₹1,299');
  assert.equal(formatINR(2499), '₹2,499');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(-100), '₹0');
});

test('toggleWishlist saves, deduplicates, and removes cleanly', () => {
  const first = toggleWishlist([], 'ksh-ear-001');
  assert.deepEqual(first, ['ksh-ear-001']);

  const withSecond = toggleWishlist(first, 'ksh-nck-001');
  assert.deepEqual(withSecond, ['ksh-ear-001', 'ksh-nck-001']);

  const removedFirst = toggleWishlist(withSecond, 'ksh-ear-001');
  assert.deepEqual(removedFirst, ['ksh-nck-001']);

  const dedupedRemove = toggleWishlist(['ksh-ear-001', 'ksh-ear-001'], 'ksh-ear-001');
  assert.deepEqual(dedupedRemove, []);
});

test('removeFromWishlist removes target product only', () => {
  const result = removeFromWishlist(['ksh-ear-001', 'ksh-nck-001'], 'ksh-ear-001');
  assert.deepEqual(result, ['ksh-nck-001']);
});

test('addToBag increments quantity instead of duplicating entries', () => {
  let bag = addToBag([], 'ksh-nck-001');
  assert.deepEqual(bag, [{ productId: 'ksh-nck-001', quantity: 1 }]);

  bag = addToBag(bag, 'ksh-nck-001');
  assert.deepEqual(bag, [{ productId: 'ksh-nck-001', quantity: 2 }]);

  bag = addToBag(bag, 'ksh-ear-001');
  assert.equal(bag.length, 2);
  assert.equal(getBagCount(bag), 3);
});

test('updateBagQuantity updates quantity and removes item when zero or negative', () => {
  const initial = [{ productId: 'ksh-ear-001', quantity: 2 }];
  assert.deepEqual(updateBagQuantity(initial, 'ksh-ear-001', 3), [
    { productId: 'ksh-ear-001', quantity: 3 },
  ]);
  assert.deepEqual(updateBagQuantity(initial, 'ksh-ear-001', 0), []);
  assert.deepEqual(updateBagQuantity(initial, 'ksh-ear-001', -1), []);
});

test('removeFromBag removes item by productId', () => {
  const initial = [
    { productId: 'ksh-ear-001', quantity: 1 },
    { productId: 'ksh-rng-001', quantity: 2 },
  ];
  assert.deepEqual(removeFromBag(initial, 'ksh-ear-001'), [
    { productId: 'ksh-rng-001', quantity: 2 },
  ]);
});

test('calculateBagTotals computes subtotal, total, and itemCount accurately', () => {
  const bag = [
    { productId: 'ksh-ear-001', quantity: 2 }, // 1299 * 2 = 2598
    { productId: 'ksh-nck-001', quantity: 1 }, // 2199 * 1 = 2199
  ];
  const totals = calculateBagTotals(bag, PRODUCTS);
  assert.equal(totals.subtotal, 4797);
  assert.equal(totals.total, 4797);
  assert.equal(totals.itemCount, 3);
});

test('filterProducts filters by category and search query', () => {
  assert.equal(filterProducts(PRODUCTS, 'All', '').length, 8);
  assert.equal(filterProducts(PRODUCTS, 'Earrings', '').length, 2);
  assert.equal(filterProducts(PRODUCTS, 'All', 'kundan').length, 1);
  assert.equal(filterProducts(PRODUCTS, 'Necklaces', 'jhumka').length, 0);
  assert.equal(filterProducts(PRODUCTS, 'Bracelets', 'pearl').length, 1);
});

test('wishlist localStorage persistence filters invalid IDs and handles corruption', () => {
  const storage = createMemoryStorage();
  saveWishlistIds(storage, ['ksh-ear-001', 'ksh-ear-001', 'ksh-nck-001']);
  assert.deepEqual(loadWishlistIds(storage, VALID_IDS), ['ksh-ear-001', 'ksh-nck-001']);

  const corrupted = createMemoryStorage({
    [WISHLIST_STORAGE_KEY]: '{invalid-json',
  });
  assert.deepEqual(loadWishlistIds(corrupted, VALID_IDS), []);

  const unknownIds = createMemoryStorage({
    [WISHLIST_STORAGE_KEY]: JSON.stringify(['ksh-ear-001', 'non-existent', 123]),
  });
  assert.deepEqual(loadWishlistIds(unknownIds, VALID_IDS), ['ksh-ear-001']);
});

test('bag localStorage persistence deduplicates and handles corruption', () => {
  const storage = createMemoryStorage();
  saveBagItems(storage, [
    { productId: 'ksh-ear-001', quantity: 1 },
    { productId: 'ksh-ear-001', quantity: 2 },
  ]);
  assert.deepEqual(loadBagItems(storage, VALID_IDS), [
    { productId: 'ksh-ear-001', quantity: 3 },
  ]);

  const corrupted = createMemoryStorage({
    [BAG_STORAGE_KEY]: 'not-json',
  });
  assert.deepEqual(loadBagItems(corrupted, VALID_IDS), []);
});

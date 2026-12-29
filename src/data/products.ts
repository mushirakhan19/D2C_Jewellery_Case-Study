import type {
  Category,
  NotificationItem,
  Occasion,
  PriceRangeId,
  Product,
  StyleTag,
  WishlistCollection,
} from '../types';

export const CATEGORIES: readonly Category[] = [
  'Earrings',
  'Necklaces',
  'Rings',
  'Bracelets',
] as const;

export const OCCASIONS: readonly Occasion[] = [
  'Wedding',
  'Party Wear',
  'Office Wear',
  'Daily Wear',
  'Festive Collection',
] as const;

export const STYLE_TAGS: readonly StyleTag[] = [
  'Antique Gold',
  'Pearl',
  'Kundan',
  'Enamel',
  'Minimal',
  'Statement',
] as const;

export const PRICE_RANGES: ReadonlyArray<{
  id: PriceRangeId;
  label: string;
  min: number;
  max: number;
}> = [
  { id: 'all', label: 'All Prices', min: 0, max: Number.POSITIVE_INFINITY },
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-1800', label: '₹1,000 – ₹1,800', min: 1000, max: 1800 },
  { id: 'above-1800', label: 'Above ₹1,800', min: 1801, max: Number.POSITIVE_INFINITY },
] as const;

export const ALL_SAVED_COLLECTION_ID = 'all-saved';

export const DEFAULT_COLLECTIONS: readonly WishlistCollection[] = [
  {
    id: 'wedding',
    name: 'Wedding',
    productIds: [],
    isDefault: true,
    createdAt: 1,
  },
  {
    id: 'daily-wear',
    name: 'Daily Wear',
    productIds: [],
    isDefault: true,
    createdAt: 2,
  },
  {
    id: 'party-wear',
    name: 'Party Wear',
    productIds: [],
    isDefault: true,
    createdAt: 3,
  },
] as const;

export const DEFAULT_NOTIFICATIONS: readonly NotificationItem[] = [
  {
    id: 'ntf-price-ear-001',
    productId: 'ksh-ear-001',
    type: 'price-drop',
    title: 'Price dropped by ₹300',
    message: 'Chandbali Pearl Jhumka is now ₹1,299 (previously ₹1,599).',
    timestampLabel: 'Sample update · Today',
    read: false,
  },
  {
    id: 'ntf-price-nck-001',
    productId: 'ksh-nck-001',
    type: 'price-drop',
    title: 'Price dropped by ₹400',
    message: 'Mehar Kundan Choker is now ₹2,199 (previously ₹2,599).',
    timestampLabel: 'Sample update · 2 days ago',
    read: false,
  },
  {
    id: 'ntf-stock-brc-001',
    productId: 'ksh-brc-001',
    type: 'back-in-stock',
    title: 'Price & stock highlight',
    message: 'Riya Pearl Open Cuff is in stock and marked down to ₹1,199.',
    timestampLabel: 'Sample update · 3 days ago',
    read: false,
  },
  {
    id: 'ntf-stock-rng-002',
    productId: 'ksh-rng-002',
    type: 'out-of-stock',
    title: 'Limited availability',
    message: 'Aarohi Filigree Band Ring is currently out of stock. Use Notify Me to track it locally.',
    timestampLabel: 'Sample update · 4 days ago',
    read: true,
  },
] as const;

export const PRODUCTS: readonly Product[] = [
  {
    id: 'ksh-ear-001',
    name: 'Chandbali Pearl Jhumka',
    category: 'Earrings',
    price: 1299,
    previousPrice: 1599,
    inStock: true,
    addedAt: 8,
    occasions: ['Wedding', 'Festive Collection', 'Party Wear'],
    styleTags: ['Antique Gold', 'Pearl', 'Statement'],
    image: '/src/assets/images/jhumka_earrings_1798539847502.jpg',
    artworkVariant: 'earrings',
    description:
      'Antique gold-finished crescent chandbalis paired with delicate jhumka bells and hand-strung ivory pearl drops. Lightweight enough for long festive celebrations.',
  },
  {
    id: 'ksh-nck-001',
    name: 'Mehar Kundan Choker',
    category: 'Necklaces',
    price: 2199,
    previousPrice: 2599,
    inStock: true,
    addedAt: 7,
    occasions: ['Wedding', 'Festive Collection'],
    styleTags: ['Kundan', 'Pearl', 'Statement'],
    image: '/src/assets/images/kundan_necklace_1798539847846.jpg',
    artworkVariant: 'necklace',
    description:
      'Handcrafted matte gold choker set with uncut ivory kundan stones and a soft pearl fringe. Features an adjustable silk dori tie for a comfortable fit.',
  },
  {
    id: 'ksh-ear-002',
    name: 'Aanya Meenakari Studs',
    category: 'Earrings',
    price: 699,
    inStock: true,
    addedAt: 6,
    occasions: ['Office Wear', 'Daily Wear', 'Festive Collection'],
    styleTags: ['Enamel', 'Pearl', 'Minimal'],
    image: '/src/assets/images/meenakari_studs_1798539848223.jpg',
    artworkVariant: 'earrings',
    description:
      'Floral ivory enamel studs framed in muted antique gold with a single luminous pearl center. Designed for effortless everyday elegance and minimal kurtas.',
  },
  {
    id: 'ksh-nck-002',
    name: 'Tara Crescent Layered Haar',
    category: 'Necklaces',
    price: 2499,
    inStock: true,
    addedAt: 5,
    occasions: ['Wedding', 'Party Wear', 'Festive Collection'],
    styleTags: ['Antique Gold', 'Statement'],
    image: '/src/assets/images/gold_pendant_necklace_1798539849322.jpg',
    artworkVariant: 'necklace',
    description:
      'Multi-strand antique gold chain necklace centered with a sculpted crescent and heirloom coin medallion. Wear solo with silk sarees or layered over linen.',
  },
  {
    id: 'ksh-rng-001',
    name: 'Noor Polki Cocktail Ring',
    category: 'Rings',
    price: 899,
    inStock: true,
    addedAt: 4,
    occasions: ['Party Wear', 'Wedding'],
    styleTags: ['Kundan', 'Statement', 'Antique Gold'],
    image: '/src/assets/images/polki_cocktail_ring_1798539849388.jpg',
    artworkVariant: 'ring',
    description:
      'Statement brushed gold ring featuring a softly faceted ivory polki centerpiece encircled by fine beaded detailing. Smooth inner band for all-day wear.',
  },
  {
    id: 'ksh-brc-001',
    name: 'Riya Pearl Open Cuff',
    category: 'Bracelets',
    price: 1199,
    previousPrice: 1499,
    inStock: true,
    addedAt: 3,
    occasions: ['Office Wear', 'Party Wear', 'Daily Wear'],
    styleTags: ['Pearl', 'Minimal', 'Antique Gold'],
    image: '/src/assets/images/pearl_gold_bracelet_1798539849623.jpg',
    artworkVariant: 'bracelet',
    description:
      'Slender antique gold open cuff engraved along the shoulders and finished with twin freshwater pearls. Gently adjustable to suit most wrist sizes.',
  },
  {
    id: 'ksh-rng-002',
    name: 'Aarohi Filigree Band Ring',
    category: 'Rings',
    price: 599,
    inStock: false,
    addedAt: 2,
    occasions: ['Daily Wear', 'Office Wear'],
    styleTags: ['Minimal', 'Antique Gold'],
    artworkVariant: 'ring-band',
    description:
      'Delicate matte gold band accented with hand-engraved floral vines and tiny ivory seed beads. Crafted for subtle stacking or quiet everyday wear.',
  },
  {
    id: 'ksh-brc-002',
    name: 'Kaveri Textured Gold Kada',
    category: 'Bracelets',
    price: 1499,
    inStock: false,
    addedAt: 1,
    occasions: ['Festive Collection', 'Wedding', 'Office Wear'],
    styleTags: ['Antique Gold', 'Statement'],
    artworkVariant: 'gold-kada',
    description:
      'Sculpted heritage-style kada bangle in a warm matte gold tone with fine hammered edges and a discreet clasp. Complements both bangles and watches.',
  },
] as const;

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

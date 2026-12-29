export type Category = 'Earrings' | 'Necklaces' | 'Rings' | 'Bracelets';

export type FilterCategory = 'All' | Category;

export type Occasion =
  | 'Wedding'
  | 'Party Wear'
  | 'Office Wear'
  | 'Daily Wear'
  | 'Festive Collection';

export type FilterOccasion = 'All' | Occasion;

export type StyleTag =
  | 'Antique Gold'
  | 'Pearl'
  | 'Kundan'
  | 'Enamel'
  | 'Minimal'
  | 'Statement';

export type FilterStyleTag = 'All' | StyleTag;

export type PriceRangeId = 'all' | 'under-1000' | '1000-1800' | 'above-1800';

export type WishlistSort = 'newest' | 'price-asc' | 'price-desc';

export type Screen =
  | 'home'
  | 'listing'
  | 'wishlist'
  | 'bag'
  | 'detail'
  | 'notifications'
  | 'preferences'
  | 'insights'
  | 'shared';

export type ArtworkVariant =
  | 'earrings'
  | 'necklace'
  | 'ring'
  | 'ring-band'
  | 'bracelet'
  | 'gold-kada';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  previousPrice?: number;
  inStock: boolean;
  addedAt: number;
  occasions: readonly Occasion[];
  styleTags: readonly StyleTag[];
  image?: string;
  artworkVariant: ArtworkVariant;
  description: string;
}

export interface BagItem {
  productId: string;
  quantity: number;
}

export interface WishlistCollection {
  id: string;
  name: string;
  productIds: string[];
  isDefault: boolean;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  productId: string;
  type: 'price-drop' | 'back-in-stock' | 'out-of-stock';
  title: string;
  message: string;
  timestampLabel: string;
  read: boolean;
}

export interface UserPreferences {
  categories: Category[];
  styles: StyleTag[];
  occasions: Occasion[];
  priceRange: PriceRangeId;
}

export interface ExplorationActivity {
  categoryCounts: Partial<Record<Category, number>>;
  occasionCounts: Partial<Record<Occasion, number>>;
}

export interface RecommendationResult {
  product: Product;
  score: number;
  reason: string;
}

export interface SharedCollectionPayload {
  name: string;
  productIds: string[];
}

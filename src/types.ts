export type Category = 'Earrings' | 'Necklaces' | 'Rings' | 'Bracelets';

export type FilterCategory = 'All' | Category;

export type Screen = 'home' | 'listing' | 'wishlist' | 'bag' | 'detail';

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
  image?: string;
  artworkVariant: ArtworkVariant;
  description: string;
}

export interface BagItem {
  productId: string;
  quantity: number;
}

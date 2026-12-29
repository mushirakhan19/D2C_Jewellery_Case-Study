import type { Category, Product } from '../types';

export const CATEGORIES: readonly Category[] = [
  'Earrings',
  'Necklaces',
  'Rings',
  'Bracelets',
] as const;

export const PRODUCTS: readonly Product[] = [
  {
    id: 'ksh-ear-001',
    name: 'Chandbali Pearl Jhumka',
    category: 'Earrings',
    price: 1299,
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
    artworkVariant: 'ring-band',
    description:
      'Delicate matte gold band accented with hand-engraved floral vines and tiny ivory seed beads. Crafted for subtle stacking or quiet everyday wear.',
  },
  {
    id: 'ksh-brc-002',
    name: 'Kaveri Textured Gold Kada',
    category: 'Bracelets',
    price: 1499,
    artworkVariant: 'gold-kada',
    description:
      'Sculpted heritage-style kada bangle in a warm matte gold tone with fine hammered edges and a discreet clasp. Complements both bangles and watches.',
  },
] as const;

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

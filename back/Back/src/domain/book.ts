export type CoverType = 'شومیز' | 'گالینگور';

export interface Book {
  id: number;
  slug: string;
  title: string;
  authors: string[];
  translators: string[];
  publisher: string;
  categorySlug: string;
  isbn: string;
  publishYear: number;
  pages: number;
  coverType: CoverType;
  isTranslated: boolean;
  price: number;
  discountPercent: number;
  stock: number;
  rating: number;
  ratingCount: number;
  salesCount: number;
  description: string;
  tags: string[];
  cover: string;
  sourceUrl: string;
}

/** A book plus the values the domain derives from it. */
export interface PricedBook extends Book {
  finalPrice: number;
  inStock: boolean;
}

export const roundToThousand = (value: number): number => Math.round(value / 1000) * 1000;

export const calculateFinalPrice = (price: number, discountPercent: number): number =>
  roundToThousand(price * (1 - discountPercent / 100));

export const toPricedBook = (book: Book): PricedBook => ({
  ...book,
  finalPrice: calculateFinalPrice(book.price, book.discountPercent),
  inStock: book.stock > 0,
});

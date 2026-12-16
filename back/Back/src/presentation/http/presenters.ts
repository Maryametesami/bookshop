import type { PricedBook } from '../../domain/book';
import type { Category } from '../../domain/category';

export class BookPresenter {
  private readonly categoryNames: Map<string, string>;

  constructor(
    categories: Category[],
    private readonly publicBaseUrl: string,
  ) {
    this.categoryNames = new Map(categories.map((c) => [c.slug, c.name]));
  }

  /** List item: everything except `description`. */
  toListItem(book: PricedBook) {
    return {
      id: book.id,
      slug: book.slug,
      title: book.title,
      authors: book.authors,
      translators: book.translators,
      publisher: book.publisher,
      category: { slug: book.categorySlug, name: this.categoryNames.get(book.categorySlug) ?? '' },
      isbn: book.isbn,
      publishYear: book.publishYear,
      pages: book.pages,
      coverType: book.coverType,
      isTranslated: book.isTranslated,
      price: book.price,
      discountPercent: book.discountPercent,
      finalPrice: book.finalPrice,
      stock: book.stock,
      inStock: book.inStock,
      rating: book.rating,
      ratingCount: book.ratingCount,
      salesCount: book.salesCount,
      tags: book.tags,
      coverUrl: this.coverUrl(book),
    };
  }

  toDetail(book: PricedBook) {
    return { ...this.toListItem(book), description: book.description };
  }

  private coverUrl(book: PricedBook): string {
    return `${this.publicBaseUrl}/covers/${book.slug}.jpg`;
  }
}

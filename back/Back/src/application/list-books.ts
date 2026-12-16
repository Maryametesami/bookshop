import { toPricedBook, type PricedBook } from '../domain/book';
import type { BookRepository, TextNormalizer } from '../domain/repositories';
import type { BookQuery, Paged, SortKey } from './book-query';

type Comparator = (a: PricedBook, b: PricedBook) => number;

const byIdAsc: Comparator = (a, b) => a.id - b.id;

const COMPARATORS: Record<Exclude<SortKey, 'title'>, Comparator> = {
  newest: (a, b) => b.publishYear - a.publishYear,
  oldest: (a, b) => a.publishYear - b.publishYear,
  price_asc: (a, b) => a.finalPrice - b.finalPrice,
  price_desc: (a, b) => b.finalPrice - a.finalPrice,
  rating: (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
  bestselling: (a, b) => b.salesCount - a.salesCount,
  discount: (a, b) => b.discountPercent - a.discountPercent,
};

const titleComparator: Comparator = (a, b) => a.title.localeCompare(b.title, 'fa');

interface IndexedBook {
  book: PricedBook;
  haystack: string;
  authors: string[];
  publisher: string;
}

export class ListBooks {
  private readonly index: IndexedBook[];

  constructor(books: BookRepository, private readonly text: TextNormalizer) {
    this.index = books.findAll().map((raw) => {
      const book = toPricedBook(raw);
      return {
        book,
        haystack: text.normalize(
          [book.title, ...book.authors, ...book.translators, book.publisher, ...book.tags].join(' '),
        ),
        authors: book.authors.map((a) => text.normalize(a)),
        publisher: text.normalize(book.publisher),
      };
    });
  }

  execute(query: BookQuery): Paged<PricedBook> {
    const q = query.q ? this.text.normalize(query.q) : '';
    const author = query.author ? this.text.normalize(query.author) : '';
    const publisher = query.publisher ? this.text.normalize(query.publisher) : '';
    const categories = query.categories?.length ? new Set(query.categories) : null;

    const matches = this.index
      .filter(({ book, haystack, authors, publisher: pub }) => {
        if (q && !haystack.includes(q)) return false;
        if (categories && !categories.has(book.categorySlug)) return false;
        if (author && !authors.includes(author)) return false;
        if (publisher && pub !== publisher) return false;
        if (query.minPrice !== undefined && book.finalPrice < query.minPrice) return false;
        if (query.maxPrice !== undefined && book.finalPrice > query.maxPrice) return false;
        if (query.minRating !== undefined && book.rating < query.minRating) return false;
        if (query.inStock && !book.inStock) return false;
        if (query.hasDiscount && book.discountPercent <= 0) return false;
        if (query.isTranslated !== undefined && book.isTranslated !== query.isTranslated) return false;
        if (query.yearFrom !== undefined && book.publishYear < query.yearFrom) return false;
        if (query.yearTo !== undefined && book.publishYear > query.yearTo) return false;
        return true;
      })
      .map((entry) => entry.book);

    const primary = query.sort === 'title' ? titleComparator : COMPARATORS[query.sort];
    matches.sort((a, b) => primary(a, b) || byIdAsc(a, b));

    const total = matches.length;
    const totalPages = Math.ceil(total / query.limit);
    const start = (query.page - 1) * query.limit;

    return {
      items: matches.slice(start, start + query.limit),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
    };
  }
}

import { toPricedBook } from '../domain/book';
import type { BookRepository } from '../domain/repositories';
import { SORT_OPTIONS, type CategoryWithCount, type NamedCount, type Range } from './book-query';
import type { ListCategories } from './list-categories';

export interface FilterOptions {
  categories: CategoryWithCount[];
  authors: NamedCount[];
  publishers: NamedCount[];
  priceRange: Range;
  yearRange: Range;
  sortOptions: ReadonlyArray<{ value: string; label: string }>;
}

const countNames = (names: string[]): NamedCount[] => {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  return [...counts]
    .map(([name, bookCount]) => ({ name, bookCount }))
    .sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name, 'fa'));
};

export class GetFilterOptions {
  constructor(
    private readonly books: BookRepository,
    private readonly listCategories: ListCategories,
  ) {}

  execute(): FilterOptions {
    const priced = this.books.findAll().map(toPricedBook);
    const prices = priced.map((b) => b.finalPrice);
    const years = priced.map((b) => b.publishYear);

    return {
      categories: this.listCategories.execute(),
      authors: countNames(priced.flatMap((b) => b.authors)),
      publishers: countNames(priced.map((b) => b.publisher)),
      priceRange: { min: Math.min(...prices), max: Math.max(...prices) },
      yearRange: { min: Math.min(...years), max: Math.max(...years) },
      sortOptions: SORT_OPTIONS,
    };
  }
}

import type { BookRepository, CategoryRepository } from '../domain/repositories';
import type { CategoryWithCount } from './book-query';

export class ListCategories {
  constructor(
    private readonly categories: CategoryRepository,
    private readonly books: BookRepository,
  ) {}

  execute(): CategoryWithCount[] {
    const counts = new Map<string, number>();
    for (const b of this.books.findAll()) {
      counts.set(b.categorySlug, (counts.get(b.categorySlug) ?? 0) + 1);
    }
    return this.categories
      .findAll()
      .map((c) => ({ slug: c.slug, name: c.name, bookCount: counts.get(c.slug) ?? 0 }));
  }
}

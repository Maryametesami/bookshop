import { toPricedBook, type PricedBook } from '../domain/book';
import { BookNotFoundError } from '../domain/errors';
import type { BookRepository } from '../domain/repositories';

/** Same category first, then by number of shared tags, then by rating. */
export class GetRelatedBooks {
  constructor(private readonly books: BookRepository) {}

  execute(id: number, limit: number): PricedBook[] {
    const source = this.books.findById(id);
    if (!source) throw new BookNotFoundError();
    const sourceTags = new Set(source.tags);

    return this.books
      .findAll()
      .filter((b) => b.id !== source.id)
      .map((b) => ({
        book: b,
        sameCategory: b.categorySlug === source.categorySlug,
        sharedTags: b.tags.filter((t) => sourceTags.has(t)).length,
      }))
      .filter((r) => r.sameCategory || r.sharedTags > 0)
      .sort(
        (a, b) =>
          Number(b.sameCategory) - Number(a.sameCategory) ||
          b.sharedTags - a.sharedTags ||
          b.book.rating - a.book.rating ||
          a.book.id - b.book.id,
      )
      .slice(0, limit)
      .map((r) => toPricedBook(r.book));
  }
}

import { toPricedBook, type PricedBook } from '../domain/book';
import { BookNotFoundError } from '../domain/errors';
import type { BookRepository } from '../domain/repositories';

export class GetBookById {
  constructor(private readonly books: BookRepository) {}

  execute(id: number): PricedBook {
    const book = this.books.findById(id);
    if (!book) throw new BookNotFoundError();
    return toPricedBook(book);
  }
}

import { z } from 'zod';
import type { Book } from '../domain/book';
import type { Category } from '../domain/category';
import type { DiscountCode } from '../domain/discount-code';
import type { BookRepository, CategoryRepository, DiscountCodeRepository } from '../domain/repositories';
import booksJson from './data/books.json';
import categoriesJson from './data/categories.json';
import discountCodesJson from './data/discount-codes.json';
import { bookSchema, categorySchema, discountCodeSchema } from './schemas';

const parseOrThrow = <T extends z.ZodType>(name: string, schema: T, data: unknown): z.infer<T>[] => {
  const result = z.array(schema).safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .slice(0, 10)
      .map((i) => `  ${name}[${i.path.join('.')}]: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid ${name} data:\n${issues}`);
  }
  return result.data;
};

const assertUnique = (name: string, values: Array<string | number>): void => {
  const seen = new Set<string | number>();
  for (const v of values) {
    if (seen.has(v)) throw new Error(`Duplicate ${name}: ${v}`);
    seen.add(v);
  }
};

export class InMemoryCategoryRepository implements CategoryRepository {
  private readonly categories: Category[];

  constructor(data: unknown = categoriesJson) {
    this.categories = parseOrThrow('categories', categorySchema, data);
    assertUnique('category slug', this.categories.map((c) => c.slug));
  }

  findAll(): Category[] {
    return this.categories;
  }
}

export class InMemoryBookRepository implements BookRepository {
  private readonly books: Book[];
  private readonly byId: Map<number, Book>;

  constructor(categories: CategoryRepository, data: unknown = booksJson) {
    this.books = parseOrThrow('books', bookSchema, data);
    assertUnique('book id', this.books.map((b) => b.id));
    assertUnique('book slug', this.books.map((b) => b.slug));
    assertUnique('book isbn', this.books.map((b) => b.isbn));

    const slugs = new Set(categories.findAll().map((c) => c.slug));
    for (const b of this.books) {
      if (!slugs.has(b.categorySlug)) {
        throw new Error(`Book ${b.id} references unknown category "${b.categorySlug}"`);
      }
    }
    this.byId = new Map(this.books.map((b) => [b.id, b]));
  }

  findAll(): Book[] {
    return this.books;
  }

  findById(id: number): Book | undefined {
    return this.byId.get(id);
  }
}

export class InMemoryDiscountCodeRepository implements DiscountCodeRepository {
  private readonly byCode: Map<string, DiscountCode>;

  constructor(data: unknown = discountCodesJson) {
    const codes = parseOrThrow('discount codes', discountCodeSchema, data);
    assertUnique('discount code', codes.map((c) => c.code));
    this.byCode = new Map(codes.map((c) => [c.code.toUpperCase(), c]));
  }

  findByCode(code: string): DiscountCode | undefined {
    return this.byCode.get(code);
  }
}

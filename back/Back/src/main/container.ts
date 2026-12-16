import { ApplyDiscountCode } from '../application/apply-discount-code';
import { GetBookById } from '../application/get-book-by-id';
import { GetFilterOptions } from '../application/get-filter-options';
import { GetRelatedBooks } from '../application/get-related-books';
import { ListBooks } from '../application/list-books';
import { ListCategories } from '../application/list-categories';
import { PersianTextNormalizer } from '../infrastructure/persian-normalizer';
import {
  InMemoryBookRepository,
  InMemoryCategoryRepository,
  InMemoryDiscountCodeRepository,
} from '../infrastructure/repositories';
import { createControllers } from '../presentation/http/controllers';
import { BookPresenter } from '../presentation/http/presenters';
import type { Config } from './config';

/** Composition root: the only place where concrete implementations are wired together. */
export const buildContainer = (config: Config) => {
  const categories = new InMemoryCategoryRepository();
  const books = new InMemoryBookRepository(categories);
  const discountCodes = new InMemoryDiscountCodeRepository();
  const normalizer = new PersianTextNormalizer();

  const listCategories = new ListCategories(categories, books);
  const controllers = createControllers(
    {
      listBooks: new ListBooks(books, normalizer),
      getBookById: new GetBookById(books),
      getRelatedBooks: new GetRelatedBooks(books),
      listCategories,
      getFilterOptions: new GetFilterOptions(books, listCategories),
      applyDiscountCode: new ApplyDiscountCode(discountCodes),
    },
    new BookPresenter(categories.findAll(), config.publicBaseUrl),
  );

  return { controllers };
};

export type Container = ReturnType<typeof buildContainer>;

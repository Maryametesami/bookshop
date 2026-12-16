import type { RequestHandler } from 'express';
import type { ApplyDiscountCode } from '../../application/apply-discount-code';
import type { GetBookById } from '../../application/get-book-by-id';
import type { GetFilterOptions } from '../../application/get-filter-options';
import type { GetRelatedBooks } from '../../application/get-related-books';
import type { ListBooks } from '../../application/list-books';
import type { ListCategories } from '../../application/list-categories';
import { ok } from './envelope';
import type { BookPresenter } from './presenters';
import type { BooksQuery } from './request-schemas';

export interface UseCases {
  listBooks: ListBooks;
  getBookById: GetBookById;
  getRelatedBooks: GetRelatedBooks;
  listCategories: ListCategories;
  getFilterOptions: GetFilterOptions;
  applyDiscountCode: ApplyDiscountCode;
}

export const createControllers = (uc: UseCases, presenter: BookPresenter) => {
  const health: RequestHandler = (_req, res) => {
    res.json(ok({ status: 'ok' }));
  };

  const listBooks: RequestHandler = (_req, res) => {
    const { category, ...rest } = res.locals.query as BooksQuery;
    const { items, meta } = uc.listBooks.execute({ ...rest, categories: category });
    res.json(ok(items.map((b) => presenter.toListItem(b)), meta));
  };

  const getBook: RequestHandler = (_req, res) => {
    const book = uc.getBookById.execute(res.locals.params.id);
    res.json(ok(presenter.toDetail(book)));
  };

  const getRelated: RequestHandler = (_req, res) => {
    const books = uc.getRelatedBooks.execute(res.locals.params.id, res.locals.query.limit);
    res.json(ok(books.map((b) => presenter.toListItem(b))));
  };

  const listCategories: RequestHandler = (_req, res) => {
    res.json(ok(uc.listCategories.execute()));
  };

  const getFilters: RequestHandler = (_req, res) => {
    res.json(ok(uc.getFilterOptions.execute()));
  };

  const applyDiscount: RequestHandler = (_req, res) => {
    const { code, totalPrice } = res.locals.body;
    const result = uc.applyDiscountCode.execute(code, totalPrice);
    res.json(ok({ ...result, message: 'کد تخفیف با موفقیت اعمال شد' }));
  };

  return { health, listBooks, getBook, getRelated, listCategories, getFilters, applyDiscount };
};

import { Router } from 'express';
import type { createControllers } from './controllers';
import { validate } from './middlewares/validate';
import {
  applyDiscountBodySchema,
  booksQuerySchema,
  idParamSchema,
  relatedQuerySchema,
} from './request-schemas';

export const createApiRouter = (c: ReturnType<typeof createControllers>): Router => {
  const router = Router();

  router.get('/health', c.health);
  router.get('/books', validate('query', booksQuerySchema), c.listBooks);
  router.get(
    '/books/:id/related',
    validate('params', idParamSchema),
    validate('query', relatedQuerySchema),
    c.getRelated,
  );
  router.get('/books/:id', validate('params', idParamSchema), c.getBook);
  router.get('/categories', c.listCategories);
  router.get('/filters', c.getFilters);
  router.post('/discounts/apply', validate('body', applyDiscountBodySchema), c.applyDiscount);

  return router;
};

import { z } from 'zod';
import { SORT_KEYS } from '../../application/book-query';

/** Treats an empty query value (`?minPrice=`) as "not provided". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

const intParam = (min: number, max?: number) => {
  const base = z.coerce.number().int().min(min);
  return optional(max === undefined ? base : base.max(max));
};

const boolParam = optional(z.enum(['true', 'false']).transform((v) => v === 'true'));

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, 'id must be a positive integer')
    .transform(Number),
});

export const booksQuerySchema = z
  .object({
    q: optional(z.string().trim()),
    category: optional(
      z
        .string()
        .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
    ),
    author: optional(z.string().trim()),
    publisher: optional(z.string().trim()),
    minPrice: intParam(0),
    maxPrice: intParam(0),
    minRating: optional(z.coerce.number().min(0).max(5)),
    inStock: boolParam,
    hasDiscount: boolParam,
    isTranslated: boolParam,
    yearFrom: intParam(1),
    yearTo: intParam(1),
    sort: optional(z.enum(SORT_KEYS)).default('newest'),
    page: intParam(1).default(1),
    limit: intParam(1, 50).default(12),
  })
  .refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
    message: 'minPrice must be less than or equal to maxPrice',
    path: ['minPrice'],
  })
  .refine((v) => v.yearFrom === undefined || v.yearTo === undefined || v.yearFrom <= v.yearTo, {
    message: 'yearFrom must be less than or equal to yearTo',
    path: ['yearFrom'],
  });

export const relatedQuerySchema = z.object({
  limit: intParam(1, 20).default(6),
});

export const applyDiscountBodySchema = z.object({
  code: z.string().trim().min(1),
  totalPrice: z.number().int().positive(),
});

export type BooksQuery = z.infer<typeof booksQuerySchema>;

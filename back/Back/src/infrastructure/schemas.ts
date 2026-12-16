import { z } from 'zod';

export const bookSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().min(1),
  title: z.string().min(1),
  authors: z.array(z.string().min(1)).min(1),
  translators: z.array(z.string().min(1)),
  publisher: z.string().min(1),
  categorySlug: z.string().min(1),
  isbn: z.string().regex(/^\d{13}$/),
  publishYear: z.number().int().min(1300).max(1500),
  pages: z.number().int().positive(),
  coverType: z.enum(['شومیز', 'گالینگور']),
  isTranslated: z.boolean(),
  price: z.number().int().positive(),
  discountPercent: z.number().int().min(0).max(100),
  stock: z.number().int().min(0),
  rating: z.number().min(1).max(5),
  ratingCount: z.number().int().min(0),
  salesCount: z.number().int().min(0),
  description: z.string().min(1),
  tags: z.array(z.string().min(1)),
  cover: z.string().min(1),
  sourceUrl: z.string().url(),
});

export const categorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
});

export const discountCodeSchema = z.object({
  code: z.string().min(1),
  type: z.enum(['percent', 'fixed']),
  value: z.number().int().positive(),
  minOrderAmount: z.number().int().positive().optional(),
  maxDiscount: z.number().int().positive().optional(),
  expiresAt: z.string().datetime().optional(),
});

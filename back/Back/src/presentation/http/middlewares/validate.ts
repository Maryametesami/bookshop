import type { RequestHandler } from 'express';
import type { z } from 'zod';
import { ValidationError } from '../validation-error';

type Source = 'query' | 'params' | 'body';

/** Validates a request part and exposes the parsed result on `res.locals[source]`. */
export const validate =
  (source: Source, schema: z.ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(new ValidationError(result.error.issues));
    res.locals[source] = result.data;
    next();
  };

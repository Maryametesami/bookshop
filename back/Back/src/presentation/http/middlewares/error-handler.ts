import type { ErrorRequestHandler } from 'express';
import {
  BookNotFoundError,
  DiscountCodeExpiredError,
  DiscountCodeNotFoundError,
  DomainError,
  MinOrderNotMetError,
} from '../../../domain/errors';
import { fail } from '../envelope';
import { ValidationError } from '../validation-error';

/** The single place where domain errors are mapped to HTTP status codes. */
const STATUS_BY_ERROR: Array<[new (...args: never[]) => DomainError, number]> = [
  [BookNotFoundError, 404],
  [DiscountCodeNotFoundError, 404],
  [DiscountCodeExpiredError, 422],
  [MinOrderNotMetError, 422],
];

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ValidationError) {
    res.status(400).json(fail('VALIDATION_ERROR', 'داده‌های ورودی نامعتبر است', err.issues));
    return;
  }

  if (err instanceof DomainError) {
    const status = STATUS_BY_ERROR.find(([type]) => err instanceof type)?.[1] ?? 500;
    res.status(status).json(fail(err.code, err.message, err.details));
    return;
  }

  if (err?.type === 'entity.parse.failed') {
    res.status(400).json(fail('INVALID_JSON', 'بدنه درخواست JSON معتبر نیست'));
    return;
  }

  console.error(err);
  res.status(500).json(fail('INTERNAL_ERROR', 'خطای داخلی سرور'));
};

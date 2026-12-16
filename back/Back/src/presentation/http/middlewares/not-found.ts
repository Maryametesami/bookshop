import type { RequestHandler } from 'express';
import { fail } from '../envelope';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json(fail('NOT_FOUND', 'مسیر مورد نظر پیدا نشد', { method: req.method, path: req.path }));
};

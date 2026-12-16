import { calculateDiscount, type DiscountResult } from '../domain/discount-code';
import { DiscountCodeNotFoundError } from '../domain/errors';
import type { DiscountCodeRepository } from '../domain/repositories';

export class ApplyDiscountCode {
  constructor(
    private readonly codes: DiscountCodeRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  execute(rawCode: string, totalPrice: number): DiscountResult {
    const code = this.codes.findByCode(rawCode.trim().toUpperCase());
    if (!code) throw new DiscountCodeNotFoundError();
    return calculateDiscount(code, totalPrice, this.now());
  }
}

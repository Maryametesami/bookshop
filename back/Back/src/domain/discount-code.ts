import { DiscountCodeExpiredError, MinOrderNotMetError } from './errors';

export type DiscountType = 'percent' | 'fixed';

export interface DiscountCode {
  code: string;
  type: DiscountType;
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  expiresAt?: string;
}

export interface DiscountResult {
  code: string;
  type: DiscountType;
  value: number;
  originalPrice: number;
  discountAmount: number;
  finalPrice: number;
}

export const isExpired = (code: DiscountCode, now: Date): boolean =>
  code.expiresAt !== undefined && new Date(code.expiresAt).getTime() <= now.getTime();

export const calculateDiscount = (
  code: DiscountCode,
  totalPrice: number,
  now: Date = new Date(),
): DiscountResult => {
  if (isExpired(code, now)) throw new DiscountCodeExpiredError();
  if (code.minOrderAmount !== undefined && totalPrice < code.minOrderAmount) {
    throw new MinOrderNotMetError(code.minOrderAmount);
  }

  let discount = code.type === 'percent' ? Math.floor((totalPrice * code.value) / 100) : code.value;
  if (code.type === 'percent' && code.maxDiscount !== undefined) {
    discount = Math.min(discount, code.maxDiscount);
  }
  const discountAmount = Math.min(discount, totalPrice);

  return {
    code: code.code,
    type: code.type,
    value: code.value,
    originalPrice: totalPrice,
    discountAmount,
    finalPrice: Math.max(0, totalPrice - discountAmount),
  };
};

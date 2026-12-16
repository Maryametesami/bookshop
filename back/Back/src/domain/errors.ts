export abstract class DomainError extends Error {
  abstract readonly code: string;
  readonly details?: unknown;

  constructor(message: string, details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.details = details;
  }
}

export class BookNotFoundError extends DomainError {
  readonly code = 'BOOK_NOT_FOUND';
  constructor() {
    super('کتابی با این شناسه پیدا نشد');
  }
}

export class DiscountCodeNotFoundError extends DomainError {
  readonly code = 'DISCOUNT_CODE_NOT_FOUND';
  constructor() {
    super('کد تخفیف نامعتبر است');
  }
}

export class DiscountCodeExpiredError extends DomainError {
  readonly code = 'DISCOUNT_CODE_EXPIRED';
  constructor() {
    super('مهلت استفاده از این کد تخفیف به پایان رسیده است');
  }
}

export class MinOrderNotMetError extends DomainError {
  readonly code = 'MIN_ORDER_NOT_MET';
  constructor(minOrderAmount: number) {
    super(
      `حداقل مبلغ سفارش برای این کد تخفیف ${minOrderAmount.toLocaleString('fa-IR')} تومان است`,
      { minOrderAmount },
    );
  }
}

import type { Book } from './book';
import type { Category } from './category';
import type { DiscountCode } from './discount-code';

export interface BookRepository {
  findAll(): Book[];
  findById(id: number): Book | undefined;
}

export interface CategoryRepository {
  findAll(): Category[];
}

export interface DiscountCodeRepository {
  /** `code` must already be normalized (trimmed, upper-cased). */
  findByCode(code: string): DiscountCode | undefined;
}

/** Port for Persian-aware text normalization (implemented in infrastructure). */
export interface TextNormalizer {
  normalize(text: string): string;
}

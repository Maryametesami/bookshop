export const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'oldest', label: 'قدیمی‌ترین' },
  { value: 'price_asc', label: 'ارزان‌ترین' },
  { value: 'price_desc', label: 'گران‌ترین' },
  { value: 'rating', label: 'بیشترین امتیاز' },
  { value: 'bestselling', label: 'پرفروش‌ترین' },
  { value: 'title', label: 'بر اساس نام (الفبایی)' },
  { value: 'discount', label: 'بیشترین تخفیف' },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]['value'];
export const SORT_KEYS = SORT_OPTIONS.map((o) => o.value) as [SortKey, ...SortKey[]];

export interface BookQuery {
  q?: string;
  categories?: string[];
  author?: string;
  publisher?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  hasDiscount?: boolean;
  isTranslated?: boolean;
  yearFrom?: number;
  yearTo?: number;
  sort: SortKey;
  page: number;
  limit: number;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface Paged<T> {
  items: T[];
  meta: PageMeta;
}

export interface NamedCount {
  name: string;
  bookCount: number;
}

export interface CategoryWithCount {
  slug: string;
  name: string;
  bookCount: number;
}

export interface Range {
  min: number;
  max: number;
}

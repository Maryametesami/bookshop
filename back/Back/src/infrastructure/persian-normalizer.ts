import type { TextNormalizer } from '../domain/repositories';

const DIGITS: Record<string, string> = {};
'۰۱۲۳۴۵۶۷۸۹'.split('').forEach((d, i) => (DIGITS[d] = String(i)));
'٠١٢٣٤٥٦٧٨٩'.split('').forEach((d, i) => (DIGITS[d] = String(i)));

const CHAR_MAP: Record<string, string> = { 'ي': 'ی', 'ى': 'ی', 'ك': 'ک', 'ة': 'ه' };

/**
 * Normalizes Persian/Arabic text so that visually-equivalent strings compare equal:
 * unifies Arabic/Persian letter forms, strips diacritics and tatweel, turns ZWNJ and
 * runs of whitespace into a single space, converts digits to Latin and lower-cases.
 */
export class PersianTextNormalizer implements TextNormalizer {
  normalize(text: string): string {
    return text
      .replace(/[يىكة]/g, (c) => CHAR_MAP[c] ?? c)
      .replace(/[۰-۹٠-٩]/g, (d) => DIGITS[d] ?? d)
      .replace(/[ً-ٰٟـ]/g, '')
      .replace(/[‌‍‎‏ ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
}

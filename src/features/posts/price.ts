import { formatNumber, toLatinDigits } from '@/lib/utils/format';

/** Backend accepts safe non-negative integers up to Number.MAX_SAFE_INTEGER. */
export const MAX_PRICE = Number.MAX_SAFE_INTEGER;

export type PriceParseResult =
  | { ok: true; value: string }
  | { ok: false; error: 'invalid' | 'tooLarge' };

const DIGIT_PATTERN = /[0-9۰-۹٠-٩]/;
const SEPARATORS_PATTERN = /[\s,،٬_'’]/g;
const UNIT_PATTERN = /(?:تومان|تومن)/g;

function normalizeDigits(value: string) {
  const normalized = value.replace(/^0+(?=\d)/, '');
  return normalized;
}

function isWithinBackendLimit(value: string) {
  if (value.length > 16) return false;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= MAX_PRICE;
}

/**
 * Parse a user-entered or pasted amount. Accepts Persian, Arabic and English
 * digits, thousands separators and an optional تومان suffix.
 */
export function parsePriceText(raw: string): PriceParseResult {
  const cleaned = toLatinDigits(raw).replace(UNIT_PATTERN, '').replace(SEPARATORS_PATTERN, '');
  if (cleaned === '') return { ok: true, value: '' };
  if (!/^\d+$/.test(cleaned)) return { ok: false, error: 'invalid' };
  const value = normalizeDigits(cleaned);
  if (!isWithinBackendLimit(value)) return { ok: false, error: 'tooLarge' };
  return { ok: true, value };
}

/** Strict parser for the URL `price` parameter. */
export function parsePriceParamValue(raw: string): string | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = normalizeDigits(raw);
  return isWithinBackendLimit(value) ? value : null;
}

/** Parse `price=min|max` (or a single exact price) into canonical bounds. */
export function parsePriceRangeParam(value?: string): { minPrice: string; maxPrice: string } | null {
  if (!value) return { minPrice: '', maxPrice: '' };
  const parts = value.split('|');
  if (parts.length > 2) return null;
  if (parts.length === 1) {
    if (!parts[0]) return { minPrice: '', maxPrice: '' };
    const exact = parsePriceParamValue(parts[0]);
    if (exact === null) return null;
    return { minPrice: exact, maxPrice: exact };
  }
  const low = parts[0] ? parsePriceParamValue(parts[0]) : '';
  const high = parts[1] ? parsePriceParamValue(parts[1]) : '';
  if (low === null || high === null) return null;
  if (low && high && Number(low) > Number(high)) return null;
  return { minPrice: low, maxPrice: high };
}

/** Format a canonical digit string with Persian digits and thousands separators. */
export function formatPriceInputValue(canonical: string): string {
  if (canonical === '') return '';
  return formatNumber(Number(canonical));
}

/** Human-readable Persian amount, e.g. «۱ میلیون و ۵۰۰ هزار تومان». */
export function formatPriceWords(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '';
  if (value === 0) return 'رایگان (۰ تومان)';

  const units = [
    { size: 1_000_000_000, label: 'میلیارد' },
    { size: 1_000_000, label: 'میلیون' },
    { size: 1_000, label: 'هزار' },
  ];
  let remaining = Math.trunc(value);
  const parts: string[] = [];
  for (const unit of units) {
    const count = Math.floor(remaining / unit.size);
    if (count > 0) {
      parts.push(`${formatNumber(count)} ${unit.label}`);
      remaining -= count * unit.size;
    }
  }
  if (remaining > 0) parts.push(formatNumber(remaining));
  return `${parts.join(' و ')} تومان`;
}

export function formatPriceSummary(minPrice: string, maxPrice: string): string | null {
  if (!minPrice && !maxPrice) return null;
  if (minPrice && maxPrice) {
    return `از ${formatNumber(Number(minPrice))} تا ${formatNumber(Number(maxPrice))} تومان`;
  }
  if (minPrice) return `از ${formatNumber(Number(minPrice))} تومان`;
  return `تا ${formatNumber(Number(maxPrice))} تومان`;
}

export const PRICE_RANGE_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  minPrice: string;
  maxPrice: string;
}> = [
  { id: 'under-1m', label: 'تا ۱ میلیون', minPrice: '', maxPrice: '1000000' },
  { id: '1m-10m', label: '۱ تا ۱۰ میلیون', minPrice: '1000000', maxPrice: '10000000' },
  { id: '10m-50m', label: '۱۰ تا ۵۰ میلیون', minPrice: '10000000', maxPrice: '50000000' },
  { id: 'over-50m', label: 'بالای ۵۰ میلیون', minPrice: '50000000', maxPrice: '' },
];

export function countDigits(value: string) {
  let count = 0;
  for (const character of value) {
    if (DIGIT_PATTERN.test(character)) count += 1;
  }
  return count;
}

/** Find the caret index right after the given number of digits in formatted text. */
export function caretAfterDigits(formatted: string, digits: number) {
  if (digits <= 0) return 0;
  let seen = 0;
  let index = 0;
  for (const character of formatted) {
    index += character.length;
    if (DIGIT_PATTERN.test(character)) {
      seen += 1;
      if (seen === digits) return index;
    }
  }
  return formatted.length;
}

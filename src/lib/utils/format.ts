import type { PostStatus } from '@/types/api';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toLatinDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);
    if (persianIndex >= 0) return String(persianIndex);
    return String(ARABIC_DIGITS.indexOf(digit));
  });
}

export function normalizePhone(value: string) {
  const compact = toLatinDigits(value).replace(/[\s\-()]/g, '');
  return compact.replace(/^(?:\+98|0098|98)(?=9)/, '0');
}

export function isValidPhone(value: string) {
  return /^09\d{9}$/.test(normalizePhone(value));
}

export function normalizeNationalCode(value: string) {
  return toLatinDigits(value).replace(/[\s-]/g, '');
}

export function isValidNationalCode(value: string) {
  return /^\d{10}$/.test(normalizeNationalCode(value));
}

export function formatNumber(value: number) {
  return value.toLocaleString('fa-IR');
}

export function formatPrice(value: number) {
  return `${formatNumber(value)} تومان`;
}

export function calculateRelativeTime(value: string, now = Date.now()) {
  const createdAt = new Date(value).getTime();
  if (!Number.isFinite(createdAt)) return '';

  const difference = Math.max(0, now - createdAt);
  const seconds = Math.floor(difference / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'لحظاتی پیش';
  if (minutes < 60) return `${formatNumber(minutes)} دقیقه پیش`;
  if (hours < 24) return `${formatNumber(hours)} ساعت پیش`;
  return `${formatNumber(days)} روز پیش`;
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export const postStatusMeta: Record<PostStatus, { label: string; className: string }> = {
  published: { label: 'منتشر شده', className: 'post-status--published' },
  pending: { label: 'در صف انتشار', className: 'post-status--pending' },
  rejected: { label: 'رد شده', className: 'post-status--rejected' },
};

export function fieldValueToText(data: string | boolean | null) {
  if (data === true) return 'دارد';
  if (data === false) return 'ندارد';
  if (data === null) return '—';
  return data;
}

export function truncate(value: string, max = 80) {
  const trimmed = value.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

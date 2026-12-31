import { z } from 'zod';

import {
  DESCRIPTION_FORBIDDEN_PATTERN,
  TITLE_FORBIDDEN_PATTERN,
  postDescriptionSchema,
  postPriceSchema,
  postTitleSchema,
} from '@/features/post-creation/schemas';
import type { ProductField } from '@/types/api';

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;
const RESERVED_SLUGS = new Set(['constructor', '__proto__', 'prototype']);

export const adminPostSchema = z.object({
  title: postTitleSchema,
  description: postDescriptionSchema,
  price: postPriceSchema,
  status: z.enum(['pending', 'published', 'rejected']),
});

export type AdminPostValues = z.infer<typeof adminPostSchema>;

export const articleSchema = z.object({
  title: postTitleSchema,
  body: z
    .string()
    .trim()
    .min(1, 'متن مقاله را وارد کنید.')
    .max(30_000, 'متن مقاله نباید بیشتر از ۳۰۰۰۰ کاراکتر باشد.')
    .refine((value) => !DESCRIPTION_FORBIDDEN_PATTERN.test(value), 'متن مقاله نباید شامل علامت‌های < یا > باشد.'),
  shortName: z
    .string()
    .trim()
    .min(1, 'شناسه کوتاه را وارد کنید.')
    .max(80, 'شناسه کوتاه نباید بیشتر از ۸۰ کاراکتر باشد.')
    .regex(SLUG_PATTERN, 'شناسه فقط می‌تواند شامل حروف انگلیسی، عدد، _ و - باشد.'),
  categories: z.array(z.string()).max(20, 'حداکثر ۲۰ دسته‌بندی قابل انتخاب است.'),
});

export type ArticleValues = z.infer<typeof articleSchema>;

function plainText(value: string) {
  return !TITLE_FORBIDDEN_PATTERN.test(value);
}

function isValidOption(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 160 && plainText(value.trim());
}

export function parseCategoryFieldsJson(value: string): ProductField[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length > 30) return null;

  const fields: ProductField[] = [];
  const slugs = new Set<string>();
  for (const item of parsed) {
    if (typeof item !== 'object' || item === null) return null;
    const record = item as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const slug = typeof record.slug === 'string' ? record.slug : '';
    if (!name || name.length > 160 || !plainText(name)) return null;
    if (!SLUG_PATTERN.test(slug) || RESERVED_SLUGS.has(slug) || slugs.has(slug)) return null;
    slugs.add(slug);

    if (record.type === 'checkbox') {
      fields.push({ name, slug, type: 'checkbox' });
      continue;
    }
    if (record.type !== 'selectbox') return null;
    if (!Array.isArray(record.options) || record.options.length < 1 || record.options.length > 100) {
      return null;
    }
    if (!record.options.every(isValidOption)) return null;
    fields.push({ name, slug, type: 'selectbox', options: record.options as string[] });
  }
  return fields;
}

const categoryFieldsJson = z
  .string()
  .refine(
    (value) => parseCategoryFieldsJson(value) !== null,
    'ساختار JSON معتبر نیست. آرایه‌ای از فیلدها با name، slug، type و در صورت نیاز options وارد کنید.',
  );

export const categorySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'عنوان دسته‌بندی را وارد کنید.')
    .max(160, 'عنوان نباید بیشتر از ۱۶۰ کاراکتر باشد.')
    .refine(plainText, 'عنوان شامل کاراکتر غیرمجاز است.'),
  slug: z
    .string()
    .trim()
    .min(1, 'شناسه دسته‌بندی را وارد کنید.')
    .max(80, 'شناسه نباید بیشتر از ۸۰ کاراکتر باشد.')
    .regex(SLUG_PATTERN, 'شناسه فقط می‌تواند شامل حروف انگلیسی، عدد، _ و - باشد.'),
  description: z
    .string()
    .trim()
    .max(2000, 'توضیحات نباید بیشتر از ۲۰۰۰ کاراکتر باشد.')
    .refine((value) => !DESCRIPTION_FORBIDDEN_PATTERN.test(value), 'توضیحات نباید شامل علامت‌های < یا > باشد.'),
  productFields: categoryFieldsJson,
  filters: categoryFieldsJson,
});

export type CategoryValues = z.infer<typeof categorySchema>;

export const childCategorySchema = categorySchema.extend({
  parent: z.string().min(1, 'دسته والد را انتخاب کنید.'),
});

export type ChildCategoryValues = z.infer<typeof childCategorySchema>;

export const supportCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'نام دسته‌بندی را وارد کنید.')
    .max(160, 'نام نباید بیشتر از ۱۶۰ کاراکتر باشد.')
    .refine(plainText, 'نام شامل کاراکتر غیرمجاز است.'),
  shortName: z
    .string()
    .trim()
    .min(1, 'شناسه کوتاه را وارد کنید.')
    .max(80, 'شناسه کوتاه نباید بیشتر از ۸۰ کاراکتر باشد.')
    .regex(SLUG_PATTERN, 'شناسه فقط می‌تواند شامل حروف انگلیسی، عدد، _ و - باشد.'),
});

export type SupportCategoryValues = z.infer<typeof supportCategorySchema>;

export const socialSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'نام شبکه اجتماعی را وارد کنید.')
    .max(160, 'نام نباید بیشتر از ۱۶۰ کاراکتر باشد.')
    .refine(plainText, 'نام شامل کاراکتر غیرمجاز است.'),
  link: z
    .string()
    .trim()
    .min(1, 'نشانی شبکه اجتماعی را وارد کنید.')
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
      } catch {
        return false;
      }
    }, 'نشانی باید یک آدرس HTTPS معتبر باشد.'),
});

export type SocialValues = z.infer<typeof socialSchema>;

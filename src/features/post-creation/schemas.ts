import { z } from 'zod';

import type { ProductField } from '@/types/api';

export const TITLE_FORBIDDEN_PATTERN = /["'<>&\\\r\n]/;
export const DESCRIPTION_FORBIDDEN_PATTERN = /[<>]/;

export const postTitleSchema = z
  .string()
  .trim()
  .min(1, 'عنوان آگهی را وارد کنید.')
  .max(160, 'عنوان آگهی نباید بیشتر از ۱۶۰ کاراکتر باشد.')
  .refine((value) => !TITLE_FORBIDDEN_PATTERN.test(value), 'عنوان آگهی شامل کاراکتر غیرمجاز است.');

export const postDescriptionSchema = z
  .string()
  .trim()
  .min(1, 'توضیحات آگهی را وارد کنید.')
  .max(8000, 'توضیحات آگهی نباید بیشتر از ۸۰۰۰ کاراکتر باشد.')
  .refine((value) => !DESCRIPTION_FORBIDDEN_PATTERN.test(value), 'توضیحات نباید شامل علامت‌های < یا > باشد.');

export const postPriceSchema = z
  .string()
  .trim()
  .min(1, 'قیمت را وارد کنید.')
  .regex(/^\d+$/, 'قیمت باید عدد صحیح غیرمنفی باشد.')
  .refine((value) => Number(value) <= Number.MAX_SAFE_INTEGER, 'قیمت واردشده بیش از حد مجاز است.');

function buildDynamicFieldsSchema(fields: ProductField[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) {
    shape[field.slug] =
      field.type === 'checkbox'
        ? z.boolean()
        : z.string().min(1, `${field.name} را انتخاب کنید.`);
  }
  return z.object(shape);
}

export function buildRegisterPostSchema(fields: ProductField[]) {
  return z.object({
    city: z.string().min(1, 'شهر را انتخاب کنید.'),
    neighborhood: z.string().min(1, 'محله را انتخاب کنید.'),
    title: postTitleSchema,
    description: postDescriptionSchema,
    price: postPriceSchema,
    exchange: z.boolean(),
    showPhone: z.boolean(),
    fields: buildDynamicFieldsSchema(fields),
  });
}

export type RegisterPostValues = {
  city: string;
  neighborhood: string;
  title: string;
  description: string;
  price: string;
  exchange: boolean;
  showPhone: boolean;
  fields: Record<string, string | boolean>;
};

export function buildEditPostSchema(fields: ProductField[]) {
  return z.object({
    title: postTitleSchema,
    description: postDescriptionSchema,
    showPhone: z.boolean(),
    fields: buildDynamicFieldsSchema(fields),
  });
}

export type EditPostValues = {
  title: string;
  description: string;
  showPhone: boolean;
  fields: Record<string, string | boolean>;
};

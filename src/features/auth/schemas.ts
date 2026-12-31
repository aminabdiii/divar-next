import { z } from 'zod';

import { isValidPhone, toLatinDigits } from '@/lib/utils/format';

export const phoneSchema = z.object({
  phone: z
    .string()
    .refine((value) => isValidPhone(value), 'شماره تماس وارد شده معتبر نیست'),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .refine((value) => /^\d{4}$/.test(toLatinDigits(value.trim())), 'کد وارد شده معتبر نیست'),
});

export type PhoneFormValues = z.infer<typeof phoneSchema>;
export type OtpFormValues = z.infer<typeof otpSchema>;

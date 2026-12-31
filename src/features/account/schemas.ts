import { z } from 'zod';

import { isValidNationalCode } from '@/lib/utils/format';

export const nationalCodeSchema = z.object({
  nationalCode: z
    .string()
    .refine((value) => isValidNationalCode(value), 'کد ملی وارد شده اشتباه است'),
});

export type NationalCodeValues = z.infer<typeof nationalCodeSchema>;

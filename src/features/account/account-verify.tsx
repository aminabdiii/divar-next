'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, CircleX, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { PageHeader } from '@/components/ui/page-header';
import { Spinner } from '@/components/ui/states';
import { useVerifyIdentity } from '@/features/account/api';
import { nationalCodeSchema, type NationalCodeValues } from '@/features/account/schemas';
import { useAuthStore } from '@/features/auth/store';
import { ApiError } from '@/lib/api/client';
import { normalizeNationalCode } from '@/lib/utils/format';

export function AccountVerify() {
  const user = useAuthStore((state) => state.user);
  const verify = useVerifyIdentity();
  const [nationality, setNationality] = useState('ایرانی');
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NationalCodeValues>({
    resolver: zodResolver(nationalCodeSchema),
    defaultValues: { nationalCode: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await verify.mutateAsync(normalizeNationalCode(values.nationalCode));
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 400) setServerError('کد ملی وارد شده اشتباه است');
        else if (error.status === 503)
          setServerError('سرویس تایید هویت در حال حاضر در دسترس نیست. دوباره تلاش کنید.');
        else if (error.status === 0) setServerError(error.message);
        else setServerError('تایید هویت انجام نشد. دوباره تلاش کنید.');
      } else {
        setServerError('تایید هویت انجام نشد. دوباره تلاش کنید.');
      }
    }
  });

  const header = (
    <PageHeader
      eyebrow="دیوار من"
      title="تایید هویت"
      description="با تایید هویت، حساب کاربری‌ات قابل اعتمادتر می‌شود و نشان تایید می‌گیری."
    />
  );

  if (user?.verified) {
    return (
      <div>
        {header}
        <div className="verify-verified">
          <BadgeCheck size={100} strokeWidth={1.4} aria-hidden="true" />
          <p>تایید هویت شده</p>
          <span>تایید هویت شما از طریق کد ملی انجام شد.</span>
        </div>
      </div>
    );
  }

  const errorMessage = errors.nationalCode?.message ?? serverError;

  return (
    <div>
      {header}
      <div className="verify-box">
        <div className="verify-notices">
          <span className="verify-notices__icon" aria-hidden="true">
            <ShieldCheck size={20} />
          </span>
          <div>
            <p>
              تأیید هویت برای افزایش اعتماد کاربران و سلامت تعاملات انجام می‌شود. اطلاعات شناسایی شما در هیچ
              صفحه‌ای نمایش داده نمی‌شود.
            </p>
            <p>حساب شما در دیوار با شمارهٔ {user?.phone ?? '…'} فعال است.</p>
          </div>
        </div>

        <div className="verify-field">
          <label htmlFor="verify-nationality">ملیت</label>
          <span>ملیت خود را انتخاب کنید.</span>
          <select
            id="verify-nationality"
            className="verify-select"
            value={nationality}
            onChange={(event) => setNationality(event.target.value)}
          >
            <option value="ایرانی">ایرانی</option>
            <option value="اتباع خارجی">اتباع خارجی</option>
          </select>
        </div>

        <form className="verify-form" onSubmit={onSubmit} noValidate>
          <label htmlFor="verify-input">کد ملی</label>
          <span>لطفا کد ملی خود را وارد کنید.</span>
          <input
            id="verify-input"
            className="verify-input"
            type="text"
            inputMode="numeric"
            maxLength={10}
            placeholder="مثال : 1277777777"
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={errorMessage ? 'verify-error' : undefined}
            {...register('nationalCode')}
          />
          {errorMessage ? (
            <p id="verify-error" className="verify-error" role="alert">
              <CircleX size={16} aria-hidden="true" />
              {errorMessage}
            </p>
          ) : null}
          <button type="submit" className="verify-submit" disabled={verify.isPending}>
            {verify.isPending ? <Spinner className="spinner--light" /> : 'ثبت کد ملی'}
          </button>
        </form>
      </div>
    </div>
  );
}

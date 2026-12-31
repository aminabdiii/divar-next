'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Modal } from '@/components/ui/modal';
import { Spinner } from '@/components/ui/states';
import { useDialog } from '@/components/ui/alert-dialog';
import { useSendOtp, useVerifyOtp } from '@/features/auth/api';
import { otpSchema, phoneSchema, type OtpFormValues, type PhoneFormValues } from '@/features/auth/schemas';
import { useUiStore } from '@/features/ui/store';
import { ApiError } from '@/lib/api/client';
import { normalizePhone, toLatinDigits } from '@/lib/utils/format';
import type { OtpChallenge } from '@/types/api';

function sendErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message;
    if (error.status === 429) return 'تعداد درخواست‌ها زیاد بود؛ کمی بعد دوباره تلاش کنید.';
    if (error.status === 503) return 'سرویس ورود در حال حاضر در دسترس نیست.';
  }
  return 'ارسال کد انجام نشد. دوباره تلاش کنید.';
}

function verifyErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message;
    if (error.status === 429) return 'تعداد تلاش‌ها زیاد بود؛ کمی بعد دوباره تلاش کنید.';
    if (error.status === 503) return 'سرویس ورود در حال حاضر در دسترس نیست.';
  }
  return 'کد وارد شده معتبر نیست';
}

export function LoginModal() {
  const open = useUiStore((state) => state.loginOpen);
  const closeLogin = useUiStore((state) => state.closeLogin);
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [remaining, setRemaining] = useState(0);

  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();
  const dialog = useDialog();
  const router = useRouter();
  const queryClient = useQueryClient();

  const phoneForm = useForm<PhoneFormValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: '' },
  });
  const codeForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const timerActive = open && step === 'code' && remaining > 0;

  useEffect(() => {
    if (!timerActive) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerActive]);

  const resetAll = () => {
    setStep('phone');
    setNormalizedPhone('');
    setChallenge(null);
    setRemaining(0);
    phoneForm.reset({ phone: '' });
    codeForm.reset({ otp: '' });
  };

  const handleClose = () => {
    closeLogin();
    resetAll();
  };

  const startCodeStep = (phone: string, nextChallenge: OtpChallenge) => {
    setChallenge(nextChallenge);
    setRemaining(nextChallenge.resendAfter ?? 60);
    setStep('code');
    codeForm.reset({ otp: '' });
    phoneForm.clearErrors('root');
  };

  const onPhoneSubmit = phoneForm.handleSubmit(async (values) => {
    const phone = normalizePhone(values.phone);
    try {
      const result = await sendOtp.mutateAsync(phone);
      setNormalizedPhone(phone);
      startCodeStep(phone, result);
    } catch (error) {
      phoneForm.setError('root', { message: sendErrorMessage(error) });
    }
  });

  const onCodeSubmit = codeForm.handleSubmit(async (values) => {
    const otp = toLatinDigits(values.otp.trim());
    try {
      await verifyOtp.mutateAsync({ phone: normalizedPhone, otp });
      closeLogin();
      resetAll();
      queryClient.clear();
      await dialog.alert({
        title: 'با موفقیت وارد شدید',
        tone: 'success',
        buttonLabel: 'ورود به پنل کاربری',
      });
      router.push('/account/verify');
    } catch (error) {
      codeForm.setError('root', { message: verifyErrorMessage(error) });
    }
  });

  const onResend = async () => {
    codeForm.clearErrors('root');
    try {
      const result = await sendOtp.mutateAsync(normalizedPhone);
      setChallenge(result);
      setRemaining(result.resendAfter ?? 60);
    } catch (error) {
      codeForm.setError('root', { message: sendErrorMessage(error) });
    }
  };

  const changeNumber = () => {
    setStep('phone');
    setRemaining(0);
    codeForm.reset({ otp: '' });
    codeForm.clearErrors();
  };

  const phoneError = phoneForm.formState.errors.root?.message;
  const codeError = codeForm.formState.errors.root?.message;
  const isSending = sendOtp.isPending;
  const isVerifying = verifyOtp.isPending;
  const testMode = Boolean(challenge?.testMode);

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="ورود به حساب کاربری"
      panelClassName="login-modal-panel"
      overlayClassName="login-modal-overlay"
      footer={
        step === 'phone' ? (
          <div className="login-modal-footer">
            <button
              type="submit"
              form="login-phone-form"
              className="login-modal__footer-btn"
              disabled={isSending}
            >
              {isSending ? <Spinner className="spinner--light" /> : 'تایید'}
            </button>
          </div>
        ) : (
          <div className="login-modal-footer login-modal-footer--step2">
            {remaining > 0 ? (
              <div className="request-timer" role="timer" aria-live="off">
                <p>درخواست مجدد</p>
                <span>{remaining.toLocaleString('fa-IR')}</span>
              </div>
            ) : (
              <button
                type="button"
                className="login-modal__footer-btn login-modal__footer-btn--outline"
                onClick={onResend}
                disabled={isSending}
              >
                {isSending ? <Spinner /> : 'درخواست کد'}
              </button>
            )}
            <button
              type="submit"
              form="login-code-form"
              className="login-modal__footer-btn"
              disabled={isVerifying}
            >
              {isVerifying ? <Spinner className="spinner--light" /> : 'ورود'}
            </button>
          </div>
        )
      }
    >
      {step === 'phone' ? (
        <div className="login-modal-main">
          <h3 className="login-modal-main-title">شماره موبایل خود را وارد کنید.</h3>
          <p className="login-modal-notice">قبل از ثبت آگهی، لطفاً وارد حساب خود شوید.</p>
          <p className="login-modal-notice">کد تأیید به این شماره پیامک می‌شود.</p>
          <form id="login-phone-form" onSubmit={onPhoneSubmit} noValidate>
            <div className="login-modal-field">
              <input
                {...phoneForm.register('phone')}
                className="login-modal-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="شماره موبایل"
                aria-label="شماره موبایل"
                aria-invalid={Boolean(phoneForm.formState.errors.phone)}
                aria-describedby={phoneForm.formState.errors.phone ? 'login-phone-error' : undefined}
                dir="ltr"
                data-autofocus
              />
              <span className="login-modal-country" dir="ltr">
                +98
              </span>
            </div>
            {phoneForm.formState.errors.phone?.message ? (
              <span id="login-phone-error" className="form-error" role="alert">
                {phoneForm.formState.errors.phone.message}
              </span>
            ) : null}
            {phoneError ? (
              <span className="form-error" role="alert">
                {phoneError}
              </span>
            ) : null}
          </form>
          <p className="login-modal-terms">
            <a href="/support">شرایط استفاده از خدمات</a> و <a href="/support">حریم خصوصی</a> دیوار را
            می‌پذیرم.
          </p>
        </div>
      ) : (
        <div className="login-modal-main">
          <h3 className="login-modal-main-title">کد تأیید را وارد کنید</h3>
          <p className="login-modal-notice">
            {testMode ? (
              'برای ورود آزمایشی، کد 1111 را وارد کنید.'
            ) : (
              <>
                کد پیامک‌شده به شماره «<span dir="ltr">{normalizedPhone}</span>» را وارد کنید.
              </>
            )}
          </p>
          <form id="login-code-form" onSubmit={onCodeSubmit} noValidate>
            <div className="login-modal-field">
              <input
                {...codeForm.register('otp')}
                className="login-modal-input login-modal-input--code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                placeholder="کد تایید ۴ رقمی"
                aria-label="کد تأیید چهار رقمی"
                aria-invalid={Boolean(codeForm.formState.errors.otp)}
                aria-describedby={codeForm.formState.errors.otp ? 'login-code-error' : undefined}
                dir="ltr"
                autoFocus
              />
            </div>
            {codeForm.formState.errors.otp?.message ? (
              <span id="login-code-error" className="form-error" role="alert">
                {codeForm.formState.errors.otp.message}
              </span>
            ) : null}
            {codeError ? (
              <span className="form-error" role="alert">
                {codeError}
              </span>
            ) : null}
          </form>
          <button type="button" className="login-change-number" onClick={changeNumber}>
            تغییر شماره موبایل
          </button>
        </div>
      )}
    </Modal>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useDialog } from '@/components/ui/alert-dialog';
import { toLatinDigits } from '@/lib/utils/format';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'نام را وارد کنید.').max(120, 'نام بیش از حد طولانی است.'),
  email: z
    .string()
    .trim()
    .min(1, 'ایمیل را وارد کنید.')
    .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'ایمیل واردشده معتبر نیست.'),
  phone: z
    .string()
    .trim()
    .min(1, 'شماره تلفن را وارد کنید.')
    .refine(
      (value) => /^0\d{9,10}$/.test(toLatinDigits(value).replace(/[\s\-()]/g, '')),
      'شماره تلفن واردشده معتبر نیست.',
    ),
  message: z
    .string()
    .trim()
    .min(5, 'متن پیام را کامل‌تر بنویسید.')
    .max(2000, 'متن پیام نباید بیشتر از ۲۰۰۰ کاراکتر باشد.'),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const dialog = useDialog();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', phone: '', message: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    const subject = encodeURIComponent(`پیام از فرم ارتباط با ما - ${values.name}`);
    const body = encodeURIComponent(
      `نام: ${values.name}\nایمیل: ${values.email}\nشماره تلفن: ${values.phone}\n\n${values.message}`,
    );
    window.location.assign(`mailto:?subject=${subject}&body=${body}`);
    await dialog.alert({
      title: 'پیام شما در برنامه ایمیل آماده شد',
      message: 'برای ارسال، دکمهٔ ارسال را در برنامهٔ ایمیل خود بزنید.',
      tone: 'info',
      buttonLabel: 'متوجه شدم',
    });
  });

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor="contact-name">نام</label>
          <input
            id="contact-name"
            type="text"
            placeholder="نام"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            {...register('name')}
          />
          {errors.name?.message ? (
            <span id="contact-name-error" className="form-error" role="alert">
              {errors.name.message}
            </span>
          ) : null}
        </div>
        <div className="contact-form__field">
          <label htmlFor="contact-email">ایمیل</label>
          <input
            id="contact-email"
            type="email"
            placeholder="ایمیل"
            autoComplete="email"
            dir="ltr"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            {...register('email')}
          />
          {errors.email?.message ? (
            <span id="contact-email-error" className="form-error" role="alert">
              {errors.email.message}
            </span>
          ) : null}
        </div>
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-phone">شماره تلفن</label>
        <input
          id="contact-phone"
          type="tel"
          placeholder="شماره تلفن"
          autoComplete="tel"
          dir="ltr"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
          {...register('phone')}
        />
        {errors.phone?.message ? (
          <span id="contact-phone-error" className="form-error" role="alert">
            {errors.phone.message}
          </span>
        ) : null}
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-message">پیغام</label>
        <textarea
          id="contact-message"
          rows={9}
          placeholder="پیغام"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          {...register('message')}
        />
        {errors.message?.message ? (
          <span id="contact-message-error" className="form-error" role="alert">
            {errors.message.message}
          </span>
        ) : null}
      </div>

      <button type="submit" className="btn btn--primary contact-form__submit">
        ارسال پیام
      </button>
    </form>
  );
}

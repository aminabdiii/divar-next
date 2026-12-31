'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import { Modal } from '@/components/ui/modal';
import { ErrorState, Skeleton, Spinner } from '@/components/ui/states';
import { useSocialMutations } from '@/features/admin/api';
import { socialSchema, type SocialValues } from '@/features/admin/schemas';
import { validatePictureFile } from '@/features/post-creation/pictures';
import { useSocials } from '@/features/socials/api';
import { ApiError } from '@/lib/api/client';
import { mediaUrl } from '@/lib/utils/media';
import type { Social } from '@/types/api';

function socialErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    if (error.status === 400) return 'اطلاعات واردشده معتبر نیست. آدرس HTTPS و تصویر را بررسی کنید.';
    if (error.status === 404) return 'شبکه اجتماعی موردنظر پیدا نشد.';
    return error.message;
  }
  return fallback;
}

function SocialForm({
  social,
  onClose,
  onSaved,
}: {
  social?: Social;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useDialog();
  const mutations = useSocialMutations();
  const [icon, setIcon] = useState<File | null>(null);
  const [iconError, setIconError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SocialValues>({
    resolver: zodResolver(socialSchema),
    defaultValues: { name: social?.name ?? '', link: social?.link ?? '' },
  });
  const pending = mutations.create.isPending || mutations.update.isPending;

  const onSubmit = handleSubmit(async (values) => {
    if (iconError) return;
    if (!social && !icon) {
      setIconError('تصویر شبکه اجتماعی را انتخاب کنید.');
      return;
    }
    try {
      if (social) {
        await mutations.update.mutateAsync({
          id: social._id,
          input: { name: values.name, link: values.link, icon },
        });
        await dialog.alert({ title: 'شبکه اجتماعی ویرایش شد.', tone: 'success' });
      } else {
        await mutations.create.mutateAsync({ name: values.name, link: values.link, icon });
        await dialog.alert({ title: 'شبکه اجتماعی اضافه شد.', tone: 'success' });
      }
      onSaved();
    } catch (error) {
      await dialog.alert({ title: socialErrorMessage(error, 'ذخیره شبکه اجتماعی انجام نشد.'), tone: 'error' });
    }
  });

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="register-group">
        <label className="register-label" htmlFor="social-name">
          نام
        </label>
        <input
          id="social-name"
          className="register-control"
          type="text"
          maxLength={160}
          placeholder="مثلا اینستاگرام"
          aria-invalid={Boolean(errors.name)}
          {...register('name')}
        />
        {errors.name?.message ? (
          <span className="form-error" role="alert">
            {errors.name.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="social-link">
          نشانی (HTTPS)
        </label>
        <input
          id="social-link"
          className="register-control"
          type="url"
          maxLength={2000}
          placeholder="https://example.com/page"
          dir="ltr"
          aria-invalid={Boolean(errors.link)}
          {...register('link')}
        />
        {errors.link?.message ? (
          <span className="form-error" role="alert">
            {errors.link.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="social-icon">
          تصویر {social ? '(برای تغییر انتخاب کنید)' : ''}
        </label>
        {social ? (
          <img className="admin-icon-preview" src={mediaUrl(social.icon.path)} alt="" width={48} height={48} />
        ) : null}
        <input
          id="social-icon"
          type="file"
          accept="image/jpeg,image/png"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            if (!file) {
              setIcon(null);
              setIconError(null);
              return;
            }
            const validation = validatePictureFile(file);
            if (validation) {
              setIcon(null);
              setIconError(validation);
              return;
            }
            setIcon(file);
            setIconError(null);
          }}
        />
        {iconError ? (
          <span className="form-error" role="alert">
            {iconError}
          </span>
        ) : null}
      </div>

      <div className="admin-form__actions">
        <button type="button" className="btn btn--outline" onClick={onClose} disabled={pending}>
          انصراف
        </button>
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? <Spinner className="spinner--light" /> : 'تایید'}
        </button>
      </div>
    </form>
  );
}

export function AdminSocials() {
  const { data: socials, isLoading, isError, refetch } = useSocials();
  const mutations = useSocialMutations();
  const dialog = useDialog();
  const [form, setForm] = useState<{ social?: Social } | null>(null);

  const remove = async (social: Social) => {
    const confirmed = await dialog.confirm({
      title: `آیا از حذف «${social.name}» اطمینان دارید؟`,
      confirmLabel: 'بله، حذف کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await mutations.remove.mutateAsync(social._id);
      await dialog.alert({ title: 'شبکه اجتماعی حذف شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({ title: socialErrorMessage(error, 'حذف شبکه اجتماعی انجام نشد.'), tone: 'error' });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <h1 className="admin-page-title">شبکه‌های اجتماعی</h1>
        <button type="button" className="btn btn--primary" onClick={() => setForm({})}>
          افزودن شبکه اجتماعی
        </button>
      </div>

      {isLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="skeleton--table-row" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت شبکه‌های اجتماعی انجام نشد." onRetry={() => void refetch()} />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>تصویر</th>
                <th>نام</th>
                <th>نشانی</th>
                <th>ویرایش</th>
                <th>حذف</th>
              </tr>
            </thead>
            <tbody>
              {(socials ?? []).map((social) => (
                <tr key={social._id}>
                  <td>
                    <img
                      src={mediaUrl(social.icon.path)}
                      alt=""
                      width={40}
                      height={40}
                      className="admin-table__thumb"
                    />
                  </td>
                  <td>{social.name}</td>
                  <td dir="ltr" className="admin-table__link">
                    <a href={social.link} target="_blank" rel="noopener noreferrer">
                      {social.link}
                    </a>
                  </td>
                  <td>
                    <button type="button" className="admin-action-btn" onClick={() => setForm({ social })}>
                      ویرایش
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-action-btn admin-action-btn--danger"
                      onClick={() => void remove(social)}
                      disabled={mutations.remove.isPending}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
              {!socials?.length ? (
                <tr>
                  <td colSpan={5}>شبکه اجتماعی‌ای ثبت نشده است.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      {form ? (
        <Modal
          open
          onClose={() => setForm(null)}
          title={form.social ? 'ویرایش شبکه اجتماعی' : 'افزودن شبکه اجتماعی'}
          panelClassName="admin-modal-panel"
        >
          <SocialForm
            key={form.social?._id ?? 'new-social'}
            social={form.social}
            onClose={() => setForm(null)}
            onSaved={() => setForm(null)}
          />
        </Modal>
      ) : null}
    </div>
  );
}

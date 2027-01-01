'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import {
  AdminActionButton,
  EntityCell,
  LtrText,
  RowActions,
} from '@/features/admin/admin-cells';
import { useSocialMutations } from '@/features/admin/api';
import { AdminFormModal } from '@/features/admin/admin-modal';
import { AdminTable, TableState, type AdminTableColumn } from '@/features/admin/admin-table';
import { socialSchema, type SocialValues } from '@/features/admin/schemas';
import { validatePictureFile } from '@/features/post-creation/pictures';
import { useSocials } from '@/features/socials/api';
import { ApiError } from '@/lib/api/client';
import { mediaUrl } from '@/lib/utils/media';
import type { Social } from '@/types/api';

const SOCIAL_COLUMNS: AdminTableColumn[] = [
  { key: 'social', label: 'شبکه اجتماعی', className: 'admin-table__col--title' },
  { key: 'link', label: 'نشانی' },
  { key: 'actions', label: 'عملیات', className: 'admin-table__col--actions' },
];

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
    <AdminFormModal
      title={social ? 'ویرایش شبکه اجتماعی' : 'افزودن شبکه اجتماعی'}
      onClose={onClose}
      formId="admin-social-form"
      pending={pending}
    >
      <form id="admin-social-form" className="admin-form" onSubmit={onSubmit} noValidate>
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
      </form>
    </AdminFormModal>
  );
}

export function AdminSocials() {
  const { data: socials, isLoading, isError, isFetching, refetch } = useSocials();
  const mutations = useSocialMutations();
  const dialog = useDialog();
  const [form, setForm] = useState<{ social?: Social } | null>(null);
  const items = socials ?? [];
  const deletingId = mutations.remove.isPending ? mutations.remove.variables : null;

  const remove = async (social: Social) => {
    if (mutations.remove.isPending) return;
    const confirmed = await dialog.confirm({
      title: `آیا از حذف «${social.name}» اطمینان دارید؟`,
      message: 'این شبکه اجتماعی برای همیشه حذف می‌شود.',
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

      <AdminTable
        caption="فهرست شبکه‌های اجتماعی"
        columns={SOCIAL_COLUMNS}
        minWidth={640}
        busy={isFetching}
      >
        {isLoading ? (
          <TableState colSpan={SOCIAL_COLUMNS.length} kind="loading" rows={4} />
        ) : isError ? (
          <TableState
            colSpan={SOCIAL_COLUMNS.length}
            kind="error"
            message="دریافت شبکه‌های اجتماعی انجام نشد."
            onRetry={() => void refetch()}
          />
        ) : items.length ? (
          items.map((social) => (
            <tr key={social._id}>
              <td>
                <EntityCell
                  title={social.name}
                  titleTitle={social.name}
                  image={{ src: social.icon.path, alt: '' }}
                />
              </td>
              <td>
                <LtrText truncate title={social.link}>
                  <a href={social.link} target="_blank" rel="noopener noreferrer" title={social.link}>
                    {social.link}
                  </a>
                </LtrText>
              </td>
              <td>
                <RowActions label={`عملیات ${social.name}`}>
                  <AdminActionButton
                    aria-label={`ویرایش ${social.name}`}
                    onClick={() => setForm({ social })}
                  >
                    ویرایش
                  </AdminActionButton>
                  <AdminActionButton
                    danger
                    aria-label={`حذف ${social.name}`}
                    onClick={() => void remove(social)}
                    pending={deletingId === social._id}
                    disabled={mutations.remove.isPending}
                  >
                    حذف
                  </AdminActionButton>
                </RowActions>
              </td>
            </tr>
          ))
        ) : (
          <TableState
            colSpan={SOCIAL_COLUMNS.length}
            kind="empty"
            message="شبکه اجتماعی‌ای ثبت نشده است."
          />
        )}
      </AdminTable>

      {form ? (
        <SocialForm
          key={form.social?._id ?? 'new-social'}
          social={form.social}
          onClose={() => setForm(null)}
          onSaved={() => setForm(null)}
        />
      ) : null}
    </div>
  );
}

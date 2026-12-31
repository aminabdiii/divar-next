'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useForm, type FieldErrors, type Resolver } from 'react-hook-form';

import { LocationMap } from '@/components/map/location-map';
import { useDialog } from '@/components/ui/alert-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { ErrorState, Skeleton, Spinner } from '@/components/ui/states';
import { Switch } from '@/components/ui/switch';
import { useAuthStore } from '@/features/auth/store';
import { PictureUploader, usePictureSelection } from '@/features/post-creation/pictures';
import {
  buildEditPostSchema,
  type EditPostValues,
} from '@/features/post-creation/schemas';
import { useDeletePost, usePost, useUpdatePost } from '@/features/posts/api';
import { useUiStore } from '@/features/ui/store';
import { ApiError } from '@/lib/api/client';
import {
  calculateRelativeTime,
  fieldValueToText,
  formatPrice,
  postStatusMeta,
} from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import type { Media, PostDetail, ProductField } from '@/types/api';

function dynamicFieldError(errors: FieldErrors<EditPostValues>, slug: string) {
  const fields = errors.fields as Record<string, { message?: string }> | undefined;
  return fields?.[slug]?.message;
}

async function fetchExistingPictures(pictures: Media[]): Promise<File[]> {
  return Promise.all(
    pictures.map(async (picture) => {
      const response = await fetch(mediaUrl(picture.path));
      if (!response.ok) throw new Error('PICTURE_FETCH_FAILED');
      const blob = await response.blob();
      const type =
        blob.type ||
        (picture.filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
      return new File([blob], picture.filename || `${picture._id}.jpg`, { type });
    }),
  );
}

function EditPostForm({ post }: { post: PostDetail }) {
  const dialog = useDialog();
  const openLogin = useUiStore((state) => state.openLogin);
  const updatePost = useUpdatePost();
  const pictureSelection = usePictureSelection();
  const [mapPoint, setMapPoint] = useState(post.map);
  const [privacy, setPrivacy] = useState(false);
  const [existingPics] = useState<Media[]>(post.pics ?? []);
  const [removedExisting, setRemovedExisting] = useState<Set<string>>(new Set());
  const [pictureError, setPictureError] = useState<string | null>(null);

  const productFields: ProductField[] = useMemo(
    () => post.category?.productFields ?? [],
    [post.category?.productFields],
  );

  const defaultFields = useMemo(() => {
    const values: Record<string, string | boolean> = {};
    for (const field of productFields) {
      const current = post.dynamicFields.find((item) => item.slug === field.slug)?.data;
      if (field.type === 'checkbox') values[field.slug] = current === true;
      else values[field.slug] = typeof current === 'string' ? current : '';
    }
    return values;
  }, [post.dynamicFields, productFields]);

  const schema = useMemo(() => buildEditPostSchema(productFields), [productFields]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditPostValues>({
    resolver: zodResolver(schema) as Resolver<EditPostValues>,
    defaultValues: {
      title: post.title,
      description: post.description,
      showPhone: post.showPhone === true,
      fields: defaultFields,
    },
  });

  const keptExisting = existingPics.filter((picture) => !removedExisting.has(picture._id));
  const hasNewPictures = pictureSelection.items.length > 0;

  const removeExisting = (id: string) => {
    setRemovedExisting((current) => new Set(current).add(id));
    setPictureError(null);
  };

  const onSubmit = handleSubmit(async (values) => {
    setPictureError(null);
    let pics: File[] | undefined;

    try {
      if (hasNewPictures) {
        pics = pictureSelection.items.map((item) => item.file);
      } else if (removedExisting.size > 0) {
        if (!keptExisting.length) {
          setPictureError('حداقل یک عکس باید برای آگهی باقی بماند یا عکس جدید انتخاب کنید.');
          return;
        }
        pics = await fetchExistingPictures(keptExisting);
      }
    } catch {
      await dialog.alert({
        title: 'دریافت عکس‌های فعلی برای اعمال تغییرات انجام نشد. دوباره تلاش کنید.',
        tone: 'error',
      });
      return;
    }

    const categoryFields: Record<string, string | boolean> = {};
    for (const field of productFields) {
      const value = values.fields[field.slug];
      if (value !== undefined) categoryFields[field.slug] = value;
    }

    try {
      await updatePost.mutateAsync({
        id: post._id,
        title: values.title,
        description: values.description,
        showPhone: values.showPhone,
        map: mapPoint,
        categoryFields,
        ...(pics ? { pics } : {}),
      });
      pictureSelection.clear();
      await dialog.alert({
        title: 'تغییرات با موفقیت اعمال شدند',
        tone: 'success',
        buttonLabel: 'اوکی',
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          await dialog.alert({ title: 'نشست شما منقضی شده است. دوباره وارد شوید.', tone: 'error' });
          openLogin();
          return;
        }
        const messages: Record<number, string> = {
          400: 'اطلاعات واردشده معتبر نیست. لطفاً فیلدها را بررسی کنید.',
          413: 'حجم یا تعداد عکس‌های ارسالی بیش از حد مجاز است.',
        };
        await dialog.alert({ title: messages[error.status] ?? error.message, tone: 'error' });
        return;
      }
      await dialog.alert({ title: 'ثبت تغییرات انجام نشد. دوباره تلاش کنید.', tone: 'error' });
    }
  });

  return (
    <form className="account-edit-form" onSubmit={onSubmit} noValidate>
      <div className="account-edit-category">
        <p>{post.category?.title ?? post.breadcrumbs.subSubCategory.title}</p>
      </div>

      <div className="account-edit-section">
        <p className="account-edit-title">موقعیت مکانی آگهی</p>
        <span className="account-edit-help">
          آگهی‌های با موقعیت مکانی به <strong>نقشهٔ دیوار</strong> اضافه شده و بیشتر دیده می‌شوند.
        </span>
        <LocationMap
          center={post.map}
          mode="picker"
          onChange={setMapPoint}
          privacy={privacy}
          className="account-edit-map"
          ariaLabel="ویرایش موقعیت مکانی آگهی روی نقشه"
        />
        <div className="account-edit-map-toggle">
          <span>موقعیت دقیق نمایش داده نشود</span>
          <Switch checked={privacy} onChange={setPrivacy} label="موقعیت دقیق نمایش داده نشود" />
        </div>
      </div>

      <div className="account-edit-section">
        <p className="account-edit-title">عکس آگهی</p>
        {!hasNewPictures && keptExisting.length ? (
          <ul className="picture-uploader__previews account-edit-existing" aria-label="عکس‌های فعلی آگهی">
            {keptExisting.map((picture) => (
              <li key={picture._id} className="picture-preview">
                <img src={mediaUrl(picture.path)} alt={picture.filename} width={100} height={103} />
                <button
                  type="button"
                  className="picture-preview__remove"
                  onClick={() => removeExisting(picture._id)}
                  aria-label={`حذف ${picture.filename}`}
                  disabled={updatePost.isPending}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {hasNewPictures ? (
          <p className="account-edit-banner" role="status">
            عکس‌های انتخاب‌شده جایگزین همه عکس‌های فعلی می‌شوند.
          </p>
        ) : null}
        {!hasNewPictures && !keptExisting.length ? (
          <p className="form-error" role="alert">
            حداقل یک عکس باید برای آگهی باقی بماند یا عکس جدید انتخاب کنید.
          </p>
        ) : null}
        <PictureUploader
          items={pictureSelection.items}
          error={pictureSelection.error ?? pictureError}
          onAdd={pictureSelection.addFiles}
          onRemove={pictureSelection.removeItem}
          disabled={updatePost.isPending}
        />
      </div>

      {productFields.length ? (
        <div className="account-edit-fields">
          {productFields.map((field) => {
            const id = `edit-field-${field.slug}`;
            const error = dynamicFieldError(errors, field.slug);
            if (field.type === 'checkbox') {
              return (
                <label key={field.slug} className="register-checkbox" htmlFor={id}>
                  <input id={id} type="checkbox" {...register(`fields.${field.slug}`)} />
                  <span>{field.name}</span>
                </label>
              );
            }
            return (
              <div key={field.slug} className="register-group">
                <label className="register-label" htmlFor={id}>
                  {field.name}
                </label>
                <select
                  id={id}
                  className="register-control"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${id}-error` : undefined}
                  {...register(`fields.${field.slug}`)}
                >
                  <option value="">انتخاب</option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {error ? (
                  <span id={`${id}-error`} className="form-error" role="alert">
                    {error}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="register-group">
        <label className="register-label" htmlFor="post-title-input">
          عنوان آگهی
        </label>
        <span className="register-help">در عنوان آگهی به موارد مهمی مانند نوع ملک و متراژ اشاره کنید.</span>
        <input
          id="post-title-input"
          className="register-control"
          type="text"
          maxLength={160}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'edit-title-error' : undefined}
          {...register('title')}
        />
        {errors.title?.message ? (
          <span id="edit-title-error" className="form-error" role="alert">
            {errors.title.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="post-description-input">
          توضیحات آگهی
        </label>
        <span className="register-help">
          در توضیحات آگهی به مواردی مانند شرایط فروش، جزئیات و ویژگی‌های قابل توجه، دسترسی‌های محلی و
          موقعیت قرارگیری ملک اشاره کنید.
        </span>
        <textarea
          id="post-description-input"
          className="register-control register-textarea"
          rows={8}
          maxLength={8000}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'edit-description-error' : undefined}
          {...register('description')}
        />
        {errors.description?.message ? (
          <span id="edit-description-error" className="form-error" role="alert">
            {errors.description.message}
          </span>
        ) : null}
      </div>

      <label className="register-checkbox" htmlFor="share-phone-checkbox">
        <input id="share-phone-checkbox" type="checkbox" {...register('showPhone')} />
        <span>نمایش شماره موبایل من به کاربران واردشده پس از انتشار آگهی</span>
      </label>

      <div className="account-edit-actions">
        <button type="submit" className="register-submit" disabled={updatePost.isPending}>
          {updatePost.isPending ? <Spinner className="spinner--light" /> : 'ثبت تغییرات'}
        </button>
        <Link href="/account/posts" className="register-cancel">
          بازگشت به آگهی‌های من
        </Link>
      </div>
    </form>
  );
}

export function AccountPostPreview({ postId }: { postId: string }) {
  const [tab, setTab] = useState<'preview' | 'edit'>('preview');
  const hydrated = useAuthStore((state) => state.hydrated);
  const user = useAuthStore((state) => state.user);
  const openLogin = useUiStore((state) => state.openLogin);
  const router = useRouter();
  const dialog = useDialog();
  const deletePost = useDeletePost();
  const { data: post, isLoading, isError, error, refetch } = usePost(postId);

  const handleDelete = async () => {
    if (!post) return;
    const confirmed = await dialog.confirm({
      title: 'آیا از حذف این آگهی خود اطمینان دارید؟',
      confirmLabel: 'بله',
      cancelLabel: 'خیر',
      tone: 'warning',
    });
    if (!confirmed) return;
    try {
      await deletePost.mutateAsync(post._id);
      await dialog.alert({ title: 'با موفقیت حذف شد', tone: 'success', buttonLabel: 'اوکی' });
      router.push('/account/posts');
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        await dialog.alert({ title: 'نشست شما منقضی شده است. دوباره وارد شوید.', tone: 'error' });
        openLogin();
        return;
      }
      await dialog.alert({ title: 'حذف آگهی انجام نشد. دوباره تلاش کنید.', tone: 'error' });
    }
  };

  if (!hydrated || (isLoading && !post)) {
    return (
      <div aria-hidden="true">
        <h1 className="sr-only">مدیریت آگهی</h1>
        <Skeleton className="skeleton--line skeleton--short" />
        <Skeleton className="skeleton--post-description" />
      </div>
    );
  }

  if (isError || !post) {
    const notFound = error instanceof ApiError && error.status === 404;
    return notFound ? (
      <div className="status-card status-card--inline">
        <h1>آگهی موردنظر پیدا نشد</h1>
        <p>ممکن است آگهی حذف شده باشد یا به آن دسترسی نداشته باشید.</p>
        <Link className="btn btn--primary" href="/account/posts">
          بازگشت به آگهی‌های من
        </Link>
      </div>
    ) : (
      <ErrorState message="دریافت اطلاعات آگهی انجام نشد." onRetry={() => void refetch()} />
    );
  }

  if (user && post.creator && post.creator._id !== user._id && user.role !== 'ADMIN') {
    return (
      <div className="status-card status-card--inline">
        <h1>دسترسی به این آگهی مجاز نیست</h1>
        <p>این آگهی متعلق به حساب کاربری دیگری است.</p>
        <Link className="btn btn--primary" href="/account/posts">
          بازگشت به آگهی‌های من
        </Link>
      </div>
    );
  }

  const status = postStatusMeta[post.status] ?? postStatusMeta.pending;
  const fields = post.dynamicFields.filter((field) => field.name);

  return (
    <div className="account-preview">
      <PageHeader
        eyebrow="دیوار من"
        title="مدیریت آگهی"
        description="پیش‌نمایش آگهی را ببین، اطلاعاتش را ویرایش کن یا حذفش کن."
        actions={
          <>
            <div className="account-preview__status">
              <span>وضعیت آگهی</span>
              <strong className={status.className}>{status.label}</strong>
            </div>
            <button
              type="button"
              className="account-delete-button"
              onClick={() => void handleDelete()}
              disabled={deletePost.isPending}
            >
              <Trash2 size={15} aria-hidden="true" />
              حذف آگهی
            </button>
          </>
        }
      />

      <div className="account-tabs" role="tablist" aria-label="مدیریت آگهی">
        <button
          type="button"
          role="tab"
          id="preview-tab"
          aria-selected={tab === 'preview'}
          aria-controls="preview-panel"
          className={tab === 'preview' ? 'account-tab account-tab--active' : 'account-tab'}
          onClick={() => setTab('preview')}
        >
          پیش نمایش
        </button>
        <button
          type="button"
          role="tab"
          id="edit-tab"
          aria-selected={tab === 'edit'}
          aria-controls="edit-panel"
          className={tab === 'edit' ? 'account-tab account-tab--active' : 'account-tab'}
          onClick={() => setTab('edit')}
        >
          ویرایش
        </button>
      </div>

      {tab === 'preview' ? (
        <div id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" className="account-preview-panel">
          <div className="account-preview-details">
            <h1 className="account-preview-title">{post.title}</h1>
            <p className="account-preview-location">
              {calculateRelativeTime(post.createdAt)} در {post.city?.name ?? ''}
              {post.neighborhood?.name ? `, ${post.neighborhood.name}` : ''}
            </p>
            <dl className="post-info-list">
              <div className="post-info-row">
                <dt>قیمت</dt>
                <dd>{formatPrice(post.price)}</dd>
              </div>
              {fields.map((field, index) => (
                <div className="post-info-row" key={`${field.slug}-${index}`}>
                  <dt>{field.name}</dt>
                  <dd>{fieldValueToText(field.data)}</dd>
                </div>
              ))}
            </dl>
            <section className="post-description" aria-labelledby="preview-description-title">
              <h2 id="preview-description-title">توضیحات</h2>
              <p>{post.description}</p>
            </section>
          </div>
          <div className="account-preview-map">
            <LocationMap center={post.map} mode="view" ariaLabel="موقعیت آگهی روی نقشه" />
          </div>
        </div>
      ) : (
        <div id="edit-panel" role="tabpanel" aria-labelledby="edit-tab">
          <EditPostForm key={`${post._id}-${post.__v}`} post={post} />
        </div>
      )}
    </div>
  );
}

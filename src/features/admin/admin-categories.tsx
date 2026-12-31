'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import { Modal } from '@/components/ui/modal';
import { ErrorState, Skeleton, Spinner } from '@/components/ui/states';
import { useCatalogMutations, useSupportCategoryMutations } from '@/features/admin/api';
import {
  categorySchema,
  childCategorySchema,
  parseCategoryFieldsJson,
  supportCategorySchema,
  type CategoryValues,
  type ChildCategoryValues,
  type SupportCategoryValues,
} from '@/features/admin/schemas';
import { useCategories } from '@/features/catalog/api';
import { validatePictureFile } from '@/features/post-creation/pictures';
import { useSupportCategories } from '@/features/support/api';
import { ApiError } from '@/lib/api/client';
import { mediaUrl } from '@/lib/utils/media';
import type { Category, SupportCategory } from '@/types/api';

type FlatCategory = { category: Category; depth: number; parentTitle: string | null };

function flattenTree(
  categories: Category[],
  depth = 0,
  parentTitle: string | null = null,
): FlatCategory[] {
  return categories.flatMap((category) => [
    { category, depth, parentTitle },
    ...flattenTree(category.subCategories ?? [], depth + 1, category.title),
  ]);
}

function categoryErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    if (error.status === 409) return 'این مورد در آگهی‌ها یا زیردسته‌ها استفاده شده و قابل حذف نیست.';
    if (error.status === 400) return 'اطلاعات واردشده معتبر نیست. فیلدها را بررسی کنید.';
    if (error.status === 404) return 'مورد موردنظر پیدا نشد.';
    return error.message;
  }
  return fallback;
}

function RootCategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category?: Category;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useDialog();
  const mutations = useCatalogMutations();
  const [icon, setIcon] = useState<File | null>(null);
  const [iconError, setIconError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      title: category?.title ?? '',
      slug: category?.slug ?? '',
      description: category?.description ?? '',
      productFields: JSON.stringify(category?.productFields ?? [], null, 2),
      filters: JSON.stringify(category?.filters ?? [], null, 2),
    },
  });

  const pending = mutations.createRoot.isPending || mutations.updateRoot.isPending;

  const onSubmit = handleSubmit(async (values) => {
    if (iconError) return;
    const productFields = parseCategoryFieldsJson(values.productFields);
    const filters = parseCategoryFieldsJson(values.filters);
    if (!productFields || !filters) return;
    const input = {
      title: values.title,
      slug: values.slug,
      description: values.description,
      productFields,
      filters,
      icon,
    };
    try {
      if (category) {
        await mutations.updateRoot.mutateAsync({ id: category._id, input });
        await dialog.alert({ title: 'دسته‌بندی با موفقیت ویرایش شد.', tone: 'success' });
      } else {
        await mutations.createRoot.mutateAsync(input);
        await dialog.alert({ title: 'دسته‌بندی با موفقیت اضافه شد.', tone: 'success' });
      }
      onSaved();
    } catch (error) {
      await dialog.alert({ title: categoryErrorMessage(error, 'ذخیره دسته‌بندی انجام نشد.'), tone: 'error' });
    }
  });

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="register-row">
        <div className="register-group">
          <label className="register-label" htmlFor="root-category-title">
            عنوان
          </label>
          <input
            id="root-category-title"
            className="register-control"
            type="text"
            maxLength={160}
            aria-invalid={Boolean(errors.title)}
            {...register('title')}
          />
          {errors.title?.message ? (
            <span className="form-error" role="alert">
              {errors.title.message}
            </span>
          ) : null}
        </div>
        <div className="register-group">
          <label className="register-label" htmlFor="root-category-slug">
            شناسه (slug)
          </label>
          <input
            id="root-category-slug"
            className="register-control"
            type="text"
            maxLength={80}
            dir="ltr"
            aria-invalid={Boolean(errors.slug)}
            {...register('slug')}
          />
          {errors.slug?.message ? (
            <span className="form-error" role="alert">
              {errors.slug.message}
            </span>
          ) : null}
        </div>
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="root-category-description">
          توضیحات
        </label>
        <textarea
          id="root-category-description"
          className="register-control register-textarea"
          rows={2}
          maxLength={2000}
          {...register('description')}
        />
        {errors.description?.message ? (
          <span className="form-error" role="alert">
            {errors.description.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="root-category-icon">
          آیکون (اختیاری، JPG یا PNG کمتر از یک مگابایت)
        </label>
        {category?.icon ? (
          <img className="admin-icon-preview" src={mediaUrl(category.icon.path)} alt="" width={48} height={48} />
        ) : null}
        <input
          id="root-category-icon"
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

      <div className="register-group">
        <label className="register-label" htmlFor="root-category-product-fields">
          فیلدهای محصول (JSON)
        </label>
        <span className="register-help">
          آرایه‌ای از فیلدها؛ هر فیلد شامل name، slug، type (checkbox یا selectbox) و در صورت نیاز options است.
        </span>
        <textarea
          id="root-category-product-fields"
          className="register-control register-textarea admin-json"
          rows={5}
          dir="ltr"
          spellCheck={false}
          {...register('productFields')}
        />
        {errors.productFields?.message ? (
          <span className="form-error" role="alert">
            {errors.productFields.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="root-category-filters">
          فیلترهای جستجو (JSON)
        </label>
        <textarea
          id="root-category-filters"
          className="register-control register-textarea admin-json"
          rows={5}
          dir="ltr"
          spellCheck={false}
          {...register('filters')}
        />
        {errors.filters?.message ? (
          <span className="form-error" role="alert">
            {errors.filters.message}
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

type ChildFormValues = ChildCategoryValues & { parent?: string };

function ChildCategoryForm({
  category,
  parentOptions,
  defaultParentId,
  onClose,
  onSaved,
}: {
  category?: Category;
  parentOptions: Array<{ id: string; label: string }>;
  defaultParentId?: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useDialog();
  const mutations = useCatalogMutations();
  const editing = Boolean(category);
  const schema = editing ? categorySchema : childCategorySchema;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChildFormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<ChildFormValues>,
    defaultValues: {
      title: category?.title ?? '',
      slug: category?.slug ?? '',
      description: category?.description ?? '',
      parent: category?.parent ?? defaultParentId ?? '',
      productFields: JSON.stringify(category?.productFields ?? [], null, 2),
      filters: JSON.stringify(category?.filters ?? [], null, 2),
    },
  });

  const pending = mutations.createChild.isPending || mutations.updateChild.isPending;

  const onSubmit = handleSubmit(async (values) => {
    const productFields = parseCategoryFieldsJson(values.productFields);
    const filters = parseCategoryFieldsJson(values.filters);
    if (!productFields || !filters) return;
    const base = {
      title: values.title,
      slug: values.slug,
      description: values.description,
      productFields,
      filters,
    };
    try {
      if (category) {
        await mutations.updateChild.mutateAsync({ id: category._id, input: base });
        await dialog.alert({ title: 'زیردسته با موفقیت ویرایش شد.', tone: 'success' });
      } else {
        await mutations.createChild.mutateAsync({ ...base, parent: values.parent ?? '' });
        await dialog.alert({ title: 'زیردسته با موفقیت اضافه شد.', tone: 'success' });
      }
      onSaved();
    } catch (error) {
      await dialog.alert({ title: categoryErrorMessage(error, 'ذخیره زیردسته انجام نشد.'), tone: 'error' });
    }
  });

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      {!editing ? (
        <div className="register-group">
          <label className="register-label" htmlFor="child-category-parent">
            دسته والد
          </label>
          <select
            id="child-category-parent"
            className="register-control"
            aria-invalid={Boolean(errors.parent)}
            {...register('parent')}
          >
            <option value="">انتخاب دسته والد</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.parent?.message ? (
            <span className="form-error" role="alert">
              {errors.parent.message}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="register-row">
        <div className="register-group">
          <label className="register-label" htmlFor="child-category-title">
            عنوان
          </label>
          <input
            id="child-category-title"
            className="register-control"
            type="text"
            maxLength={160}
            aria-invalid={Boolean(errors.title)}
            {...register('title')}
          />
          {errors.title?.message ? (
            <span className="form-error" role="alert">
              {errors.title.message}
            </span>
          ) : null}
        </div>
        <div className="register-group">
          <label className="register-label" htmlFor="child-category-slug">
            شناسه (slug)
          </label>
          <input
            id="child-category-slug"
            className="register-control"
            type="text"
            maxLength={80}
            dir="ltr"
            aria-invalid={Boolean(errors.slug)}
            {...register('slug')}
          />
          {errors.slug?.message ? (
            <span className="form-error" role="alert">
              {errors.slug.message}
            </span>
          ) : null}
        </div>
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="child-category-description">
          توضیحات
        </label>
        <textarea
          id="child-category-description"
          className="register-control register-textarea"
          rows={2}
          maxLength={2000}
          {...register('description')}
        />
        {errors.description?.message ? (
          <span className="form-error" role="alert">
            {errors.description.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="child-category-product-fields">
          فیلدهای محصول (JSON)
        </label>
        <textarea
          id="child-category-product-fields"
          className="register-control register-textarea admin-json"
          rows={5}
          dir="ltr"
          spellCheck={false}
          {...register('productFields')}
        />
        {errors.productFields?.message ? (
          <span className="form-error" role="alert">
            {errors.productFields.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="child-category-filters">
          فیلترهای جستجو (JSON)
        </label>
        <textarea
          id="child-category-filters"
          className="register-control register-textarea admin-json"
          rows={5}
          dir="ltr"
          spellCheck={false}
          {...register('filters')}
        />
        {errors.filters?.message ? (
          <span className="form-error" role="alert">
            {errors.filters.message}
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

function SupportCategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category?: SupportCategory;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useDialog();
  const mutations = useSupportCategoryMutations();
  const [pic, setPic] = useState<File | null>(null);
  const [picError, setPicError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupportCategoryValues>({
    resolver: zodResolver(supportCategorySchema),
    defaultValues: { name: category?.name ?? '', shortName: category?.shortName ?? '' },
  });
  const pending = mutations.create.isPending || mutations.update.isPending;

  const onSubmit = handleSubmit(async (values) => {
    if (picError) return;
    if (!category && !pic) {
      setPicError('تصویر دسته‌بندی را انتخاب کنید.');
      return;
    }
    try {
      if (category) {
        await mutations.update.mutateAsync({
          id: category._id,
          input: { name: values.name, shortName: values.shortName, pic },
        });
        await dialog.alert({ title: 'دسته‌بندی مقاله ویرایش شد.', tone: 'success' });
      } else {
        await mutations.create.mutateAsync({ name: values.name, shortName: values.shortName, pic });
        await dialog.alert({ title: 'دسته‌بندی مقاله اضافه شد.', tone: 'success' });
      }
      onSaved();
    } catch (error) {
      await dialog.alert({ title: categoryErrorMessage(error, 'ذخیره دسته‌بندی مقاله انجام نشد.'), tone: 'error' });
    }
  });

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="register-group">
        <label className="register-label" htmlFor="support-category-name">
          نام
        </label>
        <input
          id="support-category-name"
          className="register-control"
          type="text"
          maxLength={160}
          placeholder="مثلا پرداخت و موارد مالی"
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
        <label className="register-label" htmlFor="support-category-shortname">
          شناسه کوتاه
        </label>
        <input
          id="support-category-shortname"
          className="register-control"
          type="text"
          maxLength={80}
          placeholder="مثلا financial"
          dir="ltr"
          aria-invalid={Boolean(errors.shortName)}
          {...register('shortName')}
        />
        {errors.shortName?.message ? (
          <span className="form-error" role="alert">
            {errors.shortName.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="support-category-pic">
          تصویر دسته‌بندی {category ? '(برای تغییر انتخاب کنید)' : ''}
        </label>
        {category ? (
          <img className="admin-icon-preview" src={mediaUrl(category.pic.path)} alt="" width={64} height={64} />
        ) : null}
        <input
          id="support-category-pic"
          type="file"
          accept="image/jpeg,image/png"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            if (!file) {
              setPic(null);
              setPicError(null);
              return;
            }
            const validation = validatePictureFile(file);
            if (validation) {
              setPic(null);
              setPicError(validation);
              return;
            }
            setPic(file);
            setPicError(null);
          }}
        />
        {picError ? (
          <span className="form-error" role="alert">
            {picError}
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

export function AdminCategories() {
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useCategories();
  const {
    data: supportCategories,
    isLoading: supportLoading,
    isError: supportError,
    refetch: refetchSupport,
  } = useSupportCategories();
  const mutations = useCatalogMutations();
  const supportMutations = useSupportCategoryMutations();
  const dialog = useDialog();

  const [rootForm, setRootForm] = useState<{ category?: Category } | null>(null);
  const [childForm, setChildForm] = useState<{
    category?: Category;
    defaultParentId?: string;
  } | null>(null);
  const [supportForm, setSupportForm] = useState<{ category?: SupportCategory } | null>(null);

  const flat = flattenTree(categories ?? []);
  const parentOptions = flat
    .filter((item) => item.depth < 2)
    .map((item) => ({
      id: item.category._id,
      label: `${'— '.repeat(item.depth)}${item.category.title}`,
    }));

  const removeCategory = async (item: FlatCategory) => {
    const confirmed = await dialog.confirm({
      title: `آیا از حذف دسته‌بندی «${item.category.title}» اطمینان دارید؟`,
      confirmLabel: 'بله، حذف کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      if (item.depth === 0) await mutations.deleteRoot.mutateAsync(item.category._id);
      else await mutations.deleteChild.mutateAsync(item.category._id);
      await dialog.alert({ title: 'دسته‌بندی با موفقیت حذف شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({ title: categoryErrorMessage(error, 'حذف دسته‌بندی انجام نشد.'), tone: 'error' });
    }
  };

  const removeSupportCategory = async (category: SupportCategory) => {
    const confirmed = await dialog.confirm({
      title: `آیا از حذف دسته‌بندی مقاله «${category.name}» اطمینان دارید؟`,
      confirmLabel: 'بله، حذف کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await supportMutations.remove.mutateAsync(category._id);
      await dialog.alert({ title: 'دسته‌بندی مقاله حذف شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({ title: categoryErrorMessage(error, 'حذف دسته‌بندی مقاله انجام نشد.'), tone: 'error' });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <h1 className="admin-page-title">دسته‌بندی‌های آگهی</h1>
        <button type="button" className="btn btn--primary" onClick={() => setRootForm({})}>
          افزودن دسته اصلی
        </button>
      </div>

      {categoriesLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="skeleton--table-row" />
          ))}
        </div>
      ) : categoriesError ? (
        <ErrorState message="دریافت دسته‌بندی‌ها انجام نشد." onRetry={() => void refetchCategories()} />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>عنوان</th>
                <th>شناسه</th>
                <th>والد</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {flat.map((item) => (
                <tr key={item.category._id}>
                  <td>
                    <span style={{ paddingRight: item.depth * 20 }} className="admin-tree-label">
                      {item.category.title}
                    </span>
                  </td>
                  <td dir="ltr">{item.category.slug}</td>
                  <td>{item.parentTitle ?? '—'}</td>
                  <td>
                    <div className="admin-row-actions">
                      {item.depth < 2 ? (
                        <button
                          type="button"
                          className="admin-action-btn"
                          onClick={() => setChildForm({ defaultParentId: item.category._id })}
                        >
                          افزودن زیردسته
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="admin-action-btn"
                        onClick={() =>
                          item.depth === 0
                            ? setRootForm({ category: item.category })
                            : setChildForm({ category: item.category })
                        }
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        className="admin-action-btn admin-action-btn--danger"
                        onClick={() => void removeCategory(item)}
                        disabled={mutations.deleteRoot.isPending || mutations.deleteChild.isPending}
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!flat.length ? (
                <tr>
                  <td colSpan={4}>دسته‌بندی‌ای ثبت نشده است.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-page-head admin-page-head--section">
        <h2 className="admin-page-title">دسته‌بندی‌های مقالات</h2>
        <button type="button" className="btn btn--primary" onClick={() => setSupportForm({})}>
          افزودن دسته‌بندی جدید
        </button>
      </div>

      {supportLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="skeleton--table-row" />
          ))}
        </div>
      ) : supportError ? (
        <ErrorState message="دریافت دسته‌بندی‌های مقالات انجام نشد." onRetry={() => void refetchSupport()} />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>تصویر</th>
                <th>نام</th>
                <th>شناسه کوتاه</th>
                <th>ویرایش</th>
                <th>حذف</th>
              </tr>
            </thead>
            <tbody>
              {(supportCategories ?? []).map((category) => (
                <tr key={category._id}>
                  <td>
                    <img
                      src={mediaUrl(category.pic.path)}
                      alt=""
                      width={48}
                      height={48}
                      className="admin-table__thumb"
                    />
                  </td>
                  <td>{category.name}</td>
                  <td dir="ltr">{category.shortName}</td>
                  <td>
                    <button
                      type="button"
                      className="admin-action-btn"
                      onClick={() => setSupportForm({ category })}
                    >
                      ویرایش
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-action-btn admin-action-btn--danger"
                      onClick={() => void removeSupportCategory(category)}
                      disabled={supportMutations.remove.isPending}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
              {!supportCategories?.length ? (
                <tr>
                  <td colSpan={5}>دسته‌بندی مقاله‌ای ثبت نشده است.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      {rootForm ? (
        <Modal
          open
          onClose={() => setRootForm(null)}
          title={rootForm.category ? 'ویرایش دسته اصلی' : 'افزودن دسته اصلی'}
          panelClassName="admin-modal-panel admin-modal-panel--wide"
        >
          <RootCategoryForm
            key={rootForm.category?._id ?? 'new-root'}
            category={rootForm.category}
            onClose={() => setRootForm(null)}
            onSaved={() => setRootForm(null)}
          />
        </Modal>
      ) : null}

      {childForm ? (
        <Modal
          open
          onClose={() => setChildForm(null)}
          title={childForm.category ? 'ویرایش زیردسته' : 'افزودن زیردسته'}
          panelClassName="admin-modal-panel admin-modal-panel--wide"
        >
          <ChildCategoryForm
            key={childForm.category?._id ?? `new-child-${childForm.defaultParentId ?? ''}`}
            category={childForm.category}
            defaultParentId={childForm.defaultParentId}
            parentOptions={parentOptions}
            onClose={() => setChildForm(null)}
            onSaved={() => setChildForm(null)}
          />
        </Modal>
      ) : null}

      {supportForm ? (
        <Modal
          open
          onClose={() => setSupportForm(null)}
          title={supportForm.category ? 'ویرایش دسته‌بندی مقاله' : 'افزودن دسته‌بندی مقاله'}
          panelClassName="admin-modal-panel"
        >
          <SupportCategoryForm
            key={supportForm.category?._id ?? 'new-support'}
            category={supportForm.category}
            onClose={() => setSupportForm(null)}
            onSaved={() => setSupportForm(null)}
          />
        </Modal>
      ) : null}
    </div>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import {
  AdminActionButton,
  EntityCell,
  LtrText,
  RowActions,
} from '@/features/admin/admin-cells';
import { AdminFormModal } from '@/features/admin/admin-modal';
import {
  AdminTable,
  TableState,
  type AdminTableColumn,
} from '@/features/admin/admin-table';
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

const CATEGORY_COLUMNS: AdminTableColumn[] = [
  { key: 'title', label: 'عنوان', className: 'admin-table__col--title' },
  { key: 'slug', label: 'شناسه' },
  { key: 'parent', label: 'والد' },
  { key: 'actions', label: 'عملیات', className: 'admin-table__col--actions' },
];

const SUPPORT_CATEGORY_COLUMNS: AdminTableColumn[] = [
  { key: 'category', label: 'دسته‌بندی', className: 'admin-table__col--title' },
  { key: 'shortName', label: 'شناسه کوتاه' },
  { key: 'actions', label: 'عملیات', className: 'admin-table__col--actions' },
];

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
    <AdminFormModal
      title={category ? 'ویرایش دسته اصلی' : 'افزودن دسته اصلی'}
      onClose={onClose}
      formId="root-category-form"
      pending={pending}
      wide
    >
      <form id="root-category-form" className="admin-form" onSubmit={onSubmit} noValidate>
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

      </form>
    </AdminFormModal>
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
    <AdminFormModal
      title={category ? 'ویرایش زیردسته' : 'افزودن زیردسته'}
      onClose={onClose}
      formId="child-category-form"
      pending={pending}
      wide
    >
      <form id="child-category-form" className="admin-form" onSubmit={onSubmit} noValidate>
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

      </form>
    </AdminFormModal>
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
    <AdminFormModal
      title={category ? 'ویرایش دسته‌بندی مقاله' : 'افزودن دسته‌بندی مقاله'}
      onClose={onClose}
      formId="support-category-form"
      pending={pending}
    >
      <form id="support-category-form" className="admin-form" onSubmit={onSubmit} noValidate>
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

      </form>
    </AdminFormModal>
  );
}

export function AdminCategories() {
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    isFetching: categoriesFetching,
    refetch: refetchCategories,
  } = useCategories();
  const {
    data: supportCategories,
    isLoading: supportLoading,
    isError: supportError,
    isFetching: supportFetching,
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
  const supportItems = supportCategories ?? [];
  const parentOptions = flat
    .filter((item) => item.depth < 2)
    .map((item) => ({
      id: item.category._id,
      label: `${'— '.repeat(item.depth)}${item.category.title}`,
    }));

  const deletingCategoryId = mutations.deleteRoot.isPending
    ? mutations.deleteRoot.variables
    : mutations.deleteChild.isPending
      ? mutations.deleteChild.variables
      : null;
  const deletingSupportId = supportMutations.remove.isPending
    ? supportMutations.remove.variables
    : null;
  const categoryDeletePending =
    mutations.deleteRoot.isPending || mutations.deleteChild.isPending;
  const supportDeletePending = supportMutations.remove.isPending;

  const removeCategory = async (item: FlatCategory) => {
    if (categoryDeletePending) return;
    const location = item.parentTitle ? ` در «${item.parentTitle}»` : ' (دسته اصلی)';
    const confirmed = await dialog.confirm({
      title: `آیا از حذف دسته‌بندی «${item.category.title}»${location} اطمینان دارید؟`,
      message: 'این دسته‌بندی برای همیشه حذف می‌شود.',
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
    if (supportDeletePending) return;
    const confirmed = await dialog.confirm({
      title: `آیا از حذف دسته‌بندی مقاله «${category.name}» اطمینان دارید؟`,
      message: 'این دسته‌بندی مقاله برای همیشه حذف می‌شود.',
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

      <AdminTable
        caption="دسته‌بندی‌های آگهی"
        columns={CATEGORY_COLUMNS}
        minWidth={720}
        busy={categoriesFetching}
      >
        {categoriesLoading ? (
          <TableState colSpan={CATEGORY_COLUMNS.length} kind="loading" rows={5} />
        ) : categoriesError ? (
          <TableState
            colSpan={CATEGORY_COLUMNS.length}
            kind="error"
            message="دریافت دسته‌بندی‌ها انجام نشد."
            onRetry={() => void refetchCategories()}
          />
        ) : flat.length ? (
          flat.map((item) => {
            const parentLabel = item.parentTitle ? ` در ${item.parentTitle}` : '';
            return (
              <tr key={item.category._id}>
                <td>
                  <span
                    className="admin-tree-label"
                    style={{ marginInlineStart: `${item.depth * 18}px` }}
                  >
                    {item.category.title}
                  </span>
                </td>
                <td>
                  <LtrText>{item.category.slug}</LtrText>
                </td>
                <td>{item.parentTitle || '—'}</td>
                <td>
                  <RowActions label={`عملیات ${item.category.title}${parentLabel}`}>
                    {item.depth < 2 ? (
                      <AdminActionButton
                        aria-label={`افزودن زیردسته برای ${item.category.title}`}
                        onClick={() => setChildForm({ defaultParentId: item.category._id })}
                      >
                        افزودن زیردسته
                      </AdminActionButton>
                    ) : null}
                    <AdminActionButton
                      aria-label={`ویرایش ${item.category.title}${parentLabel}`}
                      onClick={() =>
                        item.depth === 0
                          ? setRootForm({ category: item.category })
                          : setChildForm({ category: item.category })
                      }
                    >
                      ویرایش
                    </AdminActionButton>
                    <AdminActionButton
                      danger
                      aria-label={`حذف ${item.category.title}${parentLabel}`}
                      onClick={() => void removeCategory(item)}
                      pending={deletingCategoryId === item.category._id}
                      disabled={categoryDeletePending}
                    >
                      حذف
                    </AdminActionButton>
                  </RowActions>
                </td>
              </tr>
            );
          })
        ) : (
          <TableState
            colSpan={CATEGORY_COLUMNS.length}
            kind="empty"
            message="دسته‌بندی‌ای ثبت نشده است."
          />
        )}
      </AdminTable>

      <div className="admin-page-head admin-page-head--section">
        <h2 className="admin-page-title">دسته‌بندی‌های مقالات</h2>
        <button type="button" className="btn btn--primary" onClick={() => setSupportForm({})}>
          افزودن دسته‌بندی جدید
        </button>
      </div>

      <AdminTable
        caption="دسته‌بندی‌های مقالات"
        columns={SUPPORT_CATEGORY_COLUMNS}
        minWidth={620}
        busy={supportFetching}
      >
        {supportLoading ? (
          <TableState colSpan={SUPPORT_CATEGORY_COLUMNS.length} kind="loading" rows={3} />
        ) : supportError ? (
          <TableState
            colSpan={SUPPORT_CATEGORY_COLUMNS.length}
            kind="error"
            message="دریافت دسته‌بندی‌های مقالات انجام نشد."
            onRetry={() => void refetchSupport()}
          />
        ) : supportItems.length ? (
          supportItems.map((category) => (
            <tr key={category._id}>
              <td>
                <EntityCell
                  title={category.name}
                  titleTitle={category.name}
                  image={{ src: category.pic.path, alt: '' }}
                />
              </td>
              <td>
                <LtrText>{category.shortName}</LtrText>
              </td>
              <td>
                <RowActions label={`عملیات ${category.name}`}>
                  <AdminActionButton
                    aria-label={`ویرایش ${category.name}`}
                    onClick={() => setSupportForm({ category })}
                  >
                    ویرایش
                  </AdminActionButton>
                  <AdminActionButton
                    danger
                    aria-label={`حذف ${category.name}`}
                    onClick={() => void removeSupportCategory(category)}
                    pending={deletingSupportId === category._id}
                    disabled={supportDeletePending}
                  >
                    حذف
                  </AdminActionButton>
                </RowActions>
              </td>
            </tr>
          ))
        ) : (
          <TableState
            colSpan={SUPPORT_CATEGORY_COLUMNS.length}
            kind="empty"
            message="دسته‌بندی مقاله‌ای ثبت نشده است."
          />
        )}
      </AdminTable>

      {rootForm ? (
        <RootCategoryForm
          key={rootForm.category?._id ?? 'new-root'}
          category={rootForm.category}
          onClose={() => setRootForm(null)}
          onSaved={() => setRootForm(null)}
        />
      ) : null}

      {childForm ? (
        <ChildCategoryForm
          key={childForm.category?._id ?? `new-child-${childForm.defaultParentId ?? ''}`}
          category={childForm.category}
          defaultParentId={childForm.defaultParentId}
          parentOptions={parentOptions}
          onClose={() => setChildForm(null)}
          onSaved={() => setChildForm(null)}
        />
      ) : null}

      {supportForm ? (
        <SupportCategoryForm
          key={supportForm.category?._id ?? 'new-support'}
          category={supportForm.category}
          onClose={() => setSupportForm(null)}
          onSaved={() => setSupportForm(null)}
        />
      ) : null}
    </div>
  );
}

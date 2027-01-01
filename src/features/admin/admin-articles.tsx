'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import { Pagination } from '@/components/ui/pagination';
import { Spinner } from '@/components/ui/states';
import {
  AdminActionButton,
  EntityCell,
  LtrText,
  RowActions,
} from '@/features/admin/admin-cells';
import { AdminTable, TableState, type AdminTableColumn } from '@/features/admin/admin-table';
import {
  useAdminUsers,
  useCreateArticle,
  useDeleteArticle,
  useUpdateArticle,
} from '@/features/admin/api';
import { AdminFormModal } from '@/features/admin/admin-modal';
import { articleSchema, type ArticleValues } from '@/features/admin/schemas';
import { useSupportArticles, useSupportCategories } from '@/features/support/api';
import type { Article } from '@/types/api';

const ARTICLE_COLUMNS: AdminTableColumn[] = [
  { key: 'title', label: 'عنوان مقاله', className: 'admin-table__col--title' },
  { key: 'author', label: 'نویسنده' },
  { key: 'actions', label: 'عملیات', className: 'admin-table__col--actions' },
];

function ArticleForm({
  article,
  onDone,
  onCancel,
  inModal = false,
}: {
  article?: Article;
  onDone: () => void;
  onCancel?: () => void;
  inModal?: boolean;
}) {
  const formId = article ? `article-edit-form-${article._id}` : 'article-create-form';
  const dialog = useDialog();
  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle();
  const { data: categories } = useSupportCategories();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ArticleValues>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: article?.title ?? '',
      body: article?.body ?? '',
      shortName: article?.shortName ?? '',
      categories: article?.categories ?? [],
    },
  });

  const pending = createArticle.isPending || updateArticle.isPending;

  const onSubmit = handleSubmit(async (values) => {
    const input = {
      title: values.title,
      body: values.body,
      shortName: values.shortName,
      categories: values.categories ?? [],
    };
    try {
      if (article) {
        await updateArticle.mutateAsync({ id: article._id, input });
        await dialog.alert({ title: 'مقاله با موفقیت ویرایش شد.', tone: 'success' });
        onDone();
      } else {
        await createArticle.mutateAsync({ ...input, published: true });
        reset();
        await dialog.alert({ title: 'مقاله با موفقیت اضافه شد.', tone: 'success' });
        onDone();
      }
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'ذخیره مقاله انجام نشد.',
        tone: 'error',
      });
    }
  });

  const form = (
    <form id={formId} className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="register-group">
        <label className="register-label" htmlFor={`article-title-${article?._id ?? 'new'}`}>
          تیتر مقاله
        </label>
        <input
          id={`article-title-${article?._id ?? 'new'}`}
          className="register-control"
          type="text"
          maxLength={160}
          placeholder="تیتر مقاله را وارد کنید"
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
        <label className="register-label" htmlFor={`article-shortname-${article?._id ?? 'new'}`}>
          شناسه کوتاه
        </label>
        <input
          id={`article-shortname-${article?._id ?? 'new'}`}
          className="register-control"
          type="text"
          maxLength={80}
          placeholder="مثلا payment-status"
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

      <fieldset className="admin-fieldset">
        <legend>دسته‌بندی‌های مقاله</legend>
        {categories?.length ? (
          <div className="admin-checkbox-grid">
            {categories.map((category) => (
              <label key={category._id} className="register-checkbox">
                <input type="checkbox" value={category._id} {...register('categories')} />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="admin-form__note">هنوز دسته‌بندی مقاله‌ای ثبت نشده است؛ مقاله بدون دسته‌بندی ذخیره می‌شود.</p>
        )}
        {errors.categories?.message ? (
          <span className="form-error" role="alert">
            {errors.categories.message}
          </span>
        ) : null}
      </fieldset>

      <div className="register-group">
        <label className="register-label" htmlFor={`article-body-${article?._id ?? 'new'}`}>
          متن مقاله
        </label>
        <span className="register-help">
          متن مقاله به صورت متن ساده ذخیره و نمایش داده می‌شود؛ وارد کردن تگ‌های HTML مجاز نیست.
        </span>
        <textarea
          id={`article-body-${article?._id ?? 'new'}`}
          className="register-control register-textarea"
          rows={10}
          maxLength={30_000}
          aria-invalid={Boolean(errors.body)}
          {...register('body')}
        />
        {errors.body?.message ? (
          <span className="form-error" role="alert">
            {errors.body.message}
          </span>
        ) : null}
      </div>

      {!inModal ? (
        <div className="admin-form__actions">
          {onCancel ? (
            <button type="button" className="btn btn--outline" onClick={onCancel} disabled={pending}>
              انصراف
            </button>
          ) : null}
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? <Spinner className="spinner--light" /> : 'تایید'}
          </button>
        </div>
      ) : null}
    </form>
  );

  if (!inModal) return form;

  return (
    <AdminFormModal
      title="ویرایش مقاله"
      onClose={onCancel ?? onDone}
      formId={formId}
      pending={pending}
    >
      {form}
    </AdminFormModal>
  );
}

export function AdminArticles() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [page, setPage] = useState(1);
  const dialog = useDialog();
  const { data, isLoading, isError, refetch, isFetching } = useSupportArticles({ page, limit: 100 });
  const { data: usersData, isLoading: usersLoading } = useAdminUsers(1, 100);
  const deleteArticle = useDeleteArticle();
  const articles = data?.articles ?? [];
  const totalPages = data?.totalPages ?? 0;
  const deletingId = deleteArticle.isPending ? deleteArticle.variables : null;
  const userPhones = new Map((usersData?.users ?? []).map((user) => [user._id, user.phone]));

  const remove = async (article: Article) => {
    if (deleteArticle.isPending) return;
    const confirmed = await dialog.confirm({
      title: `آیا از حذف مقاله «${article.title}» اطمینان دارید؟`,
      message: 'این مقاله برای همیشه حذف می‌شود.',
      confirmLabel: 'بله، حذف کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await deleteArticle.mutateAsync(article._id);
      if (articles.length === 1 && page > 1) setPage(page - 1);
      await dialog.alert({ title: 'مقاله با موفقیت حذف شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'حذف مقاله انجام نشد.',
        tone: 'error',
      });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">پنل مدیریت</span>
          <h1 className="admin-page-title">مقالات</h1>
        </div>
      </div>

      <section className="admin-panel admin-accordion-panel">
        <button
          type="button"
          className="admin-accordion-toggle"
          onClick={() => setCreateOpen((value) => !value)}
          aria-expanded={createOpen}
        >
          اضافه کردن مقاله جدید
        </button>
        {createOpen ? (
          <div className="admin-accordion-body">
            <ArticleForm onDone={() => setCreateOpen(false)} />
          </div>
        ) : null}
      </section>

      <AdminTable
        caption="فهرست مقالات"
        columns={ARTICLE_COLUMNS}
        minWidth={680}
        busy={isFetching}
      >
        {isLoading ? (
          <TableState colSpan={ARTICLE_COLUMNS.length} kind="loading" rows={5} />
        ) : isError ? (
          <TableState
            colSpan={ARTICLE_COLUMNS.length}
            kind="error"
            message="دریافت فهرست مقالات انجام نشد."
            onRetry={() => void refetch()}
          />
        ) : articles.length ? (
          articles.map((article) => {
            const phone = article.author ? userPhones.get(article.author) : undefined;
            return (
              <tr key={article._id}>
                <td>
                  <EntityCell title={article.title} titleTitle={article.title} />
                </td>
                <td>
                  {!article.author ? (
                    '—'
                  ) : usersLoading ? (
                    <span className="admin-cell-muted">در حال بارگذاری…</span>
                  ) : phone ? (
                    <LtrText>{phone}</LtrText>
                  ) : (
                    <span className="admin-author-fallback" title={article.author}>
                      <span className="admin-author-fallback__label">شناسه نویسنده</span>
                      <LtrText className="admin-author-fallback__id" title={article.author}>
                        {article.author}
                      </LtrText>
                    </span>
                  )}
                </td>
                <td>
                  <RowActions label={`عملیات ${article.title}`}>
                    <AdminActionButton
                      aria-label={`ویرایش ${article.title}`}
                      onClick={() => setEditingArticle(article)}
                    >
                      ویرایش
                    </AdminActionButton>
                    <AdminActionButton
                      danger
                      aria-label={`حذف ${article.title}`}
                      onClick={() => void remove(article)}
                      pending={deletingId === article._id}
                      disabled={deleteArticle.isPending}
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
            colSpan={ARTICLE_COLUMNS.length}
            kind="empty"
            message="مقاله‌ای ثبت نشده است."
          />
        )}
      </AdminTable>

      {!isLoading && !isError ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          onChange={setPage}
          className="admin-pagination"
          label="صفحه‌بندی مقالات"
        />
      ) : null}

      {editingArticle ? (
        <ArticleForm
          key={editingArticle._id}
          article={editingArticle}
          inModal
          onDone={() => setEditingArticle(null)}
          onCancel={() => setEditingArticle(null)}
        />
      ) : null}
    </div>
  );
}

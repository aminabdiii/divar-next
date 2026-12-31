'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import { Modal } from '@/components/ui/modal';
import { ErrorState, Skeleton, Spinner } from '@/components/ui/states';
import {
  useAdminUsers,
  useCreateArticle,
  useDeleteArticle,
  useUpdateArticle,
} from '@/features/admin/api';
import { articleSchema, type ArticleValues } from '@/features/admin/schemas';
import { useSupportArticles, useSupportCategories } from '@/features/support/api';
import type { Article } from '@/types/api';

function ArticleForm({
  article,
  onDone,
  onCancel,
}: {
  article?: Article;
  onDone: () => void;
  onCancel?: () => void;
}) {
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

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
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
    </form>
  );
}

export function AdminArticles() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const dialog = useDialog();
  const { data, isLoading, isError, refetch } = useSupportArticles({ page: 1, limit: 100 });
  const { data: usersData } = useAdminUsers(1, 100);
  const deleteArticle = useDeleteArticle();
  const articles = data?.articles ?? [];
  const userPhones = new Map((usersData?.users ?? []).map((user) => [user._id, user.phone]));

  const remove = async (article: Article) => {
    const confirmed = await dialog.confirm({
      title: 'آیا از حذف این مقاله اطمینان دارید؟',
      message: `مقاله «${article.title}» برای همیشه حذف می‌شود.`,
      confirmLabel: 'بله، حذف کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await deleteArticle.mutateAsync(article._id);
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

      {isLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="skeleton--table-row" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت فهرست مقالات انجام نشد." onRetry={() => void refetch()} />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>تیتر</th>
                <th>نویسنده</th>
                <th>ویرایش</th>
                <th>حذف</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article._id}>
                  <td>
                    <span className="admin-table__title">{article.title}</span>
                  </td>
                  <td dir="ltr">{article.author ? (userPhones.get(article.author) ?? '—') : '—'}</td>
                  <td>
                    <button type="button" className="admin-action-btn" onClick={() => setEditingArticle(article)}>
                      ویرایش
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-action-btn admin-action-btn--danger"
                      onClick={() => void remove(article)}
                      disabled={deleteArticle.isPending}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
              {!articles.length ? (
                <tr>
                  <td colSpan={4}>مقاله‌ای ثبت نشده است.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      {editingArticle ? (
        <Modal open onClose={() => setEditingArticle(null)} title="ویرایش مقاله" panelClassName="admin-modal-panel">
          <ArticleForm
            key={editingArticle._id}
            article={editingArticle}
            onDone={() => setEditingArticle(null)}
            onCancel={() => setEditingArticle(null)}
          />
        </Modal>
      ) : null}
    </div>
  );
}

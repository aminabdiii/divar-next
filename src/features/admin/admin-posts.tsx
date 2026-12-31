'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import { Modal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { ErrorState, Skeleton, Spinner } from '@/components/ui/states';
import {
  adminPostSchema,
  type AdminPostValues,
} from '@/features/admin/schemas';
import { useAuthStore } from '@/features/auth/store';
import { getPost, useAllPosts, useDeletePost, useUpdatePost, useUpdatePostStatus } from '@/features/posts/api';
import { formatPrice, postStatusMeta } from '@/lib/utils/format';
import type { PostStatus, PostSummary } from '@/types/api';

const STATUS_OPTIONS: Array<{ value: '' | PostStatus; label: string }> = [
  { value: '', label: 'همه وضعیت‌ها' },
  { value: 'pending', label: 'در صف انتشار' },
  { value: 'published', label: 'منتشر شده' },
  { value: 'rejected', label: 'رد شده' },
];

function AdminPostEditModal({
  post,
  onClose,
  onSaved,
}: {
  post: PostSummary;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useDialog();
  const updatePost = useUpdatePost();
  const updateStatus = useUpdatePostStatus();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminPostValues>({
    resolver: zodResolver(adminPostSchema),
    defaultValues: {
      title: post.title,
      description: post.description,
      price: String(post.price),
      status: post.status,
    },
  });

  const pending = updatePost.isPending || updateStatus.isPending;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updatePost.mutateAsync({
        id: post._id,
        title: values.title,
        description: values.description,
        price: Number(values.price),
      });
      await updateStatus.mutateAsync({ id: post._id, status: values.status });
      await dialog.alert({ title: 'تغییرات آگهی با موفقیت اعمال شد.', tone: 'success' });
      onSaved();
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'ویرایش آگهی انجام نشد.',
        tone: 'error',
      });
    }
  });

  return (
    <Modal open onClose={onClose} title="ویرایش آگهی" panelClassName="admin-modal-panel">
      <form className="admin-form" onSubmit={onSubmit} noValidate>
        <div className="register-group">
          <label className="register-label" htmlFor="admin-post-title">
            عنوان آگهی
          </label>
          <input
            id="admin-post-title"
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
          <label className="register-label" htmlFor="admin-post-price">
            قیمت (تومان)
          </label>
          <input
            id="admin-post-price"
            className="register-control"
            type="number"
            min={0}
            step={1}
            aria-invalid={Boolean(errors.price)}
            {...register('price')}
          />
          {errors.price?.message ? (
            <span className="form-error" role="alert">
              {errors.price.message}
            </span>
          ) : null}
        </div>

        <div className="register-group">
          <label className="register-label" htmlFor="admin-post-status">
            وضعیت
          </label>
          <select id="admin-post-status" className="register-control" {...register('status')}>
            <option value="pending">در صف انتشار</option>
            <option value="published">منتشر شده</option>
            <option value="rejected">رد شده</option>
          </select>
        </div>

        <div className="register-group">
          <label className="register-label" htmlFor="admin-post-description">
            توضیحات آگهی
          </label>
          <textarea
            id="admin-post-description"
            className="register-control register-textarea"
            rows={6}
            maxLength={8000}
            aria-invalid={Boolean(errors.description)}
            {...register('description')}
          />
          {errors.description?.message ? (
            <span className="form-error" role="alert">
              {errors.description.message}
            </span>
          ) : null}
        </div>

        <p className="admin-form__note">قیمت فعلی: {formatPrice(post.price)}</p>

        <div className="admin-form__actions">
          <button type="button" className="btn btn--outline" onClick={onClose} disabled={pending}>
            انصراف
          </button>
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? <Spinner className="spinner--light" /> : 'ذخیره تغییرات'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminPosts() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'' | PostStatus>('');
  const [editingPost, setEditingPost] = useState<PostSummary | null>(null);
  const token = useAuthStore((state) => state.token);
  const dialog = useDialog();
  const deletePost = useDeletePost();
  const { data, isLoading, isError, refetch, isFetching } = useAllPosts({
    page,
    limit: 10,
    status: statusFilter || undefined,
  });
  const posts = data?.posts ?? [];

  const details = useQueries({
    queries: posts.map((post) => ({
      queryKey: ['posts', 'detail', post._id, token ?? 'guest'],
      queryFn: async () => (await getPost(post._id, token)).post,
      enabled: Boolean(token),
    })),
  });

  const remove = async (post: PostSummary) => {
    const confirmed = await dialog.confirm({
      title: 'آیا از حذف این آگهی اطمینان دارید؟',
      message: `آگهی «${post.title}» و عکس‌های آن برای همیشه حذف می‌شوند.`,
      confirmLabel: 'بله، حذف کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await deletePost.mutateAsync(post._id);
      if (posts.length === 1 && page > 1) setPage(page - 1);
      await dialog.alert({ title: 'آگهی با موفقیت حذف شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'حذف آگهی انجام نشد.',
        tone: 'error',
      });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <h1 className="admin-page-title">آگهی ها</h1>
        <div className="admin-filter">
          <label htmlFor="admin-post-status-filter">وضعیت:</label>
          <select
            id="admin-post-status-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as '' | PostStatus);
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="skeleton--table-row" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت فهرست آگهی‌ها انجام نشد." onRetry={() => void refetch()} />
      ) : (
        <div aria-busy={isFetching}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>تیتر</th>
                  <th>کاربر</th>
                  <th>دسته بندی</th>
                  <th>وضعیت</th>
                  <th>ویرایش</th>
                  <th>حذف</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post, index) => {
                  const status = postStatusMeta[post.status] ?? postStatusMeta.pending;
                  const detail = details[index]?.data;
                  return (
                    <tr key={post._id}>
                      <td>
                        <span className="admin-table__title">{post.title}</span>
                      </td>
                      <td dir="ltr">{detail?.creator?.phone ?? '—'}</td>
                      <td>{post.category?.title ?? '—'}</td>
                      <td className={status.className}>{status.label}</td>
                      <td>
                        <button type="button" className="admin-action-btn" onClick={() => setEditingPost(post)}>
                          ویرایش
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-action-btn admin-action-btn--danger"
                          onClick={() => void remove(post)}
                          disabled={deletePost.isPending}
                        >
                          حذف
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!posts.length ? (
                  <tr>
                    <td colSpan={6}>آگهی‌ای با این مشخصات پیدا نشد.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 0}
            onChange={setPage}
            className="admin-pagination"
            label="صفحه‌بندی آگهی‌ها"
          />
        </div>
      )}

      {editingPost ? (
        <AdminPostEditModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSaved={() => setEditingPost(null)}
        />
      ) : null}
    </div>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useDialog } from '@/components/ui/alert-dialog';
import { Pagination } from '@/components/ui/pagination';
import {
  AdminActionButton,
  EntityCell,
  LtrText,
  RowActions,
  StatusBadge,
} from '@/features/admin/admin-cells';
import { AdminFormModal } from '@/features/admin/admin-modal';
import {
  AdminTable,
  AdminToolbar,
  TableState,
  type AdminTableColumn,
} from '@/features/admin/admin-table';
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

const POST_COLUMNS: AdminTableColumn[] = [
  { key: 'title', label: 'عنوان', className: 'admin-table__col--title' },
  { key: 'user', label: 'کاربر' },
  { key: 'category', label: 'دسته‌بندی' },
  { key: 'status', label: 'وضعیت' },
  { key: 'actions', label: 'عملیات', className: 'admin-table__col--actions' },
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
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const updatePost = useUpdatePost();
  const updateStatus = useUpdatePostStatus();
  const [saving, setSaving] = useState(false);
  const [savedDetails, setSavedDetails] = useState<{
    title: string;
    description: string;
    price: number;
  } | null>(null);
  const [actualStatus, setActualStatus] = useState<PostStatus>(post.status);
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

  const pending = saving || updatePost.isPending || updateStatus.isPending;

  const onSubmit = handleSubmit(async (values) => {
    if (pending) return;
    setSaving(true);
    try {
      const nextDetails = {
        title: values.title,
        description: values.description,
        price: Number(values.price),
      };
      const baseDetails = savedDetails ?? {
        title: post.title,
        description: post.description,
        price: post.price,
      };
      const detailsChanged =
        nextDetails.title !== baseDetails.title ||
        nextDetails.description !== baseDetails.description ||
        nextDetails.price !== baseDetails.price;
      const statusChanged = values.status !== actualStatus;

      if (!detailsChanged && !statusChanged) {
        await dialog.alert({ title: 'تغییری برای ذخیره وجود ندارد.', tone: 'info' });
        return;
      }

      let detailsSavedNow = false;
      if (detailsChanged) {
        try {
          await updatePost.mutateAsync({ id: post._id, ...nextDetails });
          setSavedDetails(nextDetails);
          detailsSavedNow = true;
        } catch (error) {
          await dialog.alert({
            title: error instanceof Error ? error.message : 'ذخیره اطلاعات آگهی انجام نشد.',
            tone: 'error',
          });
          return;
        }
      }

      if (statusChanged) {
        try {
          await updateStatus.mutateAsync({ id: post._id, status: values.status });
          setActualStatus(values.status);
        } catch (error) {
          let currentStatus = actualStatus;
          try {
            if (token) {
              const fresh = await getPost(post._id, token);
              currentStatus = fresh.post.status;
              setActualStatus(currentStatus);
            }
          } catch {
            // Keep the last known status when the re-read also fails.
          }
          void queryClient.invalidateQueries({ queryKey: ['posts'] });
          void queryClient.invalidateQueries({ queryKey: ['admin'] });
          const currentLabel = postStatusMeta[currentStatus]?.label ?? currentStatus;

          if (currentStatus === values.status) {
            await dialog.alert({ title: 'تغییرات آگهی با موفقیت اعمال شد.', tone: 'success' });
            onSaved();
            return;
          }

          const detailsPersisted = detailsSavedNow || Boolean(savedDetails);
          if (detailsPersisted) {
            await dialog.alert({
              title: 'اطلاعات آگهی ذخیره شد، اما تغییر وضعیت انجام نشد.',
              message: `وضعیت فعلی آگهی در سرور «${currentLabel}» است. تلاش مجدد فقط تغییر وضعیت را ارسال می‌کند.`,
              tone: 'warning',
            });
          } else {
            await dialog.alert({
              title: error instanceof Error ? error.message : 'تغییر وضعیت آگهی انجام نشد.',
              message: `وضعیت فعلی آگهی در سرور «${currentLabel}» است.`,
              tone: 'error',
            });
          }
          return;
        }
      }

      await dialog.alert({ title: 'تغییرات آگهی با موفقیت اعمال شد.', tone: 'success' });
      onSaved();
    } finally {
      setSaving(false);
    }
  });

  return (
    <AdminFormModal
      title="ویرایش آگهی"
      onClose={onClose}
      formId="admin-post-form"
      pending={pending}
      submitLabel="ذخیره تغییرات"
    >
      <form id="admin-post-form" className="admin-form" onSubmit={onSubmit} noValidate>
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
          <p className="admin-form__note" role="status">
            وضعیت فعلی در سرور: {postStatusMeta[actualStatus]?.label ?? actualStatus}
          </p>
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
      </form>
    </AdminFormModal>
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

  const totalPages = data?.pagination.totalPages ?? 0;
  const deletingId = deletePost.isPending ? deletePost.variables : null;

  const remove = async (post: PostSummary) => {
    if (deletePost.isPending) return;
    const confirmed = await dialog.confirm({
      title: `آیا از حذف آگهی «${post.title}» اطمینان دارید؟`,
      message: 'این آگهی و عکس‌های آن برای همیشه حذف می‌شوند.',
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
        <h1 className="admin-page-title">آگهی‌ها</h1>
        <AdminToolbar label="فیلتر آگهی‌ها">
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
        </AdminToolbar>
      </div>

      <AdminTable
        caption="فهرست آگهی‌ها"
        columns={POST_COLUMNS}
        minWidth={760}
        busy={isFetching}
      >
        {isLoading ? (
          <TableState colSpan={POST_COLUMNS.length} kind="loading" rows={6} />
        ) : isError ? (
          <TableState
            colSpan={POST_COLUMNS.length}
            kind="error"
            message="دریافت فهرست آگهی‌ها انجام نشد."
            onRetry={() => void refetch()}
          />
        ) : posts.length ? (
          posts.map((post, index) => {
            const detailQuery = details[index];
            const creator = detailQuery?.data?.creator;
            return (
              <tr key={post._id}>
                <td>
                  <EntityCell
                    title={post.title}
                    href={`/listings/${post._id}`}
                    titleTitle={post.title}
                    clampTitle
                    image={{ src: post.pics?.[0]?.path, alt: '' }}
                  />
                </td>
                <td>
                  {detailQuery?.isLoading ? (
                    <span className="admin-cell-muted">در حال بارگذاری…</span>
                  ) : detailQuery?.isError ? (
                    <span className="admin-cell-error">
                      <span>دریافت کاربر ناموفق بود</span>
                      <button
                        type="button"
                        className="admin-link-btn"
                        onClick={() => void detailQuery.refetch()}
                        aria-label={`تلاش مجدد دریافت کاربر برای ${post.title}`}
                      >
                        تلاش مجدد
                      </button>
                    </span>
                  ) : creator?.phone ? (
                    <LtrText>{creator.phone}</LtrText>
                  ) : creator?._id ? (
                    <span className="admin-author-fallback">
                      <span className="admin-author-fallback__label">شناسه</span>
                      <LtrText
                        className="admin-author-fallback__id"
                        title={creator._id}
                      >
                        {creator._id}
                      </LtrText>
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td>{post.category?.title || '—'}</td>
                <td>
                  <StatusBadge status={post.status} />
                </td>
                <td>
                  <RowActions label={`عملیات ${post.title}`}>
                    <AdminActionButton
                      aria-label={`ویرایش ${post.title}`}
                      onClick={() => setEditingPost(post)}
                    >
                      ویرایش
                    </AdminActionButton>
                    <AdminActionButton
                      danger
                      aria-label={`حذف ${post.title}`}
                      onClick={() => void remove(post)}
                      pending={deletingId === post._id}
                      disabled={deletePost.isPending}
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
            colSpan={POST_COLUMNS.length}
            kind={statusFilter ? 'filtered' : 'empty'}
            message={
              statusFilter
                ? 'آگهی‌ای با این وضعیت پیدا نشد.'
                : 'هنوز آگهی‌ای ثبت نشده است.'
            }
            action={
              statusFilter ? (
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={() => {
                    setStatusFilter('');
                    setPage(1);
                  }}
                >
                  پاک کردن فیلتر
                </button>
              ) : undefined
            }
          />
        )}
      </AdminTable>

      {!isLoading && !isError ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          onChange={setPage}
          className="admin-pagination"
          label="صفحه‌بندی آگهی‌ها"
        />
      ) : null}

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

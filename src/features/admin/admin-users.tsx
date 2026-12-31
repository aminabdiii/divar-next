'use client';

import { useState } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { Pagination } from '@/components/ui/pagination';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { useAdminUsers, useBanUser, useChangeUserRole } from '@/features/admin/api';
import { useAuthStore } from '@/features/auth/store';
import { formatDate } from '@/lib/utils/format';
import type { User } from '@/types/api';

export function AdminUsers() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } = useAdminUsers(page, 10);
  const changeRole = useChangeUserRole();
  const banUser = useBanUser();
  const currentUser = useAuthStore((state) => state.user);
  const dialog = useDialog();
  const users = data?.users ?? [];

  const toggleRole = async (user: User) => {
    const nextRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const nextLabel = nextRole === 'ADMIN' ? 'ادمین' : 'کاربر';
    const confirmed = await dialog.confirm({
      title: `نقش کاربر ${user.phone} به «${nextLabel}» تغییر کند؟`,
      confirmLabel: 'بله',
      cancelLabel: 'خیر',
      tone: 'warning',
    });
    if (!confirmed) return;
    try {
      await changeRole.mutateAsync({ id: user._id, role: nextRole });
      await dialog.alert({ title: 'نقش کاربر با موفقیت تغییر کرد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'تغییر نقش کاربر انجام نشد.',
        tone: 'error',
      });
    }
  };

  const ban = async (user: User) => {
    const confirmed = await dialog.confirm({
      title: `آیا از بن کاربر ${user.phone} اطمینان دارید؟`,
      message: 'با بن کردن کاربر، حساب و آگهی‌های او حذف می‌شوند و ورود مجدد با این شماره ممکن نیست.',
      confirmLabel: 'بله، بن کن',
      cancelLabel: 'خیر',
      tone: 'warning',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await banUser.mutateAsync(user._id);
      if (users.length === 1 && page > 1) setPage(page - 1);
      await dialog.alert({ title: 'کاربر با موفقیت بن شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'بن کردن کاربر انجام نشد.',
        tone: 'error',
      });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">پنل مدیریت</span>
          <h1 className="admin-page-title">کاربران</h1>
        </div>
      </div>
      {isLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="skeleton--table-row" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت فهرست کاربران انجام نشد." onRetry={() => void refetch()} />
      ) : (
        <div aria-busy={isFetching}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>کاربر</th>
                  <th>هویت</th>
                  <th>نقش</th>
                  <th>تاریخ عضویت</th>
                  <th>تغییر نقش</th>
                  <th>بن</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = user._id === currentUser?._id;
                  return (
                    <tr key={user._id}>
                      <td dir="ltr">{user.phone}</td>
                      <td className={user.verified ? 'admin-text-success' : 'admin-text-danger'}>
                        {user.verified ? 'تایید شده' : 'تایید نشده'}
                      </td>
                      <td>{user.role === 'ADMIN' ? 'ادمین' : 'کاربر'}</td>
                      <td>{user.createdAt ? formatDate(user.createdAt) : '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-action-btn"
                          onClick={() => void toggleRole(user)}
                          disabled={isSelf || changeRole.isPending}
                          title={isSelf ? 'امکان تغییر نقش حساب خودتان وجود ندارد.' : undefined}
                        >
                          {user.role === 'ADMIN' ? 'کاربر شود' : 'ادمین شود'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-action-btn admin-action-btn--danger"
                          onClick={() => void ban(user)}
                          disabled={isSelf || banUser.isPending}
                          title={isSelf ? 'امکان بن کردن حساب خودتان وجود ندارد.' : undefined}
                        >
                          بن
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!users.length ? (
                  <tr>
                    <td colSpan={6}>کاربری ثبت نشده است.</td>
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
            label="صفحه‌بندی کاربران"
          />
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { Pagination } from '@/components/ui/pagination';
import {
  AdminActionButton,
  EntityCell,
  IdentityBadge,
  LtrText,
  RoleBadge,
  RowActions,
} from '@/features/admin/admin-cells';
import { AdminTable, TableState, type AdminTableColumn } from '@/features/admin/admin-table';
import { useAdminUsers, useBanUser, useChangeUserRole } from '@/features/admin/api';
import { useAuthStore } from '@/features/auth/store';
import { formatDate } from '@/lib/utils/format';
import type { User } from '@/types/api';

const USER_COLUMNS: AdminTableColumn[] = [
  { key: 'user', label: 'کاربر', className: 'admin-table__col--title' },
  { key: 'identity', label: 'هویت' },
  { key: 'role', label: 'نقش' },
  { key: 'joined', label: 'تاریخ عضویت' },
  { key: 'actions', label: 'عملیات', className: 'admin-table__col--actions' },
];

export function AdminUsers() {
  const [page, setPage] = useState(1);
  const [actingId, setActingId] = useState<string | null>(null);
  const { data, isLoading, isError, refetch, isFetching } = useAdminUsers(page, 10);
  const changeRole = useChangeUserRole();
  const banUser = useBanUser();
  const currentUser = useAuthStore((state) => state.user);
  const dialog = useDialog();
  const users = data?.users ?? [];
  const totalPages = data?.pagination.totalPages ?? 0;
  const actionPending = Boolean(actingId) || changeRole.isPending || banUser.isPending;

  const toggleRole = async (user: User) => {
    if (actionPending) return;
    const nextRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const nextLabel = nextRole === 'ADMIN' ? 'ادمین' : 'کاربر';
    setActingId(user._id);
    try {
      const confirmed = await dialog.confirm({
        title: `نقش کاربر ${user.phone} به «${nextLabel}» تغییر کند؟`,
        confirmLabel: 'بله',
        cancelLabel: 'خیر',
        tone: 'warning',
      });
      if (!confirmed) return;
      await changeRole.mutateAsync({ id: user._id, role: nextRole });
      await dialog.alert({ title: 'نقش کاربر با موفقیت تغییر کرد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'تغییر نقش کاربر انجام نشد.',
        tone: 'error',
      });
    } finally {
      setActingId(null);
    }
  };

  const ban = async (user: User) => {
    if (actionPending) return;
    setActingId(user._id);
    try {
      const confirmed = await dialog.confirm({
        title: `آیا از مسدودسازی کاربر ${user.phone} اطمینان دارید؟`,
        message: 'با مسدودسازی کاربر، حساب و آگهی‌های او حذف می‌شوند و ورود مجدد با این شماره ممکن نیست.',
        confirmLabel: 'بله، مسدود کن',
        cancelLabel: 'خیر',
        tone: 'warning',
        danger: true,
      });
      if (!confirmed) return;
      await banUser.mutateAsync(user._id);
      if (users.length === 1 && page > 1) setPage(page - 1);
      await dialog.alert({ title: 'کاربر با موفقیت مسدود شد.', tone: 'success' });
    } catch (error) {
      await dialog.alert({
        title: error instanceof Error ? error.message : 'مسدودسازی کاربر انجام نشد.',
        tone: 'error',
      });
    } finally {
      setActingId(null);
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

      <AdminTable
        caption="فهرست کاربران"
        columns={USER_COLUMNS}
        minWidth={720}
        busy={isFetching}
      >
        {isLoading ? (
          <TableState colSpan={USER_COLUMNS.length} kind="loading" rows={6} />
        ) : isError ? (
          <TableState
            colSpan={USER_COLUMNS.length}
            kind="error"
            message="دریافت فهرست کاربران انجام نشد."
            onRetry={() => void refetch()}
          />
        ) : users.length ? (
          users.map((user) => {
            const isSelf = user._id === currentUser?._id;
            const rolePending = changeRole.isPending && changeRole.variables?.id === user._id;
            const banPending = banUser.isPending && banUser.variables === user._id;
            const nextLabel = user.role === 'ADMIN' ? 'کاربر' : 'ادمین';
            return (
              <tr key={user._id}>
                <td>
                  <EntityCell title={<LtrText>{user.phone}</LtrText>} titleTitle={user.phone} />
                </td>
                <td>
                  <IdentityBadge verified={user.verified} />
                </td>
                <td>
                  <RoleBadge role={user.role} />
                </td>
                <td>{user.createdAt ? formatDate(user.createdAt) || '—' : '—'}</td>
                <td>
                  <RowActions label={`عملیات ${user.phone}`}>
                    <AdminActionButton
                      aria-label={`تغییر نقش ${user.phone} به ${nextLabel}`}
                      onClick={() => void toggleRole(user)}
                      disabled={isSelf || actionPending}
                      pending={rolePending}
                      title={isSelf ? 'امکان تغییر نقش حساب خودتان وجود ندارد.' : undefined}
                    >
                      {user.role === 'ADMIN' ? 'کاربر شود' : 'ادمین شود'}
                    </AdminActionButton>
                    <AdminActionButton
                      danger
                      aria-label={`مسدودسازی ${user.phone}`}
                      onClick={() => void ban(user)}
                      disabled={isSelf || actionPending}
                      pending={banPending}
                      title={isSelf ? 'امکان مسدودسازی حساب خودتان وجود ندارد.' : undefined}
                    >
                      مسدودسازی
                    </AdminActionButton>
                  </RowActions>
                </td>
              </tr>
            );
          })
        ) : (
          <TableState
            colSpan={USER_COLUMNS.length}
            kind="empty"
            message="کاربری ثبت نشده است."
          />
        )}
      </AdminTable>

      {!isLoading && !isError ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          onChange={setPage}
          className="admin-pagination"
          label="صفحه‌بندی کاربران"
        />
      ) : null}
    </div>
  );
}

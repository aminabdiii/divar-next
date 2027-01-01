'use client';

import { useQueries } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock3,
  FileText,
  Newspaper,
  Users,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';

import { ErrorState, Skeleton } from '@/components/ui/states';
import {
  EntityCell,
  IdentityBadge,
  LtrText,
  RoleBadge,
  StatusBadge,
} from '@/features/admin/admin-cells';
import { useAdminDashboard, useAdminUsers } from '@/features/admin/api';
import { AdminTable, TableState, type AdminTableColumn } from '@/features/admin/admin-table';
import { useAuthStore } from '@/features/auth/store';
import { getPost, useAllPosts } from '@/features/posts/api';
import { formatNumber, postStatusMeta } from '@/lib/utils/format';
import type { PostStatus } from '@/types/api';

const LATEST_USER_COLUMNS: AdminTableColumn[] = [
  { key: 'phone', label: 'شماره' },
  { key: 'identity', label: 'هویت' },
  { key: 'role', label: 'نقش' },
];

const LATEST_POST_COLUMNS: AdminTableColumn[] = [
  { key: 'title', label: 'عنوان', className: 'admin-table__col--title' },
  { key: 'user', label: 'کاربر' },
  { key: 'category', label: 'دسته‌بندی' },
  { key: 'status', label: 'وضعیت' },
];

function DashboardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="admin-stat-grid">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="skeleton--admin-box" />
        ))}
      </div>
      <div className="admin-statistics">
        <Skeleton className="skeleton--admin-panel" />
        <Skeleton className="skeleton--admin-panel" />
      </div>
    </div>
  );
}

const STATUS_ITEMS: Array<{ key: PostStatus; icon: LucideIcon }> = [
  { key: 'published', icon: CheckCircle2 },
  { key: 'pending', icon: Clock3 },
  { key: 'rejected', icon: XCircle },
];

export function AdminDashboard() {
  const dashboard = useAdminDashboard();
  const users = useAdminUsers(1, 5);
  const posts = useAllPosts({ page: 1, limit: 5 });
  const token = useAuthStore((state) => state.token);
  const postItems = posts.data?.posts ?? [];

  const postDetails = useQueries({
    queries: postItems.map((post) => ({
      queryKey: ['posts', 'detail', post._id, token ?? 'guest'],
      queryFn: async () => (await getPost(post._id, token)).post,
      enabled: Boolean(token),
    })),
  });

  if (dashboard.isLoading) return <DashboardSkeleton />;
  if (dashboard.isError || !dashboard.data) {
    return <ErrorState message="دریافت آمار داشبورد انجام نشد." onRetry={() => void dashboard.refetch()} />;
  }

  const stats = dashboard.data;
  const boxes: Array<{ label: string; value: number; icon: LucideIcon; tone: 'brand' | 'forest' | 'gold' }> = [
    { label: 'مجموع مقالات', value: stats.articles, icon: Newspaper, tone: 'gold' },
    { label: 'مجموع آگهی‌ها', value: stats.posts, icon: FileText, tone: 'brand' },
    { label: 'مجموع کاربران', value: stats.users, icon: Users, tone: 'forest' },
  ];

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">پنل مدیریت</span>
          <h1 className="admin-page-title">داشبورد</h1>
        </div>
      </div>

      <section className="admin-stat-grid" aria-label="آمار کلی">
        {boxes.map((box) => {
          const Icon = box.icon;
          return (
            <div key={box.label} className={`admin-stat-box admin-stat-box--${box.tone}`}>
              <div className="admin-stat-box__top">
                <p>{box.label}</p>
                <span className="admin-stat-box__icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>
              <span className="admin-stat-box__value">{formatNumber(box.value)}</span>
            </div>
          );
        })}
      </section>

      <section className="admin-status-strip" aria-label="وضعیت آگهی‌ها">
        <div className="admin-status-strip__head">
          <div>
            <span className="eyebrow">وضعیت آگهی‌ها</span>
            <h2>وضعیت انتشار در یک نگاه</h2>
          </div>
          <Link href="/admin/posts">مدیریت آگهی‌ها</Link>
        </div>
        <div className="admin-status-strip__items">
          {STATUS_ITEMS.map((item) => {
            const Icon = item.icon;
            const meta = postStatusMeta[item.key];
            return (
              <div key={item.key} className={`admin-status-chip admin-status-chip--${item.key}`}>
                <span className="admin-status-chip__icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <strong>{formatNumber(stats.byStatus[item.key] ?? 0)}</strong>
                  <span>{meta.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="admin-statistics">
        <section className="admin-panel" aria-labelledby="latest-users-title">
          <div className="admin-panel__header">
            <h2 id="latest-users-title">آخرین کاربران</h2>
            <Link href="/admin/users">مشاهده همه</Link>
          </div>
          <AdminTable
            compact
            caption="آخرین کاربران"
            columns={LATEST_USER_COLUMNS}
            minWidth={420}
            busy={users.isFetching}
          >
            {users.isLoading ? (
              <TableState compact colSpan={LATEST_USER_COLUMNS.length} kind="loading" rows={4} />
            ) : users.isError ? (
              <TableState
                colSpan={LATEST_USER_COLUMNS.length}
                kind="error"
                message="دریافت کاربران انجام نشد."
                onRetry={() => void users.refetch()}
              />
            ) : users.data?.users.length ? (
              users.data.users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <LtrText>{user.phone}</LtrText>
                  </td>
                  <td>
                    <IdentityBadge verified={user.verified} />
                  </td>
                  <td>
                    <RoleBadge role={user.role} />
                  </td>
                </tr>
              ))
            ) : (
              <TableState
                compact
                colSpan={LATEST_USER_COLUMNS.length}
                kind="empty"
                message="کاربری ثبت نشده است."
              />
            )}
          </AdminTable>
        </section>

        <section className="admin-panel" aria-labelledby="latest-posts-title">
          <div className="admin-panel__header">
            <h2 id="latest-posts-title">آخرین آگهی‌ها</h2>
            <Link href="/admin/posts">مشاهده همه</Link>
          </div>
          <AdminTable
            compact
            caption="آخرین آگهی‌ها"
            columns={LATEST_POST_COLUMNS}
            minWidth={520}
            busy={posts.isFetching}
          >
            {posts.isLoading ? (
              <TableState compact colSpan={LATEST_POST_COLUMNS.length} kind="loading" rows={4} />
            ) : posts.isError ? (
              <TableState
                colSpan={LATEST_POST_COLUMNS.length}
                kind="error"
                message="دریافت آگهی‌ها انجام نشد."
                onRetry={() => void posts.refetch()}
              />
            ) : postItems.length ? (
              postItems.map((post, index) => {
                const detailQuery = postDetails[index];
                const creator = detailQuery?.data?.creator;
                return (
                  <tr key={post._id}>
                    <td>
                      <EntityCell
                        compact
                        title={post.title}
                        href={`/listings/${post._id}`}
                        titleTitle={post.title}
                        clampTitle
                        image={{ src: post.pics?.[0]?.path, alt: '' }}
                      />
                    </td>
                    <td>
                      {detailQuery?.isLoading ? (
                        <span className="admin-cell-muted">…</span>
                      ) : detailQuery?.isError ? (
                        <span className="admin-cell-error">
                          <span>خطا</span>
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
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{post.category?.title || '—'}</td>
                    <td>
                      <StatusBadge status={post.status} />
                    </td>
                  </tr>
                );
              })
            ) : (
              <TableState
                compact
                colSpan={LATEST_POST_COLUMNS.length}
                kind="empty"
                message="آگهی‌ای ثبت نشده است."
              />
            )}
          </AdminTable>
        </section>
      </div>
    </div>
  );
}

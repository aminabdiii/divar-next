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
import { useAdminDashboard, useAdminUsers } from '@/features/admin/api';
import { useAuthStore } from '@/features/auth/store';
import { getPost, useAllPosts } from '@/features/posts/api';
import { formatNumber, postStatusMeta } from '@/lib/utils/format';
import type { PostStatus } from '@/types/api';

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
          {users.isLoading ? (
            <div className="admin-panel__loading" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="skeleton--table-row" />
              ))}
            </div>
          ) : users.isError ? (
            <ErrorState compact message="دریافت کاربران انجام نشد." onRetry={() => void users.refetch()} />
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>شماره</th>
                    <th>هویت</th>
                    <th>نقش</th>
                  </tr>
                </thead>
                <tbody>
                  {(users.data?.users ?? []).map((user) => (
                    <tr key={user._id}>
                      <td dir="ltr">{user.phone}</td>
                      <td className={user.verified ? 'admin-text-success' : 'admin-text-danger'}>
                        {user.verified ? 'تایید شده' : 'تایید نشده'}
                      </td>
                      <td>{user.role === 'ADMIN' ? 'ادمین' : 'کاربر'}</td>
                    </tr>
                  ))}
                  {!users.data?.users.length ? (
                    <tr>
                      <td colSpan={3}>کاربری ثبت نشده است.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel" aria-labelledby="latest-posts-title">
          <div className="admin-panel__header">
            <h2 id="latest-posts-title">آخرین آگهی‌ها</h2>
            <Link href="/admin/posts">مشاهده همه</Link>
          </div>
          {posts.isLoading ? (
            <div className="admin-panel__loading" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="skeleton--table-row" />
              ))}
            </div>
          ) : posts.isError ? (
            <ErrorState compact message="دریافت آگهی‌ها انجام نشد." onRetry={() => void posts.refetch()} />
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>تیتر</th>
                    <th>کاربر</th>
                    <th>دسته‌بندی</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {postItems.map((post, index) => {
                    const detail = postDetails[index]?.data;
                    const status = postStatusMeta[post.status] ?? postStatusMeta.pending;
                    return (
                      <tr key={post._id}>
                        <td>
                          <Link className="admin-table__title-link" href="/admin/posts">
                            {post.title}
                          </Link>
                        </td>
                        <td dir="ltr">{detail?.creator?.phone ?? '—'}</td>
                        <td>{post.category?.title ?? '—'}</td>
                        <td>
                          <span className={status.className}>{status.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                  {!postItems.length ? (
                    <tr>
                      <td colSpan={4}>آگهی‌ای ثبت نشده است.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

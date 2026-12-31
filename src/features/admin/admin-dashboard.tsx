'use client';

import { useQueries } from '@tanstack/react-query';
import Link from 'next/link';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useAdminDashboard, useAdminUsers } from '@/features/admin/api';
import { useAuthStore } from '@/features/auth/store';
import { getPost, useAllPosts } from '@/features/posts/api';
import { formatNumber, postStatusMeta } from '@/lib/utils/format';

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
  const boxes = [
    { label: 'مجموع مقالات', value: stats.articles, image: '/images/main/articles.png' },
    { label: 'مجموع آگهی ها', value: stats.posts, image: '/images/main/posts.png' },
    { label: 'مجموع کاربران', value: stats.users, image: '/images/main/users.png' },
  ];

  return (
    <div>
      <h1 className="admin-page-title">داشبورد</h1>

      <section className="admin-stat-grid" aria-label="آمار کلی">
        {boxes.map((box) => (
          <div key={box.label} className="admin-stat-box">
            <span>{formatNumber(box.value)}</span>
            <div>
              <p>{box.label}</p>
              <img src={box.image} alt="" width={64} height={64} />
            </div>
          </div>
        ))}
      </section>

      <div className="admin-statistics">
        <section className="admin-panel" aria-labelledby="latest-users-title">
          <div className="admin-panel__header">
            <h2 id="latest-users-title">آخرین کاربران</h2>
            <Link href="/admin/users">مشاهده همه</Link>
          </div>
          {users.isLoading ? (
            <div aria-hidden="true">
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
            <h2 id="latest-posts-title">آخرین آگهی ها</h2>
            <Link href="/admin/posts">مشاهده همه</Link>
          </div>
          {posts.isLoading ? (
            <div aria-hidden="true">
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
                    <th>دسته بندی</th>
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
                          <Link href="/admin/posts">{post.title}</Link>
                        </td>
                        <td dir="ltr">{detail?.creator?.phone ?? '—'}</td>
                        <td>{post.category?.title ?? '—'}</td>
                        <td className={status.className}>{status.label}</td>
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

'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { PostPicture } from '@/components/ui/post-picture';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { EMPTY_ILLUSTRATIONS } from '@/config/empty-images';
import { useUserPosts } from '@/features/account/api';
import { calculateRelativeTime, formatPrice, postStatusMeta } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import type { PostSummary } from '@/types/api';

function AccountPostCard({ post }: { post: PostSummary }) {
  const href = post.status === 'published' ? `/listings/${post._id}` : `/account/posts/${post._id}`;
  const status = postStatusMeta[post.status] ?? postStatusMeta.pending;
  const location = `${calculateRelativeTime(post.createdAt)} در ${post.city?.name ?? ''}${
    post.neighborhood?.name ? `، ${post.neighborhood.name}` : ''
  }`;

  return (
    <article className="account-post-card">
      <Link href={href} className="account-post-card__main">
        <PostPicture
          src={post.pics?.[0] ? mediaUrl(post.pics[0].path) : null}
          className="account-post-card__thumb"
          width={180}
          height={180}
        />
        <div>
          <h2 className="account-post-card__title">{post.title}</h2>
          <p className="account-post-card__meta account-post-card__meta--price">{formatPrice(post.price)}</p>
          <p className="account-post-card__meta">{location}</p>
        </div>
      </Link>
      <div className="account-post-card__side">
        <div className="account-post-card__status">
          <span>وضعیت آگهی</span>
          <span className={status.className}>{status.label}</span>
        </div>
        <Link href={href} className="account-post-card__manage">
          مدیریت آگهی
        </Link>
      </div>
    </article>
  );
}

export function AccountPosts() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } = useUserPosts(page, 10);
  const posts = data?.posts ?? [];

  return (
    <div aria-busy={isFetching}>
      <PageHeader
        eyebrow="دیوار من"
        title="آگهی‌های من"
        description="آگهی‌های ثبت‌شده‌ات را ببین، وضعیت انتشارشان را دنبال کن و مدیریتشان کن."
        actions={
          <Link className="btn btn--primary btn--sm" href="/new">
            <Plus size={16} aria-hidden="true" />
            ثبت آگهی جدید
          </Link>
        }
      />

      {isLoading ? (
        <div className="account-posts-list" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="account-post-card account-post-card--skeleton">
              <Skeleton className="skeleton--thumb" />
              <div>
                <Skeleton className="skeleton--line" />
                <Skeleton className="skeleton--line skeleton--short" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت آگهی‌های شما انجام نشد." onRetry={() => void refetch()} />
      ) : !posts.length ? (
        <EmptyState image={EMPTY_ILLUSTRATIONS.posts} title="در حال حاضر آگهی ثبت‌شده ندارید." />
      ) : (
        <>
          <div className="account-posts-list">
            {posts.map((post) => (
              <AccountPostCard key={post._id} post={post} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 0}
            onChange={setPage}
            className="account-pagination"
            label="صفحه‌بندی آگهی‌های من"
          />
        </>
      )}
    </div>
  );
}

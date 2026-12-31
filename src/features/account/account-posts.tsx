'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Pagination } from '@/components/ui/pagination';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { EMPTY_ILLUSTRATIONS } from '@/config/empty-images';
import { useUserPosts } from '@/features/account/api';
import { calculateRelativeTime, formatPrice, postStatusMeta } from '@/lib/utils/format';
import { mediaUrl, NO_PICTURE } from '@/lib/utils/media';
import type { PostSummary } from '@/types/api';

function AccountPostCard({ post }: { post: PostSummary }) {
  const href = post.status === 'published' ? `/listings/${post._id}` : `/account/posts/${post._id}`;
  const status = postStatusMeta[post.status] ?? postStatusMeta.pending;
  const location = `${calculateRelativeTime(post.createdAt)} در ${post.city?.name ?? ''}${
    post.neighborhood?.name ? `, ${post.neighborhood.name}` : ''
  }`;

  return (
    <article className="account-post-card">
      <Link href={href} className="account-post-card__main">
        <img
          src={post.pics?.[0] ? mediaUrl(post.pics[0].path) : NO_PICTURE}
          alt=""
          width={80}
          height={80}
          loading="lazy"
        />
        <div>
          <h2 className="account-post-card__title">{post.title}</h2>
          <p className="account-post-card__meta">{formatPrice(post.price)}</p>
          <p className="account-post-card__meta">{location}</p>
        </div>
      </Link>
      <div className="account-post-card__side">
        <div className="account-post-card__status">
          <span>وضعیت آگهی:</span>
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

  if (isLoading) {
    return (
      <div aria-hidden="true">
        <h1 className="sr-only">آگهی‌های من</h1>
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
    );
  }

  if (isError) {
    return <ErrorState message="دریافت آگهی‌های شما انجام نشد." onRetry={() => void refetch()} />;
  }

  if (!posts.length) {
    return (
      <EmptyState image={EMPTY_ILLUSTRATIONS.posts} title="در حال حاضر آگهی ثبت‌شده ندارید.">
        <Link className="btn btn--primary btn--sm" href="/new">
          ثبت آگهی جدید
        </Link>
      </EmptyState>
    );
  }

  return (
    <div aria-busy={isFetching}>
      <h1 className="sr-only">آگهی‌های من</h1>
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
    </div>
  );
}

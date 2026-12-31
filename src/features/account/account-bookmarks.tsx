'use client';

import { Bookmark, Share2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { PostPicture } from '@/components/ui/post-picture';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { EMPTY_ILLUSTRATIONS } from '@/config/empty-images';
import { useBookmarks, useRemoveBookmark } from '@/features/account/api';
import { calculateRelativeTime, formatPrice } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import type { PostSummary } from '@/types/api';

export function AccountBookmarks() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } = useBookmarks(page, 4);
  const removeBookmark = useRemoveBookmark();
  const dialog = useDialog();
  const posts = data?.posts ?? [];

  const share = async (post: PostSummary) => {
    const url = `${window.location.origin}/listings/${post._id}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: post.title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      await dialog.alert({ title: 'لینک آگهی کپی شد.', tone: 'success' });
    } catch {
      await dialog.alert({ title: 'اشتراک‌گذاری در این مرورگر پشتیبانی نمی‌شود.', tone: 'error' });
    }
  };

  const remove = async (post: PostSummary) => {
    const confirmed = await dialog.confirm({
      title: 'آیا از حذف نشان خود اطمینان دارید؟',
      confirmLabel: 'بله',
      cancelLabel: 'خیر',
      tone: 'warning',
    });
    if (!confirmed) return;
    try {
      await removeBookmark.mutateAsync(post._id);
      if (posts.length === 1 && page > 1) setPage(page - 1);
      await dialog.alert({
        title: 'از حالت نشان خارج شد',
        tone: 'success',
        buttonLabel: 'خیلی هم عالی',
      });
    } catch {
      await dialog.alert({ title: 'حذف نشان انجام نشد. دوباره تلاش کنید.', tone: 'error' });
    }
  };

  return (
    <div aria-busy={isFetching}>
      <PageHeader
        eyebrow="دیوار من"
        title="نشان‌شده‌ها"
        description="آگهی‌هایی که دوست داشتی نگهشون داری، اینجا همیشه در دسترس‌اند."
      />

      {isLoading ? (
        <div className="account-bookmarks-grid" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="bookmark-card bookmark-card--skeleton">
              <Skeleton className="skeleton--line" />
              <Skeleton className="skeleton--line skeleton--short" />
              <Skeleton className="skeleton--thumb" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت نشان‌های شما انجام نشد." onRetry={() => void refetch()} />
      ) : !posts.length ? (
        <EmptyState
          image={EMPTY_ILLUSTRATIONS.bookmarks}
          title={
            <>
              برای نشان‌کردن آگهی‌ها از دکمهٔ <Bookmark size={16} aria-hidden="true" /> در صفحهٔ آگهی استفاده
              کنید.
            </>
          }
        />
      ) : (
        <>
          <div className="account-bookmarks-grid">
            {posts.map((post) => (
              <article key={post._id} className="bookmark-card">
                <div className="bookmark-card__top">
                  <div className="bookmark-card__info">
                    <Link className="bookmark-card__title" href={`/listings/${post._id}`}>
                      {post.title}
                    </Link>
                    <p className="bookmark-card__price">{formatPrice(post.price)}</p>
                    <p>
                      {calculateRelativeTime(post.createdAt)} در {post.neighborhood?.name ?? post.city?.name ?? ''}
                    </p>
                  </div>
                  <Link
                    href={`/listings/${post._id}`}
                    className="bookmark-card__image-link"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <PostPicture
                      src={post.pics?.[0] ? mediaUrl(post.pics[0].path) : null}
                      className="bookmark-card__img"
                      width={180}
                      height={140}
                    />
                  </Link>
                </div>
                <div className="bookmark-card__actions">
                  <button type="button" onClick={() => void share(post)}>
                    <Share2 size={16} aria-hidden="true" />
                    اشتراک‌گذاری
                  </button>
                  <button
                    type="button"
                    className="bookmark-card__remove"
                    onClick={() => void remove(post)}
                    disabled={removeBookmark.isPending}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    حذف
                  </button>
                </div>
              </article>
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 0}
            onChange={setPage}
            className="account-pagination"
            label="صفحه‌بندی نشان‌ها"
          />
        </>
      )}
    </div>
  );
}

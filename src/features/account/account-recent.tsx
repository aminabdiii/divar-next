'use client';

import { Share2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { EMPTY_ILLUSTRATIONS } from '@/config/empty-images';
import { useRecentPosts } from '@/features/posts/api';
import { calculateRelativeTime } from '@/lib/utils/format';
import { mediaUrl, NO_PICTURE } from '@/lib/utils/media';
import type { PostDetail } from '@/types/api';

const RECENT_SEEN_KEY = 'recentSeen';

function readRecentIds(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEEN_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function persistRecentIds(ids: string[]) {
  window.localStorage.setItem(RECENT_SEEN_KEY, JSON.stringify(ids));
}

export function AccountRecent() {
  const [ids] = useState<string[]>(readRecentIds);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const { data, isLoading, isError, refetch } = useRecentPosts(ids);
  const dialog = useDialog();

  const posts = (data ?? []).filter((post) => !removedIds.has(post._id));

  const share = async (post: PostDetail) => {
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

  const remove = async (post: PostDetail) => {
    const confirmed = await dialog.confirm({
      title: 'از حذف این مورد اطمینان دارید؟',
      confirmLabel: 'بله',
      cancelLabel: 'خیر',
      tone: 'warning',
    });
    if (!confirmed) return;
    const nextIds = ids.filter((id) => id !== post._id && !removedIds.has(id));
    persistRecentIds(nextIds);
    setRemovedIds((current) => new Set(current).add(post._id));
    await dialog.alert({
      title: 'با موفقیت حذف شد',
      tone: 'success',
      buttonLabel: 'ایول',
    });
  };

  if (isLoading) {
    return (
      <div className="account-recent-grid" aria-hidden="true">
        <h1 className="sr-only">بازدیدهای اخیر</h1>
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="recent-card recent-card--skeleton">
            <Skeleton className="skeleton--thumb" />
            <Skeleton className="skeleton--line" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState message="دریافت بازدیدهای اخیر انجام نشد." onRetry={() => void refetch()} />;
  }

  if (!posts.length) {
    return <EmptyState image={EMPTY_ILLUSTRATIONS.recent} title="اخیراً از هیچ آگهی‌ای بازدید نکرده‌اید" />;
  }

  return (
    <div>
      <h1 className="sr-only">بازدیدهای اخیر</h1>
      <div className="account-recent-grid">
        {posts.map((post) => (
          <article key={post._id} className="recent-card">
            <div className="recent-card__main">
              <img
                src={post.pics?.[0] ? mediaUrl(post.pics[0].path) : NO_PICTURE}
                alt=""
                width={80}
                height={80}
                loading="lazy"
              />
              <div>
                <Link className="recent-card__title" href={`/listings/${post._id}`}>
                  {post.title}
                </Link>
                <p className="recent-card__meta">
                  {calculateRelativeTime(post.createdAt)} در {post.city?.name ?? ''}
                  {post.neighborhood?.name ? `, ${post.neighborhood.name}` : ''}
                </p>
              </div>
            </div>
            <div className="recent-card__actions">
              <button type="button" onClick={() => void share(post)} aria-label={`اشتراک‌گذاری ${post.title}`}>
                <Share2 size={17} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => void remove(post)} aria-label={`حذف ${post.title} از بازدیدهای اخیر`}>
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

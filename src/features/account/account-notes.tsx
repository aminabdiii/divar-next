'use client';

import { NotebookPen, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { PostPicture } from '@/components/ui/post-picture';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { EMPTY_ILLUSTRATIONS } from '@/config/empty-images';
import { useNotes } from '@/features/account/api';
import { useDeleteNote } from '@/features/posts/api';
import { calculateRelativeTime } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import type { PostSummary } from '@/types/api';

export function AccountNotes() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } = useNotes(page, 20);
  const deleteNote = useDeleteNote();
  const dialog = useDialog();
  const posts = data?.posts ?? [];

  const remove = async (post: PostSummary) => {
    const noteId = post.note?._id;
    if (!noteId) return;
    const confirmed = await dialog.confirm({
      title: 'آیا از حذف یادداشت خود اطمینان دارید؟',
      confirmLabel: 'بله',
      cancelLabel: 'خیر',
      tone: 'warning',
    });
    if (!confirmed) return;
    try {
      await deleteNote.mutateAsync(noteId);
      if (posts.length === 1 && page > 1) setPage(page - 1);
      await dialog.alert({
        title: 'یادداشت شما با موفقیت حذف شد',
        tone: 'success',
        buttonLabel: 'اوکی',
      });
    } catch {
      await dialog.alert({ title: 'حذف یادداشت انجام نشد. دوباره تلاش کنید.', tone: 'error' });
    }
  };

  return (
    <div aria-busy={isFetching}>
      <PageHeader
        eyebrow="دیوار من"
        title="یادداشت‌های من"
        description="نکته‌ها و یادداشت‌های خصوصی‌ات دربارهٔ آگهی‌ها، یک‌جا جمع شده‌اند."
      />

      {isLoading ? (
        <div className="account-notes-list" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="note-card note-card--skeleton">
              <Skeleton className="skeleton--thumb" />
              <div>
                <Skeleton className="skeleton--line" />
                <Skeleton className="skeleton--line skeleton--short" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="دریافت یادداشت‌های شما انجام نشد." onRetry={() => void refetch()} />
      ) : !posts.length ? (
        <EmptyState
          image={EMPTY_ILLUSTRATIONS.notes}
          title={
            <>
              برای یادداشت گذاشتن روی آگهی‌ها می‌توانید از دکمهٔ <NotebookPen size={16} aria-hidden="true" /> در
              صفحهٔ آگهی استفاده کنید.
            </>
          }
        />
      ) : (
        <>
          <div className="account-notes-list">
            {posts.map((post) => (
              <article key={post._id} className="note-card">
                <div className="note-card__header">
                  <Link
                    href={`/listings/${post._id}`}
                    className="note-card__image-link"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <PostPicture
                      src={post.pics?.[0] ? mediaUrl(post.pics[0].path) : null}
                      className="note-card__img"
                      width={180}
                      height={180}
                    />
                  </Link>
                  <div className="note-card__body">
                    <Link className="note-card__title" href={`/listings/${post._id}`}>
                      {post.title}
                    </Link>
                    <p className="note-card__meta">
                      {calculateRelativeTime(post.note?.createdAt ?? post.createdAt)} در{' '}
                      {post.neighborhood?.name ?? post.city?.name ?? ''}
                    </p>
                    <p className="note-card__content">{post.note?.content}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="note-card__delete"
                  onClick={() => void remove(post)}
                  disabled={deleteNote.isPending}
                  aria-label={`حذف یادداشت ${post.title}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 0}
            onChange={setPage}
            className="account-pagination"
            label="صفحه‌بندی یادداشت‌ها"
          />
        </>
      )}
    </div>
  );
}

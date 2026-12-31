'use client';

import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
  Phone,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { LocationMap } from '@/components/map/location-map';
import { PostPicture } from '@/components/ui/post-picture';
import { useDialog } from '@/components/ui/alert-dialog';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { useAuthStore } from '@/features/auth/store';
import { useSaveNote, usePost, useToggleBookmark } from '@/features/posts/api';
import { useUiStore } from '@/features/ui/store';
import { ApiError } from '@/lib/api/client';
import { calculateRelativeTime, fieldValueToText, formatPrice } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import { cn } from '@/lib/utils/cn';
import type { PostDetail as PostDetailType } from '@/types/api';

const RECENT_SEEN_KEY = 'recentSeen';

function rememberRecentPost(postId: string) {
  try {
    const raw = window.localStorage.getItem(RECENT_SEEN_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const ids = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
    if (!ids.includes(postId)) {
      window.localStorage.setItem(RECENT_SEEN_KEY, JSON.stringify([...ids, postId]));
    }
  } catch {
    window.localStorage.setItem(RECENT_SEEN_KEY, JSON.stringify([postId]));
  }
}

function PostGallery({ post }: { post: PostDetailType }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const images = post.pics ?? [];
  const activeImage = images[activeIndex];

  if (!images.length) {
    return (
      <div className="post-gallery post-gallery--empty">
        <PostPicture
          alt="تصویری برای این آگهی ثبت نشده است"
          className="post-gallery__empty-picture"
          width={720}
          height={540}
        />
      </div>
    );
  }

  const showPrevious = () => setActiveIndex((index) => (index - 1 + images.length) % images.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % images.length);

  return (
    <div className="post-gallery">
      <div className="post-gallery__main">
        <img
          className="post-gallery__image"
          src={mediaUrl(activeImage?.path)}
          alt={`${post.title} - تصویر ${activeIndex + 1} از ${images.length}`}
        />
        {images.length > 1 ? (
          <>
            <button
              type="button"
              className="post-gallery__nav post-gallery__nav--next"
              onClick={showNext}
              aria-label="تصویر بعدی"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="post-gallery__nav post-gallery__nav--prev"
              onClick={showPrevious}
              aria-label="تصویر قبلی"
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>
            <span className="post-gallery__counter" aria-live="polite">
              {(activeIndex + 1).toLocaleString('fa-IR')} / {images.length.toLocaleString('fa-IR')}
            </span>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="post-gallery__thumbs" role="tablist" aria-label="تصاویر آگهی">
          {images.map((picture, index) => (
            <button
              key={picture._id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`نمایش تصویر ${index + 1}`}
              className={cn('post-gallery__thumb', index === activeIndex && 'post-gallery__thumb--active')}
              onClick={() => setActiveIndex(index)}
            >
              <img src={mediaUrl(picture.path)} alt="" width={68} height={68} loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function NoteEditor({ post }: { post: PostDetailType }) {
  const signedIn = Boolean(useAuthStore((state) => state.token));
  const openLogin = useUiStore((state) => state.openLogin);
  const saveNote = useSaveNote(post._id);
  const [text, setText] = useState(post.note?.content ?? '');
  const [noteId, setNoteId] = useState(post.note?._id);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const lastSavedRef = useRef(post.note?.content ?? '');

  const persist = async (content: string) => {
    if (!signedIn) return;
    if (content === lastSavedRef.current) return;
    if (!noteId && !content.trim()) {
      lastSavedRef.current = '';
      return;
    }
    setStatus('saving');
    try {
      const note = await saveNote.mutateAsync({ noteId, content });
      if ('_id' in note && note._id) setNoteId(note._id);
      lastSavedRef.current = content;
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  const clear = async () => {
    if (!signedIn) {
      openLogin();
      return;
    }
    setText('');
    if (noteId) {
      setStatus('saving');
      try {
        await saveNote.mutateAsync({ noteId, content: '' });
        lastSavedRef.current = '';
        setStatus('saved');
      } catch {
        setStatus('error');
      }
    } else {
      lastSavedRef.current = '';
      setStatus('idle');
    }
  };

  return (
    <div className="post-note">
      <div className="post-note__head">
        <span className="post-note__title">
          <NotebookPen size={16} aria-hidden="true" />
          یادداشت خصوصی
        </span>
        <span className="post-note__badge">فقط برای شما</span>
      </div>
      <textarea
        className="post-note__input"
        placeholder="یادداشت شما..."
        aria-label="یادداشت شما"
        aria-describedby="note-privacy-notice"
        maxLength={4000}
        value={text}
        readOnly={!signedIn}
        onFocus={() => {
          if (!signedIn) openLogin();
        }}
        onChange={(event) => {
          setText(event.target.value);
          setStatus('idle');
        }}
        onBlur={() => void persist(text)}
      />
      {text.trim() ? (
        <button
          type="button"
          className="post-note__trash"
          onClick={() => void clear()}
          aria-label="پاک کردن یادداشت"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      ) : null}
      <div className="post-note__footer">
        <span id="note-privacy-notice">یادداشت تنها برای شما قابل دیدن است و پس از حذف آگهی، پاک خواهد شد.</span>
        <span className="post-note__status" role="status" aria-live="polite">
          {status === 'saving'
            ? 'در حال ذخیره…'
            : status === 'saved'
              ? 'ذخیره شد'
              : status === 'error'
                ? 'ذخیره یادداشت انجام نشد.'
                : ''}
        </span>
      </div>
    </div>
  );
}

function PostDetailSkeleton() {
  return (
    <main id="main-content" className="post-main">
      <div className="post-container">
        <Skeleton className="skeleton--breadcrumb" />
        <div className="post-layout">
          <div className="post-info-column">
            <Skeleton className="skeleton--post-title" />
            <Skeleton className="skeleton--line skeleton--short" />
            <Skeleton className="skeleton--line" />
            <Skeleton className="skeleton--line" />
            <Skeleton className="skeleton--line" />
            <Skeleton className="skeleton--post-description" />
          </div>
          <div className="post-preview-column">
            <Skeleton className="skeleton--gallery" />
            <Skeleton className="skeleton--note" />
            <Skeleton className="skeleton--map" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function PostDetail({ postId, initialPost }: { postId: string; initialPost?: PostDetailType | null }) {
  const hydrated = useAuthStore((state) => state.hydrated);
  const signedIn = Boolean(useAuthStore((state) => state.token));
  const openLogin = useUiStore((state) => state.openLogin);
  const dialog = useDialog();
  const { data: post, isLoading, isError, error, refetch } = usePost(postId, initialPost);
  const toggleBookmark = useToggleBookmark(postId);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (post?._id) rememberRecentPost(post._id);
  }, [post?._id]);

  if (!hydrated || (isLoading && !post)) return <PostDetailSkeleton />;

  if (isError || !post) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <main id="main-content" className="post-main">
        <div className="post-container">
          {notFound ? (
            <div className="status-card status-card--inline">
              <h1>آگهی موردنظر پیدا نشد</h1>
              <p>ممکن است آگهی حذف شده باشد یا دسترسی به آن برای شما مجاز نباشد.</p>
              <Link className="btn btn--primary" href="/listings">
                مشاهده آگهی‌ها
              </Link>
            </div>
          ) : (
            <ErrorState message="دریافت اطلاعات آگهی انجام نشد." onRetry={() => void refetch()} />
          )}
        </div>
      </main>
    );
  }

  const showPhone = async () => {
    if (!signedIn) {
      openLogin();
      return;
    }
    const phone = post.creator?.phone;
    await dialog.alert({
      title: phone ? `شماره تماس: ${phone}` : 'فروشنده شماره تماس خود را به اشتراک نگذاشته است.',
      buttonLabel: 'تماس با فروشنده',
      tone: 'info',
    });
  };

  const handleBookmark = async () => {
    if (!signedIn) {
      openLogin();
      return;
    }
    try {
      await toggleBookmark.mutateAsync(!post.bookmarked);
    } catch {
      await dialog.alert({
        title: 'ثبت نشان انجام نشد. دوباره تلاش کنید.',
        tone: 'error',
      });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: post.title, url });
        return;
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      await dialog.alert({ title: 'لینک آگهی کپی شد.', tone: 'success' });
    } catch {
      await dialog.alert({
        title: 'اشتراک‌گذاری در این مرورگر پشتیبانی نمی‌شود.',
        message: 'لینک صفحه را از نوار نشانی مرورگر کپی کنید.',
        tone: 'error',
      });
    }
  };

  const breadcrumbs = post.breadcrumbs;
  const infoFields = post.dynamicFields.filter((field) => field.name);

  return (
    <main id="main-content" className="post-main">
      <div className="post-container">
        <nav aria-label="مسیر صفحه">
          <ol className="post-breadcrumb">
            <li>
              <Link href={`/listings?categoryID=${encodeURIComponent(breadcrumbs.category._id)}`}>
                {breadcrumbs.category.title}
              </Link>
              <ChevronLeft size={14} aria-hidden="true" />
            </li>
            <li>
              <Link href={`/listings?categoryID=${encodeURIComponent(breadcrumbs.subCategory._id)}`}>
                {breadcrumbs.subCategory.title}
              </Link>
              <ChevronLeft size={14} aria-hidden="true" />
            </li>
            <li>
              <Link href={`/listings?categoryID=${encodeURIComponent(breadcrumbs.subSubCategory._id)}`}>
                {breadcrumbs.subSubCategory.title}
              </Link>
              <ChevronLeft size={14} aria-hidden="true" />
            </li>
            <li aria-current="page">{post.title}</li>
          </ol>
        </nav>

        <div className="post-layout">
          <article className="post-info-column">
            <h1 className="post-title">{post.title}</h1>
            <span className="post-location">
              {calculateRelativeTime(post.createdAt)} در {post.city?.name ?? ''}
              {post.neighborhood?.name ? `, ${post.neighborhood.name}` : ''}
            </span>

            {post.creator?.verified ? (
              <div className="post-verify">
                <img src="/images/main/verify.png" alt="" width={16} height={16} />
                <span>عضو دیوار فروشگاه ها</span>
              </div>
            ) : null}

            <div className="post-actions">
              <button type="button" className="post-phone-button" onClick={() => void showPhone()}>
                <Phone size={17} aria-hidden="true" />
                اطلاعات تماس
              </button>
              <div className="post-actions__icons">
                <button
                  type="button"
                  className={cn('post-icon-button', post.bookmarked && 'post-icon-button--active')}
                  onClick={() => void handleBookmark()}
                  aria-pressed={post.bookmarked}
                  aria-label={post.bookmarked ? 'حذف از نشان‌ها' : 'افزودن به نشان‌ها'}
                  title={post.bookmarked ? 'حذف از نشان‌ها' : 'افزودن به نشان‌ها'}
                >
                  <Bookmark size={19} fill={post.bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="post-icon-button"
                  onClick={() => void handleShare()}
                  aria-label="اشتراک‌گذاری آگهی"
                  title="اشتراک‌گذاری"
                >
                  <Share2 size={19} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="post-price-panel">
              <span>قیمت</span>
              <strong>{formatPrice(post.price)}</strong>
              {post.exchange ? <span className="post-price-panel__exchange">قابل معاوضه</span> : null}
            </div>

            {infoFields.length ? (
              <dl className="post-info-list">
                {infoFields.map((field, index) => (
                  <div className="post-info-row" key={`${field.slug}-${index}`}>
                    <dt>{field.name}</dt>
                    <dd>{fieldValueToText(field.data)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <section className="post-description" aria-labelledby="post-description-title">
              <h2 id="post-description-title">توضیحات</h2>
              <p>{post.description}</p>
            </section>
          </article>

          <div className="post-preview-column">
            <PostGallery key={post._id} post={post} />
            <NoteEditor key={`note-${post._id}`} post={post} />
            <section className="post-map-block" aria-labelledby="post-map-title">
              <h2 id="post-map-title" className="post-map-title">
                موقعیت مکانی
              </h2>
              <LocationMap center={post.map} mode="view" className="post-map" ariaLabel="موقعیت آگهی روی نقشه" />
            </section>
            <div className="post-feedback">
              <p>بازخورد شما دربارهٔ این آگهی چیست؟</p>
              <div>
                <button
                  type="button"
                  className={cn('post-feedback__button', feedback === 'up' && 'post-feedback__button--active')}
                  onClick={() => setFeedback('up')}
                  aria-pressed={feedback === 'up'}
                  aria-label="بازخورد مثبت"
                >
                  <ThumbsUp size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={cn('post-feedback__button', feedback === 'down' && 'post-feedback__button--active')}
                  onClick={() => setFeedback('down')}
                  aria-pressed={feedback === 'down'}
                  aria-label="بازخورد منفی"
                >
                  <ThumbsDown size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
